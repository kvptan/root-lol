import { Router, Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import { prisma } from '../index';

const router = Router();

// Kullanıcı profilini getir (username ile)
router.get('/:username', async (req: Request, res: Response) => {
  try {
    const { username } = req.params;

    const user = await prisma.user.findUnique({
      where: { username },
      include: {
        profile: true,
        socials: {
          where: { visible: true },
          orderBy: { order: 'asc' },
        },
        commands: {
          where: { visible: true },
          orderBy: { order: 'asc' },
        },
      },
    });

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    res.json({ user });
  } catch (error) {
    console.error('Error fetching user:', error);
    res.status(500).json({ error: 'Failed to fetch user' });
  }
});

// Profil güncelle
router.put('/profile', async (req: Request, res: Response) => {
  try {
    const token = req.headers.authorization?.replace('Bearer ', '');

    if (!token) {
      return res.status(401).json({ error: 'No token provided' });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET!) as { userId: string };

    console.log('📥 Received profile update request for user:', decoded.userId);
    console.log('📦 Request body keys:', Object.keys(req.body));

    const {
      title,
      bio,
      welcomeMessage,
      primaryColor,
      secondaryColor,
      backgroundColor,
      accentColor,
      nameEffect,
      cursorEffect,
      particleEffect,
      nameParticles,
      avatarEffect,
      layout,
      embedMusic,
      prompt,
      asciiArt,
      theme,
      profileBoxBg,
      profileBoxOpacity,
      profileBoxBlur,
      profileBoxRadius,
      badges,
      backgroundImage,
      backgroundVideo,
      customCursor,
      backgroundMusic,
      socials,
      commands,
    } = req.body;

    console.log('✅ Extracted data:', {
      title,
      primaryColor,
      nameEffect,
      badges: typeof badges,
      socialsCount: socials?.length || 0,
      commandsCount: commands?.length || 0
    });

    // User'ı güncelle
    console.log('🔄 Updating user...');
    await prisma.user.update({
      where: { id: decoded.userId },
      data: {
        title: title || null,
        bio: bio || null,
        theme: theme || null,
      },
    });
    console.log('✅ User updated');

    // Profile'ı güncelle veya oluştur
    console.log('🔄 Upserting profile...');
    const profileData = {
      welcomeMessage: welcomeMessage || null,
      primaryColor: primaryColor || '#00ff00',
      secondaryColor: secondaryColor || '#00aa00',
      backgroundColor: backgroundColor || '#0a0a0a',
      accentColor: accentColor || null,
      nameEffect: nameEffect || 'none',
      cursorEffect: cursorEffect || 'none',
      particleEffect: particleEffect || 'none',
      nameParticles: nameParticles || null,
      avatarEffect: avatarEffect || null,
      layout: layout || 'classic',
      embedMusic: embedMusic || null,
      prompt: prompt || 'root@user:~$',
      asciiArt: asciiArt || null,
      profileBoxBg: profileBoxBg || null,
      profileBoxOpacity: profileBoxOpacity ?? 90,
      profileBoxBlur: profileBoxBlur ?? 10,
      profileBoxRadius: profileBoxRadius ?? 20,
      badges: badges || null,
      backgroundImage: backgroundImage || null,
      backgroundVideo: backgroundVideo || null,
      customCursor: customCursor || null,
      backgroundMusic: backgroundMusic || null,
    };

    console.log('📝 Profile data to save:', profileData);

    await prisma.profile.upsert({
      where: { userId: decoded.userId },
      create: {
        userId: decoded.userId,
        ...profileData,
      },
      update: profileData,
    });
    console.log('✅ Profile upserted');

    // Socials güncelle
    if (socials && Array.isArray(socials)) {
      console.log('🔄 Updating socials...');
      await prisma.social.deleteMany({
        where: { userId: decoded.userId },
      });

      if (socials.length > 0) {
        const validSocials = socials.filter(s => s.platform && s.url);
        if (validSocials.length > 0) {
          await prisma.social.createMany({
            data: validSocials.map((social: any, index: number) => ({
              userId: decoded.userId,
              platform: social.platform,
              username: social.username || '',
              url: social.url,
              visible: social.visible !== false,
              order: index,
            })),
          });
        }
      }
      console.log('✅ Socials updated');
    }

    // Commands güncelle
    if (commands && Array.isArray(commands)) {
      console.log('🔄 Updating commands...');
      await prisma.command.deleteMany({
        where: { 
          userId: decoded.userId,
          isDefault: false,
        },
      });

      const customCommands = commands.filter((cmd: any) => !cmd.isDefault && cmd.command && cmd.response);
      if (customCommands.length > 0) {
        await prisma.command.createMany({
          data: customCommands.map((cmd: any, index: number) => ({
            userId: decoded.userId,
            command: cmd.command,
            description: cmd.description || '',
            response: cmd.response,
            visible: cmd.visible !== false,
            isDefault: false,
            order: index + 100,
          })),
        });
      }
      console.log('✅ Commands updated');
    }

    // Güncellenmiş kullanıcıyı getir
    console.log('🔄 Fetching updated user...');
    const updatedUser = await prisma.user.findUnique({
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
    console.log('✅ User fetched successfully');

    console.log('🎉 Profile update complete!');
    res.json({ success: true, user: updatedUser });
  } catch (error) {
    console.error('❌ Error updating profile:', error);
    console.error('Error stack:', (error as Error).stack);
    res.status(500).json({ 
      error: 'Failed to update profile',
      message: (error as Error).message 
    });
  }
});

// View counter
router.post('/:username/view', async (req: Request, res: Response) => {
  try {
    const { username } = req.params;

    const user = await prisma.user.findUnique({
      where: { username },
      include: { profile: true },
    });

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    // Increment view count
    await prisma.profile.update({
      where: { userId: user.id },
      data: {
        viewCount: {
          increment: 1,
        },
      },
    });

    res.json({ success: true });
  } catch (error) {
    console.error('View count error:', error);
    res.status(500).json({ error: 'Failed to increment view count' });
  }
});
export default router;