'use client';

import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

interface TerminalProps {
  profile: any;
}

interface CommandOutput {
  id: string;
  command: string;
  output: string;
  timestamp: Date;
}

export default function Terminal({ profile }: TerminalProps) {
  const [input, setInput] = useState('');
  const [history, setHistory] = useState<CommandOutput[]>([]);
  const [commandHistory, setCommandHistory] = useState<string[]>([]);
  const [historyIndex, setHistoryIndex] = useState(-1);
  const inputRef = useRef<HTMLInputElement>(null);
  const terminalRef = useRef<HTMLDivElement>(null);

  // Build commands object
  const commands: { [key: string]: string } = {};
  
  profile.commands.forEach((cmd: any) => {
    commands[cmd.command.toLowerCase()] = cmd.response;
  });

  // Add built-in commands
  commands.clear = '__CLEAR__';
  commands.cls = '__CLEAR__';
  
  if (!commands.help) {
    commands.help = `Available commands:\n${profile.commands
      .filter((c: any) => c.visible)
      .map((c: any) => `  ${c.command.padEnd(15)} ${c.description || ''}`)
      .join('\n')}\n  clear          Clear the terminal\n  cls            Clear the terminal`;
  }

  useEffect(() => {
    // Show welcome message and ASCII art
    const welcomeMessages: string[] = [];
    
    if (profile.profile.asciiArt) {
      welcomeMessages.push(profile.profile.asciiArt);
    }
    
    if (profile.profile.welcomeMessage) {
      welcomeMessages.push(profile.profile.welcomeMessage);
    }
    
    if (welcomeMessages.length === 0) {
      welcomeMessages.push(`Welcome to ${profile.username}'s terminal!\nType 'help' to see available commands.`);
    }

    welcomeMessages.forEach((msg) => {
      addOutput('', msg);
    });
  }, []);

  useEffect(() => {
    // Auto scroll to bottom
    if (terminalRef.current) {
      terminalRef.current.scrollTop = terminalRef.current.scrollHeight;
    }
  }, [history]);

  const addOutput = (command: string, output: string) => {
    setHistory((prev) => [
      ...prev,
      {
        id: Date.now().toString() + Math.random(),
        command,
        output,
        timestamp: new Date(),
      },
    ]);
  };

  const executeCommand = (cmd: string) => {
    const trimmed = cmd.trim().toLowerCase();

    if (!trimmed) return;

    // Add to command history
    setCommandHistory((prev) => [...prev, trimmed]);
    setHistoryIndex(-1);

    // Clear command
    if (trimmed === 'clear' || trimmed === 'cls') {
      setHistory([]);
      return;
    }

    // Execute command
    if (commands[trimmed]) {
      addOutput(trimmed, commands[trimmed]);
    } else {
      // Check for partial matches
      const matches = Object.keys(commands)
        .filter((c) => c !== '__CLEAR__' && c.startsWith(trimmed))
        .filter((c) => c !== 'clear' && c !== 'cls');

      if (matches.length > 0) {
        addOutput(
          trimmed,
          `Did you mean: ${matches.join(', ')}?`
        );
      } else {
        addOutput(
          trimmed,
          `Command not found: ${trimmed}\nType 'help' for available commands.`
        );
      }
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    executeCommand(input);
    setInput('');
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    // Command history navigation (Arrow Up/Down)
    if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (historyIndex < commandHistory.length - 1) {
        const newIndex = historyIndex + 1;
        setHistoryIndex(newIndex);
        setInput(commandHistory[commandHistory.length - 1 - newIndex]);
      }
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (historyIndex > 0) {
        const newIndex = historyIndex - 1;
        setHistoryIndex(newIndex);
        setInput(commandHistory[commandHistory.length - 1 - newIndex]);
      } else if (historyIndex === 0) {
        setHistoryIndex(-1);
        setInput('');
      }
    }
    // Tab autocomplete
    else if (e.key === 'Tab') {
      e.preventDefault();
      const matches = Object.keys(commands)
        .filter((cmd) => cmd !== '__CLEAR__' && cmd.startsWith(input.toLowerCase()));
      
      if (matches.length === 1) {
        setInput(matches[0]);
      } else if (matches.length > 1) {
        addOutput(input, `Possible commands:\n  ${matches.join('\n  ')}`);
      }
    }
  };

  return (
    <div
      ref={terminalRef}
      className="bg-black/90 backdrop-blur-sm rounded-lg border-2 p-6 font-mono text-sm overflow-y-auto cursor-text"
      style={{
        borderColor: profile.profile.primaryColor || '#00ff00',
        maxHeight: 'calc(100vh - 350px)',
        minHeight: '500px',
      }}
      onClick={() => inputRef.current?.focus()}
    >
      {/* Command history */}
      <AnimatePresence>
        {history.map((item) => (
          <motion.div
            key={item.id}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="mb-4"
          >
            {item.command && (
              <div className="flex items-start gap-2 mb-1">
                <span
                  className="text-sm whitespace-nowrap"
                  style={{ color: profile.profile.primaryColor || '#00ff00' }}
                >
                  {profile.profile.prompt || 'user@root.lol:~$'}
                </span>
                <span className="text-white">{item.command}</span>
              </div>
            )}
            <div
              className="whitespace-pre-wrap mb-2 leading-relaxed"
              style={{ color: profile.profile.secondaryColor || '#00aa00' }}
            >
              {item.output}
            </div>
          </motion.div>
        ))}
      </AnimatePresence>

      {/* Input line */}
      <form onSubmit={handleSubmit} className="flex items-start gap-2">
        <span
          className="text-sm whitespace-nowrap"
          style={{ color: profile.profile.primaryColor || '#00ff00' }}
        >
          {profile.profile.prompt || 'user@root.lol:~$'}
        </span>
        <div className="flex-1 flex items-center">
          <input
            ref={inputRef}
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            className="flex-1 bg-transparent outline-none text-white"
            autoFocus
            autoComplete="off"
            spellCheck={false}
          />
          <span
            className="cursor-blink ml-1"
            style={{ color: profile.profile.primaryColor || '#00ff00' }}
          >
            █
          </span>
        </div>
      </form>
    </div>
  );
}