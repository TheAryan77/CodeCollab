import express from 'express';
import Docker from 'dockerode';
import dotenv from 'dotenv';
import { db, executions } from '@repo/database';
import { eq } from 'drizzle-orm';
import Redis from 'ioredis';
import Queue from 'bull';

dotenv.config();

const app = express();
const docker = new Docker();
const redis = new Redis(process.env.REDIS_URL || 'redis://localhost:6379');

const PORT = process.env.PORT || 3003;

// Create execution queue
const executionQueue = new Queue('code-execution', process.env.REDIS_URL || 'redis://localhost:6379');

app.use(express.json());

// Language configurations
const LANGUAGE_CONFIGS: Record<string, any> = {
  javascript: {
    image: 'node:20-alpine',
    cmd: (filename: string) => ['node', filename],
    extension: 'js',
  },
  typescript: {
    image: 'node:20-alpine',
    cmd: (filename: string) => ['npx', 'tsx', filename],
    extension: 'ts',
  },
  python: {
    image: 'python:3.11-alpine',
    cmd: (filename: string) => ['python', filename],
    extension: 'py',
  },
  java: {
    image: 'openjdk:17-alpine',
    cmd: (filename: string) => ['sh', '-c', `javac ${filename} && java Main`],
    extension: 'java',
  },
  cpp: {
    image: 'gcc:13-alpine',
    cmd: (filename: string) => ['sh', '-c', `g++ ${filename} -o program && ./program`],
    extension: 'cpp',
  },
  c: {
    image: 'gcc:13-alpine',
    cmd: (filename: string) => ['sh', '-c', `gcc ${filename} -o program && ./program`],
    extension: 'c',
  },
  go: {
    image: 'golang:1.21-alpine',
    cmd: (filename: string) => ['go', 'run', filename],
    extension: 'go',
  },
  rust: {
    image: 'rust:1.74-alpine',
    cmd: (filename: string) => ['sh', '-c', `rustc ${filename} && ./main`],
    extension: 'rs',
  },
  ruby: {
    image: 'ruby:3.2-alpine',
    cmd: (filename: string) => ['ruby', filename],
    extension: 'rb',
  },
  php: {
    image: 'php:8.2-alpine',
    cmd: (filename: string) => ['php', filename],
    extension: 'php',
  },
};

// Process execution queue
executionQueue.process(async (job) => {
  const { executionId } = job.data;
  
  // Get execution from database
  const execution = await db.query.executions.findFirst({
    where: eq(executions.id, executionId),
  });

  if (!execution) {
    throw new Error('Execution not found');
  }

  // Update status to running
  await db.update(executions)
    .set({ status: 'running' })
    .where(eq(executions.id, executionId));

  try {
    const result = await executeCode(
      execution.code,
      execution.language,
      execution.stdin || ''
    );

    // Update execution with results
    await db.update(executions)
      .set({
        status: result.timeout ? 'timeout' : result.exitCode === 0 ? 'completed' : 'failed',
        stdout: result.stdout,
        stderr: result.stderr,
        exitCode: result.exitCode,
        executionTime: result.executionTime,
        memoryUsed: result.memoryUsed,
      })
      .where(eq(executions.id, executionId));

    // Publish result to Redis for WebSocket broadcast
    await redis.publish(`execution:${executionId}`, JSON.stringify({
      executionId,
      status: result.timeout ? 'timeout' : result.exitCode === 0 ? 'completed' : 'failed',
      stdout: result.stdout,
      stderr: result.stderr,
      exitCode: result.exitCode,
      executionTime: result.executionTime,
    }));

    return result;
  } catch (error: any) {
    // Update execution with error
    await db.update(executions)
      .set({
        status: 'failed',
        stderr: error.message,
      })
      .where(eq(executions.id, executionId));

    throw error;
  }
});

