import { Router } from 'express';
import { db, executions } from '@repo/database';
import { executeCodeSchema } from '@repo/types';
import { authenticate, AuthRequest } from '../middleware/auth';
import { AppError } from '../middleware/errorHandler';
import { eq } from 'drizzle-orm';

const router = Router();
router.use(authenticate);

// Execute code
router.post('/', async (req: AuthRequest, res, next) => {
  try {
    if (!req.user) {
      throw new AppError('Authentication required', 401);
    }

    const validatedData = executeCodeSchema.parse(req.body);

    const [execution] = await db.insert(executions).values({
      userId: req.user.id,
      workspaceId: validatedData.workspaceId,
      code: validatedData.code,
      language: validatedData.language,
      stdin: validatedData.stdin,
      status: 'queued',
    }).returning();

    // In production, this would publish to a message queue for the executor service
    // For now, return the queued execution
    res.status(201).json(execution);
  } catch (error) {
    next(error);
  }
});

// Get execution by ID
router.get('/:id', async (req: AuthRequest, res, next) => {
  try {
    if (!req.user) {
      throw new AppError('Authentication required', 401);
    }

    const execution = await db.query.executions.findFirst({
      where: eq(executions.id, req.params.id),
    });

    if (!execution) {
      throw new AppError('Execution not found', 404);
    }

    if (execution.userId !== req.user.id) {
      throw new AppError('Access denied', 403);
    }

    res.json(execution);
  } catch (error) {
    next(error);
  }
});

// Get user's executions
router.get('/user/history', async (req: AuthRequest, res, next) => {
  try {
    if (!req.user) {
      throw new AppError('Authentication required', 401);
    }

    const userExecutions = await db.query.executions.findMany({
      where: eq(executions.userId, req.user.id),
      limit: 50,
    });

    res.json(userExecutions);
  } catch (error) {
    next(error);
  }
});

export default router;
