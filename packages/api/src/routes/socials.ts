import { Router, Request, Response } from 'express';
import { prisma, redis } from '../index';
import { authenticate } from '../middleware/auth';

const router = Router();

// Get user socials
router.get('/user/:userId', async (req: Request, res: Response) => {
  try {
    const { userId } = req.params;

    const socials = await prisma.social.findMany({
      where: { userId, visible: true },
      orderBy: { order: 'asc' },
    });

    res.json(socials);
  } catch (error) {
    console.error('Get socials error:', error);
    res.status(500).json({ error: 'Failed to get socials' });
  }
});

// Create social link
router.post('/', authenticate, async (req: any, res: Response) => {
  try {
    const { platform, username, url, icon } = req.body;

    if (!platform || !url) {
      return res.status(400).json({ error: 'Platform and URL are required' });
    }

    // Get max order
    const maxOrder = await prisma.social.findFirst({
      where: { userId: req.user.id },
      orderBy: { order: 'desc' },
      select: { order: true },
    });

    const social = await prisma.social.create({
      data: {
        userId: req.user.id,
        platform,
        username: username || '',
        url,
        icon,
        order: (maxOrder?.order || 0) + 1,
      },
    });

    // Clear cache
    const user = await prisma.user.findUnique({ where: { id: req.user.id } });
    if (user) {
      await redis.del(`profile:${user.username}`);
    }

    res.json(social);
  } catch (error) {
    console.error('Create social error:', error);
    res.status(500).json({ error: 'Failed to create social link' });
  }
});

// Update social link
router.patch('/:id', authenticate, async (req: any, res: Response) => {
  try {
    const { id } = req.params;
    const { platform, username, url, icon, visible, order } = req.body;

    // Check ownership
    const existing = await prisma.social.findUnique({
      where: { id },
    });

    if (!existing || existing.userId !== req.user.id) {
      return res.status(403).json({ error: 'Not authorized' });
    }

    const social = await prisma.social.update({
      where: { id },
      data: {
        platform,
        username,
        url,
        icon,
        visible,
        order,
      },
    });

    // Clear cache
    const user = await prisma.user.findUnique({ where: { id: req.user.id } });
    if (user) {
      await redis.del(`profile:${user.username}`);
    }

    res.json(social);
  } catch (error) {
    console.error('Update social error:', error);
    res.status(500).json({ error: 'Failed to update social link' });
  }
});

// Delete social link
router.delete('/:id', authenticate, async (req: any, res: Response) => {
  try {
    const { id } = req.params;

    // Check ownership
    const existing = await prisma.social.findUnique({
      where: { id },
    });

    if (!existing || existing.userId !== req.user.id) {
      return res.status(403).json({ error: 'Not authorized' });
    }

    await prisma.social.delete({
      where: { id },
    });

    // Clear cache
    const user = await prisma.user.findUnique({ where: { id: req.user.id } });
    if (user) {
      await redis.del(`profile:${user.username}`);
    }

    res.json({ success: true });
  } catch (error) {
    console.error('Delete social error:', error);
    res.status(500).json({ error: 'Failed to delete social link' });
  }
});

export default router;