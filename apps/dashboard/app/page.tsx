'use client';

import { useEffect, useState } from 'react';

export default function DashboardHome() {
  const [token, setToken] = useState<string | null>(null);
  const [user, setUser] = useState<any>(null);

  useEffect(() => {
    // Token'ı localStorage'dan al
    const storedToken = localStorage.getItem('token');
    setToken(storedToken);

    if (storedToken) {
      // Kullanıcı bilgilerini API'den çek
      fetch('http://localhost:4000/api/auth/verify', {
        headers: {
          Authorization: `Bearer ${storedToken}`,
        },
      })
        .then((res) => res.json())
        .then((data) => {
          if (data.user) {
            setUser(data.user);
          }
        })
        .catch((err) => console.error('User fetch error:', err));
    }
  }, []);

  if (!token) {
    return (
      <div style={{ 
        display: 'flex', 
        alignItems: 'center', 
        justifyContent: 'center', 
        height: '100vh',
        fontFamily: 'monospace',
        backgroundColor: '#0a0a0a',
        color: '#ff0000'
      }}>
        <div style={{ textAlign: 'center' }}>
          <h1 style={{ fontSize: '36px', marginBottom: '20px' }}>🔒 Not Logged In</h1>
          <p style={{ marginBottom: '20px' }}>Please login with Discord</p>
          <a 
            href="http://localhost:4000/api/auth/discord"
            style={{
              padding: '10px 20px',
              backgroundColor: '#5865F2',
              color: 'white',
              textDecoration: 'none',
              borderRadius: '5px',
              display: 'inline-block'
            }}
          >
            Login with Discord
          </a>
        </div>
      </div>
    );
  }

  return (
    <div style={{ 
      display: 'flex', 
      alignItems: 'center', 
      justifyContent: 'center', 
      height: '100vh',
      fontFamily: 'monospace',
      backgroundColor: '#0a0a0a',
      color: '#00ff00'
    }}>
      <div style={{ textAlign: 'center', maxWidth: '600px', padding: '20px' }}>
        <h1 style={{ fontSize: '48px', marginBottom: '20px' }}>🎉 Dashboard</h1>
        
        {user ? (
          <div style={{ backgroundColor: '#111', padding: '20px', borderRadius: '10px', marginTop: '20px' }}>
            <h2 style={{ marginBottom: '15px' }}>Welcome, {user.username}!</h2>
            {user.avatar && (
              <img 
                src={user.avatar} 
                alt="Avatar" 
                style={{ borderRadius: '50%', width: '100px', height: '100px', marginBottom: '15px' }}
              />
            )}
            <p style={{ color: '#888', marginTop: '10px' }}>Discord: {user.discordTag}</p>
            <p style={{ color: '#888' }}>Email: {user.email}</p>
            
            <div style={{ marginTop: '30px' }}>
              <a 
                href={`http://localhost:3000/${user.username}`}
                target="_blank"
                rel="noopener noreferrer"
                style={{
                  padding: '10px 20px',
                  backgroundColor: '#00ff00',
                  color: '#0a0a0a',
                  textDecoration: 'none',
                  borderRadius: '5px',
                  display: 'inline-block',
                  fontWeight: 'bold',
                  marginRight: '10px'
                }}
              >
                View My Profile
              </a>
              

<a 
  href="/profile"
  style={{
    padding: '10px 20px',
    backgroundColor: '#ff9900',
    color: '#0a0a0a',
    textDecoration: 'none',
    borderRadius: '5px',
    display: 'inline-block',
    fontWeight: 'bold',
    marginRight: '10px'
  }}
>
  Edit Profile
</a>
              <button
                onClick={() => {
                  localStorage.removeItem('token');
                  window.location.reload();
                }}
                style={{
                  padding: '10px 20px',
                  backgroundColor: '#ff0000',
                  color: 'white',
                  border: 'none',
                  borderRadius: '5px',
                  cursor: 'pointer',
                  fontFamily: 'monospace'
                }}
              >
                Logout
              </button>
            </div>
          </div>
        ) : (
          <p>Loading user data...</p>
        )}
      </div>
    </div>
  );
}