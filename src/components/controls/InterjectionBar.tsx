import React, { useMemo, useState } from 'react';
import { SendHorizontal } from 'lucide-react';
import { useLogStore } from '../../store/useLogStore';
import { useDialogueEngineStore } from '../../store/useDialogueEngineStore';
import { useBotStore } from '../../store/useBotStore';
import { useConfigStore } from '../../store/useConfigStore';

const cut = (s: string, n: number) => (s.length > n ? s.slice(0, n) : s);

const PACE_PRESETS = [
  { key: 'fast', label: '快', ms: 900 },
  { key: 'mid', label: '中', ms: 2200 },
  { key: 'slow', label: '慢', ms: 5200 },
] as const;

interface InterjectionBarProps {
  compact?: boolean;
}

export const InterjectionBar: React.FC<InterjectionBarProps> = ({ compact = false }) => {
  const [text, setText] = useState('');
  const addLog = useLogStore((s) => s.addLog);
  const engine = useDialogueEngineStore();
  const { setState, setZone } = useBotStore();
  const targetIntervalMs = useConfigStore((s) => s.engine.targetIntervalMs);
  const updateEngineConfig = useConfigStore((s) => s.updateEngineConfig);

  const canSend = useMemo(() => text.trim().length > 0, [text]);
  const activePace = useMemo(() => {
    return PACE_PRESETS.find((p) => p.ms === targetIntervalMs)?.key ?? 'custom';
  }, [targetIntervalMs]);

  const send = () => {
    const t = text.trim();
    if (!t) return;
    setZone('traebot', 'podcast');
    setZone('astbot', 'podcast');
    addLog({ role: 'user', content: cut(t, 600) });
    setText('');
    setState('traebot', 'listening');
    setState('astbot', 'listening');
    setTimeout(() => {
      useBotStore.getState().setState('traebot', 'idle');
      useBotStore.getState().setState('astbot', 'idle');
    }, 800);
    if (engine.status === 'stopped') {
      engine.start();
      return;
    }
    engine.nudge();
  };

  return (
    <div
      className={`pixel-panel bg-[#0c0d10]/85 border-[#2d3139] backdrop-blur-sm w-full max-w-full ${
        compact
          ? 'px-2 py-2'
          : 'px-3 py-2 flex flex-col lg:flex-row lg:items-center gap-2 lg:max-w-[820px]'
      }`}
    >
      {!compact && (
        <div className="flex flex-wrap items-center justify-between gap-2 lg:min-w-fit">
          <div className="text-[10px] text-gray-400 tracking-widest whitespace-nowrap">抛话题</div>
          <div className="flex items-center gap-1 flex-wrap lg:flex-nowrap">
            {PACE_PRESETS.map((p) => (
              <button
                key={p.key}
                className={`pixel-btn px-2 py-1 text-[10px] ${activePace === p.key ? 'bg-[#32f08c] text-[#0c0c0d] border-[#32f08c]' : 'bg-[#141518] text-gray-400 border-[#2d3139]'}`}
                onClick={() => updateEngineConfig({ targetIntervalMs: p.ms })}
              >
                {p.label}
              </button>
            ))}
          </div>
        </div>
      )}

      <div className="flex items-center gap-2 w-full">
        <input
          className={`pixel-input flex-1 min-w-0 ${compact ? 'h-9 text-[13px]' : 'h-10 text-sm'}`}
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder={compact ? '插一句…' : '抛个话题，或随时插一句…'}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
              e.preventDefault();
              send();
            }
          }}
        />
        <button
          className={`pixel-btn shrink-0 flex items-center justify-center gap-2 ${
            compact ? 'min-w-[2.75rem] px-3 py-2' : 'min-w-[3rem] sm:min-w-[5.5rem]'
          } ${canSend ? 'bg-[#32f08c] text-[#0c0c0d] border-[#32f08c]' : 'bg-[#141518] text-gray-400 border-[#2d3139]'}`}
          disabled={!canSend}
          onClick={send}
        >
          <SendHorizontal size={16} />
          {!compact && <span className="hidden lg:inline">发送</span>}
        </button>
      </div>
    </div>
  );
};
