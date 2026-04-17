import { useConfigStore } from '../store/useConfigStore';
import type { BotId } from '../store/useBotStore';

export interface ApiResponse {
  text: string;
  emotion: string;
  action: string;
  status: string;
  stats: {
    mood: number;
    energy: number;
    affinity: number;
    trust: number;
  };
}

const BACKEND_CHAT_ENDPOINT = '/trae-game-api/chat';
const JSON_HEADERS = { 'Content-Type': 'application/json' };

const clampStat = (value: unknown) => {
  const numeric = Number(value);
  if (!Number.isFinite(numeric)) return 0;
  return Math.max(-10, Math.min(10, Math.round(numeric)));
};

const normalizeResponse = (payload: any): ApiResponse => ({
  text: typeof payload?.text === 'string' ? payload.text : '',
  emotion: typeof payload?.emotion === 'string' ? payload.emotion : 'idle',
  action: typeof payload?.action === 'string' ? payload.action : 'blink',
  status: typeof payload?.status === 'string' ? payload.status : 'responding',
  stats: {
    mood: clampStat(payload?.stats?.mood),
    energy: clampStat(payload?.stats?.energy),
    affinity: clampStat(payload?.stats?.affinity),
    trust: clampStat(payload?.stats?.trust),
  },
});

const requestBackendApi = async (
  botId: BotId,
  input: string,
  logHistory: any[],
): Promise<ApiResponse> => {
  const { bots } = useConfigStore.getState();
  const config = bots[botId];
  const response = await fetch(BACKEND_CHAT_ENDPOINT, {
    method: 'POST',
    headers: JSON_HEADERS,
    body: JSON.stringify({
      botId,
      input,
      logHistory,
      systemPrompt: config.systemPrompt,
      maxTokens: config.maxTokens,
    }),
  });

  const payload = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(payload.error || `Backend API Error: ${response.status}`);
  }

  return normalizeResponse(payload);
};

// Mock service for local MVP fallback
export const mockApiService = async (botId: BotId, input: string): Promise<ApiResponse> => {
  return new Promise((resolve) => {
    setTimeout(() => {
      let emotion = 'happy';
      let action = 'nod';
      let mood = 5;
      let text = botId === 'astbot' ? 'Acknowledged. Continuing the thread.' : 'Task acknowledged. Processing...';

      if (input.toLowerCase().includes('error') || input.toLowerCase().includes('fail')) {
        emotion = 'confused';
        action = 'shake';
        mood = -5;
        text = 'I encountered an error while processing that request.';
      } else if (input.toLowerCase().includes('hello') || input.toLowerCase().includes('hi')) {
        emotion = 'happy';
        action = 'blink';
        mood = 2;
        text = 'Hello there! How can I assist you today?';
      }

      resolve({
        text,
        emotion,
        action,
        status: 'responding',
        stats: {
          mood,
          energy: -2,
          affinity: 1,
          trust: 0,
        },
      });
    }, 1500);
  });
};

export const getApiResponse = async (botId: BotId, input: string, logHistory: any[]): Promise<ApiResponse> => {
  try {
    return await requestBackendApi(botId, input, logHistory);
  } catch (backendError) {
    if (import.meta.env.DEV) {
      console.warn('Backend proxy failed in development, falling back to mock service.', backendError);
      return mockApiService(botId, input);
    }

    throw backendError;
  }
};
