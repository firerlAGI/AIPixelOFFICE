import { create } from 'zustand';
import type { BotId } from './useBotStore';

interface LogEntry {
  id: string;
  role: 'user' | 'bot' | 'system';
  botId?: BotId;
  content: string;
  timestamp: number;
}

interface LogStore {
  logs: LogEntry[];
  addLog: (log: Omit<LogEntry, 'id' | 'timestamp'>) => void;
  clearLogs: () => void;
}

export const useLogStore = create<LogStore>((set) => ({
  logs: [
    {
      id: 'init-1',
      role: 'system',
      content: 'System initialized. Ready for instructions.',
      timestamp: Date.now(),
    }
  ],
  addLog: (log) => set((state) => ({
    logs: [...state.logs, {
      ...log,
      id: Math.random().toString(36).substring(2, 9),
      timestamp: Date.now(),
    }]
  })),
  clearLogs: () => set({ logs: [] }),
}));
