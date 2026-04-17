import { create } from 'zustand';

interface GameStats {
  mood: number;
  energy: number;
  affinity: number;
  trust: number;
}

interface GameStore {
  stats: GameStats;
  updateStats: (changes: Partial<GameStats>) => void;
}

export const useGameStore = create<GameStore>((set) => ({
  stats: {
    mood: 50,
    energy: 100,
    affinity: 0,
    trust: 0,
  },
  updateStats: (changes) => set((state) => {
    const newStats = { ...state.stats };
    
    // changes are bounded [-10, 10]
    for (const key in changes) {
      const k = key as keyof GameStats;
      let diff = changes[k] || 0;
      if (diff > 10) diff = 10;
      if (diff < -10) diff = -10;
      
      newStats[k] = Math.max(0, Math.min(100, newStats[k] + diff));
    }
    
    return { stats: newStats };
  }),
}));
