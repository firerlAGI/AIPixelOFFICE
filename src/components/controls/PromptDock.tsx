import React, { useEffect, useMemo, useState } from 'react';
import type { BotId } from '../../store/useBotStore';
import { useConfigStore } from '../../store/useConfigStore';

export const PromptDock: React.FC = () => {
  const bots = useConfigStore((s) => s.bots);
  const updateBotConfig = useConfigStore((s) => s.updateBotConfig);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState<BotId>('traebot');
  const [draft, setDraft] = useState('');

  useEffect(() => {
    if (!open) return;
    setDraft(bots[active].systemPrompt);
  }, [open, active, bots]);

  const isDirty = useMemo(() => {
    if (!open) return false;
    return draft !== bots[active].systemPrompt;
  }, [open, draft, bots, active]);

  const save = () => {
    updateBotConfig(active, { systemPrompt: draft });
  };

  return (
    <div className="pixel-panel bg-[#0c0d10]/85 border-[#2d3139] backdrop-blur-sm w-full">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-2 px-3 py-2">
        <div className="flex flex-wrap items-center gap-2">
          <div className="text-[10px] text-gray-400 tracking-widest whitespace-nowrap">人设</div>
          <button
            className={`pixel-btn flex-1 min-[420px]:flex-none px-2 py-1 text-[10px] ${active === 'traebot' ? 'bg-[#32f08c] text-[#0c0c0d] border-[#32f08c]' : 'bg-[#141518] text-gray-300 border-[#2d3139]'}`}
            onClick={() => setActive('traebot')}
          >
            TRAE
          </button>
          <button
            className={`pixel-btn flex-1 min-[420px]:flex-none px-2 py-1 text-[10px] ${active === 'astbot' ? 'bg-[#4da6f6] text-[#0c0c0d] border-[#4da6f6]' : 'bg-[#141518] text-gray-300 border-[#2d3139]'}`}
            onClick={() => setActive('astbot')}
          >
            AST
          </button>
        </div>
        <div className="flex items-center gap-2 self-stretch min-[420px]:self-end md:self-auto">
          <button className="pixel-btn flex-1 min-[420px]:flex-none px-2 py-1 text-[10px]" onClick={() => setOpen((v) => !v)}>
            {open ? '收起' : '编辑'}
          </button>
          {open && (
            <button
              className={`pixel-btn flex-1 min-[420px]:flex-none px-2 py-1 text-[10px] ${isDirty ? 'bg-[#32f08c] text-[#0c0c0d] border-[#32f08c]' : 'bg-[#141518] text-gray-400 border-[#2d3139]'}`}
              disabled={!isDirty}
              onClick={save}
            >
              保存
            </button>
          )}
        </div>
      </div>

      {open && (
        <div className="px-3 pb-3">
          <textarea
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            className="pixel-input w-full h-32 sm:h-44 resize-none text-xs leading-relaxed"
            placeholder="给 TA 一个性格、口吻、价值观、喜欢的梗…（建议短一点）"
          />
          <div className="mt-2 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1 text-[10px] text-gray-500">
            <div className="tracking-widest">{active === 'traebot' ? 'TRAEBOT_SYSTEM_PROMPT' : 'ASTBOT_SYSTEM_PROMPT'}</div>
            <div className="tabular-nums">{draft.length} chars</div>
          </div>
        </div>
      )}
    </div>
  );
};
