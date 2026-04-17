import React, { useState } from 'react';
import { useConfigStore } from '../../store/useConfigStore';
import { Settings, Check } from 'lucide-react';

export const OnboardingModal: React.FC = () => {
  const { isFirstVisit, bots, updateBotConfig, completeFirstVisit } = useConfigStore();
  const [traePrompt, setTraePrompt] = useState(bots.traebot.systemPrompt);
  const [astPrompt, setAstPrompt] = useState(bots.astbot.systemPrompt);

  if (!isFirstVisit) return null;

  const handleSave = () => {
    updateBotConfig('traebot', { systemPrompt: traePrompt });
    updateBotConfig('astbot', { systemPrompt: astPrompt });
    completeFirstVisit();
  };
 
  const handleSkip = () => {
    completeFirstVisit();
  };

  return (
    <div
      className="fixed inset-0 bg-black/90 flex items-start sm:items-center justify-center z-50 font-sans text-gray-300 backdrop-blur-md"
      style={{
        paddingTop: 'max(0.75rem, env(safe-area-inset-top))',
        paddingBottom: 'max(0.75rem, env(safe-area-inset-bottom))',
        paddingLeft: 'max(0.75rem, env(safe-area-inset-left))',
        paddingRight: 'max(0.75rem, env(safe-area-inset-right))',
      }}
    >
      <div className="pixel-panel w-full max-w-4xl max-h-[calc(100dvh-1.5rem)] sm:max-h-[90vh] overflow-y-auto p-3 sm:p-8 flex flex-col gap-5 sm:gap-8 bg-[#0c0d10] border-[#32f08c] shadow-[0_0_40px_rgba(50,240,140,0.15)] relative overflow-hidden animate-pop-in">
        
        {/* Header */}
        <div className="text-lg sm:text-2xl font-bold tracking-wider text-[#32f08c] border-b-2 border-[#2d3139] pb-4 flex items-start sm:items-center justify-between gap-4">
          <div className="flex items-start sm:items-center gap-3 min-w-0">
            <div className="w-4 h-4 bg-[#32f08c] animate-pulse shadow-[0_0_10px_#32f08c]"></div>
            <span className="break-words">系统初始化：设置人设</span>
          </div>
          <Settings className="text-[#32f08c] animate-[spin_4s_linear_infinite] shrink-0" size={24} />
        </div>

        {/* Intro Text */}
        <div className="bg-[#141518] p-3 sm:p-4 border border-[#2d3139] text-sm text-gray-400 leading-relaxed shadow-inner">
          <p className="mb-2"><span className="text-[#32f08c]">欢迎来到双 Bot 播客工作室。</span></p>
          <p>
            在开始自动对话之前，请先为两位 AI 主播设置各自的人设（System Prompt）。
            你可以给他们不同的背景、语气、价值观，或者聊天风格。
            <span className="text-white ml-1">（后续也可以随时在设置里修改。）</span>
          </p>
        </div>

        {/* Personas Setup Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8">
          
          {/* TraeBot Setup */}
          <div className="flex flex-col gap-3 group">
            <div className="text-[#32f08c] font-bold flex items-center gap-2 text-lg">
              <div className="w-2 h-2 bg-[#32f08c]"></div>
              &gt; TraeBot 人设
            </div>
            <div className="relative">
              <textarea
                value={traePrompt}
                onChange={(e) => setTraePrompt(e.target.value)}
                className="w-full h-40 sm:h-64 bg-[#0a0b0d] border-2 border-[#2d3139] p-3 sm:p-4 text-sm leading-relaxed resize-none text-[#edeff2] focus:outline-none focus:border-[#32f08c] transition-colors shadow-inner"
                spellCheck="false"
                aria-label="TraeBot 人设"
              />
              {/* Decorative Corner */}
              <div className="absolute bottom-0 right-0 w-4 h-4 border-b-2 border-r-2 border-[#32f08c] opacity-0 group-hover:opacity-100 transition-opacity"></div>
            </div>
          </div>

          {/* AstBot Setup */}
          <div className="flex flex-col gap-3 group">
            <div className="text-[#4da6f6] font-bold flex items-center gap-2 text-lg">
              <div className="w-2 h-2 bg-[#4da6f6]"></div>
              &gt; AstBot 人设
            </div>
            <div className="relative">
              <textarea
                value={astPrompt}
                onChange={(e) => setAstPrompt(e.target.value)}
                className="w-full h-40 sm:h-64 bg-[#0a0b0d] border-2 border-[#2d3139] p-3 sm:p-4 text-sm leading-relaxed resize-none text-[#edeff2] focus:outline-none focus:border-[#4da6f6] transition-colors shadow-inner"
                spellCheck="false"
                aria-label="AstBot 人设"
              />
              {/* Decorative Corner */}
              <div className="absolute bottom-0 right-0 w-4 h-4 border-b-2 border-r-2 border-[#4da6f6] opacity-0 group-hover:opacity-100 transition-opacity"></div>
            </div>
          </div>
        </div>

        {/* Footer / Save */}
        <div className="flex flex-col-reverse sm:flex-row justify-end gap-3 mt-2 pt-6 border-t-2 border-[#2d3139]">
          <button
            onClick={handleSkip}
            className="pixel-btn w-full sm:w-auto bg-[#141518] text-gray-300 border-[#2d3139] hover:bg-[#1a1f1c] px-6 py-3 tracking-widest"
          >
            跳过
          </button>
          <button
            onClick={handleSave}
            className="pixel-btn w-full sm:w-auto bg-[#32f08c] text-[#0a0b0d] border-2 border-[#32f08c] hover:bg-white hover:border-white px-8 py-3 font-bold tracking-widest flex items-center justify-center gap-2 transition-all transform hover:-translate-y-1"
          >
            <Check size={20} />
            保存并开始
          </button>
        </div>

      </div>
    </div>
  );
};
