'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/lib/store';
import axios from 'axios';
import toast from 'react-hot-toast';
import { motion } from 'framer-motion';

export default function AdminPage() {
  const router = useRouter();
  const { user, loading, fetchUser, logout, token } = useAuthStore();
  const [stats, setStats] = useState<any>(null);
  const [users, setUsers] = useState<any[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loadingData, setLoadingData] = useState(true);

  useEffect(() => {
    if (!token) {
      router.push('/');
      return;
    }
    fetchUser();
  }, [token]);

  useEffect(() => {
    if (user) {
      fetchStats();
      fetchUsers();
    }
  }, [user, currentPage, searchQuery]);

  const fetchStats = async () => {
    try {
      const response = await axios.get(
        `${process.env.NEXT_PUBLIC_API_URL}/api/admin/stats`
      );
      setStats(response.data);
    } catch (error) {
      console.error('Failed to fetch stats:', error);
    }
  };

  const fetchUsers = async () => {
    setLoadingData(true);
    try {
      const response = await axios.get(
        `${process.env.NEXT_PUBLIC_API_URL}/api/admin/users`,
        {
          params: {
            page: currentPage,
            limit: 20,
            search: searchQuery,
          },
        }
      );
      setUsers(response.data.users);
      setTotalPages(response.data.pagination.pages);
    } catch (error) {
      console.error('Failed to fetch users:', error);
    } finally {
      setLoadingData(false);
    }
  };

  const handleVerify = async (userId: string, isVerified: boolean) => {
    try {
      if (isVerified) {
        await axios.delete(
          `${process.env.NEXT_PUBLIC_API_URL}/api/admin/users/${userId}/verify`
        );
        toast.success('Verified badge removed');
      } else {
        await axios.post(
          `${process.env.NEXT_PUBLIC_API_URL}/api/admin/users/${userId}/verify`
        );
        toast.success('Verified badge granted!');
      }
      fetchUsers();
    } catch (error: any) {
      toast.error(error.response?.data?.error || 'Failed to update verification');
    }
  };

  const handleGrantPremium = async (userId: string) => {
    const duration = prompt('Enter duration in days (e.g., 30):');
    if (!duration) return;

    try {
      await axios.post(
        `${process.env.NEXT_PUBLIC_API_URL}/api/admin/users/${userId}/premium`,
        {
          tier: 'premium',
          duration: parseInt(duration),
        }
      );
      toast.success('Premium granted!');
      fetchUsers();
    } catch (error: any) {
      toast.error(error.response?.data?.error || 'Failed to grant premium');
    }
  };

  const handleBanUser = async (userId: string, username: string) => {
    if (!confirm(`Are you sure you want to ban ${username}? This will delete all their data.`)) {
      return;
    }

    try {
      await axios.post(
        `${process.env.NEXT_PUBLIC_API_URL}/api/admin/users/${userId}/ban`
      );
      toast.success('User banned');
      fetchUsers();
      fetchStats();
    } catch (error: any) {
      toast.error(error.response?.data?.error || 'Failed to ban user');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <div className="text-red-500 font-mono text-xl animate-pulse">
          Loading admin panel...
        </div>
      </div>
    );
  }

  if (!user) {
    router.push('/');
    return null;
  }

  return (
    <div className="min-h-screen bg-black text-white">
      {/* Header */}
      <div className="bg-red-900/20 border-b border-red-500/30 p-6">
        <div className="container mx-auto flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-red-500">⚠️ Admin Panel</h1>
            <p className="text-gray-400">root.lol administration</p>
          </div>
          <div className="flex items-center gap-4">
            <div className="text-right">
              <p className="text-sm text-gray-400">Logged in as</p>
              <p className="font-semibold">{user.username}</p>
            </div>
            <button
              onClick={logout}
              className="px-4 py-2 bg-red-500 text-white rounded hover:bg-red-600 transition-colors"
            >
              Logout
            </button>
          </div>
        </div>
      </div>

      <div className="container mx-auto p-6">
        {/* Stats Cards */}
        {stats && (
          <div className="grid grid-cols-5 gap-4 mb-8">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="p-6 bg-gray-900 rounded-lg border border-gray-800"
            >
              <div className="text-gray-400 text-sm mb-2">Total Users</div>
              <div className="text-3xl font-bold text-white">{stats.totalUsers}</div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="p-6 bg-gray-900 rounded-lg border border-gray-800"
            >
              <div className="text-gray-400 text-sm mb-2">Premium Users</div>
              <div className="text-3xl font-bold text-yellow-500">{stats.premiumUsers}</div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="p-6 bg-gray-900 rounded-lg border border-gray-800"
            >
              <div className="text-gray-400 text-sm mb-2">Verified Users</div>
              <div className="text-3xl font-bold text-blue-500">{stats.verifiedUsers}</div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="p-6 bg-gray-900 rounded-lg border border-gray-800"
            >
              <div className="text-gray-400 text-sm mb-2">Total Views</div>
              <div className="text-3xl font-bold text-green-500">{stats.totalViews}</div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
              className="p-6 bg-gray-900 rounded-lg border border-gray-800"
            >
              <div className="text-gray-400 text-sm mb-2">Today's Signups</div>
              <div className="text-3xl font-bold text-purple-500">{stats.todaySignups}</div>
            </motion.div>
          </div>
        )}

        {/* Users Table */}
        <div className="bg-gray-900 rounded-lg border border-gray-800">
          <div className="p-6 border-b border-gray-800">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-bold">Users Management</h2>
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setCurrentPage(1);
                }}
                placeholder="Search users..."
                className="px-4 py-2 bg-gray-800 border border-gray-700 rounded text-white outline-none focus:border-red-500"
              />
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-800">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase">User</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase">Discord</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase">Status</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase">Views</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase">Joined</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-800">
                {loadingData ? (
                  <tr>
                    <td colSpan={6} className="px-6 py-8 text-center text-gray-500">
                      Loading users...
                    </td>
                  </tr>
                ) : users.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-6 py-8 text-center text-gray-500">
                      No users found
                    </td>
                  </tr>
                ) : (
                  users.map((user) => (
                    <tr key={user.id} className="hover:bg-gray-800/50 transition-colors">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center gap-3">
                          {user.avatar && (
                            <img
                              src={user.avatar}
                              alt={user.username}
                              className="w-10 h-10 rounded-full"
                            />
                          )}
                          <div>
                            <div className="flex items-center gap-2">
                              <span className="font-semibold text-white">{user.username}</span>
                              {user.isVerified && <span className="text-blue-500 text-xs">✓</span>}
                              {user.isPremium && <span className="text-yellow-500 text-xs">⭐</span>}
                              {user.isAdmin && <span className="text-red-500 text-xs">👑</span>}
                            </div>
                            <div className="text-xs text-gray-400">{user.email}</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-400">
                        {user.discordTag}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex flex-col gap-1">
                          {user.isPremium && (
                            <span className="px-2 py-1 bg-yellow-500/20 text-yellow-500 text-xs rounded">
                              Premium
                            </span>
                          )}
                          {user.isVerified && (
                            <span className="px-2 py-1 bg-blue-500/20 text-blue-500 text-xs rounded">
                              Verified
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-green-500 font-semibold">
                        {user.views}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-400">
                        {new Date(user.createdAt).toLocaleDateString()}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center gap-2">
                          <a
                            href={`${process.env.NEXT_PUBLIC_APP_URL}/${user.username}`}
                            target="_blank"
                            className="px-3 py-1 bg-gray-700 text-white text-xs rounded hover:bg-gray-600 transition-colors"
                          >
                            View
                          </a>
                          <button
                            onClick={() => handleVerify(user.id, user.isVerified)}
                            className={`px-3 py-1 text-xs rounded transition-colors ${
                              user.isVerified
                                ? 'bg-blue-500/20 text-blue-500 hover:bg-blue-500/30'
                                : 'bg-gray-700 text-white hover:bg-gray-600'
                            }`}
                          >
                            {user.isVerified ? 'Unverify' : 'Verify'}
                          </button>
                          {!user.isPremium && (
                            <button
                              onClick={() => handleGrantPremium(user.id)}
                              className="px-3 py-1 bg-yellow-500/20 text-yellow-500 text-xs rounded hover:bg-yellow-500/30 transition-colors"
                            >
                              Grant Premium
                            </button>
                          )}
                          {!user.isAdmin && (
                            <button
                              onClick={() => handleBanUser(user.id, user.username)}
                              className="px-3 py-1 bg-red-500/20 text-red-500 text-xs rounded hover:bg-red-500/30 transition-colors"
                            >
                              Ban
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="p-6 border-t border-gray-800 flex items-center justify-between">
              <button
                onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
                disabled={currentPage === 1}
                className="px-4 py-2 bg-gray-800 text-white rounded hover:bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                Previous
              </button>
              <span className="text-gray-400">
                Page {currentPage} of {totalPages}
              </span>
              <button
                onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))}
                disabled={currentPage === totalPages}
                className="px-4 py-2 bg-gray-800 text-white rounded hover:bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                Next
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}