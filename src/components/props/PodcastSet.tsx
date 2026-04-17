import React from 'react';
import { useBotStore } from '../../store/useBotStore';
import { useLogStore } from '../../store/useLogStore';

export const PodcastSet: React.FC<{ className?: string }> = ({ className }) => {
  const setZone = useBotStore((s) => s.setZone);
  const setState = useBotStore((s) => s.setState);
  const addLog = useLogStore((s) => s.addLog);

  return (
    <div
      className={`relative w-[520px] h-[220px] cursor-pointer group ${className ?? ''}`}
      onClick={(e) => {
        e.stopPropagation();
        setZone('traebot', 'podcast');
        setZone('astbot', 'podcast');
        setState('traebot', 'idle');
        setState('astbot', 'idle');
        addLog({ role: 'system', content: 'SYSTEM: Navigate to PODCAST STUDIO.' });
      }}
    >
      <div className="absolute -bottom-5 left-10 w-[420px] h-12 bg-black/45 blur-lg rounded-full group-hover:bg-black/60 transition-colors" />

      <div className="absolute left-8 bottom-2 w-40 h-40">
        <div className="absolute bottom-0 left-10 w-20 h-8 bg-[#1a1f1c] border-2 border-[#0a0d0b] shadow-[2px_2px_0px_0px_rgba(0,0,0,0.45)]" />
        <div className="absolute bottom-6 left-12 w-16 h-14 bg-[#2a302c] border-2 border-[#0a0d0b] shadow-[2px_2px_0px_0px_rgba(0,0,0,0.45)] skew-x-[-8deg]" />
        <div className="absolute bottom-0 left-6 w-4 h-10 bg-[#151a17] border-2 border-[#0a0d0b]" />
        <div className="absolute bottom-0 right-6 w-4 h-10 bg-[#151a17] border-2 border-[#0a0d0b]" />
        <div className="absolute bottom-2 left-14 w-28 h-2 bg-[#32f08c]/20 blur-sm" />
      </div>

      <div className="absolute right-8 bottom-2 w-40 h-40">
        <div className="absolute bottom-0 left-10 w-20 h-8 bg-[#0a101f] border-2 border-[#00050a] shadow-[2px_2px_0px_0px_rgba(0,0,0,0.45)]" />
        <div className="absolute bottom-6 left-12 w-16 h-14 bg-[#12202f] border-2 border-[#00050a] shadow-[2px_2px_0px_0px_rgba(0,0,0,0.45)] skew-x-[8deg]" />
        <div className="absolute bottom-0 left-6 w-4 h-10 bg-[#0f1b2a] border-2 border-[#00050a]" />
        <div className="absolute bottom-0 right-6 w-4 h-10 bg-[#0f1b2a] border-2 border-[#00050a]" />
        <div className="absolute bottom-2 left-14 w-28 h-2 bg-[#4da6f6]/20 blur-sm" />
      </div>

      <div className="absolute left-1/2 -translate-x-1/2 bottom-12 w-[340px] h-[120px]">
        <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-[360px] h-20 bg-[#1a1f1c] border-t-4 border-[#2d3139] shadow-[0_14px_0_0_rgba(0,0,0,0.35)]" />
        <div className="absolute bottom-14 left-1/2 -translate-x-1/2 w-[360px] h-10 bg-[#2a302c] border-2 border-[#0a0d0b] skew-x-[-25deg] shadow-[6px_6px_0px_0px_rgba(0,0,0,0.45)] overflow-hidden">
          <div className="absolute inset-0 opacity-10" style={{ backgroundImage: 'radial-gradient(#ffffff 1px, transparent 1px)', backgroundSize: '4px 4px' }} />
          <div className="absolute left-0 top-0 w-full h-[2px] bg-white/10" />
          <div className="absolute bottom-2 left-8 w-24 h-1 bg-[#32f08c]/25 blur-[1px]" />
          <div className="absolute bottom-2 right-12 w-20 h-1 bg-[#4da6f6]/20 blur-[1px]" />
        </div>

        <div className="absolute bottom-[64px] left-[44px] w-24 h-14">
          <div className="absolute bottom-0 left-0 w-24 h-4 bg-[#0a0a0f] border-2 border-[#0a0d0b] shadow-[2px_2px_0px_0px_rgba(0,0,0,0.5)]" />
          <div className="absolute bottom-3 left-2 w-20 h-10 bg-[#141518] border-2 border-[#0a0d0b] origin-bottom-left -skew-x-[12deg] shadow-[2px_2px_0px_0px_rgba(0,0,0,0.5)] overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-b from-[#32f08c]/25 to-transparent" />
            <div className="absolute top-2 left-2 w-10 h-[2px] bg-[#32f08c]/70" />
            <div className="absolute top-5 left-2 w-16 h-[2px] bg-[#32f08c]/55" />
            <div className="absolute top-8 left-2 w-12 h-[2px] bg-[#c2a857]/40" />
          </div>
          <div className="absolute bottom-1 left-2 w-16 h-[2px] bg-[#2d3139] opacity-70" />
          <div className="absolute bottom-1 right-2 w-4 h-[2px] bg-[#32f08c] opacity-80 animate-pulse" />
        </div>

        <div className="absolute bottom-[68px] left-1/2 -translate-x-1/2 flex items-end gap-14">
          <div className="flex flex-col items-center">
            <div className="w-4 h-8 bg-[#2d3139] rounded-t-full border-2 border-[#1a1f1c] shadow-[0_0_10px_#32f08c55]" />
            <div className="w-1 h-10 bg-[#1a1f1c]" />
            <div className="w-8 h-2 bg-[#1a1f1c] rounded-t-sm" />
          </div>
          <div className="flex flex-col items-center">
            <div className="w-4 h-8 bg-[#2d3139] rounded-t-full border-2 border-[#0a101f] shadow-[0_0_10px_#4da6f655]" />
            <div className="w-1 h-10 bg-[#0a101f]" />
            <div className="w-8 h-2 bg-[#0a101f] rounded-t-sm" />
          </div>
        </div>
      </div>

      <div className="absolute top-3 left-1/2 -translate-x-1/2 pixel-panel px-3 py-1 bg-[#141518]/80 border-[#2d3139] text-[10px] text-gray-300 tracking-widest">
        PODCAST_STUDIO
      </div>
    </div>
  );
};

