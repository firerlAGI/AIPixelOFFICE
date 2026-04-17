import { create } from 'zustand';
import { isValidBotState, type BotState } from '../utils/whitelist';
import type { MapZoneKey } from '../constants/mapZones';

export type BotId = 'traebot' | 'astbot';

interface BotData {
  state: BotState;
  zone: MapZoneKey;
  text: string;
}

interface BotStore {
  bots: Record<BotId, BotData>;
  setState: (botId: BotId, newState: string) => void;
  setZone: (botId: BotId, zone: MapZoneKey) => void;
  setText: (botId: BotId, newText: string) => void;
}

const initialBotData: BotData = {
  state: 'idle',
  zone: 'idle',
  text: 'Ready for tasks.',
};

export const useBotStore = create<BotStore>((set) => ({
  bots: {
    traebot: { ...initialBotData },
    astbot: { ...initialBotData },
  },
  setState: (botId, newState) => {
    set((state) => {
      const validState = isValidBotState(newState) ? newState : 'idle';
      return {
        bots: {
          ...state.bots,
          [botId]: { ...state.bots[botId], state: validState },
        },
      };
    });
  },
  setZone: (botId, zone) => set((state) => ({
    bots: {
      ...state.bots,
      [botId]: { ...state.bots[botId], zone },
    },
  })),
  setText: (botId, text) => set((state) => ({
    bots: {
      ...state.bots,
      [botId]: { ...state.bots[botId], text },
    },
  })),
}));
