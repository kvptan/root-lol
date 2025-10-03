'use client';

import { notFound } from 'next/navigation';
import { useEffect, useState, useRef } from 'react';

export default function UserProfile({ params }: { params: { username: string } }) {
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [terminalLines, setTerminalLines] = useState<string[]>([]);
  const [currentInput, setCurrentInput] = useState('');
  const [commandHistory, setCommandHistory] = useState<string[]>([]);
  const [historyIndex, setHistoryIndex] = useState(-1);
  const [sparkles, setSparkles] = useState<Array<{id: number; x: number; y: number}>>([]);
  const [musicPlaying, setMusicPlaying] = useState(false);
  const [volume, setVolume] = useState(50);
  const terminalEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const audioRef = useRef<HTMLAudioElement>(null);
  const sparkleId = useRef(0);
  const lastSparkle = useRef(0);

  useEffect(() => {
    fetch(`http://localhost:4000/api/users/${params.username}`)
      .then(res => res.json())
      .then(data => {
        if (data.user) {
          setUser(data.user);
          setTerminalLines([
            data.user.profile?.asciiArt || `Welcome to ${data.user.username}'s profile`,
            `Type 'help' for available commands`,
            ''
          ]);
          
          // View count artır
          fetch(`http://localhost:4000/api/users/${params.username}/view`, { method: 'POST' }).catch(() => {});
        }
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [params.username]);

  useEffect(() => {
    terminalEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [terminalLines]);

  useEffect(() => {
    if (!user?.profile?.cursorEffect || user.profile.cursorEffect !== 'sparkle') return;

    const handleMouseMove = (e: MouseEvent) => {
      const now = Date.now();
      if (now - lastSparkle.current < 60) return;
      
      lastSparkle.current = now;
      const id = sparkleId.current++;
      const s = { id, x: e.clientX, y: e.clientY };
      
      setSparkles(prev => [...prev.slice(-10), s]);
      setTimeout(() => setSparkles(prev => prev.filter(x => x.id !== id)), 500);
    };

    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, [user]);

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = volume / 100;
    }
  }, [volume]);

  const handleCommand = (cmd: string) => {
    const trimmedCmd = cmd.trim().toLowerCase();
    setCommandHistory([...commandHistory, cmd]);
    setHistoryIndex(-1);
    
    const newLines = [...terminalLines, `${user.profile?.prompt || '❯'} ${cmd}`];
    
    if (trimmedCmd === 'help') {
      newLines.push('');
      newLines.push('╔═══════════════════════════════╗');
      newLines.push('║      AVAILABLE COMMANDS       ║');
      newLines.push('╚═══════════════════════════════╝');
      newLines.push('');
      newLines.push('  help      → Show this menu');
      newLines.push('  about     → About me');
      newLines.push('  socials   → My social links');
      newLines.push('  music     → Toggle music');
      newLines.push('  clear     → Clear terminal');
      
      if (user.commands?.length > 0) {
        newLines.push('');
        newLines.push('  Custom Commands:');
        user.commands.filter((c: any) => !c.isDefault).forEach((c: any) => {
          newLines.push(`  ${c.command.padEnd(9)} → ${c.description}`);
        });
      }
    } else if (trimmedCmd === 'clear') {
      setTerminalLines([]);
      setCurrentInput('');
      return;
    } else if (trimmedCmd === 'about') {
      newLines.push('');
      if (user.title) newLines.push(`📌 ${user.title}`);
      if (user.bio) newLines.push(`📝 ${user.bio}`);
      if (user.profile?.welcomeMessage) newLines.push(`💬 ${user.profile.welcomeMessage}`);
      if (user.location) newLines.push(`📍 ${user.location}`);
    } else if (trimmedCmd === 'socials') {
      newLines.push('');
      if (user.socials?.length > 0) {
        user.socials.forEach((s: any) => {
          newLines.push(`  🔗 ${s.platform.padEnd(12)} → ${s.url}`);
        });
      } else {
        newLines.push('  No social links available');
      }
    } else if (trimmedCmd === 'music') {
      if (audioRef.current) {
        if (musicPlaying) {
          audioRef.current.pause();
          newLines.push('');
          newLines.push('🎵 Music paused');
        } else {
          audioRef.current.play();
          newLines.push('');
          newLines.push('🎵 Music playing');
        }
        setMusicPlaying(!musicPlaying);
      } else {
        newLines.push('');
        newLines.push('❌ No music available');
      }
    } else {
      const customCmd = user.commands?.find((c: any) => c.command.toLowerCase() === trimmedCmd);
      if (customCmd) {
        newLines.push('');
        newLines.push(customCmd.response);
      } else {
        newLines.push('');
        newLines.push(`❌ Command not found: ${cmd}`);
        newLines.push(`💡 Type 'help' for available commands`);
      }
    }
    
    newLines.push('');
    setTerminalLines(newLines);
    setCurrentInput('');
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      if (currentInput.trim()) handleCommand(currentInput);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (commandHistory.length > 0) {
        const idx = historyIndex === -1 ? commandHistory.length - 1 : Math.max(0, historyIndex - 1);
        setHistoryIndex(idx);
        setCurrentInput(commandHistory[idx]);
      }
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (historyIndex !== -1) {
        const idx = historyIndex + 1;
        if (idx >= commandHistory.length) {
          setHistoryIndex(-1);
          setCurrentInput('');
        } else {
          setHistoryIndex(idx);
          setCurrentInput(commandHistory[idx]);
        }
      }
    }
  };

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh', background: '#000' }}>
        <div style={{ textAlign: 'center', fontFamily: 'monospace', color: '#0f0' }}>
          <div style={{ fontSize: '50px', marginBottom: '20px', animation: 'spin 1s linear infinite' }}>⚡</div>
          <div style={{ fontSize: '14px', letterSpacing: '4px', fontWeight: 700 }}>LOADING</div>
        </div>
        <style jsx>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
      </div>
    );
  }

  if (!user) notFound();

  const p = user.profile || {};
  const primary = p.primaryColor || '#00ff00';
  const secondary = p.secondaryColor || '#00aa00';
  const bg = p.backgroundColor || '#000000';
  const nameEffect = p.nameEffect || 'none';
  const particleEffect = p.particleEffect || 'none';
  const avatarEffect = p.avatarEffect || 'none';
  const cursorEffect = p.cursorEffect || 'none';
  const badges = p.badges ? (typeof p.badges === 'string' ? JSON.parse(p.badges) : p.badges) : [];
  const fontFamily = p.fontFamily || 'Inter';

  const badgeCfg: any = {
    'vip': { emoji: '⭐', text: 'VIP Member', bg: 'linear-gradient(135deg, #FFD700, #FFA500)' },
    'verified': { emoji: '✓', text: 'Verified', bg: 'linear-gradient(135deg, #1DA1F2, #0E76A8)' },
    'developer': { emoji: '💻', text: 'Developer', bg: 'linear-gradient(135deg, #A855F7, #7C3AED)' },
    'supporter': { emoji: '💎', text: 'Supporter', bg: 'linear-gradient(135deg, #10B981, #059669)' },
    'early': { emoji: '🚀', text: 'Early Adopter', bg: 'linear-gradient(135deg, #F59E0B, #D97706)' },
    'partner': { emoji: '🤝', text: 'Partner', bg: 'linear-gradient(135deg, #EC4899, #DB2777)' },
    'og': { emoji: '👑', text: 'OG Member', bg: 'linear-gradient(135deg, #EF4444, #DC2626)' },
    'staff': { emoji: '🛡️', text: 'Staff', bg: 'linear-gradient(135deg, #8B5CF6, #7C3AED)' }
  };

  return (
    <>
      <style jsx global>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800;900&family=JetBrains+Mono:wght@400;500;600;700;800&family=Fira+Code:wght@400;500;600;700&family=Space+Mono:wght@400;700&display=swap');
        
        * { margin: 0; padding: 0; box-sizing: border-box; }
        html, body { width: 100%; height: 100%; overflow-x: hidden; }
        
        body { 
          background: ${bg};
          color: ${primary};
          font-family: '${fontFamily}', -apple-system, sans-serif;
          ${p.customCursor ? `cursor: url(${p.customCursor}) 16 16, pointer;` : ''}
        }

        /* Background Image */
        ${p.backgroundImage ? `
          body::before {
            content: '';
            position: fixed;
            inset: 0;
            background: url('${p.backgroundImage}') center/cover fixed;
            filter: blur(${p.profileBoxBlur || 8}px) brightness(0.4);
            z-index: -1;
          }
        ` : ''}

        /* Background Video */
        ${p.backgroundVideo ? `
          .bg-video {
            position: fixed;
            inset: 0;
            width: 100%;
            height: 100%;
            object-fit: cover;
            z-index: -2;
            filter: blur(8px) brightness(0.4);
          }
        ` : ''}

        ::selection { background: ${primary}50; color: #fff; }
        ::-webkit-scrollbar { width: 8px; }
        ::-webkit-scrollbar-track { background: #000; }
        ::-webkit-scrollbar-thumb { background: ${primary}; border-radius: 4px; }
        ::-webkit-scrollbar-thumb:hover { background: ${secondary}; }

        /* Sparkle */
        .sparkle {
          position: fixed;
          width: ${p.cursorSize ? p.cursorSize / 6 : 5}px;
          height: ${p.cursorSize ? p.cursorSize / 6 : 5}px;
          background: ${primary};
          border-radius: 50%;
          box-shadow: 0 0 10px ${primary};
          animation: sparkle-fade 0.5s ease-out forwards;
          pointer-events: none;
          z-index: 9999;
        }
        @keyframes sparkle-fade {
          to { opacity: 0; transform: scale(0); }
        }

        /* Scanline Effect */
        ${p.scanlineEffect ? `
          body::after {
            content: '';
            position: fixed;
            inset: 0;
            background: repeating-linear-gradient(
              0deg,
              rgba(0, 0, 0, 0.15),
              rgba(0, 0, 0, 0.15) 1px,
              transparent 1px,
              transparent 2px
            );
            pointer-events: none;
            z-index: 9998;
          }
        ` : ''}

        /* Avatar Effects */
        ${avatarEffect === 'rotating-border' ? `
          .avatar::before {
            content: '';
            position: absolute;
            inset: -4px;
            background: conic-gradient(${primary}, ${secondary}, ${primary});
            border-radius: 50%;
            animation: rotate 3s linear infinite;
            z-index: -1;
          }
          @keyframes rotate { to { transform: rotate(360deg); } }
        ` : ''}

        ${avatarEffect === 'pulse' ? `
          .avatar { animation: pulse 2s ease infinite; }
          @keyframes pulse { 0%, 100% { transform: scale(1); } 50% { transform: scale(1.05); } }
        ` : ''}

        ${avatarEffect === 'electric-border' ? `
          .avatar::before {
            content: '';
            position: absolute;
            inset: -5px;
            background: ${primary};
            border-radius: 50%;
            filter: blur(${p.avatarBorderGlow ? 10 : 5}px);
            animation: electric 1.5s ease infinite;
            z-index: -1;
          }
          @keyframes electric { 0%, 100% { opacity: 0.5; } 50% { opacity: 1; } }
        ` : ''}

        ${avatarEffect === 'shake' ? `
          .avatar { animation: shake 0.5s ease infinite; }
          @keyframes shake { 
            0%, 100% { transform: translateX(0); } 
            25% { transform: translateX(-3px); }
            75% { transform: translateX(3px); }
          }
        ` : ''}

        ${avatarEffect === 'bounce' ? `
          .avatar { animation: bounce 2s ease infinite; }
          @keyframes bounce { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(-10px); } }
        ` : ''}

        /* Name Effects */
        ${nameEffect === 'glow' ? `
          .username {
            animation: glow 2s ease infinite;
            ${p.glowEffect ? `filter: drop-shadow(0 0 20px ${primary});` : ''}
          }
          @keyframes glow {
            0%, 100% { text-shadow: 0 0 10px ${primary}, 0 0 20px ${primary}; }
            50% { text-shadow: 0 0 20px ${primary}, 0 0 40px ${primary}, 0 0 60px ${primary}; }
          }
        ` : ''}

        ${nameEffect === 'rainbow' ? `
          .username {
            background: linear-gradient(90deg, #f00, #ff0, #0f0, #0ff, #00f, #f0f, #f00);
            background-size: 200% 100%;
            -webkit-background-clip: text;
            -webkit-text-fill-color: transparent;
            animation: rainbow 3s linear infinite;
          }
          @keyframes rainbow { to { background-position: 200% 0; } }
        ` : ''}

        ${nameEffect === 'glitch' ? `
          .username {
            position: relative;
          }
          .username::before,
          .username::after {
            content: attr(data-text);
            position: absolute;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
          }
          .username::before {
            left: 2px;
            text-shadow: -2px 0 #f0f;
            clip: rect(0, 900px, 0, 0);
            animation: glitch-1 3s infinite;
          }
          .username::after {
            left: -2px;
            text-shadow: 2px 0 #0ff;
            clip: rect(0, 900px, 0, 0);
            animation: glitch-2 3s infinite;
          }
          @keyframes glitch-1 {
            ${Array.from({length: 20}, (_, i) => `${i*5}%{clip:rect(${Math.random()*100}px,9999px,${Math.random()*100}px,0)}`).join('')}
          }
          @keyframes glitch-2 {
            ${Array.from({length: 20}, (_, i) => `${i*5}%{clip:rect(${Math.random()*100}px,9999px,${Math.random()*100}px,0)}`).join('')}
          }
        ` : ''}

        ${nameEffect === 'typing' ? `
          .username-wrapper {
            position: relative;
            display: inline-block;
          }
          .username-wrapper::after {
            content: '';
            position: absolute;
            right: -3px;
            top: 0;
            bottom: 0;
            width: 3px;
            background: ${primary};
            animation: blink 0.7s step-end infinite;
          }
          @keyframes blink {
            50% { opacity: 0; }
          }
        ` : ''}

        ${nameEffect === 'wave' ? `
          .username {
            animation: wave 2s ease infinite;
          }
          @keyframes wave {
            0%, 100% { transform: translateY(0); }
            50% { transform: translateY(-8px); }
          }
        ` : ''}

        ${nameEffect === 'matrix' ? `
          .username {
            animation: matrix-flicker 0.1s infinite;
          }
          @keyframes matrix-flicker {
            0%, 100% { opacity: 1; }
            50% { opacity: 0.9; }
          }
        ` : ''}

        /* Background Particles */
        ${particleEffect === 'matrix' ? `
          .particle {
            position: fixed;
            color: ${primary};
            font: 700 14px monospace;
            animation: fall linear infinite;
            text-shadow: 0 0 5px ${primary};
            opacity: 0.7;
          }
          @keyframes fall {
            0% { transform: translateY(-10%); opacity: 0; }
            10% { opacity: 0.7; }
            90% { opacity: 0.7; }
            100% { transform: translateY(110vh); opacity: 0; }
          }
        ` : ''}

        ${particleEffect === 'stars' ? `
          .particle {
            position: fixed;
            width: 2px;
            height: 2px;
            background: ${primary};
            border-radius: 50%;
            box-shadow: 0 0 5px ${primary};
            animation: twinkle 3s ease infinite;
          }
          @keyframes twinkle {
            0%, 100% { opacity: 0.2; transform: scale(1); }
            50% { opacity: 1; transform: scale(1.5); }
          }
        ` : ''}

        ${particleEffect === 'snow' ? `
          .particle {
            position: fixed;
            color: #fff;
            font-size: 16px;
            text-shadow: 0 0 5px #fff;
            animation: snow-fall linear infinite;
          }
          @keyframes snow-fall {
            to { transform: translateY(110vh) translateX(50px); }
          }
        ` : ''}

        ${particleEffect === 'rain' ? `
          .particle {
            position: fixed;
            width: 1px;
            height: 20px;
            background: linear-gradient(transparent, ${primary}70);
            animation: rain-fall linear infinite;
          }
          @keyframes rain-fall {
            to { transform: translateY(110vh); }
          }
        ` : ''}

        ${particleEffect === 'hearts' ? `
          .particle {
            position: fixed;
            color: #f49;
            font-size: 20px;
            text-shadow: 0 0 10px #f49;
            animation: hearts-rise linear infinite;
          }
          @keyframes hearts-rise {
            0% { transform: translateY(110vh) rotate(0deg); opacity: 1; }
            100% { transform: translateY(-10vh) rotate(180deg); opacity: 0; }
          }
        ` : ''}

        ${particleEffect === 'confetti' ? `
          .particle {
            position: fixed;
            width: 8px;
            height: 8px;
            animation: confetti-fall linear infinite;
          }
          @keyframes confetti-fall {
            to { transform: translateY(110vh) rotate(720deg); }
          }
        ` : ''}

        /* Badge */
        .badge {
          width: 26px;
          height: 26px;
          border-radius: 50%;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          font-size: 13px;
          cursor: pointer;
          transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
          box-shadow: 0 2px 8px rgba(0,0,0,0.4);
          position: relative;
        }
        .badge:hover {
          transform: scale(1.2) translateY(-2px);
        }
        .badge-tip {
          position: absolute;
          bottom: calc(100% + 8px);
          left: 50%;
          transform: translateX(-50%) translateY(5px);
          background: rgba(0,0,0,0.95);
          color: #fff;
          padding: 6px 12px;
          border-radius: 6px;
          font-size: 11px;
          font-weight: 600;
          white-space: nowrap;
          opacity: 0;
          pointer-events: none;
          transition: all 0.2s;
          backdrop-filter: blur(10px);
          border: 1px solid rgba(255,255,255,0.1);
          z-index: 1000;
        }
        .badge-tip::after {
          content: '';
          position: absolute;
          top: 100%;
          left: 50%;
          transform: translateX(-50%);
          border: 5px solid transparent;
          border-top-color: rgba(0,0,0,0.95);
        }
        .badge:hover .badge-tip {
          opacity: 1;
          transform: translateX(-50%) translateY(0);
        }

        /* Social */
        .social {
          display: inline-flex;
          align-items: center;
          gap: 10px;
          padding: 12px 24px;
          margin: 6px;
          background: rgba(255,255,255,0.03);
          border: 1px solid rgba(255,255,255,0.1);
          border-radius: 12px;
          color: ${primary};
          text-decoration: none;
          font-size: 14px;
          font-weight: 600;
          transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
          position: relative;
          overflow: hidden;
        }
        .social::before {
          content: '';
          position: absolute;
          inset: 0;
          background: linear-gradient(135deg, ${primary}20, transparent);
          opacity: 0;
          transition: opacity 0.3s;
        }
        .social:hover {
          background: rgba(255,255,255,0.06);
          border-color: ${primary}60;
          transform: translateY(-3px);
          box-shadow: 0 8px 20px ${primary}20;
        }
        .social:hover::before {
          opacity: 1;
        }

        /* Music Controls */
        .music-control {
          position: fixed;
          bottom: 20px;
          right: 20px;
          background: ${p.profileBoxBg || 'rgba(15, 15, 15, 0.85)'};
          backdrop-filter: blur(10px);
          border: 1px solid rgba(255,255,255,0.1);
          border-radius: 12px;
          padding: 12px 16px;
          display: flex;
          align-items: center;
          gap: 12px;
          z-index: 1000;
        }
        .music-btn {
          width: 32px;
          height: 32px;
          border-radius: 50%;
          background: ${primary};
          border: none;
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
          transition: transform 0.2s;
        }
        .music-btn:hover {
          transform: scale(1.1);
        }
        .volume-slider {
          width: 80px;
          height: 4px;
          background: rgba(255,255,255,0.2);
          border-radius: 2px;
          overflow: hidden;
          cursor: pointer;
        }

        @media (max-width: 768px) {
          .username { font-size: 36px !important; }
          .social { width: calc(100% - 12px); }
          .music-control { bottom: 10px; right: 10px; }
        }

        /* Custom CSS */
        ${p.customCss || ''}
      `}</style>

      {/* Background Video */}
      {p.backgroundVideo && (
        <video className="bg-video" autoPlay loop muted playsInline>
          <source src={p.backgroundVideo} type="video/mp4" />
        </video>
      )}

      {/* Background Music */}
      {(p.backgroundMusic || p.embedMusic) && (
        <audio 
          ref={audioRef} 
          src={p.backgroundMusic || p.embedMusic} 
          loop 
          autoPlay={p.autoplayMusic}
        />
      )}

      {/* Sparkles */}
      {sparkles.map(s => (
        <div key={s.id} className="sparkle" style={{ left: s.x, top: s.y }} />
      ))}

      {/* Background Particles */}
      {particleEffect !== 'none' && (
        <div style={{ position: 'fixed', inset: 0, pointerEvents: 'none' }}>
          {Array.from({ length: 25 }).map((_, i) => (
            <div
              key={i}
              className="particle"
              style={{
                left: `${Math.random() * 100}%`,
                top: particleEffect === 'hearts' ? '110%' : `${-Math.random() * 20}%`,
                animationDelay: `${Math.random() * 5}s`,
                animationDuration: `${10 + Math.random() * 10}s`,
                ...(particleEffect === 'confetti' && {
                  background: ['#f00', '#0f0', '#00f', '#ff0', '#f0f', '#0ff'][Math.floor(Math.random() * 6)]
                })
              }}
            >
              {particleEffect === 'matrix' ? String.fromCharCode(0x30A0 + Math.random() * 96) :
               particleEffect === 'snow' ? '❄' :
               particleEffect === 'hearts' ? '❤' : ''}
            </div>
          ))}
        </div>
      )}

      {/* Main */}
      <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '60px 20px' }}>
        <div style={{ maxWidth: '850px', width: '100%' }}>
          
          {/* Header */}
          <div style={{ textAlign: 'center', marginBottom: '40px' }}>
            
            {/* Avatar */}
            {user.avatar && (
              <div className="avatar" style={{ position: 'relative', display: 'inline-block', marginBottom: '20px' }}>
                <img
                  src={user.avatar}
                  alt={user.username}
                  style={{
                    width: '130px',
                    height: '130px',
                    borderRadius: '50%',
                    border: `4px solid ${primary}`,
                    objectFit: 'cover',
                    display: 'block'
                  }}
                />
                {p.showDiscordStatus && (
                  <div style={{
                    position: 'absolute',
                    bottom: 2,
                    right: 2,
                    width: 26,
                    height: 26,
                    background: 'linear-gradient(135deg, #10B981, #059669)',
                    border: `4px solid ${bg}`,
                    borderRadius: '50%',
                    boxShadow: '0 0 15px #10B981'
                  }} />
                )}
              </div>
            )}
            
            {/* Name & Badges */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '12px', marginBottom: '14px', flexWrap: 'wrap' }}>
              <div className={nameEffect === 'typing' ? 'username-wrapper' : ''} style={{ 
                background: p.nameContainerBg || 'transparent',
                padding: p.nameContainerBg ? '8px 20px' : '0',
                borderRadius: p.nameContainerBg ? '12px' : '0',
                ...(p.nameContainerGlow && { boxShadow: `0 0 20px ${primary}40` })
              }}>
                <h1 
                  className="username"
                  data-text={user.username}
                  style={{ 
                    fontSize: '50px', 
                    fontWeight: 900,
                    margin: 0,
                    color: primary,
                    display: 'inline-block',
                    letterSpacing: '-0.5px'
                  }}
                >
                  {user.username}
                </h1>
              </div>
              
              {badges.length > 0 && (
                <div style={{ display: 'flex', gap: '6px', alignItems: 'center' }}>
                  {badges.map((b: any, i: number) => {
                    const cfg = badgeCfg[b.type] || { emoji: '🏅', text: b.type, bg: primary };
                    return (
                      <div key={i} className="badge" style={{ background: cfg.bg }}>
                        <span>{cfg.emoji}</span>
                        <div className="badge-tip">{cfg.text}</div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
            
            {/* Status */}
            {(p.statusText || p.statusEmoji) && (
              <div style={{ 
                display: 'inline-flex', 
                alignItems: 'center', 
                gap: '6px',
                background: 'rgba(255,255,255,0.05)',
                padding: '6px 14px',
                borderRadius: '20px',
                marginBottom: '10px',
                fontSize: '14px'
              }}>
                {p.statusEmoji && <span>{p.statusEmoji}</span>}
                {p.statusText && <span>{p.statusText}</span>}
              </div>
            )}
            
            {user.title && (
              <p style={{ fontSize: '18px', color: secondary, fontWeight: 600, marginBottom: '10px' }}>
                {user.title}
              </p>
            )}

            {user.bio && (
              <p style={{ fontSize: '14px', color: 'rgba(255,255,255,0.6)', maxWidth: '550px', margin: '0 auto 8px', lineHeight: 1.6 }}>
                {user.bio}
              </p>
            )}

            {p.welcomeMessage && (
              <p style={{ fontSize: '14px', color: 'rgba(255,255,255,0.5)', maxWidth: '550px', margin: '0 auto', lineHeight: 1.6 }}>
                {p.welcomeMessage}
              </p>
            )}

            {/* View Count */}
            {p.publicStats && (
              <div style={{ marginTop: '12px', fontSize: '13px', color: 'rgba(255,255,255,0.4)' }}>
                👁️ {p.viewCount || 0} views
              </div>
            )}
          </div>

          {/* Terminal */}
          <div style={{ 
            background: p.profileBoxBg,
            opacity: (p.profileBoxOpacity || 90) / 100,
            backdropFilter: `blur(${p.profileBoxBlur || 0}px)`,
            WebkitBackdropFilter: `blur(${p.profileBoxBlur || 0}px)`,
            borderRadius: `${p.profileBoxRadius || 12}px`,
            border: '1px solid rgba(255,255,255,0.1)', 
            overflow: 'hidden',
            boxShadow: '0 20px 60px rgba(0,0,0,0.5)',
            marginBottom: '32px'
          }}>
            <div style={{ 
              background: 'rgba(0,0,0,0.3)', 
              padding: '14px 20px', 
              borderBottom: '1px solid rgba(255,255,255,0.05)', 
              display: 'flex', 
              alignItems: 'center', 
              gap: '12px' 
            }}>
              <div style={{ display: 'flex', gap: '7px' }}>
                {['#FF5F57', '#FEBC2E', '#28CA42'].map((c, i) => (
                  <div key={i} style={{ width: 13, height: 13, borderRadius: '50%', background: c, boxShadow: `0 0 8px ${c}60` }} />
                ))}
              </div>
              <span style={{ color: 'rgba(255,255,255,0.5)', fontSize: 13, fontWeight: 600, fontFamily: 'JetBrains Mono, monospace' }}>
                {user.username}@root.lol
              </span>
            </div>

            <div 
              style={{ 
                padding: '26px', 
                minHeight: 320, 
                maxHeight: 420, 
                overflowY: 'auto', 
                fontFamily: 'JetBrains Mono, Fira Code, monospace', 
                fontSize: 14, 
                lineHeight: 1.7 
              }}
              onClick={() => inputRef.current?.focus()}
            >
              {terminalLines.map((line, i) => (
                <div key={i} style={{ 
                  color: line.includes(p.prompt || '❯') ? primary : line.includes('╔') || line.includes('║') ? primary : 'rgba(255,255,255,0.8)', 
                  marginBottom: 3,
                  fontWeight: line.includes(p.prompt || '❯') ? 700 : 400
                }}>
                  {line}
                </div>
              ))}
              
              <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginTop: 12 }}>
                <span style={{ color: primary, fontSize: 17, fontWeight: 800 }}>{p.prompt || '❯'}</span>
                <input
                  ref={inputRef}
                  type="text"
                  value={currentInput}
                  onChange={(e) => setCurrentInput(e.target.value)}
                  onKeyDown={handleKeyDown}
                  autoFocus
                  spellCheck={false}
                  style={{
                    background: 'transparent',
                    border: 'none',
                    color: primary,
                    fontFamily: 'inherit',
                    fontSize: 'inherit',
                    outline: 'none',
                    flex: 1,
                    caretColor: primary,
                    fontWeight: 700
                  }}
                />
              </div>
              <div ref={terminalEndRef} />
            </div>
          </div>

          {/* Socials */}
          {user.socials?.length > 0 && (
            <div style={{ textAlign: 'center', marginBottom: '32px' }}>
              {user.socials.map((s: any) => (
                <a key={s.id} href={s.url} target="_blank" rel="noopener noreferrer" className="social">
                  <span style={{ fontSize: 18 }}>
                    {s.platform === 'Discord' ? '💬' : 
                     s.platform === 'GitHub' ? '💻' : 
                     s.platform === 'Twitter' ? '🐦' : 
                     s.platform === 'Instagram' ? '📸' : 
                     s.platform === 'YouTube' ? '🎥' :
                     s.platform === 'Twitch' ? '🎮' :
                     s.platform === 'Steam' ? '🎮' :
                     s.platform === 'Spotify' ? '🎵' : '🔗'}
                  </span>
                  <span>{s.platform}</span>
                </a>
              ))}
            </div>
          )}

          {/* Spotify/Music Embed */}
          {p.embedMusic && p.showSpotify && (
            <div style={{ textAlign: 'center', marginBottom: '32px' }}>
              <iframe 
                src={p.embedMusic.includes('spotify') ? `https://open.spotify.com/embed/track/${p.embedMusic.split('/').pop()}` : p.embedMusic}
                width="100%" 
                height="152" 
                frameBorder="0" 
                allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
                style={{ borderRadius: '12px', maxWidth: '500px' }}
              />
            </div>
          )}

          {/* Footer */}
          <div style={{ marginTop: 56, textAlign: 'center', color: 'rgba(255,255,255,0.3)', fontSize: 13, fontWeight: 600 }}>
            Powered by <span style={{ color: primary, fontWeight: 800 }}>root.lol</span> ✨
          </div>
        </div>
      </div>

      {/* Music Controls */}
      {(p.backgroundMusic || p.embedMusic) && (
        <div className="music-control">
          <button 
            className="music-btn"
            onClick={() => {
              if (audioRef.current) {
                if (musicPlaying) {
                  audioRef.current.pause();
                } else {
                  audioRef.current.play();
                }
                setMusicPlaying(!musicPlaying);
              }
            }}
          >
            <span style={{ fontSize: '14px' }}>{musicPlaying ? '⏸️' : '▶️'}</span>
          </button>
          <div 
            className="volume-slider"
            onClick={(e) => {
              const rect = e.currentTarget.getBoundingClientRect();
              const x = e.clientX - rect.left;
              const newVolume = Math.round((x / rect.width) * 100);
              setVolume(newVolume);
            }}
          >
            <div style={{ width: `${volume}%`, height: '100%', background: primary }} />
          </div>
          <span style={{ fontSize: '12px', color: 'rgba(255,255,255,0.6)', fontWeight: 600 }}>
            {volume}%
          </span>
        </div>
      )}

      {/* Custom JS */}
      {p.customJs && (
        <script dangerouslySetInnerHTML={{ __html: p.customJs }} />
      )}
    </>
  );
}