// Execute code in Docker container
async function executeCode(code: string, language: string, stdin: string = '') {
  const config = LANGUAGE_CONFIGS[language];
  
  if (!config) {
    throw new Error(`Unsupported language: ${language}`);
  }

  const filename = `main.${config.extension}`;
  const startTime = Date.now();

  try {
    // Pull image if not exists
    try {
      await docker.getImage(config.image).inspect();
    } catch {
      console.log(`Pulling image: ${config.image}`);
      await new Promise((resolve, reject) => {
        docker.pull(config.image, (err: any, stream: any) => {
          if (err) return reject(err);
          docker.modem.followProgress(stream, (err: any, output: any) => {
            if (err) return reject(err);
            resolve(output);
          });
        });
      });
    }

    // Create container
    const container = await docker.createContainer({
      Image: config.image,
      Cmd: config.cmd(filename),
      WorkingDir: '/workspace',
      HostConfig: {
        Memory: 512 * 1024 * 1024, // 512MB
        NanoCpus: 1000000000, // 1 CPU
        NetworkMode: 'none', // No network access for security
        AutoRemove: true,
      },
      AttachStdin: true,
      AttachStdout: true,
      AttachStderr: true,
      OpenStdin: true,
      Tty: false,
    });

    // Write code file to container
    const tarStream = require('tar-stream');
    const pack = tarStream.pack();
    pack.entry({ name: filename }, code);
    pack.finalize();

    await container.putArchive(pack, { path: '/workspace' });

    // Start container
    await container.start();

    let stdout = '';
    let stderr = '';
    let timeout = false;

    // Attach to container
    const stream = await container.attach({
      stream: true,
      stdout: true,
      stderr: true,
      stdin: true,
    });

    // Write stdin if provided
    if (stdin) {
      stream.write(stdin);
    }
    stream.end();

    // Collect output
    await new Promise((resolve) => {
      docker.modem.demuxStream(stream, {
        write: (chunk: Buffer) => {
          stdout += chunk.toString();
        },
      } as any, {
        write: (chunk: Buffer) => {
          stderr += chunk.toString();
        },
      } as any);

      stream.on('end', resolve);
    });

    // Wait for container with timeout
    const timeoutPromise = new Promise((resolve) => {
      setTimeout(() => {
        timeout = true;
        container.stop().catch(() => {});
        resolve(null);
      }, 10000); // 10 second timeout
    });

    const waitPromise = container.wait();
    const result = await Promise.race([waitPromise, timeoutPromise]) as any;

    const executionTime = Date.now() - startTime;

    // Get container stats for memory usage
    let memoryUsed = 0;
    try {
      const stats = await container.stats({ stream: false });
      memoryUsed = stats.memory_stats.usage || 0;
    } catch {
      // Stats might not be available if container already removed
    }

    return {
      stdout: stdout.trim(),
      stderr: stderr.trim(),
      exitCode: timeout ? -1 : (result?.StatusCode || 0),
      executionTime,
      memoryUsed,
      timeout,
    };

  } catch (error: any) {
    console.error('Execution error:', error);
    throw new Error(`Execution failed: ${error.message}`);
  }
}

// Health check
app.get('/health', (req, res) => {
  res.json({ 
    status: 'ok', 
    queueSize: executionQueue.getJobCounts(),
  });
});

// Queue execution (called by API server)
app.post('/execute', async (req, res) => {
  try {
    const { executionId } = req.body;

    if (!executionId) {
      return res.status(400).json({ error: 'executionId is required' });
    }

    // Add to queue
    const job = await executionQueue.add({ executionId });

    res.json({ 
      jobId: job.id,
      executionId,
      status: 'queued',
    });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Get execution status
app.get('/execution/:id/status', async (req, res) => {
  try {
    const execution = await db.query.executions.findFirst({
      where: eq(executions.id, req.params.id),
    });

    if (!execution) {
      return res.status(404).json({ error: 'Execution not found' });
    }

    res.json(execution);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

app.listen(PORT, () => {
  console.log(`⚡ Executor service running on port ${PORT}`);
  console.log(`🐳 Docker connected`);
});

export default app;
