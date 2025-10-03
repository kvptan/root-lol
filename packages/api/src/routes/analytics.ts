import { Router, Request, Response } from 'express';
import { prisma } from '../index';
import { authenticate } from '../middleware/auth';

const router = Router();

// Track profile view
router.post('/view/:username', async (req: Request, res: Response) => {
  try {
    const { username } = req.params;
    const { referrer, country, device, browser } = req.body;

    const user = await prisma.user.findUnique({
      where: { username },
    });

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    // Increment total views
    await prisma.user.update({
      where: { id: user.id },
      data: { views: { increment: 1 } },
    });

    // Create analytics entry
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const analytics = await prisma.analytics.findFirst({
      where: {
        userId: user.id,
        date: today,
      },
    });

    if (analytics) {
      await prisma.analytics.update({
        where: { id: analytics.id },
        data: {
          views: { increment: 1 },
          visitors: { increment: 1 },
        },
      });
    } else {
      await prisma.analytics.create({
        data: {
          userId: user.id,
          date: today,
          views: 1,
          visitors: 1,
          referrer,
          country,
          device,
          browser,
        },
      });
    }

    res.json({ success: true });
  } catch (error) {
    console.error('Analytics error:', error);
    res.status(500).json({ error: 'Failed to track view' });
  }
});

// Get user analytics (authenticated)
router.get('/me', authenticate, async (req: any, res: Response) => {
  try {
    const analytics = await prisma.analytics.findMany({
      where: { userId: req.user.id },
      orderBy: { date: 'desc' },
      take: 30, // Last 30 days
    });

    const user = await prisma.user.findUnique({
      where: { id: req.user.id },
      select: { views: true },
    });

    res.json({
      totalViews: user?.views || 0,
      dailyStats: analytics,
    });
  } catch (error) {
    console.error('Get analytics error:', error);
    res.status(500).json({ error: 'Failed to get analytics' });
  }
});

export default router;