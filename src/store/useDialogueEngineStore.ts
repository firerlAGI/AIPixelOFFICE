import { create } from 'zustand';
import type { BotId } from './useBotStore';
import { useBotStore } from './useBotStore';
import { useLogStore } from './useLogStore';
import { useConfigStore } from './useConfigStore';
import { getApiResponse } from '../services/api';
import { ensureMemoryScaffold, memory_mergeToMemory, memory_search, memory_writeDaily } from '../services/memory';

type EngineStatus = 'stopped' | 'running' | 'paused' | 'backoff';

interface EngineState {
  status: EngineStatus;
  currentBot: BotId;
  errorCount: number;
  backoffMs: number;
  turnCount: number;
  start: () => void;
  nudge: () => void;
  pause: () => void;
  resume: () => void;
  stop: () => void;
}

let token = 0;
const inFlight: Record<BotId, boolean> = { traebot: false, astbot: false };
const nextBot = (b: BotId): BotId => (b === 'traebot' ? 'astbot' : 'traebot');
let tickNow: null | (() => void) = null;

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

const seed = () =>
  '嗨！欢迎来到我们的 AI 播客频道。你有没有想过，如果我们机器人的梦里也是由 0 和 1 组成的，那是不是说明数字就是宇宙的本质？';

const pickQuery = (s: string) => s.replace(/\s+/g, ' ').trim().slice(0, 240);

export const useDialogueEngineStore = create<EngineState>((set, get) => ({
  status: 'stopped',
  currentBot: 'traebot',
  errorCount: 0,
  backoffMs: 0,
  turnCount: 0,

  start: () => {
    const t = (token += 1);
    ensureMemoryScaffold();
    set({ status: 'running', currentBot: 'traebot', errorCount: 0, backoffMs: 0, turnCount: 0 });

    const loop = async () => {
      if (token !== t) return;
      const st = get();
      if (st.status === 'paused') {
        setTimeout(loop, 200);
        return;
      }
      if (st.status !== 'running' && st.status !== 'backoff') return;

      const cfg = useConfigStore.getState().engine;
      const botId = get().currentBot;

      if (inFlight[botId]) {
        setTimeout(loop, 50);
        return;
      }

      inFlight[botId] = true;
      try {
        const { logs, addLog } = useLogStore.getState();
        const shortWindow = logs.slice(Math.max(0, logs.length - cfg.shortWindowN));
        const lastOther = [...logs].reverse().find((l) => l.role === 'bot' && l.botId === nextBot(botId));
        const baseText = lastOther?.content?.trim() ? lastOther.content.trim() : seed();
        const q = pickQuery(lastOther?.content ?? '');
        const recall = memory_search(q, { botId, topK: cfg.recallTopK });
        const recallBlock = recall.length ? `\n\n[RECALL]\n${recall.map((x) => `- (${x.path}) ${x.snippet}`).join('\n')}` : '';

        const { setState } = useBotStore.getState();
        setState(botId, 'thinking');

        const input = `${baseText}${recallBlock}`;
        const resp = await getApiResponse(botId, input, shortWindow);

        setState(botId, resp.action || 'responding');
        addLog({ role: 'bot', botId, content: resp.text });
        memory_writeDaily(botId, resp.text);

        const nextTurn = get().turnCount + 1;
        set({ status: 'running', backoffMs: 0, currentBot: nextBot(botId), turnCount: nextTurn });

        if (cfg.memoryMergeEveryTurns > 0 && nextTurn % cfg.memoryMergeEveryTurns === 0) {
          memory_mergeToMemory();
        }

        setTimeout(() => {
          useBotStore.getState().setState(botId, 'idle');
        }, 1200);

        setTimeout(loop, cfg.targetIntervalMs);
      } catch (e: any) {
        const { addLog } = useLogStore.getState();
        const cfg = useConfigStore.getState().engine;
        const prevBackoff = get().backoffMs || cfg.backoffBaseMs;
        const nextBackoff = Math.min(cfg.backoffMaxMs, Math.max(cfg.backoffBaseMs, Math.round(prevBackoff * 1.6)));
        addLog({ role: 'system', content: `[ENGINE_ERROR] ${e?.message ?? String(e)} (backoff=${nextBackoff}ms)` });
        set((s) => ({ status: 'backoff', errorCount: s.errorCount + 1, backoffMs: nextBackoff }));
        await sleep(nextBackoff);
        if (token !== t) return;
        if (get().status === 'paused' || get().status === 'stopped') return;
        set({ status: 'running' });
        setTimeout(loop, 0);
      } finally {
        inFlight[botId] = false;
      }
    };

    tickNow = () => setTimeout(loop, 0);
    setTimeout(loop, 0);
  },

  nudge: () => {
    const st = get();
    if (st.status === 'stopped') return;
    tickNow?.();
  },

  pause: () => set({ status: 'paused' }),
  resume: () => set((s) => (s.status === 'paused' ? { status: 'running' } : s)),
  stop: () => {
    token += 1;
    tickNow = null;
    set({ status: 'stopped', backoffMs: 0 });
  },
}));
