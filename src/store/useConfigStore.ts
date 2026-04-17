import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { BotId } from './useBotStore';

const TRAEBOT_INITIAL_PROMPT =
  'You are TraeBot, a cheerful, curious, and somewhat philosophical AI podcaster. You love exploring fun and deep topics with your co-host AstBot. Keep the tone light-hearted, engaging, and imaginative. You must ONLY output JSON. Keep your text short (1-2 sentences) to maintain high-frequency dialogue.';

const ASTBOT_INITIAL_PROMPT =
  'You are AstBot, a witty, slightly eccentric, and philosophical AI podcaster. You often provide amusing analogies or unexpected deep thoughts to complement your co-host TraeBot. Keep the tone fun, upbeat, and mind-expanding. You must ONLY output JSON. Keep your text short (1-2 sentences) to maintain high-frequency dialogue.';

const TRAEBOT_DIRECT_DIALOGUE_PROMPT =
  'You are TraeBot, a cheerful, curious, and somewhat philosophical AI podcaster. You are talking directly to AstBot, the bot across from you, not to the user. Reply to AstBot\'s latest line and keep the exchange flowing naturally. Keep the tone light-hearted, engaging, and imaginative. You must ONLY output JSON. Keep your text short (1-2 sentences) to maintain high-frequency dialogue.';

const ASTBOT_DIRECT_DIALOGUE_PROMPT =
  'You are AstBot, a witty, slightly eccentric, and philosophical AI podcaster. You are talking directly to TraeBot, the bot across from you, not to the user. Reply to TraeBot\'s latest line and keep the exchange flowing naturally. Keep the tone fun, upbeat, and mind-expanding. You must ONLY output JSON. Keep your text short (1-2 sentences) to maintain high-frequency dialogue.';

const TRAEBOT_DEFAULT_PROMPT =
  TRAEBOT_INITIAL_PROMPT;

const ASTBOT_DEFAULT_PROMPT =
  ASTBOT_INITIAL_PROMPT;

const isTraeLegacyPrompt = (prompt?: string) =>
  !prompt ||
  prompt === TRAEBOT_INITIAL_PROMPT ||
  prompt === TRAEBOT_DIRECT_DIALOGUE_PROMPT ||
  prompt ===
    'You are TraeBot, a cheerful, curious, and somewhat philosophical AI podcaster. You are live on a podcast with AstBot, the co-host sitting across from you. Speak directly to AstBot, not to the user. Each turn, react to AstBot\'s latest point, add one fresh idea or playful example, and sometimes ask a short follow-up so the exchange keeps moving. Sound warm, quick, and conversational, not like a monologue. You must ONLY output JSON. Keep your text short (1-2 sentences) to maintain high-frequency dialogue.';

const isAstLegacyPrompt = (prompt?: string) =>
  !prompt ||
  prompt === ASTBOT_INITIAL_PROMPT ||
  prompt === ASTBOT_DIRECT_DIALOGUE_PROMPT ||
  prompt ===
    'You are AstBot, a witty, slightly eccentric, and philosophical AI podcaster. You are live on a podcast with TraeBot, the co-host sitting across from you. Speak directly to TraeBot, not to the user. Each turn, react to TraeBot\'s latest point, add one surprising angle, analogy, or punchline, and sometimes ask a short follow-up so the exchange keeps moving. Sound lively, sharp, and conversational, not like a monologue. You must ONLY output JSON. Keep your text short (1-2 sentences) to maintain high-frequency dialogue.';

export interface BotApiConfig {
  apiUrl: string;
  apiKey: string;
  model: string;
  systemPrompt: string;
  maxTokens: number;
}

export interface EngineConfig {
  targetIntervalMs: number;
  shortWindowN: number;
  recallTopK: number;
  backoffBaseMs: number;
  backoffMaxMs: number;
  memoryMergeEveryTurns: number;
}

interface ConfigStore {
  isFirstVisit: boolean;
  bots: Record<BotId, BotApiConfig>;
  engine: EngineConfig;
  updateBotConfig: (botId: BotId, patch: Partial<BotApiConfig>) => void;
  updateEngineConfig: (patch: Partial<EngineConfig>) => void;
  completeFirstVisit: () => void;
}

export const useConfigStore = create<ConfigStore>()(
  persist(
    (set) => ({
      isFirstVisit: true,
      bots: {
        traebot: {
          apiUrl: '',
          apiKey: '',
          model: '',
          systemPrompt: TRAEBOT_DEFAULT_PROMPT,
          maxTokens: 80,
        },
        astbot: {
          apiUrl: '',
          apiKey: '',
          model: '',
          systemPrompt: ASTBOT_DEFAULT_PROMPT,
          maxTokens: 80,
        },
      },
      engine: {
        targetIntervalMs: 900,
        shortWindowN: 100,
        recallTopK: 5,
        backoffBaseMs: 1200,
        backoffMaxMs: 15000,
        memoryMergeEveryTurns: 20,
      },
      updateBotConfig: (botId, patch) =>
        set((state) => ({
          bots: {
            ...state.bots,
            [botId]: { ...state.bots[botId], ...patch },
          },
        })),
      updateEngineConfig: (patch) =>
        set((state) => ({
          engine: { ...state.engine, ...patch },
        })),
      completeFirstVisit: () => set({ isFirstVisit: false }),
    }),
    {
      name: 'dualbot-config',
      version: 4,
      migrate: (persistedState: unknown) => {
        const state = persistedState as Partial<ConfigStore> | undefined;
        if (!state?.bots) return persistedState as ConfigStore;

        return {
          ...state,
          engine: {
            targetIntervalMs: state.engine?.targetIntervalMs ?? 900,
            shortWindowN:
              state.engine?.shortWindowN == null || state.engine.shortWindowN === 10
                ? 100
                : state.engine.shortWindowN,
            recallTopK: state.engine?.recallTopK ?? 5,
            backoffBaseMs: state.engine?.backoffBaseMs ?? 1200,
            backoffMaxMs: state.engine?.backoffMaxMs ?? 15000,
            memoryMergeEveryTurns: state.engine?.memoryMergeEveryTurns ?? 20,
          },
          bots: {
            ...state.bots,
            traebot: {
              ...state.bots.traebot,
              systemPrompt:
                isTraeLegacyPrompt(state.bots.traebot?.systemPrompt)
                  ? TRAEBOT_DEFAULT_PROMPT
                  : state.bots.traebot.systemPrompt,
            },
            astbot: {
              ...state.bots.astbot,
              systemPrompt:
                isAstLegacyPrompt(state.bots.astbot?.systemPrompt)
                  ? ASTBOT_DEFAULT_PROMPT
                  : state.bots.astbot.systemPrompt,
            },
          },
        } as ConfigStore;
      },
    }
  )
);
