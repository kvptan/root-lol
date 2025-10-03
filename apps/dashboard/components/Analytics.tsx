'use client';

import { useState, useEffect } from 'react';
import axios from 'axios';
import { motion } from 'framer-motion';

interface AnalyticsProps {
  user: any;
}

export default function Analytics({ user }: AnalyticsProps) {
  const [analytics, setAnalytics] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAnalytics();
  }, []);

  const fetchAnalytics = async () => {
    try {
      const response = await axios.get(
        `${process.env.NEXT_PUBLIC_API_URL}/api/analytics/me`
      );
      setAnalytics(response.data);
    } catch (error) {
      console.error('Failed to fetch analytics:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="text-center py-12">
        <div className="text-green-500 font-mono animate-pulse">
          Loading analytics...
        </div>
      </div>
    );
  }

  if (!user.isPremium) {
    return (
      <div className="text-center py-12">
        <div className="text-6xl mb-4">📊</div>
        <h3 className="text-2xl font-bold text-white mb-2">
          Analytics Available with Premium
        </h3>
        <p className="text-gray-400 mb-6">
          Upgrade to Premium to see detailed analytics about your profile views
        </p>
        <a
          href="#"
          className="inline-block px-6 py-3 bg-yellow-500 text-black font-semibold rounded-lg hover:bg-yellow-400 transition-colors"
        >
          Upgrade to Premium ⭐
        </a>
      </div>
    );
  }

  const totalViews = analytics?.totalViews || 0;
  const dailyStats = analytics?.dailyStats || [];

  // Calculate stats
  const last7Days = dailyStats.slice(0, 7);
  const last7DaysViews = last7Days.reduce((sum: number, day: any) => sum + day.views, 0);
  const avgViewsPerDay = last7Days.length > 0 ? Math.round(last7DaysViews / last7Days.length) : 0;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-6"
    >
      {/* Stats Cards */}
      <div className="grid grid-cols-3 gap-4">
        <div className="p-6 bg-gradient-to-br from-green-500/20 to-green-600/20 rounded-lg border border-green-500/30">
          <div className="text-green-500 text-sm font-medium mb-2">Total Views</div>
          <div className="text-4xl font-bold text-white">{totalViews}</div>
        </div>

        <div className="p-6 bg-gradient-to-br from-blue-500/20 to-blue-600/20 rounded-lg border border-blue-500/30">
          <div className="text-blue-500 text-sm font-medium mb-2">Last 7 Days</div>
          <div className="text-4xl font-bold text-white">{last7DaysViews}</div>
        </div>

        <div className="p-6 bg-gradient-to-br from-purple-500/20 to-purple-600/20 rounded-lg border border-purple-500/30">
          <div className="text-purple-500 text-sm font-medium mb-2">Avg. Daily Views</div>
          <div className="text-4xl font-bold text-white">{avgViewsPerDay}</div>
        </div>
      </div>

      {/* Daily Stats Table */}
      <div className="bg-gray-800 rounded-lg border border-gray-700 overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-700">
          <h3 className="text-lg font-semibold text-white">Daily Statistics</h3>
        </div>
        
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-900">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase">Date</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase">Views</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase">Visitors</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase">Device</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase">Browser</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-700">
              {dailyStats.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-6 py-8 text-center text-gray-500">
                    No data available yet
                  </td>
                </tr>
              ) : (
                dailyStats.map((stat: any, index: number) => (
                  <tr key={index} className="hover:bg-gray-700/50 transition-colors">
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-white">
                      {new Date(stat.date).toLocaleDateString('en-US', {
                        month: 'short',
                        day: 'numeric',
                        year: 'numeric',
                      })}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-green-500 font-semibold">
                      {stat.views}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-blue-500">
                      {stat.visitors}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-400">
                      {stat.device || 'Unknown'}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-400">
                      {stat.browser || 'Unknown'}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Chart Placeholder */}
      <div className="bg-gray-800 rounded-lg border border-gray-700 p-6">
        <h3 className="text-lg font-semibold text-white mb-4">Views Over Time</h3>
        <div className="h-64 flex items-center justify-center text-gray-500">
          <div className="text-center">
            <p className="text-4xl mb-2">📈</p>
            <p>Chart coming soon...</p>
          </div>
        </div>
      </div>
    </motion.div>
  );
}