import React, { useMemo } from 'react';
import { useConfigStore } from '../../store/useConfigStore';

type PresetKey = 'barrage' | 'daily' | 'deep';

const PRESETS: Record<PresetKey, { label: string; ms: number }> = {
  barrage: { label: '弹幕', ms: 900 },
  daily: { label: '日常', ms: 2200 },
  deep: { label: '深聊', ms: 5200 },
};

const clamp = (n: number, min: number, max: number) => Math.max(min, Math.min(max, n));

export const PaceControl: React.FC = () => {
  const engine = useConfigStore((s) => s.engine);
  const updateEngineConfig = useConfigStore((s) => s.updateEngineConfig);

  const activePreset = useMemo<PresetKey | 'custom'>(() => {
    const hit = (Object.keys(PRESETS) as PresetKey[]).find((k) => PRESETS[k].ms === engine.targetIntervalMs);
    return hit ?? 'custom';
  }, [engine.targetIntervalMs]);

  return (
    <div className="pixel-panel px-3 py-2 bg-[#141518]/70 border-[#2d3139] flex items-center gap-3">
      <div className="text-[10px] text-gray-400 tracking-widest whitespace-nowrap">
        PACE: <span className="text-[#32f08c]">{activePreset === 'custom' ? '自定义' : PRESETS[activePreset].label}</span>
      </div>
      <div className="flex items-center gap-1">
        {(Object.keys(PRESETS) as PresetKey[]).map((k) => (
          <button
            key={k}
            className={`pixel-btn px-2 py-1 text-[10px] ${activePreset === k ? 'bg-[#32f08c] text-[#0c0c0d] border-[#32f08c]' : 'bg-[#141518] text-gray-300 border-[#2d3139]'}`}
            onClick={() => updateEngineConfig({ targetIntervalMs: PRESETS[k].ms })}
          >
            {PRESETS[k].label}
          </button>
        ))}
      </div>
      <div className="flex items-center gap-2">
        <input
          type="range"
          min={400}
          max={8000}
          step={100}
          value={clamp(engine.targetIntervalMs, 400, 8000)}
          onChange={(e) => updateEngineConfig({ targetIntervalMs: clamp(Number(e.target.value), 400, 8000) })}
          className="w-36 accent-[#32f08c]"
        />
        <div className="text-[10px] text-gray-400 w-14 text-right tabular-nums">{engine.targetIntervalMs}ms</div>
      </div>
    </div>
  );
};

