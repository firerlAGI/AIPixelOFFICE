import type { BotId } from '../store/useBotStore';

// Define the expanded dimensions of the virtual map
export const MAP_WIDTH = 2000;
export const MAP_HEIGHT = 800;

// Define absolute coordinates for each interactive zone
export const MAP_ZONES = {
  idle: { x: 300, y: 550 },
  working: { x: 1000, y: 400 },
  error: { x: 1700, y: 300 },
  podcast: { x: 1000, y: 650 },
};

const BOT_OFFSETS: Record<BotId, { x: number; y: number }> = {
  traebot: { x: -60, y: 0 },
  astbot: { x: 60, y: 0 },
};

export type MapZoneKey = keyof typeof MAP_ZONES;

export const getTargetPosition = (_state: string, zone: MapZoneKey = 'idle', botId: BotId = 'traebot') => {
  const basePos = MAP_ZONES[zone] ?? MAP_ZONES.idle;
  const zoneOffsets: Partial<Record<MapZoneKey, Record<BotId, { x: number; y: number }>>> = {
    podcast: {
      traebot: { x: -220, y: 0 },
      astbot: { x: 220, y: 0 },
    },
  };
  const offset = zoneOffsets[zone]?.[botId] ?? BOT_OFFSETS[botId] ?? { x: 0, y: 0 };
  return {
    x: basePos.x + offset.x,
    y: basePos.y + offset.y,
  };
};
