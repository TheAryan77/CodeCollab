import { Router } from 'express';
import { db, workspaces, workspaceMembers } from '@repo/database';
import { createWorkspaceSchema } from '@repo/types';
import { authenticate, AuthRequest } from '../middleware/auth';
import { AppError } from '../middleware/errorHandler';
import { eq, and } from 'drizzle-orm';

const router = Router();

// All routes require authentication
router.use(authenticate);

// Create workspace
router.post('/', async (req: AuthRequest, res, next) => {
  try {
    if (!req.user) {
      throw new AppError('Authentication required', 401);
    }

    const validatedData = createWorkspaceSchema.parse(req.body);

    const [workspace] = await db.insert(workspaces).values({
      ...validatedData,
      ownerId: req.user.id,
    }).returning();

    // Add creator as owner member
    await db.insert(workspaceMembers).values({
      workspaceId: workspace.id,
      userId: req.user.id,
      role: 'owner',
    });

    res.status(201).json(workspace);
  } catch (error) {
    next(error);
  }
});

// Get all workspaces for user
router.get('/', async (req: AuthRequest, res, next) => {
  try {
    if (!req.user) {
      throw new AppError('Authentication required', 401);
    }

    const userWorkspaces = await db.query.workspaces.findMany({
      where: eq(workspaces.ownerId, req.user.id),
      with: {
        members: {
          with: {
            user: true,
          },
        },
      },
    });

    res.json(userWorkspaces);
  } catch (error) {
    next(error);
  }
});

// Get workspace by ID
router.get('/:id', async (req: AuthRequest, res, next) => {
  try {
    if (!req.user) {
      throw new AppError('Authentication required', 401);
    }

    const workspace = await db.query.workspaces.findFirst({
      where: eq(workspaces.id, req.params.id),
      with: {
        owner: true,
        members: {
          with: {
            user: true,
          },
        },
        files: true,
      },
    });

    if (!workspace) {
      throw new AppError('Workspace not found', 404);
    }

    // Check if user has access
    const member = workspace.members.find(m => m.userId === req.user!.id);
    if (!member && workspace.ownerId !== req.user.id && workspace.visibility !== 'public') {
      throw new AppError('Access denied', 403);
    }

    res.json(workspace);
  } catch (error) {
    next(error);
  }
});

// Update workspace
router.put('/:id', async (req: AuthRequest, res, next) => {
  try {
    if (!req.user) {
      throw new AppError('Authentication required', 401);
    }

    // Check if user is owner
    const workspace = await db.query.workspaces.findFirst({
      where: eq(workspaces.id, req.params.id),
    });

    if (!workspace) {
      throw new AppError('Workspace not found', 404);
    }

    if (workspace.ownerId !== req.user.id) {
      throw new AppError('Only the owner can update the workspace', 403);
    }

    const [updatedWorkspace] = await db.update(workspaces)
      .set({
        ...req.body,
        updatedAt: new Date(),
      })
      .where(eq(workspaces.id, req.params.id))
      .returning();

    res.json(updatedWorkspace);
  } catch (error) {
    next(error);
  }
});

// Delete workspace
router.delete('/:id', async (req: AuthRequest, res, next) => {
  try {
    if (!req.user) {
      throw new AppError('Authentication required', 401);
    }

    const workspace = await db.query.workspaces.findFirst({
      where: eq(workspaces.id, req.params.id),
    });

    if (!workspace) {
      throw new AppError('Workspace not found', 404);
    }

    if (workspace.ownerId !== req.user.id) {
      throw new AppError('Only the owner can delete the workspace', 403);
    }

    await db.delete(workspaces).where(eq(workspaces.id, req.params.id));

    res.json({ message: 'Workspace deleted successfully' });
  } catch (error) {
    next(error);
  }
});

// Add member to workspace
router.post('/:id/members', async (req: AuthRequest, res, next) => {
  try {
    if (!req.user) {
      throw new AppError('Authentication required', 401);
    }

    const { userId, role } = req.body;

    // Check if user is owner or editor
    const workspace = await db.query.workspaces.findFirst({
      where: eq(workspaces.id, req.params.id),
    });

    if (!workspace) {
      throw new AppError('Workspace not found', 404);
    }

    const requesterMember = await db.query.workspaceMembers.findFirst({
      where: and(
        eq(workspaceMembers.workspaceId, req.params.id),
        eq(workspaceMembers.userId, req.user.id)
      ),
    });

    if (!requesterMember || (requesterMember.role !== 'owner' && requesterMember.role !== 'editor')) {
      throw new AppError('Insufficient permissions', 403);
    }

    const [newMember] = await db.insert(workspaceMembers).values({
      workspaceId: req.params.id,
      userId,
      role: role || 'viewer',
    }).returning();

    res.status(201).json(newMember);
  } catch (error) {
    next(error);
  }
});

// Remove member from workspace
router.delete('/:id/members/:userId', async (req: AuthRequest, res, next) => {
  try {
    if (!req.user) {
      throw new AppError('Authentication required', 401);
    }

    const workspace = await db.query.workspaces.findFirst({
      where: eq(workspaces.id, req.params.id),
    });

    if (!workspace) {
      throw new AppError('Workspace not found', 404);
    }

    if (workspace.ownerId !== req.user.id) {
      throw new AppError('Only the owner can remove members', 403);
    }

    await db.delete(workspaceMembers).where(
      and(
        eq(workspaceMembers.workspaceId, req.params.id),
        eq(workspaceMembers.userId, req.params.userId)
      )
    );

    res.json({ message: 'Member removed successfully' });
  } catch (error) {
    next(error);
  }
});

export default router;
