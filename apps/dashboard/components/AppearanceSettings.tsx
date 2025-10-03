'use client';

import { useState } from 'react';
import axios from 'axios';
import { useAuthStore } from '@/lib/store';
import toast from 'react-hot-toast';
import { motion } from 'framer-motion';
import { HexColorPicker } from 'react-colorful';

interface AppearanceSettingsProps {
  user: any;
}

export default function AppearanceSettings({ user }: AppearanceSettingsProps) {
  const { updateUser } = useAuthStore();
  const [loading, setLoading] = useState(false);
  const [showColorPicker, setShowColorPicker] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    primaryColor: user.profile?.primaryColor || '#00ff00',
    secondaryColor: user.profile?.secondaryColor || '#00aa00',
    backgroundColor: user.profile?.backgroundColor || '#000000',
    prompt: user.profile?.prompt || 'user@root.lol:~$',
    welcomeMessage: user.profile?.welcomeMessage || '',
    asciiArt: user.profile?.asciiArt || '',
    showDiscordStatus: user.profile?.showDiscordStatus ?? true,
    showSpotify: user.profile?.showSpotify ?? true,
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const response = await axios.patch(
        `${process.env.NEXT_PUBLIC_API_URL}/api/users/me/profile`,
        formData
      );

      updateUser({ profile: response.data });
      toast.success('Appearance updated successfully!');
    } catch (error: any) {
      toast.error(error.response?.data?.error || 'Failed to update appearance');
    } finally {
      setLoading(false);
    }
  };

  const presetThemes = [
    { name: 'Matrix', primary: '#00ff00', secondary: '#00aa00', bg: '#000000' },
    { name: 'Cyberpunk', primary: '#ff00ff', secondary: '#aa00aa', bg: '#0a0a0a' },
    { name: 'Ocean', primary: '#00d4ff', secondary: '#0088ff', bg: '#001a2e' },
    { name: 'Fire', primary: '#ff4500', secondary: '#cc3700', bg: '#1a0500' },
    { name: 'Hacker', primary: '#33ff33', secondary: '#00cc00', bg: '#0d0d0d' },
    { name: 'Purple', primary: '#9d4edd', secondary: '#7b2cbf', bg: '#10002b' },
  ];

  const applyTheme = (theme: any) => {
    setFormData({
      ...formData,
      primaryColor: theme.primary,
      secondaryColor: theme.secondary,
      backgroundColor: theme.bg,
    });
    toast.success(`${theme.name} theme applied!`);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
    >
      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Preset Themes */}
        <div>
          <label className="block text-sm font-medium text-gray-400 mb-3">
            Preset Themes
          </label>
          <div className="grid grid-cols-3 gap-3">
            {presetThemes.map((theme) => (
              <button
                key={theme.name}
                type="button"
                onClick={() => applyTheme(theme)}
                className="p-4 rounded-lg border border-gray-700 hover:border-gray-600 transition-colors"
                style={{ backgroundColor: theme.bg }}
              >
                <div className="flex items-center gap-2 mb-2">
                  <div
                    className="w-4 h-4 rounded-full"
                    style={{ backgroundColor: theme.primary }}
                  />
                  <div
                    className="w-4 h-4 rounded-full"
                    style={{ backgroundColor: theme.secondary }}
                  />
                </div>
                <p className="text-sm font-medium text-white">{theme.name}</p>
              </button>
            ))}
          </div>
        </div>

        {/* Color Pickers */}
        <div className="grid grid-cols-3 gap-4">
          {/* Primary Color */}
          <div>
            <label className="block text-sm font-medium text-gray-400 mb-2">
              Primary Color
            </label>
            <div className="relative">
              <button
                type="button"
                onClick={() => setShowColorPicker(showColorPicker === 'primary' ? null : 'primary')}
                className="w-full h-12 rounded-lg border-2 border-gray-700 hover:border-gray-600 transition-colors flex items-center justify-center gap-2"
                style={{ backgroundColor: formData.primaryColor }}
              >
                <span className="text-white font-mono text-sm">
                  {formData.primaryColor}
                </span>
              </button>
              {showColorPicker === 'primary' && (
                <div className="absolute top-full mt-2 z-10 bg-gray-800 p-3 rounded-lg border border-gray-700">
                  <HexColorPicker
                    color={formData.primaryColor}
                    onChange={(color) => setFormData({ ...formData, primaryColor: color })}
                  />
                </div>
              )}
            </div>
          </div>

          {/* Secondary Color */}
          <div>
            <label className="block text-sm font-medium text-gray-400 mb-2">
              Secondary Color
            </label>
            <div className="relative">
              <button
                type="button"
                onClick={() => setShowColorPicker(showColorPicker === 'secondary' ? null : 'secondary')}
                className="w-full h-12 rounded-lg border-2 border-gray-700 hover:border-gray-600 transition-colors flex items-center justify-center gap-2"
                style={{ backgroundColor: formData.secondaryColor }}
              >
                <span className="text-white font-mono text-sm">
                  {formData.secondaryColor}
                </span>
              </button>
              {showColorPicker === 'secondary' && (
                <div className="absolute top-full mt-2 z-10 bg-gray-800 p-3 rounded-lg border border-gray-700">
                  <HexColorPicker
                    color={formData.secondaryColor}
                    onChange={(color) => setFormData({ ...formData, secondaryColor: color })}
                  />
                </div>
              )}
            </div>
          </div>

          {/* Background Color */}
          <div>
            <label className="block text-sm font-medium text-gray-400 mb-2">
              Background Color
            </label>
            <div className="relative">
              <button
                type="button"
                onClick={() => setShowColorPicker(showColorPicker === 'background' ? null : 'background')}
                className="w-full h-12 rounded-lg border-2 border-gray-700 hover:border-gray-600 transition-colors flex items-center justify-center gap-2"
                style={{ backgroundColor: formData.backgroundColor }}
              >
                <span className="text-white font-mono text-sm">
                  {formData.backgroundColor}
                </span>
              </button>
              {showColorPicker === 'background' && (
                <div className="absolute top-full mt-2 z-10 bg-gray-800 p-3 rounded-lg border border-gray-700">
                  <HexColorPicker
                    color={formData.backgroundColor}
                    onChange={(color) => setFormData({ ...formData, backgroundColor: color })}
                  />
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Terminal Prompt */}
        <div>
          <label className="block text-sm font-medium text-gray-400 mb-2">
            Terminal Prompt
          </label>
          <input
            type="text"
            value={formData.prompt}
            onChange={(e) => setFormData({ ...formData, prompt: e.target.value })}
            placeholder="user@root.lol:~$"
            className="w-full px-4 py-3 bg-gray-800 border border-gray-700 rounded-lg text-white font-mono focus:border-green-500 focus:ring-1 focus:ring-green-500 outline-none transition-colors"
            maxLength={50}
          />
          <p className="text-xs text-gray-500 mt-1">
            This will be displayed before each command
          </p>
        </div>

        {/* Welcome Message */}
        <div>
          <label className="block text-sm font-medium text-gray-400 mb-2">
            Welcome Message
          </label>
          <textarea
            value={formData.welcomeMessage}
            onChange={(e) => setFormData({ ...formData, welcomeMessage: e.target.value })}
            placeholder="Welcome to my terminal! Type 'help' to get started."
            rows={3}
            className="w-full px-4 py-3 bg-gray-800 border border-gray-700 rounded-lg text-white font-mono focus:border-green-500 focus:ring-1 focus:ring-green-500 outline-none transition-colors resize-none"
            maxLength={500}
          />
        </div>

        {/* ASCII Art */}
        <div>
          <label className="block text-sm font-medium text-gray-400 mb-2">
            ASCII Art Banner
          </label>
          <textarea
            value={formData.asciiArt}
            onChange={(e) => setFormData({ ...formData, asciiArt: e.target.value })}
            placeholder="Paste your ASCII art here..."
            rows={8}
            className="w-full px-4 py-3 bg-gray-800 border border-gray-700 rounded-lg text-white font-mono text-xs focus:border-green-500 focus:ring-1 focus:ring-green-500 outline-none transition-colors resize-none"
            maxLength={2000}
          />
          <p className="text-xs text-gray-500 mt-1">
            Create ASCII art at <a href="https://patorjk.com/software/taag/" target="_blank" className="text-green-500 hover:underline">patorjk.com</a>
          </p>
        </div>

        {/* Feature Toggles */}
        <div className="space-y-3">
          <label className="block text-sm font-medium text-gray-400 mb-3">
            Features
          </label>
          
          <label className="flex items-center justify-between p-4 bg-gray-800 rounded-lg cursor-pointer hover:bg-gray-750 transition-colors">
            <span className="text-white">Show Discord Status</span>
            <input
              type="checkbox"
              checked={formData.showDiscordStatus}
              onChange={(e) => setFormData({ ...formData, showDiscordStatus: e.target.checked })}
              className="w-5 h-5 text-green-500 bg-gray-700 border-gray-600 rounded focus:ring-green-500"
            />
          </label>

          <label className="flex items-center justify-between p-4 bg-gray-800 rounded-lg cursor-pointer hover:bg-gray-750 transition-colors">
            <span className="text-white">Show Spotify Status</span>
            <input
              type="checkbox"
              checked={formData.showSpotify}
              onChange={(e) => setFormData({ ...formData, showSpotify: e.target.checked })}
              className="w-5 h-5 text-green-500 bg-gray-700 border-gray-600 rounded focus:ring-green-500"
            />
          </label>
        </div>

        {/* Preview */}
        <div>
          <label className="block text-sm font-medium text-gray-400 mb-2">
            Preview
          </label>
          <div
            className="p-6 rounded-lg border-2 font-mono"
            style={{
              backgroundColor: formData.backgroundColor,
              borderColor: formData.primaryColor,
            }}
          >
            <div className="mb-4">
              <span style={{ color: formData.primaryColor }}>
                {formData.prompt}
              </span>
              <span className="text-white ml-2">help</span>
            </div>
            <div style={{ color: formData.secondaryColor }}>
              Available commands:
              <br />
              help - Show all commands
              <br />
              about - About me
            </div>
          </div>
        </div>

        {/* Submit Button */}
        <button
          type="submit"
          disabled={loading}
          className="w-full py-3 bg-green-500 text-black font-semibold rounded-lg hover:bg-green-400 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {loading ? 'Saving...' : 'Save Appearance'}
        </button>
      </form>
    </motion.div>
  );
}