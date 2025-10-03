'use client';

import { useEffect, useState } from 'react';
import axios from 'axios';
import { motion } from 'framer-motion';

interface DiscordStatusProps {
  discordId: string;
}

interface LanyardData {
  discord_status: 'online' | 'idle' | 'dnd' | 'offline';
  activities: any[];
  spotify: {
    song: string;
    artist: string;
    album: string;
    album_art_url: string;
  } | null;
}

export default function DiscordStatus({ discordId }: DiscordStatusProps) {
  const [status, setStatus] = useState<LanyardData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStatus();
    const interval = setInterval(fetchStatus, 30000); // Update every 30s
    return () => clearInterval(interval);
  }, [discordId]);

  const fetchStatus = async () => {
    try {
      const response = await axios.get(
        `https://api.lanyard.rest/v1/users/${discordId}`
      );
      
      if (response.data.success) {
        setStatus(response.data.data);
      }
    } catch (error) {
      console.error('Failed to fetch Discord status:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading || !status) return null;

  const statusColors: Record<string, string> = {
    online: '#43b581',
    idle: '#faa61a',
    dnd: '#f04747',
    offline: '#747f8d',
  };

  const statusLabels: Record<string, string> = {
    online: 'Online',
    idle: 'Idle',
    dnd: 'Do Not Disturb',
    offline: 'Offline',
  };

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      className="flex flex-col gap-3"
    >
      {/* Status card */}
      <div className="flex items-center gap-3 bg-gray-900/80 backdrop-blur-sm rounded-lg px-4 py-3 border border-gray-800">
        {/* Status indicator */}
        <div className="relative">
          <div
            className="w-3 h-3 rounded-full"
            style={{ backgroundColor: statusColors[status.discord_status] }}
          />
          {status.discord_status === 'online' && (
            <motion.div
              animate={{ scale: [1, 1.5, 1], opacity: [0.5, 0, 0.5] }}
              transition={{ repeat: Infinity, duration: 2 }}
              className="absolute inset-0 w-3 h-3 rounded-full"
              style={{ backgroundColor: statusColors[status.discord_status] }}
            />
          )}
        </div>

        {/* Status text */}
        <div className="text-sm">
          <div className="text-gray-400 text-xs">Discord</div>
          <div className="text-white font-medium">
            {statusLabels[status.discord_status]}
          </div>
        </div>
      </div>

      {/* Spotify */}
      {status.spotify && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center gap-3 bg-gray-900/80 backdrop-blur-sm rounded-lg p-3 border border-gray-800"
        >
          {status.spotify.album_art_url && (
            <img
              src={status.spotify.album_art_url}
              alt="Album Art"
              className="w-12 h-12 rounded"
            />
          )}
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-1">
              <svg className="w-4 h-4 text-green-500" fill="currentColor" viewBox="0 0 24 24">
                <path d="M12 0C5.4 0 0 5.4 0 12s5.4 12 12 12 12-5.4 12-12S18.66 0 12 0zm5.521 17.34c-.24.359-.66.48-1.021.24-2.82-1.74-6.36-2.101-10.561-1.141-.418.122-.779-.179-.899-.539-.12-.421.18-.78.54-.9 4.56-1.021 8.52-.6 11.64 1.32.42.18.479.659.301 1.02zm1.44-3.3c-.301.42-.841.6-1.262.3-3.239-1.98-8.159-2.58-11.939-1.38-.479.12-1.02-.12-1.14-.6-.12-.48.12-1.021.6-1.141C9.6 9.9 15 10.561 18.72 12.84c.361.181.54.78.241 1.2zm.12-3.36C15.24 8.4 8.82 8.16 5.16 9.301c-.6.179-1.2-.181-1.38-.721-.18-.601.18-1.2.72-1.381 4.26-1.26 11.28-1.02 15.721 1.621.539.3.719 1.02.419 1.56-.299.421-1.02.599-1.559.3z"/>
              </svg>
              <span className="text-xs text-gray-400">Listening to Spotify</span>
            </div>
            <div className="text-sm text-white font-medium truncate">
              {status.spotify.song}
            </div>
            <div className="text-xs text-gray-400 truncate">
              {status.spotify.artist}
            </div>
          </div>
        </motion.div>
      )}

      {/* Activities (Games, etc.) */}
      {status.activities && status.activities.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-gray-900/80 backdrop-blur-sm rounded-lg p-3 border border-gray-800"
        >
          {status.activities.map((activity: any, index: number) => (
            <div key={index} className="text-sm">
              <div className="text-gray-400 text-xs mb-1">
                {activity.type === 0 ? 'Playing' : 'Activity'}
              </div>
              <div className="text-white font-medium">{activity.name}</div>
              {activity.details && (
                <div className="text-xs text-gray-400 mt-1">{activity.details}</div>
              )}
            </div>
          ))}
        </motion.div>
      )}
    </motion.div>
  );
}