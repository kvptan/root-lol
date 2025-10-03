'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';

export default function ProfileEditor() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [activeTab, setActiveTab] = useState('general');
  const [token, setToken] = useState<string | null>(null);
  const [user, setUser] = useState<any>(null);

  // General
  const [title, setTitle] = useState('');
  const [welcomeMessage, setWelcomeMessage] = useState('');

  // Appearance
  const [primaryColor, setPrimaryColor] = useState('#00ff00');
  const [secondaryColor, setSecondaryColor] = useState('#00aa00');
  const [backgroundColor, setBackgroundColor] = useState('#0a0a0a');
  const [layout, setLayout] = useState('classic');

  // Profile Box
  const [profileBoxBg, setProfileBoxBg] = useState('rgba(17, 17, 17, 0.8)');
  const [profileBoxOpacity, setProfileBoxOpacity] = useState(90);
  const [profileBoxBlur, setProfileBoxBlur] = useState(10);
  const [profileBoxRadius, setProfileBoxRadius] = useState(20);

  // Effects
  const [nameEffect, setNameEffect] = useState('none');
  const [cursorEffect, setCursorEffect] = useState('none');
  const [particleEffect, setParticleEffect] = useState('none');
  const [nameParticles, setNameParticles] = useState('none');
  const [avatarEffect, setAvatarEffect] = useState('rotating-border');

  // Badges
  const [badges, setBadges] = useState<any[]>([]);

  // Media
  const [backgroundImage, setBackgroundImage] = useState('');
  const [backgroundVideo, setBackgroundVideo] = useState('');
  const [customCursor, setCustomCursor] = useState('');
  const [backgroundMusic, setBackgroundMusic] = useState('');
  const [embedMusic, setEmbedMusic] = useState('');

  // Socials & Commands
  const [socials, setSocials] = useState<any[]>([]);
  const [commands, setCommands] = useState<any[]>([]);

  useEffect(() => {
    const storedToken = localStorage.getItem('token');
    if (!storedToken) {
      router.push('/');
      return;
    }

    setToken(storedToken);
    fetchUserData(storedToken);
  }, []);

  const fetchUserData = async (token: string) => {
    try {
      const res = await fetch('http://localhost:4000/api/auth/verify', {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      
      if (data.user) {
        setUser(data.user);
        const p = data.user.profile || {};
        
        // General
        setTitle(data.user.title || '');
        setWelcomeMessage(p.welcomeMessage || '');
        
        // Appearance
        setPrimaryColor(p.primaryColor || '#00ff00');
        setSecondaryColor(p.secondaryColor || '#00aa00');
        setBackgroundColor(p.backgroundColor || '#0a0a0a');
        setLayout(p.layout || 'classic');
        
        // Profile Box
        setProfileBoxBg(p.profileBoxBg || 'rgba(17, 17, 17, 0.8)');
        setProfileBoxOpacity(p.profileBoxOpacity ?? 90);
        setProfileBoxBlur(p.profileBoxBlur ?? 10);
        setProfileBoxRadius(p.profileBoxRadius ?? 20);
        
        // Effects
        setNameEffect(p.nameEffect || 'none');
        setCursorEffect(p.cursorEffect || 'none');
        setParticleEffect(p.particleEffect || 'none');
        setNameParticles(p.nameParticles || 'none');
        setAvatarEffect(p.avatarEffect || 'rotating-border');
        
        // Badges
        setBadges(p.badges ? (typeof p.badges === 'string' ? JSON.parse(p.badges) : p.badges) : []);
        
        // Media
        setBackgroundImage(p.backgroundImage || '');
        setBackgroundVideo(p.backgroundVideo || '');
        setCustomCursor(p.customCursor || '');
        setBackgroundMusic(p.backgroundMusic || '');
        setEmbedMusic(p.embedMusic || '');
        
        // Socials & Commands
        setSocials(data.user.socials || []);
        setCommands(data.user.commands || []);
      }
    } catch (error) {
      console.error('Error fetching user:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      // Mevcut profildeki değerleri koru
      const currentProfile = user?.profile || {};
      
      const res = await fetch('http://localhost:4000/api/users/profile', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          title,
          bio: user?.bio || '',
          welcomeMessage,
          primaryColor,
          secondaryColor,
          backgroundColor,
          accentColor: currentProfile.accentColor || null,
          layout,
          profileBoxBg,
          profileBoxOpacity,
          profileBoxBlur,
          profileBoxRadius,
          nameEffect,
          cursorEffect,
          particleEffect,
          nameParticles,
          avatarEffect,
          badges: JSON.stringify(badges),
          backgroundImage,
          backgroundVideo,
          customCursor,
          backgroundMusic,
          embedMusic,
          prompt: currentProfile.prompt || 'root@user:~$',
          asciiArt: currentProfile.asciiArt || null,
          theme: user?.theme || 'default',
          socials,
          commands,
        }),
      });

      const data = await res.json();

      if (data.success) {
        alert('✅ Profile saved successfully!');
        fetchUserData(token!);
      } else {
        alert('❌ Failed to save profile');
      }
    } catch (error) {
      console.error('Error saving:', error);
      alert('❌ Error saving profile');
    } finally {
      setSaving(false);
    }
  };

  const addBadge = () => {
    setBadges([...badges, { type: 'vip', effect: 'glow' }]);
  };

  const updateBadge = (index: number, field: string, value: any) => {
    const updated = [...badges];
    updated[index][field] = value;
    setBadges(updated);
  };

  const removeBadge = (index: number) => {
    setBadges(badges.filter((_, i) => i !== index));
  };

  const addSocial = () => {
    setSocials([...socials, { platform: '', username: '', url: '', visible: true, order: socials.length }]);
  };

  const updateSocial = (index: number, field: string, value: any) => {
    const updated = [...socials];
    updated[index][field] = value;
    setSocials(updated);
  };

  const removeSocial = (index: number) => {
    setSocials(socials.filter((_, i) => i !== index));
  };

  const addCommand = () => {
    setCommands([...commands, { command: '', description: '', response: '', visible: true, order: commands.length, isDefault: false }]);
  };

  const updateCommand = (index: number, field: string, value: any) => {
    const updated = [...commands];
    updated[index][field] = value;
    setCommands(updated);
  };

  const removeCommand = (index: number) => {
    setCommands(commands.filter((_, i) => i !== index));
  };

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh', backgroundColor: '#0a0a0a', color: '#00ff00', fontFamily: 'monospace' }}>
        <div style={{ textAlign: 'center' }}>
          <div style={{ fontSize: '48px', marginBottom: '20px' }}>⚙️</div>
          <p>Loading editor...</p>
        </div>
      </div>
    );
  }

  return (
    <div style={{ minHeight: '100vh', backgroundColor: '#0a0a0a', color: '#00ff00', fontFamily: 'monospace' }}>
      {/* Header */}
      <div style={{ borderBottom: '1px solid #333', padding: '20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', position: 'sticky', top: 0, backgroundColor: '#0a0a0a', zIndex: 1000, boxShadow: '0 4px 20px rgba(0,0,0,0.5)' }}>
        <h1 style={{ fontSize: '24px', margin: 0, fontWeight: 'bold' }}>⚙️ Profile Editor</h1>
        <div>
          <button onClick={() => router.push('/')} style={{ marginRight: '10px', padding: '10px 20px', backgroundColor: '#222', color: '#00ff00', border: '1px solid #333', borderRadius: '5px', cursor: 'pointer', fontFamily: 'monospace', transition: 'all 0.2s' }}>
            ← Back
          </button>
          <button onClick={handleSave} disabled={saving} style={{ padding: '10px 20px', backgroundColor: saving ? '#555' : '#00ff00', color: '#0a0a0a', border: 'none', borderRadius: '5px', cursor: saving ? 'not-allowed' : 'pointer', fontWeight: 'bold', fontFamily: 'monospace', transition: 'all 0.2s' }}>
            {saving ? '💾 Saving...' : '💾 Save Changes'}
          </button>
        </div>
      </div>

      <div style={{ display: 'flex' }}>
        {/* Sidebar */}
        <div style={{ width: '260px', borderRight: '1px solid #333', padding: '20px', position: 'sticky', top: '73px', height: 'calc(100vh - 73px)', overflowY: 'auto', backgroundColor: '#0a0a0a' }}>
          {[
            { id: 'general', icon: '📝', label: 'General' },
            { id: 'appearance', icon: '🎨', label: 'Appearance' },
            { id: 'profilebox', icon: '📦', label: 'Profile Box' },
            { id: 'effects', icon: '✨', label: 'Effects' },
            { id: 'badges', icon: '🏅', label: 'Badges' },
            { id: 'media', icon: '🖼️', label: 'Media' },
            { id: 'socials', icon: '🔗', label: 'Social Links' },
            { id: 'commands', icon: '⌨️', label: 'Commands' },
            { id: 'advanced', icon: '⚡', label: 'Advanced' },
          ].map((tab) => (
            <div
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              style={{
                padding: '14px 16px',
                marginBottom: '6px',
                backgroundColor: activeTab === tab.id ? '#111' : 'transparent',
                border: activeTab === tab.id ? '1px solid #00ff00' : '1px solid transparent',
                borderRadius: '8px',
                cursor: 'pointer',
                transition: 'all 0.2s',
                fontWeight: activeTab === tab.id ? 'bold' : 'normal'
              }}
              onMouseEnter={(e) => {
                if (activeTab !== tab.id) {
                  e.currentTarget.style.backgroundColor = '#0a0a0a';
                  e.currentTarget.style.borderColor = '#222';
                }
              }}
              onMouseLeave={(e) => {
                if (activeTab !== tab.id) {
                  e.currentTarget.style.backgroundColor = 'transparent';
                  e.currentTarget.style.borderColor = 'transparent';
                }
              }}
            >
              {tab.icon} {tab.label}
            </div>
          ))}
        </div>

        {/* Content */}
        <div style={{ flex: 1, padding: '40px', maxWidth: 'calc(100% - 260px)', overflowY: 'auto', height: 'calc(100vh - 73px)' }}>
          {activeTab === 'general' && (
            <div>
              <h2 style={{ fontSize: '28px', marginBottom: '30px', fontWeight: 'bold' }}>📝 General Settings</h2>
              
              <div style={{ marginBottom: '25px' }}>
                <label style={{ display: 'block', marginBottom: '8px', color: '#00ff00', fontWeight: '600' }}>Title/Tagline</label>
                <input type="text" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g., Full Stack Developer" style={{ width: '100%', padding: '12px', backgroundColor: '#111', color: '#00ff00', border: '1px solid #333', borderRadius: '5px', fontFamily: 'monospace', fontSize: '14px' }} />
              </div>

              <div style={{ marginBottom: '25px' }}>
                <label style={{ display: 'block', marginBottom: '8px', color: '#00ff00', fontWeight: '600' }}>Welcome Message</label>
                <textarea value={welcomeMessage} onChange={(e) => setWelcomeMessage(e.target.value)} placeholder="Enter a welcome message for visitors..." style={{ width: '100%', minHeight: '120px', padding: '12px', backgroundColor: '#111', color: '#00ff00', border: '1px solid #333', borderRadius: '5px', fontFamily: 'monospace', fontSize: '14px', resize: 'vertical' }} />
              </div>
            </div>
          )}

          {activeTab === 'appearance' && (
            <div>
              <h2 style={{ fontSize: '28px', marginBottom: '30px', fontWeight: 'bold' }}>🎨 Appearance</h2>
              
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '20px', marginBottom: '30px' }}>
                {[
                  { label: 'Primary Color', value: primaryColor, setter: setPrimaryColor },
                  { label: 'Secondary Color', value: secondaryColor, setter: setSecondaryColor },
                  { label: 'Background Color', value: backgroundColor, setter: setBackgroundColor }
                ].map((item, i) => (
                  <div key={i}>
                    <label style={{ display: 'block', marginBottom: '8px', color: '#00ff00', fontWeight: '600' }}>{item.label}</label>
                    <input type="color" value={item.value} onChange={(e) => item.setter(e.target.value)} style={{ width: '100%', height: '50px', backgroundColor: '#111', border: '1px solid #333', borderRadius: '5px', cursor: 'pointer' }} />
                    <input type="text" value={item.value} onChange={(e) => item.setter(e.target.value)} style={{ width: '100%', marginTop: '8px', padding: '8px', backgroundColor: '#111', color: '#00ff00', border: '1px solid #333', borderRadius: '5px', fontFamily: 'monospace', fontSize: '12px' }} />
                  </div>
                ))}
              </div>

              <div style={{ marginBottom: '25px' }}>
                <label style={{ display: 'block', marginBottom: '8px', color: '#00ff00', fontWeight: '600' }}>Layout Style</label>
                <select value={layout} onChange={(e) => setLayout(e.target.value)} style={{ width: '100%', padding: '12px', backgroundColor: '#111', color: '#00ff00', border: '1px solid #333', borderRadius: '5px', fontFamily: 'monospace', fontSize: '14px', cursor: 'pointer' }}>
                  <option value="classic">Classic Terminal</option>
                  <option value="modern">Modern</option>
                  <option value="minimal">Minimal</option>
                  <option value="grid">Grid Layout</option>
                  <option value="split">Split Screen</option>
                </select>
              </div>
            </div>
          )}

          {activeTab === 'profilebox' && (
            <div>
              <h2 style={{ fontSize: '28px', marginBottom: '30px', fontWeight: 'bold' }}>📦 Profile Box Customization</h2>
              
              <div style={{ marginBottom: '25px' }}>
                <label style={{ display: 'block', marginBottom: '8px', color: '#00ff00', fontWeight: '600' }}>Background (CSS)</label>
                <input type="text" value={profileBoxBg} onChange={(e) => setProfileBoxBg(e.target.value)} placeholder="rgba(17, 17, 17, 0.8)" style={{ width: '100%', padding: '12px', backgroundColor: '#111', color: '#00ff00', border: '1px solid #333', borderRadius: '5px', fontFamily: 'monospace', fontSize: '14px' }} />
                <p style={{ fontSize: '12px', color: '#666', marginTop: '5px' }}>💡 Use rgba(), gradient, or solid colors</p>
              </div>

              <div style={{ marginBottom: '25px' }}>
                <label style={{ display: 'block', marginBottom: '8px', color: '#00ff00', fontWeight: '600' }}>Opacity: {profileBoxOpacity}%</label>
                <input type="range" min="0" max="100" value={profileBoxOpacity} onChange={(e) => setProfileBoxOpacity(Number(e.target.value))} style={{ width: '100%' }} />
              </div>

              <div style={{ marginBottom: '25px' }}>
                <label style={{ display: 'block', marginBottom: '8px', color: '#00ff00', fontWeight: '600' }}>Blur: {profileBoxBlur}px</label>
                <input type="range" min="0" max="30" value={profileBoxBlur} onChange={(e) => setProfileBoxBlur(Number(e.target.value))} style={{ width: '100%' }} />
              </div>

              <div style={{ marginBottom: '25px' }}>
                <label style={{ display: 'block', marginBottom: '8px', color: '#00ff00', fontWeight: '600' }}>Border Radius: {profileBoxRadius}px</label>
                <input type="range" min="0" max="50" value={profileBoxRadius} onChange={(e) => setProfileBoxRadius(Number(e.target.value))} style={{ width: '100%' }} />
              </div>

              <div style={{ padding: '20px', background: profileBoxBg, opacity: profileBoxOpacity / 100, backdropFilter: `blur(${profileBoxBlur}px)`, borderRadius: `${profileBoxRadius}px`, border: '2px solid #00ff00', textAlign: 'center' }}>
                <p style={{ color: '#00ff00' }}>✨ Preview</p>
              </div>
            </div>
          )}

          {activeTab === 'effects' && (
            <div>
              <h2 style={{ fontSize: '28px', marginBottom: '30px', fontWeight: 'bold' }}>✨ Effects</h2>
              
              {[
                { label: 'Name Effect', value: nameEffect, setter: setNameEffect, options: ['none', 'glow', 'rainbow', 'glitch', 'typing', 'matrix', 'wave'] },
                { label: 'Name Particles', value: nameParticles, setter: setNameParticles, options: ['none', 'electric', 'sparkles', 'fire', 'snow', 'hearts', 'stars'] },
                { label: 'Avatar Effect', value: avatarEffect, setter: setAvatarEffect, options: ['none', 'rotating-border', 'electric-border', 'pulse', 'shake', 'bounce'] },
                { label: 'Cursor Effect', value: cursorEffect, setter: setCursorEffect, options: ['none', 'sparkle', 'trail', 'emoji', 'custom'] },
                { label: 'Particle Effect', value: particleEffect, setter: setParticleEffect, options: ['none', 'snow', 'rain', 'stars', 'matrix', 'confetti', 'hearts'] }
              ].map((item, i) => (
                <div key={i} style={{ marginBottom: '25px' }}>
                  <label style={{ display: 'block', marginBottom: '8px', color: '#00ff00', fontWeight: '600' }}>{item.label}</label>
                  <select value={item.value} onChange={(e) => item.setter(e.target.value)} style={{ width: '100%', padding: '12px', backgroundColor: '#111', color: '#00ff00', border: '1px solid #333', borderRadius: '5px', fontFamily: 'monospace', fontSize: '14px', cursor: 'pointer' }}>
                    {item.options.map(opt => <option key={opt} value={opt}>{opt.charAt(0).toUpperCase() + opt.slice(1)}</option>)}
                  </select>
                </div>
              ))}
            </div>
          )}

          {activeTab === 'badges' && (
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '30px' }}>
                <h2 style={{ fontSize: '28px', margin: 0, fontWeight: 'bold' }}>🏅 Badges</h2>
                <button onClick={addBadge} style={{ padding: '10px 20px', backgroundColor: '#00ff00', color: '#0a0a0a', border: 'none', borderRadius: '5px', cursor: 'pointer', fontWeight: 'bold', fontFamily: 'monospace' }}>
                  + Add Badge
                </button>
              </div>

              {badges.length === 0 ? (
                <p style={{ color: '#666', textAlign: 'center', padding: '40px' }}>No badges yet. Click "Add Badge" to create one!</p>
              ) : (
                badges.map((badge, index) => (
                  <div key={index} style={{ backgroundColor: '#111', padding: '20px', borderRadius: '8px', marginBottom: '15px', border: '1px solid #333' }}>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr auto', gap: '15px', alignItems: 'end' }}>
                      <div>
                        <label style={{ display: 'block', marginBottom: '8px', color: '#00ff00', fontSize: '12px' }}>Type</label>
                        <select value={badge.type} onChange={(e) => updateBadge(index, 'type', e.target.value)} style={{ width: '100%', padding: '10px', backgroundColor: '#0a0a0a', color: '#00ff00', border: '1px solid #333', borderRadius: '5px', fontFamily: 'monospace', fontSize: '13px', cursor: 'pointer' }}>
                          {['vip', 'verified', 'developer', 'supporter', 'early', 'partner', 'og', 'staff'].map(t => <option key={t} value={t}>{t.toUpperCase()}</option>)}
                        </select>
                      </div>
                      <div>
                        <label style={{ display: 'block', marginBottom: '8px', color: '#00ff00', fontSize: '12px' }}>Effect</label>
                        <select value={badge.effect} onChange={(e) => updateBadge(index, 'effect', e.target.value)} style={{ width: '100%', padding: '10px', backgroundColor: '#0a0a0a', color: '#00ff00', border: '1px solid #333', borderRadius: '5px', fontFamily: 'monospace', fontSize: '13px', cursor: 'pointer' }}>
                          {['glow', 'electric', 'wave', 'shake', 'pulse'].map(e => <option key={e} value={e}>{e.charAt(0).toUpperCase() + e.slice(1)}</option>)}
                        </select>
                      </div>
                      <button onClick={() => removeBadge(index)} style={{ padding: '10px 15px', backgroundColor: '#ff0000', color: '#fff', border: 'none', borderRadius: '5px', cursor: 'pointer', fontWeight: 'bold' }}>
                        ✕
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}

          {activeTab === 'media' && (
            <div>
              <h2 style={{ fontSize: '28px', marginBottom: '30px', fontWeight: 'bold' }}>🖼️ Media & Assets</h2>
              
              {[
                { label: 'Background Image URL', value: backgroundImage, setter: setBackgroundImage, placeholder: 'https://example.com/bg.jpg' },
                { label: 'Background Video URL', value: backgroundVideo, setter: setBackgroundVideo, placeholder: 'https://example.com/bg.mp4' },
                { label: 'Custom Cursor URL', value: customCursor, setter: setCustomCursor, placeholder: 'https://example.com/cursor.png' },
                { label: 'Background Music URL', value: backgroundMusic, setter: setBackgroundMusic, placeholder: 'https://example.com/music.mp3' },
                { label: 'Embedded Music (YouTube/SoundCloud)', value: embedMusic, setter: setEmbedMusic, placeholder: 'https://youtube.com/watch?v=...' }
              ].map((item, i) => (
                <div key={i} style={{ marginBottom: '25px' }}>
                  <label style={{ display: 'block', marginBottom: '8px', color: '#00ff00', fontWeight: '600' }}>{item.label}</label>
                  <input type="text" value={item.value} onChange={(e) => item.setter(e.target.value)} placeholder={item.placeholder} style={{ width: '100%', padding: '12px', backgroundColor: '#111', color: '#00ff00', border: '1px solid #333', borderRadius: '5px', fontFamily: 'monospace', fontSize: '14px' }} />
                </div>
              ))}

              <div style={{ padding: '15px', backgroundColor: '#111', borderRadius: '8px', border: '1px solid #333', marginTop: '20px' }}>
                <p style={{ color: '#666', fontSize: '13px', lineHeight: '1.6' }}>
                  💡 <strong>Tips:</strong><br />
                  • Upload images to Imgur, Discord CDN, or your own server<br />
                  • Cursor images should be 32x32px PNG with transparent background<br />
                  • Audio files: MP3, WAV, OGG supported
                </p>
              </div>
            </div>
          )}

          {activeTab === 'socials' && (
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '30px' }}>
                <h2 style={{ fontSize: '28px', margin: 0, fontWeight: 'bold' }}>🔗 Social Links</h2>
                <button onClick={addSocial} style={{ padding: '10px 20px', backgroundColor: '#00ff00', color: '#0a0a0a', border: 'none', borderRadius: '5px', cursor: 'pointer', fontWeight: 'bold', fontFamily: 'monospace' }}>
                  + Add Social
                </button>
              </div>

              {socials.length === 0 ? (
                <p style={{ color: '#666', textAlign: 'center', padding: '40px' }}>No social links yet. Click "Add Social" to get started!</p>
              ) : (
                socials.map((social, index) => (
                  <div key={index} style={{ backgroundColor: '#111', padding: '20px', borderRadius: '8px', marginBottom: '15px', border: '1px solid #333' }}>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 2fr auto', gap: '15px', alignItems: 'end' }}>
                      <div>
                        <label style={{ display: 'block', marginBottom: '8px', color: '#00ff00', fontSize: '12px' }}>Platform</label>
                        <input type="text" placeholder="e.g., Discord" value={social.platform} onChange={(e) => updateSocial(index, 'platform', e.target.value)} style={{ width: '100%', padding: '10px', backgroundColor: '#0a0a0a', color: '#00ff00', border: '1px solid #333', borderRadius: '5px', fontFamily: 'monospace', fontSize: '13px' }} />
                      </div>
                      <div>
                        <label style={{ display: 'block', marginBottom: '8px', color: '#00ff00', fontSize: '12px' }}>Username</label>
                        <input type="text" placeholder="@username" value={social.username} onChange={(e) => updateSocial(index, 'username', e.target.value)} style={{ width: '100%', padding: '10px', backgroundColor: '#0a0a0a', color: '#00ff00', border: '1px solid #333', borderRadius: '5px', fontFamily: 'monospace', fontSize: '13px' }} />
                      </div>
                      <div>
                        <label style={{ display: 'block', marginBottom: '8px', color: '#00ff00', fontSize: '12px' }}>URL</label>
                        <input type="text" placeholder="https://..." value={social.url} onChange={(e) => updateSocial(index, 'url', e.target.value)} style={{ width: '100%', padding: '10px', backgroundColor: '#0a0a0a', color: '#00ff00', border: '1px solid #333', borderRadius: '5px', fontFamily: 'monospace', fontSize: '13px' }} />
                      </div>
                      <button onClick={() => removeSocial(index)} style={{ padding: '10px 15px', backgroundColor: '#ff0000', color: '#fff', border: 'none', borderRadius: '5px', cursor: 'pointer', fontWeight: 'bold' }}>
                        ✕
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}

          {activeTab === 'commands' && (
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '30px' }}>
                <h2 style={{ fontSize: '28px', margin: 0, fontWeight: 'bold' }}>⌨️ Terminal Commands</h2>
                <button onClick={addCommand} style={{ padding: '10px 20px', backgroundColor: '#00ff00', color: '#0a0a0a', border: 'none', borderRadius: '5px', cursor: 'pointer', fontWeight: 'bold', fontFamily: 'monospace' }}>
                  + Add Command
                </button>
              </div>

              {commands.filter(cmd => !cmd.isDefault).length === 0 ? (
                <p style={{ color: '#666', textAlign: 'center', padding: '40px' }}>No custom commands yet. Click "Add Command" to create one!</p>
              ) : (
                commands.filter(cmd => !cmd.isDefault).map((cmd, index) => (
                  <div key={index} style={{ backgroundColor: '#111', padding: '20px', borderRadius: '8px', marginBottom: '15px', border: '1px solid #333' }}>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr auto', gap: '15px', marginBottom: '15px' }}>
                      <div>
                        <label style={{ display: 'block', marginBottom: '8px', color: '#00ff00', fontSize: '12px' }}>Command</label>
                        <input type="text" placeholder="e.g., projects" value={cmd.command} onChange={(e) => updateCommand(index, 'command', e.target.value)} style={{ width: '100%', padding: '10px', backgroundColor: '#0a0a0a', color: '#00ff00', border: '1px solid #333', borderRadius: '5px', fontFamily: 'monospace', fontSize: '13px' }} />
                      </div>
                      <div>
                        <label style={{ display: 'block', marginBottom: '8px', color: '#00ff00', fontSize: '12px' }}>Description</label>
                        <input type="text" placeholder="Brief description" value={cmd.description} onChange={(e) => updateCommand(index, 'description', e.target.value)} style={{ width: '100%', padding: '10px', backgroundColor: '#0a0a0a', color: '#00ff00', border: '1px solid #333', borderRadius: '5px', fontFamily: 'monospace', fontSize: '13px' }} />
                      </div>
                      <button onClick={() => removeCommand(index)} style={{ padding: '10px 15px', backgroundColor: '#ff0000', color: '#fff', border: 'none', borderRadius: '5px', cursor: 'pointer', fontWeight: 'bold', alignSelf: 'end' }}>
                        ✕
                      </button>
                    </div>
                    <div>
                      <label style={{ display: 'block', marginBottom: '8px', color: '#00ff00', fontSize: '12px' }}>Response</label>
                      <textarea placeholder="Command output..." value={cmd.response} onChange={(e) => updateCommand(index, 'response', e.target.value)} style={{ width: '100%', minHeight: '80px', backgroundColor: '#0a0a0a', color: '#00ff00', border: '1px solid #333', borderRadius: '5px', padding: '10px', fontFamily: 'monospace', fontSize: '13px', resize: 'vertical' }} />
                    </div>
                  </div>
                ))
              )}
            </div>
          )}

          {activeTab === 'advanced' && (
            <div>
              <h2 style={{ fontSize: '28px', marginBottom: '30px', fontWeight: 'bold' }}>⚡ Advanced Settings</h2>
              <div style={{ padding: '30px', backgroundColor: '#111', borderRadius: '8px', border: '1px solid #333', textAlign: 'center' }}>
                <p style={{ color: '#666', fontSize: '16px', marginBottom: '10px' }}>🚧 Coming Soon</p>
                <p style={{ color: '#444', fontSize: '13px' }}>Custom CSS, Domain settings, Analytics, and more!</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}