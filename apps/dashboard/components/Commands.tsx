'use client';

import { useState, useEffect } from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';
import { motion, AnimatePresence } from 'framer-motion';

interface CommandsProps {
  user: any;
}

export default function Commands({ user }: CommandsProps) {
  const [commands, setCommands] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingCommand, setEditingCommand] = useState<any>(null);
  const [newCommand, setNewCommand] = useState({
    command: '',
    description: '',
    response: '',
  });

  useEffect(() => {
    fetchCommands();
  }, []);

  const fetchCommands = async () => {
    try {
      const response = await axios.get(
        `${process.env.NEXT_PUBLIC_API_URL}/api/commands/user/${user.id}`
      );
      setCommands(response.data);
    } catch (error) {
      console.error('Failed to fetch commands:', error);
    }
  };

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCommand.command || !newCommand.response) {
      toast.error('Command name and response are required');
      return;
    }

    setLoading(true);
    try {
      await axios.post(
        `${process.env.NEXT_PUBLIC_API_URL}/api/commands`,
        newCommand
      );
      
      toast.success('Command added!');
      setNewCommand({ command: '', description: '', response: '' });
      setShowAddForm(false);
      fetchCommands();
    } catch (error: any) {
      toast.error(error.response?.data?.error || 'Failed to add command');
    } finally {
      setLoading(false);
    }
  };

  const handleUpdate = async (id: string, data: any) => {
    setLoading(true);
    try {
      await axios.patch(
        `${process.env.NEXT_PUBLIC_API_URL}/api/commands/${id}`,
        data
      );
      
      toast.success('Command updated!');
      setEditingCommand(null);
      fetchCommands();
    } catch (error: any) {
      toast.error(error.response?.data?.error || 'Failed to update command');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this command?')) return;

    try {
      await axios.delete(
        `${process.env.NEXT_PUBLIC_API_URL}/api/commands/${id}`
      );
      toast.success('Command deleted!');
      fetchCommands();
    } catch (error: any) {
      toast.error(error.response?.data?.error || 'Failed to delete command');
    }
  };

  const handleToggleVisibility = async (id: string, visible: boolean) => {
    try {
      await axios.patch(
        `${process.env.NEXT_PUBLIC_API_URL}/api/commands/${id}`,
        { visible: !visible }
      );
      fetchCommands();
    } catch (error: any) {
      toast.error(error.response?.data?.error || 'Failed to update visibility');
    }
  };

  const commandTemplates = [
    {
      name: 'About',
      command: 'about',
      description: 'About me',
      response: 'Hi! I\'m a developer who loves coding and open source.',
    },
    {
      name: 'Skills',
      command: 'skills',
      description: 'My skills',
      response: 'Languages: JavaScript, TypeScript, Python\nFrameworks: React, Next.js, Node.js\nTools: Git, Docker, VS Code',
    },
    {
      name: 'Projects',
      command: 'projects',
      description: 'My projects',
      response: '1. Project One - Description\n2. Project Two - Description\n3. Project Three - Description',
    },
    {
      name: 'Contact',
      command: 'contact',
      description: 'Contact me',
      response: 'Email: your@email.com\nDiscord: username#0000',
    },
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-6"
    >
      {/* Info Banner */}
      <div className="p-4 bg-blue-500/10 border border-blue-500/30 rounded-lg">
        <p className="text-sm text-blue-400">
          💡 Commands are what users can type in your terminal. Create custom commands to share information!
        </p>
      </div>

      {/* Command Templates */}
      {commands.length === 0 && (
        <div>
          <h3 className="text-lg font-semibold text-white mb-3">Quick Start Templates</h3>
          <div className="grid grid-cols-2 gap-3">
            {commandTemplates.map((template) => (
              <button
                key={template.command}
                onClick={() => {
                  setNewCommand(template);
                  setShowAddForm(true);
                }}
                className="p-4 bg-gray-800 rounded-lg border border-gray-700 hover:border-green-500 transition-colors text-left"
              >
                <div className="text-green-500 font-semibold mb-1">{template.command}</div>
                <div className="text-sm text-gray-400">{template.description}</div>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Add Button */}
      {!showAddForm && (
        <button
          onClick={() => setShowAddForm(true)}
          className="w-full py-3 border-2 border-dashed border-gray-700 rounded-lg text-gray-400 hover:border-green-500 hover:text-green-500 transition-colors"
        >
          + Add Custom Command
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
            <h3 className="text-lg font-semibold text-white mb-4">Add Command</h3>

            {/* Command Name */}
            <div>
              <label className="block text-sm font-medium text-gray-400 mb-2">
                Command Name
              </label>
              <input
                type="text"
                value={newCommand.command}
                onChange={(e) => setNewCommand({ ...newCommand, command: e.target.value.toLowerCase().replace(/\s/g, '') })}
                placeholder="e.g., projects"
                className="w-full px-4 py-3 bg-gray-900 border border-gray-700 rounded-lg text-white font-mono focus:border-green-500 outline-none"
                required
              />
              <p className="text-xs text-gray-500 mt-1">
                Users will type this to see your response
              </p>
            </div>

            {/* Description */}
            <div>
              <label className="block text-sm font-medium text-gray-400 mb-2">
                Description (Optional)
              </label>
              <input
                type="text"
                value={newCommand.description}
                onChange={(e) => setNewCommand({ ...newCommand, description: e.target.value })}
                placeholder="e.g., View my projects"
                className="w-full px-4 py-3 bg-gray-900 border border-gray-700 rounded-lg text-white focus:border-green-500 outline-none"
              />
            </div>

            {/* Response */}
            <div>
              <label className="block text-sm font-medium text-gray-400 mb-2">
                Response
              </label>
              <textarea
                value={newCommand.response}
                onChange={(e) => setNewCommand({ ...newCommand, response: e.target.value })}
                placeholder="What should be displayed when this command is typed?"
                rows={6}
                className="w-full px-4 py-3 bg-gray-900 border border-gray-700 rounded-lg text-white font-mono focus:border-green-500 outline-none resize-none"
                required
              />
              <p className="text-xs text-gray-500 mt-1">
                Supports multi-line text. Use \n for line breaks.
              </p>
            </div>

            {/* Actions */}
            <div className="flex gap-3">
              <button
                type="submit"
                disabled={loading}
                className="flex-1 py-2 bg-green-500 text-black font-semibold rounded-lg hover:bg-green-400 transition-colors disabled:opacity-50"
              >
                {loading ? 'Adding...' : 'Add Command'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowAddForm(false);
                  setNewCommand({ command: '', description: '', response: '' });
                }}
                className="px-6 py-2 bg-gray-700 text-white rounded-lg hover:bg-gray-600 transition-colors"
              >
                Cancel
              </button>
            </div>
          </motion.form>
        )}
      </AnimatePresence>

      {/* Commands List */}
      <div className="space-y-3">
        <AnimatePresence>
          {commands.length === 0 ? (
            <div className="text-center py-12 text-gray-500">
              <p className="text-4xl mb-4">⌨️</p>
              <p>No custom commands yet. Add your first one!</p>
            </div>
          ) : (
            commands.map((command) => (
              <motion.div
                key={command.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                className="p-4 bg-gray-800 rounded-lg border border-gray-700"
              >
                {editingCommand?.id === command.id ? (
                  // Edit Mode
                  <div className="space-y-3">
                    <input
                      type="text"
                      value={editingCommand.command}
                      onChange={(e) => setEditingCommand({ ...editingCommand, command: e.target.value })}
                      className="w-full px-3 py-2 bg-gray-900 border border-gray-700 rounded text-white font-mono"
                      disabled={command.isDefault}
                    />
                    <input
                      type="text"
                      value={editingCommand.description || ''}
                      onChange={(e) => setEditingCommand({ ...editingCommand, description: e.target.value })}
                      placeholder="Description"
                      className="w-full px-3 py-2 bg-gray-900 border border-gray-700 rounded text-white"
                    />
                    <textarea
                      value={editingCommand.response}
                      onChange={(e) => setEditingCommand({ ...editingCommand, response: e.target.value })}
                      rows={4}
                      className="w-full px-3 py-2 bg-gray-900 border border-gray-700 rounded text-white font-mono resize-none"
                    />
                    <div className="flex gap-2">
                      <button
                        onClick={() => handleUpdate(command.id, editingCommand)}
                        disabled={loading}
                        className="px-4 py-2 bg-green-500 text-black rounded hover:bg-green-400 transition-colors"
                      >
                        Save
                      </button>
                      <button
                        onClick={() => setEditingCommand(null)}
                        className="px-4 py-2 bg-gray-700 text-white rounded hover:bg-gray-600 transition-colors"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                ) : (
                  // View Mode
                  <div>
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                          <code className="text-green-500 font-semibold text-lg">
                            {command.command}
                          </code>
                          {command.isDefault && (
                            <span className="px-2 py-1 bg-blue-500/20 text-blue-400 text-xs rounded">
                              Default
                            </span>
                          )}
                        </div>
                        {command.description && (
                          <p className="text-sm text-gray-400 mb-2">{command.description}</p>
                        )}
                        <div className="p-3 bg-gray-900 rounded border border-gray-700">
                          <pre className="text-sm text-gray-300 whitespace-pre-wrap font-mono">
                            {command.response}
                          </pre>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      {/* Visibility Toggle */}
                      <button
                        onClick={() => handleToggleVisibility(command.id, command.visible)}
                        className={`px-3 py-1 rounded text-sm ${
                          command.visible
                            ? 'bg-green-500/20 text-green-500'
                            : 'bg-gray-700 text-gray-400'
                        }`}
                      >
                        {command.visible ? '👁️ Visible' : '🚫 Hidden'}
                      </button>

                      {/* Edit */}
                      <button
                        onClick={() => setEditingCommand(command)}
                        className="px-3 py-1 bg-blue-500/20 text-blue-500 rounded text-sm hover:bg-blue-500/30 transition-colors"
                      >
                        Edit
                      </button>

                      {/* Delete */}
                      {!command.isDefault && (
                        <button
                          onClick={() => handleDelete(command.id)}
                          className="px-3 py-1 bg-red-500/20 text-red-500 rounded text-sm hover:bg-red-500/30 transition-colors"
                        >
                          Delete
                        </button>
                      )}
                    </div>
                  </div>
                )}
              </motion.div>
            ))
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
}