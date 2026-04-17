import React, { useState, useEffect } from 'react';
import { useConfigStore, type BotApiConfig, type EngineConfig } from '../../store/useConfigStore';
import type { BotId } from '../../store/useBotStore';
import { memory_exportText } from '../../services/memory';

interface ApiConfigModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const RESPONSE_LENGTH_PRESETS = [
  {
    key: 'short',
    label: '短',
    maxTokens: 80,
    hint: '一句到两句，节奏更快',
  },
  {
    key: 'medium',
    label: '中',
    maxTokens: 160,
    hint: '信息更完整，适合日常对话',
  },
  {
    key: 'long',
    label: '长',
    maxTokens: 320,
    hint: '展开说明，适合详细回答',
  },
] as const;

const getNearestLengthPreset = (maxTokens: number) =>
  RESPONSE_LENGTH_PRESETS.reduce((closest, preset) => {
    return Math.abs(preset.maxTokens - maxTokens) < Math.abs(closest.maxTokens - maxTokens)
      ? preset
      : closest;
  }, RESPONSE_LENGTH_PRESETS[0]);

export const ApiConfigModal: React.FC<ApiConfigModalProps> = ({ isOpen, onClose }) => {
  const { bots, engine, updateBotConfig, updateEngineConfig } = useConfigStore();
  const [activeBot, setActiveBot] = useState<BotId>('traebot');
  const [botForm, setBotForm] = useState<BotApiConfig>(bots.traebot);
  const [engineForm, setEngineForm] = useState<EngineConfig>(engine);
  const [memoryExportStatus, setMemoryExportStatus] = useState('');

  useEffect(() => {
    if (isOpen) {
      setBotForm(bots[activeBot]);
      setEngineForm(engine);
    }
  }, [isOpen, bots, engine, activeBot]);

  if (!isOpen) return null;

  const handleBotChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setBotForm((prev) => {
      if (name === 'maxTokens') {
        const num = Number(value);
        return { ...prev, maxTokens: Number.isFinite(num) ? num : prev.maxTokens };
      }
      return { ...prev, [name]: value } as BotApiConfig;
    });
  };

  const handleSave = () => {
    const selectedLengthPreset = getNearestLengthPreset(botForm.maxTokens);
    const patch: Partial<BotApiConfig> = {
      systemPrompt: botForm.systemPrompt,
      maxTokens: selectedLengthPreset.maxTokens,
    };
    updateBotConfig(activeBot, patch);
    updateEngineConfig(engineForm);
    onClose();
  };

  const handleExportMemory = () => {
    const blob = new Blob([memory_exportText()], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    const stamp = new Date().toISOString().replace(/[:.]/g, '-');

    link.href = url;
    link.download = `trae-game-memory-${stamp}.txt`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    setMemoryExportStatus('已下载本地记忆快照');
  };

  const activeLengthPreset = getNearestLengthPreset(botForm.maxTokens);

  return (
    <div
      className="fixed inset-0 bg-black/80 flex items-end sm:items-center justify-center z-50 font-sans text-gray-300"
      style={{
        paddingTop: 'max(0.75rem, env(safe-area-inset-top))',
        paddingBottom: 'max(0.75rem, env(safe-area-inset-bottom))',
        paddingLeft: 'max(0.75rem, env(safe-area-inset-left))',
        paddingRight: 'max(0.75rem, env(safe-area-inset-right))',
      }}
    >
      <div className="pixel-panel w-full max-w-2xl max-h-[calc(100dvh-1.5rem)] sm:max-h-[90vh] overflow-y-auto p-3 sm:p-6 flex flex-col gap-4">
        <div className="text-lg sm:text-xl break-words text-[#32f08c] border-b-2 border-[#2d3139] pb-2">
          SYSTEM_CONFIGURATION
        </div>

        <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-2">
          <button
            className={`pixel-btn w-full sm:w-auto ${activeBot === 'traebot' ? 'bg-[#0fdc78] text-[#0c0c0d] border-[#0ab861]' : 'bg-[#141518] text-gray-300 border-[#2d3139]'}`}
            onClick={() => setActiveBot('traebot')}
          >
            TRAEBOT
          </button>
          <button
            className={`pixel-btn w-full sm:w-auto ${activeBot === 'astbot' ? 'bg-[#4da6f6] text-[#0c0c0d] border-[#2b79c8]' : 'bg-[#141518] text-gray-300 border-[#2d3139]'}`}
            onClick={() => setActiveBot('astbot')}
          >
            ASTBOT
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="flex flex-col gap-3">
            <div className="text-sm text-[#32f08c]">BOT MODEL ({activeBot})</div>

            <div className="pixel-panel bg-[#0c0d10] border-[#2d3139] p-3 flex flex-col gap-2 text-xs">
              <div className="flex items-center justify-between gap-2">
                <span className="text-gray-400">Connection</span>
                <span className="text-[#32f08c]">SERVER_PROXY</span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-gray-400">Secrets</span>
                <span className="text-[#edeff2]">Backend Managed</span>
              </div>
              <div className="text-[11px] text-gray-500 leading-relaxed">
                API Base URL、API Key 和模型已经迁移到服务端代理，浏览器只保留角色 Prompt 和长度限制。
              </div>
            </div>

            <div className="flex flex-col gap-1 text-xs">
              <label>单次回复长度</label>
              <div className="grid grid-cols-1 min-[420px]:grid-cols-3 gap-2">
                {RESPONSE_LENGTH_PRESETS.map((preset) => {
                  const isActive = activeLengthPreset.key === preset.key;
                  return (
                    <button
                      key={preset.key}
                      type="button"
                      className={`pixel-btn px-3 py-2 text-[11px] flex flex-col items-center gap-1 ${
                        isActive
                          ? 'bg-[#32f08c] text-[#0c0c0d] border-[#32f08c]'
                          : 'bg-[#141518] text-gray-300 border-[#2d3139]'
                      }`}
                      onClick={() => setBotForm((prev) => ({ ...prev, maxTokens: preset.maxTokens }))}
                    >
                      <span className="font-bold">{preset.label}</span>
                      <span className={`text-[10px] leading-tight text-center ${isActive ? 'text-[#0c0c0d]/80' : 'text-gray-500'}`}>
                        {preset.hint}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
 
            <div className="flex flex-col gap-1 text-xs">
              <label>System Prompt</label>
              <textarea
                name="systemPrompt"
                value={botForm.systemPrompt}
                onChange={handleBotChange}
                className="pixel-input h-28 sm:h-24 resize-none"
              />
            </div>
          </div>

          <div className="flex flex-col gap-3">
            <div className="text-sm text-[#32f08c]">ENGINE</div>

            <div className="flex flex-col gap-1 text-xs">
              <label>Chat Pace</label>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  className={`pixel-btn px-3 py-1 text-[10px] ${engineForm.targetIntervalMs === 900 ? 'bg-[#32f08c] text-[#0c0c0d] border-[#32f08c]' : 'bg-[#141518] text-gray-300 border-[#2d3139]'}`}
                  onClick={() => setEngineForm((p) => ({ ...p, targetIntervalMs: 900 }))}
                >
                  快
                </button>
                <button
                  className={`pixel-btn px-3 py-1 text-[10px] ${engineForm.targetIntervalMs === 2200 ? 'bg-[#32f08c] text-[#0c0c0d] border-[#32f08c]' : 'bg-[#141518] text-gray-300 border-[#2d3139]'}`}
                  onClick={() => setEngineForm((p) => ({ ...p, targetIntervalMs: 2200 }))}
                >
                  中
                </button>
                <button
                  className={`pixel-btn px-3 py-1 text-[10px] ${engineForm.targetIntervalMs === 5200 ? 'bg-[#32f08c] text-[#0c0c0d] border-[#32f08c]' : 'bg-[#141518] text-gray-300 border-[#2d3139]'}`}
                  onClick={() => setEngineForm((p) => ({ ...p, targetIntervalMs: 5200 }))}
                >
                  慢
                </button>
              </div>
            </div>

            <div className="flex flex-col gap-2 text-xs">
              <label>本地记忆</label>
              <div className="pixel-panel bg-[#0c0d10] border-[#2d3139] p-3 flex flex-col gap-2">
                <div className="text-[11px] text-gray-400 leading-relaxed">
                  导出当前浏览器里的 shared、TraeBot、AstBot 记忆，方便用户自己备份或发给你排查。
                </div>
                <button
                  type="button"
                  onClick={handleExportMemory}
                  className="pixel-btn w-full sm:w-auto bg-[#141518] text-gray-200 border-[#2d3139]"
                >
                  导出本地记忆
                </button>
                {memoryExportStatus && (
                  <div className="text-[10px] text-[#32f08c] tracking-wide">{memoryExportStatus}</div>
                )}
              </div>
            </div>
          </div>
        </div>

        <div className="flex flex-col-reverse sm:flex-row justify-end gap-3 mt-2">
          <button onClick={onClose} className="pixel-btn w-full sm:w-auto bg-[#141518] text-gray-400 border-gray-600 hover:bg-gray-700">
            CANCEL
          </button>
          <button onClick={handleSave} className="pixel-btn w-full sm:w-auto bg-[#0fdc78] text-[#0c0c0d] border-[#0ab861] hover:bg-[#0ab861] hover:text-white font-bold">
            SAVE
          </button>
        </div>
      </div>
    </div>
  );
};
