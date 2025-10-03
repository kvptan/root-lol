import { Router, Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import { prisma } from '../index';

const router = Router();

// Middleware: Admin kontrolü
const requireAdmin = async (req: Request, res: Response, next: any) => {
  try {
    const token = req.headers.authorization?.replace('Bearer ', '');
    if (!token) {
      return res.status(401).json({ error: 'No token provided' });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET!) as { userId: string };
    const user = await prisma.user.findUnique({ where: { id: decoded.userId } });

    if (!user || !user.isAdmin) {
      return res.status(403).json({ error: 'Admin access required' });
    }

    next();
  } catch (error) {
    res.status(401).json({ error: 'Invalid token' });
  }
};

// Tüm kullanıcıları getir
router.get('/users', requireAdmin, async (req: Request, res: Response) => {
  try {
    const users = await prisma.user.findMany({
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        username: true,
        email: true,
        discordTag: true,
        avatar: true,
        isPremium: true,
        isAdmin: true,
        views: true,
        createdAt: true,
      },
    });

    res.json({ users });
  } catch (error) {
    console.error('Error fetching users:', error);
    res.status(500).json({ error: 'Failed to fetch users' });
  }
});

// İstatistikler
router.get('/stats', requireAdmin, async (req: Request, res: Response) => {
  try {
    const totalUsers = await prisma.user.count();
    const premiumUsers = await prisma.user.count({ where: { isPremium: true } });
    const totalViews = await prisma.user.aggregate({ _sum: { views: true } });

    res.json({
      stats: {
        totalUsers,
        premiumUsers,
        totalViews: totalViews._sum.views || 0,
      },
    });
  } catch (error) {
    console.error('Error fetching stats:', error);
    res.status(500).json({ error: 'Failed to fetch stats' });
  }
});

// Premium durumunu değiştir
router.post('/toggle-premium', requireAdmin, async (req: Request, res: Response) => {
  try {
    const { userId, isPremium } = req.body;

    await prisma.user.update({
      where: { id: userId },
      data: { 
        isPremium,
        premiumUntil: isPremium ? new Date(Date.now() + 365 * 24 * 60 * 60 * 1000) : null, // 1 yıl
      },
    });

    res.json({ success: true });
  } catch (error) {
    console.error('Error toggling premium:', error);
    res.status(500).json({ error: 'Failed to toggle premium' });
  }
});

// Admin durumunu değiştir
router.post('/toggle-admin', requireAdmin, async (req: Request, res: Response) => {
  try {
    const { userId, isAdmin } = req.body;

    await prisma.user.update({
      where: { id: userId },
      data: { isAdmin },
    });

    res.json({ success: true });
  } catch (error) {
    console.error('Error toggling admin:', error);
    res.status(500).json({ error: 'Failed to toggle admin' });
  }
});

// Kullanıcı sil
router.delete('/users/:userId', requireAdmin, async (req: Request, res: Response) => {
  try {
    const { userId } = req.params;

    await prisma.user.delete({ where: { id: userId } });

    res.json({ success: true });
  } catch (error) {
    console.error('Error deleting user:', error);
    res.status(500).json({ error: 'Failed to delete user' });
  }
});

export default router;