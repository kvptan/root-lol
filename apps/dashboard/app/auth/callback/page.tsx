'use client';

import { useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';

export default function AuthCallback() {
  const router = useRouter();
  const searchParams = useSearchParams();

  useEffect(() => {
    const token = searchParams.get('token');
    
    if (token) {
      // Token'ı localStorage'a kaydet
      localStorage.setItem('token', token);
      
      // Dashboard ana sayfasına yönlendir
      console.log('Token saved:', token);
      router.push('/');
    } else {
      // Token yoksa Discord auth'a geri gönder
      console.error('No token received');
      window.location.href = 'http://localhost:4000/api/auth/discord';
    }
  }, [searchParams, router]);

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
      <div style={{ textAlign: 'center' }}>
        <p style={{ fontSize: '24px', marginBottom: '10px' }}>🔐 Authenticating...</p>
        <p>Redirecting to dashboard...</p>
      </div>
    </div>
  );
}