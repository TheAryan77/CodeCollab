import { Router } from 'express';
import { db, problems, submissions } from '@repo/database';
import { authenticate, AuthRequest } from '../middleware/auth';
import { AppError } from '../middleware/errorHandler';
import { eq } from 'drizzle-orm';

const router = Router();
router.use(authenticate);

// Get all problems
router.get('/', async (req: AuthRequest, res, next) => {
  try {
    const { difficulty, tags, page = 1, limit = 20 } = req.query;

    const allProblems = await db.query.problems.findMany({
      limit: Number(limit),
      offset: (Number(page) - 1) * Number(limit),
    });

    res.json(allProblems);
  } catch (error) {
    next(error);
  }
});

// Get problem by ID or slug
router.get('/:idOrSlug', async (req: AuthRequest, res, next) => {
  try {
    const problem = await db.query.problems.findFirst({
      where: (problems, { eq, or }) => 
        or(eq(problems.id, req.params.idOrSlug), eq(problems.slug, req.params.idOrSlug)),
    });

    if (!problem) {
      throw new AppError('Problem not found', 404);
    }

    res.json(problem);
  } catch (error) {
    next(error);
  }
});

// Submit solution
router.post('/:id/submit', async (req: AuthRequest, res, next) => {
  try {
    if (!req.user) {
      throw new AppError('Authentication required', 401);
    }

    const { code, language } = req.body;

    const problem = await db.query.problems.findFirst({
      where: eq(problems.id, req.params.id),
    });

    if (!problem) {
      throw new AppError('Problem not found', 404);
    }

    // Create submission (execution will be handled by executor service)
    const [submission] = await db.insert(submissions).values({
      problemId: req.params.id,
      userId: req.user.id,
      code,
      language,
      status: 'queued',
    }).returning();

    res.status(201).json(submission);
  } catch (error) {
    next(error);
  }
});

// Get user submissions
router.get('/:id/submissions', async (req: AuthRequest, res, next) => {
  try {
    if (!req.user) {
      throw new AppError('Authentication required', 401);
    }

    const userSubmissions = await db.query.submissions.findMany({
      where: (submissions, { eq, and }) => 
        and(
          eq(submissions.problemId, req.params.id),
          eq(submissions.userId, req.user!.id)
        ),
    });

    res.json(userSubmissions);
  } catch (error) {
    next(error);
  }
});

export default router;
