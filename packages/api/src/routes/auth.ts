import { Router, Request, Response } from 'express';
import axios from 'axios';
import jwt from 'jsonwebtoken';
import { prisma } from '../index';

const router = Router();

// Discord OAuth başlat
router.get('/discord', (req: Request, res: Response) => {
  const redirectUri = encodeURIComponent(process.env.DISCORD_REDIRECT_URI!);
  const scope = 'identify email';
  const discordAuthUrl = `https://discord.com/api/oauth2/authorize?client_id=${process.env.DISCORD_CLIENT_ID}&redirect_uri=${redirectUri}&response_type=code&scope=${scope}`;
  
  res.redirect(discordAuthUrl);
});

// Discord OAuth Callback
router.get('/discord/callback', async (req: Request, res: Response) => {
  try {
    const { code } = req.query;

    if (!code) {
      return res.status(400).json({ error: 'No code provided' });
    }

    // Access token al
    const tokenResponse = await axios.post(
      'https://discord.com/api/oauth2/token',
      new URLSearchParams({
        client_id: process.env.DISCORD_CLIENT_ID!,
        client_secret: process.env.DISCORD_CLIENT_SECRET!,
        grant_type: 'authorization_code',
        code: code as string,
        redirect_uri: process.env.DISCORD_REDIRECT_URI!,
      }),
      {
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
        },
      }
    );

    const { access_token } = tokenResponse.data;

    // Kullanıcı bilgilerini al
    const userResponse = await axios.get('https://discord.com/api/users/@me', {
      headers: {
        Authorization: `Bearer ${access_token}`,
      },
    });

    const discordUser = userResponse.data;

    // Avatar URL - GIF SUPPORT
    const getAvatarUrl = () => {
      if (!discordUser.avatar) {
        return `https://cdn.discordapp.com/embed/avatars/${
          discordUser.discriminator ? parseInt(discordUser.discriminator) % 5 : 0
        }.png`;
      }
      
      const format = discordUser.avatar.startsWith('a_') ? 'gif' : 'png';
      return `https://cdn.discordapp.com/avatars/${discordUser.id}/${discordUser.avatar}.${format}?size=512`;
    };

    const avatarUrl = getAvatarUrl();

    // Banner URL - GIF SUPPORT
    const bannerUrl = discordUser.banner
      ? `https://cdn.discordapp.com/banners/${discordUser.id}/${discordUser.banner}.${
          discordUser.banner.startsWith('a_') ? 'gif' : 'png'
        }?size=1024`
      : null;

    // Kullanıcı var mı kontrol et
    let user = await prisma.user.findUnique({
      where: { discordId: discordUser.id },
    });

    if (!user) {
      // Yeni kullanıcı oluştur
      const username = discordUser.username.toLowerCase().replace(/[^a-z0-9]/g, '');
      
      let finalUsername = username;
      let counter = 1;
      while (await prisma.user.findUnique({ where: { username: finalUsername } })) {
        finalUsername = `${username}${counter}`;
        counter++;
      }

      user = await prisma.user.create({
        data: {
          username: finalUsername,
          email: discordUser.email,
          discordId: discordUser.id,
          discordTag: discordUser.discriminator 
            ? `${discordUser.username}#${discordUser.discriminator}`
            : discordUser.username,
          avatar: avatarUrl,
          banner: bannerUrl,
          profile: {
            create: {},
          },
        },
      });

      // Varsayılan komutları oluştur
      await prisma.command.createMany({
        data: [
          {
            userId: user.id,
            command: 'help',
            description: 'Show all commands',
            response: 'Available commands:\n  help     → Show all commands\n  about    → About me\n  socials  → Social links\n  clear    → Clear terminal',
            isDefault: true,
            order: 0,
          },
          {
            userId: user.id,
            command: 'about',
            description: 'About me',
            response: 'Hey! Welcome to my profile. Created with root.lol ✨',
            isDefault: true,
            order: 1,
          },
          {
            userId: user.id,
            command: 'socials',
            description: 'Social links',
            response: 'Check out my social links above!',
            isDefault: true,
            order: 2,
          },
        ],
      });

      console.log(`✅ New user created: ${finalUsername} (${discordUser.id})`);
      console.log(`   Avatar: ${avatarUrl}`);
      if (bannerUrl) console.log(`   Banner: ${bannerUrl}`);
    } else {
      // Mevcut kullanıcıyı güncelle (avatar/banner değişmiş olabilir)
      user = await prisma.user.update({
        where: { id: user.id },
        data: { 
          lastLoginAt: new Date(),
          avatar: avatarUrl,
          banner: bannerUrl,
          discordTag: discordUser.discriminator 
            ? `${discordUser.username}#${discordUser.discriminator}`
            : discordUser.username,
        },
      });

      console.log(`✅ User logged in: ${user.username} (${discordUser.id})`);
      console.log(`   Avatar: ${avatarUrl}`);
    }

    // JWT token oluştur
    const token = jwt.sign(
      { userId: user.id },
      process.env.JWT_SECRET!,
      { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
    );

    // Dashboard'a yönlendir
    const dashboardUrl = process.env.NEXT_PUBLIC_DASHBOARD_URL || 'http://localhost:3001';
    res.redirect(`${dashboardUrl}/auth/callback?token=${token}`);
  } catch (error) {
    console.error('❌ Auth error:', error);
    res.status(500).json({ error: 'Authentication failed' });
  }
});

// Token doğrula
router.get('/verify', async (req: Request, res: Response) => {
  try {
    const token = req.headers.authorization?.replace('Bearer ', '');

    if (!token) {
      return res.status(401).json({ error: 'No token provided' });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET!) as {
      userId: string;
    };

    const user = await prisma.user.findUnique({
      where: { id: decoded.userId },
      include: {
        profile: true,
        socials: {
          orderBy: { order: 'asc' },
        },
        commands: {
          orderBy: { order: 'asc' },
        },
      },
    });

    if (!user) {
      return res.status(401).json({ error: 'User not found' });
    }

    res.json({ user });
  } catch (error) {
    console.error('❌ Verify error:', error);
    res.status(401).json({ error: 'Invalid token' });
  }
});

export default router;