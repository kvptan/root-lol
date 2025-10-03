import { Router, Request, Response } from 'express';
import { prisma, redis } from '../index';
import { authenticate } from '../middleware/auth';

const router = Router();

// Get user commands
router.get('/user/:userId', async (req: Request, res: Response) => {
  try {
    const { userId } = req.params;

    const commands = await prisma.command.findMany({
      where: { userId, visible: true },
      orderBy: { order: 'asc' },
    });

    res.json(commands);
  } catch (error) {
    console.error('Get commands error:', error);
    res.status(500).json({ error: 'Failed to get commands' });
  }
});

// Create command
router.post('/', authenticate, async (req: any, res: Response) => {
  try {
    const { command, description, response } = req.body;

    if (!command || !response) {
      return res.status(400).json({ error: 'Command and response are required' });
    }

    // Check if command already exists
    const existing = await prisma.command.findUnique({
      where: {
        userId_command: {
          userId: req.user.id,
          command: command.toLowerCase(),
        },
      },
    });

    if (existing) {
      return res.status(400).json({ error: 'Command already exists' });
    }

    // Get max order
    const maxOrder = await prisma.command.findFirst({
      where: { userId: req.user.id },
      orderBy: { order: 'desc' },
      select: { order: true },
    });

    const newCommand = await prisma.command.create({
      data: {
        userId: req.user.id,
        command: command.toLowerCase(),
        description,
        response,
        order: (maxOrder?.order || 0) + 1,
      },
    });

    // Clear cache
    const user = await prisma.user.findUnique({ where: { id: req.user.id } });
    if (user) {
      await redis.del(`profile:${user.username}`);
    }

    res.json(newCommand);
  } catch (error) {
    console.error('Create command error:', error);
    res.status(500).json({ error: 'Failed to create command' });
  }
});

// Update command
router.patch('/:id', authenticate, async (req: any, res: Response) => {
  try {
    const { id } = req.params;
    const { command, description, response, visible, order } = req.body;

    // Check ownership
    const existing = await prisma.command.findUnique({
      where: { id },
    });

    if (!existing || existing.userId !== req.user.id) {
      return res.status(403).json({ error: 'Not authorized' });
    }

    const updatedCommand = await prisma.command.update({
      where: { id },
      data: {
        command: command?.toLowerCase(),
        description,
        response,
        visible,
        order,
      },
    });

    // Clear cache
    const user = await prisma.user.findUnique({ where: { id: req.user.id } });
    if (user) {
      await redis.del(`profile:${user.username}`);
    }

    res.json(updatedCommand);
  } catch (error) {
    console.error('Update command error:', error);
    res.status(500).json({ error: 'Failed to update command' });
  }
});

// Delete command
router.delete('/:id', authenticate, async (req: any, res: Response) => {
  try {
    const { id } = req.params;

    // Check ownership
    const existing = await prisma.command.findUnique({
      where: { id },
    });

    if (!existing || existing.userId !== req.user.id) {
      return res.status(403).json({ error: 'Not authorized' });
    }

    if (existing.isDefault) {
      return res.status(400).json({ error: 'Cannot delete default command' });
    }

    await prisma.command.delete({
      where: { id },
    });

    // Clear cache
    const user = await prisma.user.findUnique({ where: { id: req.user.id } });
    if (user) {
      await redis.del(`profile:${user.username}`);
    }

    res.json({ success: true });
  } catch (error) {
    console.error('Delete command error:', error);
    res.status(500).json({ error: 'Failed to delete command' });
  }
});

export default router;