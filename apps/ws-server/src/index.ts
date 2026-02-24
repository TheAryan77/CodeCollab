import WebSocket, { WebSocketServer } from 'ws';
import express from 'express';
import http from 'http';
import dotenv from 'dotenv';
import { setupWSConnection } from 'y-websocket/bin/utils';
import * as Y from 'yjs';
import Redis from 'ioredis';
import jwt from 'jsonwebtoken';

dotenv.config();

const app = express();
const server = http.createServer(app);
const wss = new WebSocketServer({ server });

const PORT = process.env.WS_PORT || 3002;
const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key-change-in-production';

// Redis for pub/sub
const redis = new Redis(process.env.REDIS_URL || 'redis://localhost:6379');
const redisSub = redis.duplicate();

// Store active documents and connections
const docs = new Map<string, Y.Doc>();
const connections = new Map<string, Set<WebSocket>>();
const userPresence = new Map<string, any>();

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'ok', connections: wss.clients.size });
});

wss.on('connection', (ws: WebSocket, req) => {
  console.log('New WebSocket connection');

  // Extract token from query params
  const url = new URL(req.url || '', `http://localhost:${PORT}`);
  const token = url.searchParams.get('token');
  const workspaceId = url.searchParams.get('workspaceId');
  const sessionId = url.searchParams.get('sessionId');

  if (!token || !workspaceId) {
    ws.close(4001, 'Missing token or workspaceId');
    return;
  }

  try {
    // Verify JWT token
    const decoded = jwt.verify(token, JWT_SECRET) as any;
    
    // Extended WebSocket with user info
    const extWs = ws as any;
    extWs.userId = decoded.id;
    extWs.username = decoded.username;
    extWs.workspaceId = workspaceId;
    extWs.sessionId = sessionId;

    // Setup Yjs document for this workspace
    const docName = `workspace:${workspaceId}`;
    
    if (!docs.has(docName)) {
      const ydoc = new Y.Doc();
      docs.set(docName, ydoc);
      
      // Load document from persistence (Redis/DB)
      loadDocument(docName, ydoc);
      
      // Save document periodically
      setupDocumentPersistence(docName, ydoc);
    }

    // Track connections per workspace
    if (!connections.has(workspaceId)) {
      connections.set(workspaceId, new Set());
    }
    connections.get(workspaceId)!.add(ws);

    // Add user presence
    const presence = {
      userId: decoded.id,
      username: decoded.username,
      color: '#' + Math.floor(Math.random() * 16777215).toString(16),
      status: 'online',
      joinedAt: Date.now(),
    };
    userPresence.set(decoded.id, presence);

    // Broadcast user joined
    broadcastToWorkspace(workspaceId, {
      type: 'user_joined',
      payload: presence,
      timestamp: Date.now(),
    }, ws);

    // Setup Yjs WebSocket connection
    setupWSConnection(ws as any, req, {
      docName,
      gc: true,
    });

    // Handle custom messages
    ws.on('message', (data: Buffer) => {
      try {
        const message = JSON.parse(data.toString());
        handleCustomMessage(ws, message, workspaceId);
      } catch (error) {
        // Yjs binary messages will fail to parse as JSON, which is expected
        // They're handled by setupWSConnection
      }
    });

    ws.on('close', () => {
      console.log('WebSocket disconnected');
      
      // Remove from connections
      connections.get(workspaceId)?.delete(ws);
      if (connections.get(workspaceId)?.size === 0) {
        connections.delete(workspaceId);
      }

      // Remove presence
      userPresence.delete(decoded.id);

      // Broadcast user left
      broadcastToWorkspace(workspaceId, {
        type: 'user_left',
        payload: { userId: decoded.id, username: decoded.username },
        timestamp: Date.now(),
      });
    });

    // Send current presence to new user
    ws.send(JSON.stringify({
      type: 'presence_sync',
      payload: Array.from(userPresence.values()),
      timestamp: Date.now(),
    }));

  } catch (error) {
    console.error('WebSocket authentication error:', error);
    ws.close(4002, 'Invalid token');
  }
});

