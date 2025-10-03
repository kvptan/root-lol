'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';

export default function AdminPanel() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [token, setToken] = useState<string | null>(null);
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [users, setUsers] = useState<any[]>([]);
  const [stats, setStats] = useState({ totalUsers: 0, premiumUsers: 0, totalViews: 0 });
  const [activeTab, setActiveTab] = useState('users');

  useEffect(() => {
    const storedToken = localStorage.getItem('token');
    if (!storedToken) {
      router.push('/');
      return;
    }

    setToken(storedToken);
    checkAdmin(storedToken);
  }, []);

  const checkAdmin = async (token: string) => {
    try {
      const res = await fetch('http://localhost:4000/api/auth/verify', {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();

      if (!data.user || !data.user.isAdmin) {
        alert('❌ Access Denied! Admin only.');
        router.push('/');
        return;
      }

      setCurrentUser(data.user);
      fetchUsers(token);
      fetchStats(token);
    } catch (error) {
      console.error('Error checking admin:', error);
      router.push('/');
    } finally {
      setLoading(false);
    }
  };

  const fetchUsers = async (token: string) => {
    try {
      const res = await fetch('http://localhost:4000/api/admin/users', {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (data.users) {
        setUsers(data.users);
      }
    } catch (error) {
      console.error('Error fetching users:', error);
    }
  };

  const fetchStats = async (token: string) => {
    try {
      const res = await fetch('http://localhost:4000/api/admin/stats', {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (data.stats) {
        setStats(data.stats);
      }
    } catch (error) {
      console.error('Error fetching stats:', error);
    }
  };

  const togglePremium = async (userId: string, currentStatus: boolean) => {
    try {
      const res = await fetch('http://localhost:4000/api/admin/toggle-premium', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ userId, isPremium: !currentStatus }),
      });

      const data = await res.json();
      if (data.success) {
        alert(`✅ Premium status updated!`);
        fetchUsers(token!);
        fetchStats(token!);
      }
    } catch (error) {
      console.error('Error toggling premium:', error);
      alert('❌ Failed to update premium status');
    }
  };

  const toggleAdmin = async (userId: string, currentStatus: boolean) => {
    try {
      const res = await fetch('http://localhost:4000/api/admin/toggle-admin', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ userId, isAdmin: !currentStatus }),
      });

      const data = await res.json();
      if (data.success) {
        alert(`✅ Admin status updated!`);
        fetchUsers(token!);
      }
    } catch (error) {
      console.error('Error toggling admin:', error);
      alert('❌ Failed to update admin status');
    }
  };

  const deleteUser = async (userId: string, username: string) => {
    if (!confirm(`⚠️ Are you sure you want to delete user "${username}"? This action cannot be undone!`)) {
      return;
    }

    try {
      const res = await fetch(`http://localhost:4000/api/admin/users/${userId}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });

      const data = await res.json();
      if (data.success) {
        alert('✅ User deleted successfully');
        fetchUsers(token!);
        fetchStats(token!);
      }
    } catch (error) {
      console.error('Error deleting user:', error);
      alert('❌ Failed to delete user');
    }
  };

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh', backgroundColor: '#0a0a0a', color: '#00ff00', fontFamily: 'monospace' }}>
        <div style={{ textAlign: 'center' }}>
          <div style={{ fontSize: '48px', marginBottom: '20px' }}>👑</div>
          <p>Loading Admin Panel...</p>
        </div>
      </div>
    );
  }

  return (
    <div style={{ minHeight: '100vh', backgroundColor: '#0a0a0a', color: '#00ff00', fontFamily: 'monospace' }}>
      {/* Header */}
      <div style={{ borderBottom: '1px solid #333', padding: '20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', position: 'sticky', top: 0, backgroundColor: '#0a0a0a', zIndex: 1000 }}>
        <h1 style={{ fontSize: '24px', margin: 0 }}>👑 Admin Panel</h1>
        <button onClick={() => router.push('/')} style={{ padding: '10px 20px', backgroundColor: '#222', color: '#00ff00', border: '1px solid #333', borderRadius: '5px', cursor: 'pointer', fontFamily: 'monospace' }}>
          ← Back to Dashboard
        </button>
      </div>

      {/* Stats */}
      <div style={{ padding: '40px' }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '20px', marginBottom: '40px' }}>
          <div style={{ backgroundColor: '#111', padding: '25px', borderRadius: '8px', border: '2px solid #00ff00' }}>
            <div style={{ fontSize: '36px', fontWeight: 'bold', marginBottom: '10px' }}>{stats.totalUsers}</div>
            <div style={{ color: '#888', fontSize: '14px' }}>Total Users</div>
          </div>
          <div style={{ backgroundColor: '#111', padding: '25px', borderRadius: '8px', border: '2px solid #ffa500' }}>
            <div style={{ fontSize: '36px', fontWeight: 'bold', marginBottom: '10px' }}>{stats.premiumUsers}</div>
            <div style={{ color: '#888', fontSize: '14px' }}>Premium Users</div>
          </div>
          <div style={{ backgroundColor: '#111', padding: '25px', borderRadius: '8px', border: '2px solid #00aaff' }}>
            <div style={{ fontSize: '36px', fontWeight: 'bold', marginBottom: '10px' }}>{stats.totalViews}</div>
            <div style={{ color: '#888', fontSize: '14px' }}>Total Views</div>
          </div>
        </div>

        {/* Tabs */}
        <div style={{ marginBottom: '30px', borderBottom: '1px solid #333' }}>
          <button onClick={() => setActiveTab('users')} style={{ padding: '15px 30px', backgroundColor: activeTab === 'users' ? '#111' : 'transparent', color: activeTab === 'users' ? '#00ff00' : '#666', border: 'none', borderBottom: activeTab === 'users' ? '2px solid #00ff00' : '2px solid transparent', cursor: 'pointer', fontFamily: 'monospace', fontSize: '14px' }}>
            👥 Users
          </button>
          <button onClick={() => setActiveTab('settings')} style={{ padding: '15px 30px', backgroundColor: activeTab === 'settings' ? '#111' : 'transparent', color: activeTab === 'settings' ? '#00ff00' : '#666', border: 'none', borderBottom: activeTab === 'settings' ? '2px solid #00ff00' : '2px solid transparent', cursor: 'pointer', fontFamily: 'monospace', fontSize: '14px' }}>
            ⚙️ Settings
          </button>
        </div>

        {/* Users Table */}
        {activeTab === 'users' && (
          <div style={{ backgroundColor: '#111', borderRadius: '8px', border: '1px solid #333', overflow: 'hidden' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ backgroundColor: '#0a0a0a', borderBottom: '1px solid #333' }}>
                  <th style={{ padding: '15px', textAlign: 'left', color: '#00ff00', fontSize: '12px', textTransform: 'uppercase' }}>User</th>
                  <th style={{ padding: '15px', textAlign: 'left', color: '#00ff00', fontSize: '12px', textTransform: 'uppercase' }}>Email</th>
                  <th style={{ padding: '15px', textAlign: 'center', color: '#00ff00', fontSize: '12px', textTransform: 'uppercase' }}>Views</th>
                  <th style={{ padding: '15px', textAlign: 'center', color: '#00ff00', fontSize: '12px', textTransform: 'uppercase' }}>Status</th>
                  <th style={{ padding: '15px', textAlign: 'center', color: '#00ff00', fontSize: '12px', textTransform: 'uppercase' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {users.map((user) => (
                  <tr key={user.id} style={{ borderBottom: '1px solid #222' }}>
                    <td style={{ padding: '15px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                        {user.avatar && <img src={user.avatar} alt={user.username} style={{ width: '40px', height: '40px', borderRadius: '50%' }} />}
                        <div>
                          <div style={{ fontWeight: 600 }}>{user.username}</div>
                          <div style={{ fontSize: '12px', color: '#666' }}>{user.discordTag}</div>
                        </div>
                      </div>
                    </td>
                    <td style={{ padding: '15px', color: '#888' }}>{user.email || 'N/A'}</td>
                    <td style={{ padding: '15px', textAlign: 'center', color: '#888' }}>{user.views || 0}</td>
                    <td style={{ padding: '15px', textAlign: 'center' }}>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '5px', alignItems: 'center' }}>
                        {user.isPremium && <span style={{ padding: '3px 8px', backgroundColor: '#ffa500', color: '#000', borderRadius: '4px', fontSize: '11px', fontWeight: 'bold' }}>⭐ VIP</span>}
                        {user.isAdmin && <span style={{ padding: '3px 8px', backgroundColor: '#ff0000', color: '#fff', borderRadius: '4px', fontSize: '11px', fontWeight: 'bold' }}>👑 ADMIN</span>}
                        {!user.isPremium && !user.isAdmin && <span style={{ padding: '3px 8px', backgroundColor: '#333', color: '#666', borderRadius: '4px', fontSize: '11px' }}>Free</span>}
                      </div>
                    </td>
                    <td style={{ padding: '15px', textAlign: 'center' }}>
                      <div style={{ display: 'flex', gap: '8px', justifyContent: 'center' }}>
                        <button onClick={() => togglePremium(user.id, user.isPremium)} style={{ padding: '6px 12px', backgroundColor: user.isPremium ? '#555' : '#ffa500', color: '#fff', border: 'none', borderRadius: '4px', cursor: 'pointer', fontSize: '11px', fontFamily: 'monospace' }}>
                          {user.isPremium ? '✕ VIP' : '⭐ VIP'}
                        </button>
                        <button onClick={() => toggleAdmin(user.id, user.isAdmin)} style={{ padding: '6px 12px', backgroundColor: user.isAdmin ? '#555' : '#ff0000', color: '#fff', border: 'none', borderRadius: '4px', cursor: 'pointer', fontSize: '11px', fontFamily: 'monospace' }}>
                          {user.isAdmin ? '✕ Admin' : '👑 Admin'}
                        </button>
                        <button onClick={() => deleteUser(user.id, user.username)} style={{ padding: '6px 12px', backgroundColor: '#ff0000', color: '#fff', border: 'none', borderRadius: '4px', cursor: 'pointer', fontSize: '11px', fontFamily: 'monospace' }}>
                          🗑️ Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Settings */}
        {activeTab === 'settings' && (
          <div style={{ backgroundColor: '#111', padding: '30px', borderRadius: '8px', border: '1px solid #333' }}>
            <h2 style={{ fontSize: '20px', marginBottom: '20px' }}>⚙️ Site Settings</h2>
            <p style={{ color: '#666' }}>Coming soon... Site configuration, analytics, and more!</p>
          </div>
        )}
      </div>
    </div>
  );
}