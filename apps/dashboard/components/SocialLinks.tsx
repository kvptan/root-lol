'use client';

import { useState, useEffect } from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';
import { motion, AnimatePresence } from 'framer-motion';

interface SocialLinksProps {
  user: any;
}

export default function SocialLinks({ user }: SocialLinksProps) {
  const [socials, setSocials] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [showAddForm, setShowAddForm] = useState(false);
  const [newSocial, setNewSocial] = useState({
    platform: '',
    username: '',
    url: '',
  });

  const popularPlatforms = [
    { name: 'Discord', icon: '💬', placeholder: 'username#0000' },
    { name: 'GitHub', icon: '🐙', placeholder: 'username' },
    { name: 'Twitter', icon: '🐦', placeholder: '@username' },
    { name: 'Instagram', icon: '📷', placeholder: '@username' },
    { name: 'YouTube', icon: '📺', placeholder: 'channel' },
    { name: 'Twitch', icon: '🎮', placeholder: 'username' },
    { name: 'TikTok', icon: '🎵', placeholder: '@username' },
    { name: 'LinkedIn', icon: '💼', placeholder: 'username' },
    { name: 'Spotify', icon: '🎧', placeholder: 'username' },
    { name: 'Steam', icon: '🎮', placeholder: 'username' },
  ];

  useEffect(() => {
    fetchSocials();
  }, []);

  const fetchSocials = async () => {
    try {
      const response = await axios.get(
        `${process.env.NEXT_PUBLIC_API_URL}/api/socials/user/${user.id}`
      );
      setSocials(response.data);
    } catch (error) {
      console.error('Failed to fetch socials:', error);
    }
  };

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSocial.platform || !newSocial.url) {
      toast.error('Platform and URL are required');
      return;
    }

    setLoading(true);
    try {
      await axios.post(
        `${process.env.NEXT_PUBLIC_API_URL}/api/socials`,
        newSocial
      );
      
      toast.success('Social link added!');
      setNewSocial({ platform: '', username: '', url: '' });
      setShowAddForm(false);
      fetchSocials();
    } catch (error: any) {
      toast.error(error.response?.data?.error || 'Failed to add social link');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this link?')) return;

    try {
      await axios.delete(
        `${process.env.NEXT_PUBLIC_API_URL}/api/socials/${id}`
      );
      toast.success('Social link deleted!');
      fetchSocials();
    } catch (error: any) {
      toast.error(error.response?.data?.error || 'Failed to delete social link');
    }
  };

  const handleToggleVisibility = async (id: string, visible: boolean) => {
    try {
      await axios.patch(
        `${process.env.NEXT_PUBLIC_API_URL}/api/socials/${id}`,
        { visible: !visible }
      );
      fetchSocials();
    } catch (error: any) {
      toast.error(error.response?.data?.error || 'Failed to update visibility');
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-6"
    >
      {/* Add Button */}
      {!showAddForm && (
        <button
          onClick={() => setShowAddForm(true)}
          className="w-full py-3 border-2 border-dashed border-gray-700 rounded-lg text-gray-400 hover:border-green-500 hover:text-green-500 transition-colors"
        >
          + Add Social Link
        </button>
      )}

      {/* Add Form */}
      <AnimatePresence>
        {showAddForm && (
          <motion.form
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            onSubmit={handleAdd}
            className="p-6 bg-gray-800 rounded-lg border border-gray-700 space-y-4"
          >
            <h3 className="text-lg font-semibold text-white mb-4">Add Social Link</h3>

            {/* Popular Platforms */}
            <div>
              <label className="block text-sm font-medium text-gray-400 mb-2">
                Quick Select
              </label>
              <div className="grid grid-cols-5 gap-2">
                {popularPlatforms.map((platform) => (
                  <button
                    key={platform.name}
                    type="button"
                    onClick={() => setNewSocial({ ...newSocial, platform: platform.name })}
                    className={`p-3 rounded-lg border ${
                      newSocial.platform === platform.name
                        ? 'border-green-500 bg-green-500/20'
                        : 'border-gray-700 hover:border-gray-600'
                    } transition-colors`}
                  >
                    <div className="text-2xl mb-1">{platform.icon}</div>
                    <div className="text-xs text-white">{platform.name}</div>
                  </button>
                ))}
              </div>
            </div>

            {/* Platform Name */}
            <div>
              <label className="block text-sm font-medium text-gray-400 mb-2">
                Platform Name
              </label>
              <input
                type="text"
                value={newSocial.platform}
                onChange={(e) => setNewSocial({ ...newSocial, platform: e.target.value })}
                placeholder="e.g., GitHub"
                className="w-full px-4 py-3 bg-gray-900 border border-gray-700 rounded-lg text-white focus:border-green-500 outline-none"
                required
              />
            </div>

            {/* Username */}
            <div>
              <label className="block text-sm font-medium text-gray-400 mb-2">
                Username (Optional)
              </label>
              <input
                type="text"
                value={newSocial.username}
                onChange={(e) => setNewSocial({ ...newSocial, username: e.target.value })}
                placeholder="Your username"
                className="w-full px-4 py-3 bg-gray-900 border border-gray-700 rounded-lg text-white focus:border-green-500 outline-none"
              />
            </div>

            {/* URL */}
            <div>
              <label className="block text-sm font-medium text-gray-400 mb-2">
                URL
              </label>
              <input
                type="url"
                value={newSocial.url}
                onChange={(e) => setNewSocial({ ...newSocial, url: e.target.value })}
                placeholder="https://..."
                className="w-full px-4 py-3 bg-gray-900 border border-gray-700 rounded-lg text-white focus:border-green-500 outline-none"
                required
              />
            </div>

            {/* Actions */}
            <div className="flex gap-3">
              <button
                type="submit"
                disabled={loading}
                className="flex-1 py-2 bg-green-500 text-black font-semibold rounded-lg hover:bg-green-400 transition-colors disabled:opacity-50"
              >
                {loading ? 'Adding...' : 'Add Link'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowAddForm(false);
                  setNewSocial({ platform: '', username: '', url: '' });
                }}
                className="px-6 py-2 bg-gray-700 text-white rounded-lg hover:bg-gray-600 transition-colors"
              >
                Cancel
              </button>
            </div>
          </motion.form>
        )}
      </AnimatePresence>

      {/* Social Links List */}
      <div className="space-y-3">
        <AnimatePresence>
          {socials.length === 0 ? (
            <div className="text-center py-12 text-gray-500">
              <p className="text-4xl mb-4">🔗</p>
              <p>No social links yet. Add your first one!</p>
            </div>
          ) : (
            socials.map((social) => (
              <motion.div
                key={social.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                className="flex items-center justify-between p-4 bg-gray-800 rounded-lg border border-gray-700"
              >
                <div className="flex items-center gap-4 flex-1">
                  <div className="text-2xl">
                    {popularPlatforms.find((p) => p.name === social.platform)?.icon || '🔗'}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-white">{social.platform}</p>
                    <p className="text-sm text-gray-400 truncate">{social.url}</p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  {/* Visibility Toggle */}
                  <button
                    onClick={() => handleToggleVisibility(social.id, social.visible)}
                    className={`px-3 py-1 rounded text-sm ${
                      social.visible
                        ? 'bg-green-500/20 text-green-500'
                        : 'bg-gray-700 text-gray-400'
                    }`}
                  >
                    {social.visible ? '👁️ Visible' : '🚫 Hidden'}
                  </button>

                  {/* Delete */}
                  <button
                    onClick={() => handleDelete(social.id)}
                    className="px-3 py-1 bg-red-500/20 text-red-500 rounded text-sm hover:bg-red-500/30 transition-colors"
                  >
                    Delete
                  </button>
                </div>
              </motion.div>
            ))
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
}