// Handle custom WebSocket messages
function handleCustomMessage(ws: any, message: any, workspaceId: string) {
  const { type, payload } = message;

  switch (type) {
    case 'cursor_move':
      broadcastToWorkspace(workspaceId, {
        type: 'cursor_update',
        payload: {
          userId: ws.userId,
          username: ws.username,
          ...payload,
        },
        timestamp: Date.now(),
      }, ws);
      break;

    case 'typing_start':
      broadcastToWorkspace(workspaceId, {
        type: 'user_typing',
        payload: {
          userId: ws.userId,
          username: ws.username,
          fileId: payload.fileId,
        },
        timestamp: Date.now(),
      }, ws);
      break;

    case 'typing_stop':
      broadcastToWorkspace(workspaceId, {
        type: 'user_stopped_typing',
        payload: {
          userId: ws.userId,
          fileId: payload.fileId,
        },
        timestamp: Date.now(),
      }, ws);
      break;

    case 'chat':
      broadcastToWorkspace(workspaceId, {
        type: 'chat_message',
        payload: {
          userId: ws.userId,
          username: ws.username,
          message: payload.message,
          timestamp: Date.now(),
        },
        timestamp: Date.now(),
      });
      break;

    case 'file_lock':
      broadcastToWorkspace(workspaceId, {
        type: 'file_locked',
        payload: {
          userId: ws.userId,
          fileId: payload.fileId,
        },
        timestamp: Date.now(),
      }, ws);
      break;

    case 'file_unlock':
      broadcastToWorkspace(workspaceId, {
        type: 'file_unlocked',
        payload: {
          fileId: payload.fileId,
        },
        timestamp: Date.now(),
      }, ws);
      break;

    case 'execution_start':
      broadcastToWorkspace(workspaceId, {
        type: 'execution_started',
        payload: {
          userId: ws.userId,
          executionId: payload.executionId,
        },
        timestamp: Date.now(),
      });
      break;

    default:
      console.log('Unknown message type:', type);
  }
}

// Broadcast message to all connections in workspace except sender
function broadcastToWorkspace(workspaceId: string, message: any, except?: WebSocket) {
  const workspaceConnections = connections.get(workspaceId);
  if (!workspaceConnections) return;

  const messageStr = JSON.stringify(message);
  
  workspaceConnections.forEach((client) => {
    if (client !== except && client.readyState === WebSocket.OPEN) {
      client.send(messageStr);
    }
  });

  // Also publish to Redis for multi-server support
  redis.publish(`workspace:${workspaceId}`, messageStr);
}

// Subscribe to Redis for multi-server coordination
redisSub.subscribe('workspace:*', (err) => {
  if (err) {
    console.error('Redis subscription error:', err);
  }
});

redisSub.on('message', (channel, message) => {
  const workspaceId = channel.split(':')[1];
  const workspaceConnections = connections.get(workspaceId);
  
  if (workspaceConnections) {
    workspaceConnections.forEach((client) => {
      if (client.readyState === WebSocket.OPEN) {
        client.send(message);
      }
    });
  }
});

// Load document from Redis
async function loadDocument(docName: string, ydoc: Y.Doc) {
  try {
    const data = await redis.getBuffer(`ydoc:${docName}`);
    if (data) {
      Y.applyUpdate(ydoc, data);
      console.log(`Loaded document: ${docName}`);
    }
  } catch (error) {
    console.error(`Error loading document ${docName}:`, error);
  }
}

// Setup document persistence
function setupDocumentPersistence(docName: string, ydoc: Y.Doc) {
  // Save document to Redis every 30 seconds
  setInterval(async () => {
    try {
      const update = Y.encodeStateAsUpdate(ydoc);
      await redis.setBuffer(`ydoc:${docName}`, Buffer.from(update));
      console.log(`Saved document: ${docName}`);
    } catch (error) {
      console.error(`Error saving document ${docName}:`, error);
    }
  }, 30000);

  // Save on every update (debounced)
  let saveTimeout: NodeJS.Timeout;
  ydoc.on('update', () => {
    clearTimeout(saveTimeout);
    saveTimeout = setTimeout(async () => {
      try {
        const update = Y.encodeStateAsUpdate(ydoc);
        await redis.setBuffer(`ydoc:${docName}`, Buffer.from(update));
      } catch (error) {
        console.error(`Error saving document ${docName}:`, error);
      }
    }, 2000);
  });
}

server.listen(PORT, () => {
  console.log(`🔌 WebSocket server running on port ${PORT}`);
  console.log(`📡 Redis connected: ${process.env.REDIS_URL || 'redis://localhost:6379'}`);
});
