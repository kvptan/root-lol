'use client';

import { useAuthStore } from '@/lib/store';
import { motion } from 'framer-motion';

interface SidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  user: any;
}

export default function Sidebar({ activeTab, setActiveTab, user }: SidebarProps) {
  const { logout } = useAuthStore();

  const tabs = [
    { id: 'profile', icon: '👤', label: 'Profile' },
    { id: 'appearance', icon: '🎨', label: 'Appearance' },
    { id: 'socials', icon: '🔗', label: 'Social Links' },
    { id: 'commands', icon: '⌨️', label: 'Commands' },
    { id: 'analytics', icon: '📊', label: 'Analytics' },
    { id: 'premium', icon: '⭐', label: 'Premium' },
  ];

  return (
    <div className="fixed left-0 top-0 h-screen w-64 bg-gray-900 border-r border-gray-800 flex flex-col">
      {/* Logo */}
      <div className="p-6 border-b border-gray-800">
        <h1 className="text-2xl font-bold text-green-500">root.lol</h1>
        <p className="text-xs text-gray-400 mt-1">Dashboard</p>
      </div>

      {/* User Info */}
      <div className="p-4 border-b border-gray-800">
        <div className="flex items-center gap-3">
          {user.avatar && (
            <img
              src={user.avatar}
              alt={user.username}
              className="w-12 h-12 rounded-full border-2 border-green-500"
            />
          )}
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-1">
              <p className="text-sm font-semibold truncate">{user.username}</p>
              {user.isVerified && <span className="text-blue-500 text-xs">✓</span>}
              {user.isPremium && <span className="text-yellow-500 text-xs">⭐</span>}
            </div>
            <p className="text-xs text-gray-400 truncate">{user.discordTag}</p>
          </div>
        </div>
        <a
          href={`${process.env.NEXT_PUBLIC_APP_URL}/${user.username}`}
          target="_blank"
          className="mt-3 block w-full text-center py-2 bg-green-500/20 text-green-500 rounded text-xs hover:bg-green-500/30 transition-colors"
        >
          View Profile →
        </a>
      </div>

      {/* Navigation */}
      <nav className="flex-1 p-4 space-y-2 overflow-y-auto">
        {tabs.map((tab) => (
          <motion.button
            key={tab.id}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => setActiveTab(tab.id)}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-left transition-colors ${
              activeTab === tab.id
                ? 'bg-green-500 text-black font-semibold'
                : 'text-gray-400 hover:bg-gray-800 hover:text-white'
            }`}
          >
            <span className="text-xl">{tab.icon}</span>
            <span>{tab.label}</span>
          </motion.button>
        ))}
      </nav>

      {/* Footer */}
      <div className="p-4 border-t border-gray-800 space-y-2">
        <button
          onClick={logout}
          className="w-full py-2 text-red-500 hover:bg-red-500/20 rounded transition-colors text-sm"
        >
          Logout
        </button>
      </div>
    </div>
  );
}