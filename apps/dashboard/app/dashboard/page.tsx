'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/lib/store';
import Sidebar from '@/components/Sidebar';
import ProfileSettings from '@/components/ProfileSettings';
import AppearanceSettings from '@/components/AppearanceSettings';
import SocialLinks from '@/components/SocialLinks';
import Commands from '@/components/Commands';
import Analytics from '@/components/Analytics';
import Premium from '@/components/Premium';

export default function DashboardPage() {
  const router = useRouter();
  const { user, loading, fetchUser, token } = useAuthStore();
  const [activeTab, setActiveTab] = useState('profile');

  useEffect(() => {
    if (!token) {
      router.push('/');
      return;
    }
    fetchUser();
  }, [token]);

  if (loading) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <div className="text-green-500 font-mono text-xl animate-pulse">
          Loading dashboard...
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
      <div className="flex">
        {/* Sidebar */}
        <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} user={user} />

        {/* Main Content */}
        <div className="flex-1 p-8 ml-64">
          <div className="max-w-6xl mx-auto">
            {/* Header */}
            <div className="mb-8">
              <h1 className="text-4xl font-bold text-green-500 mb-2">
                {activeTab.charAt(0).toUpperCase() + activeTab.slice(1)}
              </h1>
              <p className="text-gray-400">
                Customize your terminal portfolio
              </p>
            </div>

            {/* Content */}
            <div className="bg-gray-900/50 rounded-lg border border-gray-800 p-6">
              {activeTab === 'profile' && <ProfileSettings user={user} />}
              {activeTab === 'appearance' && <AppearanceSettings user={user} />}
              {activeTab === 'socials' && <SocialLinks user={user} />}
              {activeTab === 'commands' && <Commands user={user} />}
              {activeTab === 'analytics' && <Analytics user={user} />}
              {activeTab === 'premium' && <Premium user={user} />}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}