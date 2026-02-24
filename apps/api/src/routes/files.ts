import { Router } from 'express';
import { db, files } from '@repo/database';
import { createFileSchema } from '@repo/types';
import { authenticate, AuthRequest } from '../middleware/auth';
import { AppError } from '../middleware/errorHandler';
import { eq, and } from 'drizzle-orm';

const router = Router();
router.use(authenticate);

// Create file
router.post('/', async (req: AuthRequest, res, next) => {
  try {
    if (!req.user) {
      throw new AppError('Authentication required', 401);
    }

    const validatedData = createFileSchema.parse(req.body);

    const [file] = await db.insert(files).values(validatedData).returning();

    res.status(201).json(file);
  } catch (error) {
    next(error);
  }
});

// Get files in workspace
router.get('/workspace/:workspaceId', async (req: AuthRequest, res, next) => {
  try {
    if (!req.user) {
      throw new AppError('Authentication required', 401);
    }

    const workspaceFiles = await db.query.files.findMany({
      where: eq(files.workspaceId, req.params.workspaceId),
    });

    res.json(workspaceFiles);
  } catch (error) {
    next(error);
  }
});

// Get file by ID
router.get('/:id', async (req: AuthRequest, res, next) => {
  try {
    if (!req.user) {
      throw new AppError('Authentication required', 401);
    }

    const file = await db.query.files.findFirst({
      where: eq(files.id, req.params.id),
    });

    if (!file) {
      throw new AppError('File not found', 404);
    }

    res.json(file);
  } catch (error) {
    next(error);
  }
});

// Update file
router.put('/:id', async (req: AuthRequest, res, next) => {
  try {
    if (!req.user) {
      throw new AppError('Authentication required', 401);
    }

    const [updatedFile] = await db.update(files)
      .set({
        ...req.body,
        updatedAt: new Date(),
      })
      .where(eq(files.id, req.params.id))
      .returning();

    res.json(updatedFile);
  } catch (error) {
    next(error);
  }
});

// Delete file
router.delete('/:id', async (req: AuthRequest, res, next) => {
  try {
    if (!req.user) {
      throw new AppError('Authentication required', 401);
    }

    await db.delete(files).where(eq(files.id, req.params.id));

    res.json({ message: 'File deleted successfully' });
  } catch (error) {
    next(error);
  }
});

// Lock file
router.post('/:id/lock', async (req: AuthRequest, res, next) => {
  try {
    if (!req.user) {
      throw new AppError('Authentication required', 401);
    }

    const file = await db.query.files.findFirst({
      where: eq(files.id, req.params.id),
    });

    if (!file) {
      throw new AppError('File not found', 404);
    }

    if (file.lockedBy && file.lockedBy !== req.user.id) {
      throw new AppError('File is already locked by another user', 409);
    }

    const [lockedFile] = await db.update(files)
      .set({ lockedBy: req.user.id })
      .where(eq(files.id, req.params.id))
      .returning();

    res.json(lockedFile);
  } catch (error) {
    next(error);
  }
});

// Unlock file
router.post('/:id/unlock', async (req: AuthRequest, res, next) => {
  try {
    if (!req.user) {
      throw new AppError('Authentication required', 401);
    }

    const [unlockedFile] = await db.update(files)
      .set({ lockedBy: null })
      .where(
        and(
          eq(files.id, req.params.id),
          eq(files.lockedBy, req.user.id)
        )
      )
      .returning();

    res.json(unlockedFile);
  } catch (error) {
    next(error);
  }
});

export default router;
