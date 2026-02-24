import { Router } from 'express';
import { db, sessions, sessionParticipants } from '@repo/database';
import { createSessionSchema } from '@repo/types';
import { authenticate, AuthRequest } from '../middleware/auth';
import { AppError } from '../middleware/errorHandler';
import { eq } from 'drizzle-orm';

const router = Router();
router.use(authenticate);

// Create session
router.post('/', async (req: AuthRequest, res, next) => {
  try {
    if (!req.user) {
      throw new AppError('Authentication required', 401);
    }

    const validatedData = createSessionSchema.parse(req.body);

    const [session] = await db.insert(sessions).values(validatedData).returning();

    // Add creator as participant
    await db.insert(sessionParticipants).values({
      sessionId: session.id,
      userId: req.user.id,
      cursorColor: '#' + Math.floor(Math.random() * 16777215).toString(16),
    });

    res.status(201).json(session);
  } catch (error) {
    next(error);
  }
});

// Get sessions for workspace
router.get('/workspace/:workspaceId', async (req: AuthRequest, res, next) => {
  try {
    if (!req.user) {
      throw new AppError('Authentication required', 401);
    }

    const workspaceSessions = await db.query.sessions.findMany({
      where: eq(sessions.workspaceId, req.params.workspaceId),
      with: {
        participants: {
          with: {
            user: true,
          },
        },
      },
    });

    res.json(workspaceSessions);
  } catch (error) {
    next(error);
  }
});

// Get session by ID
router.get('/:id', async (req: AuthRequest, res, next) => {
  try {
    if (!req.user) {
      throw new AppError('Authentication required', 401);
    }

    const session = await db.query.sessions.findFirst({
      where: eq(sessions.id, req.params.id),
      with: {
        participants: {
          with: {
            user: true,
          },
        },
      },
    });

    if (!session) {
      throw new AppError('Session not found', 404);
    }

    res.json(session);
  } catch (error) {
    next(error);
  }
});

// Update session
router.put('/:id', async (req: AuthRequest, res, next) => {
  try {
    if (!req.user) {
      throw new AppError('Authentication required', 401);
    }

    const [updatedSession] = await db.update(sessions)
      .set(req.body)
      .where(eq(sessions.id, req.params.id))
      .returning();

    res.json(updatedSession);
  } catch (error) {
    next(error);
  }
});

// Join session
router.post('/:id/join', async (req: AuthRequest, res, next) => {
  try {
    if (!req.user) {
      throw new AppError('Authentication required', 401);
    }

    const [participant] = await db.insert(sessionParticipants).values({
      sessionId: req.params.id,
      userId: req.user.id,
      cursorColor: '#' + Math.floor(Math.random() * 16777215).toString(16),
    }).returning();

    res.json(participant);
  } catch (error) {
    next(error);
  }
});

// Leave session
router.post('/:id/leave', async (req: AuthRequest, res, next) => {
  try {
    if (!req.user) {
      throw new AppError('Authentication required', 401);
    }

    await db.update(sessionParticipants)
      .set({ leftAt: new Date() })
      .where(eq(sessionParticipants.userId, req.user.id));

    res.json({ message: 'Left session successfully' });
  } catch (error) {
    next(error);
  }
});

export default router;
