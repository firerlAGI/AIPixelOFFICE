export const ALLOWED_BOT_STATES = ['idle', 'thinking', 'happy', 'confused', 'nod', 'shake', 'blink', 'glow', 'float', 'listening', 'responding'] as const;

export type BotState = typeof ALLOWED_BOT_STATES[number];

export const isValidBotState = (state: string): state is BotState => {
  return ALLOWED_BOT_STATES.includes(state as BotState);
};
