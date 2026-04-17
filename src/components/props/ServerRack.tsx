import React, { useState } from 'react';
import { useGameStore } from '../../store/useGameStore';
import { useBotStore } from '../../store/useBotStore';
import { useLogStore } from '../../store/useLogStore';

export const ServerRack: React.FC<{ className?: string }> = ({ className }) => {
  const updateStats = useGameStore((state) => state.updateStats);
  const setBotState = useBotStore((state) => state.setState);
  const setZone = useBotStore((state) => state.setZone);
  const addLog = useLogStore((state) => state.addLog);
  const [floatText, setFloatText] = useState<{id: number, text: string}[]>([]);

  const handleRackClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    
    setZone('traebot', 'error');

    // Stats update
    updateStats({ trust: 5, energy: -5 });
    
    // Bot state update
    setBotState('traebot', 'thinking');
    setTimeout(() => setBotState('traebot', 'idle'), 2500);
    
    // Log
    addLog({ role: 'system', content: 'User asked the bot to fix a bug (+Trust, -Energy)' });
    
    // Floating text
    const id = Date.now();
    setFloatText(prev => [...prev, { id, text: '+5 Trust' }]);
    setTimeout(() => {
      setFloatText(prev => prev.filter(t => t.id !== id));
    }, 1500);
  };

  return (
    <div 
      className={`relative ${className} cursor-pointer group transition-all hover:-translate-y-1`}
      onClick={handleRackClick}
    >
      {/* Floating Texts */}
      {floatText.map(ft => (
        <div key={ft.id} className="absolute -top-10 left-1/2 -translate-x-1/2 whitespace-nowrap text-sm font-bold text-[#c2a857] animate-float-up pointer-events-none drop-shadow-md z-50">
          {ft.text}
        </div>
      ))}
      
      {/* Base Shadow */}
      <div className="absolute -bottom-2 left-2 w-28 h-8 bg-[#f64d46]/30 blur-xl rounded-full group-hover:bg-[#f64d46]/50 transition-colors"></div>
      <div className="absolute -bottom-1 left-2 w-20 h-4 bg-black/60 blur-md rounded-full"></div>

      {/* Server Rack Body */}
      <div className="relative w-24 h-64 bg-[#141518] border-4 border-[#2d3139] group-hover:border-[#3a3f49] shadow-[8px_8px_0px_0px_rgba(0,0,0,0.5)] z-10 flex flex-col p-2 justify-between transition-colors overflow-hidden">
      
      {/* Grill Texture */}
      <div className="absolute inset-0 opacity-[0.05]" style={{ backgroundImage: 'radial-gradient(#ffffff 2px, transparent 2px)', backgroundSize: '6px 6px' }}></div>

      {/* Top Warning Light */}
      <div className="w-full flex justify-center mb-2">
         <div className="w-6 h-2 bg-[#f64d46] border border-[#0a0d0b] rounded-t-md animate-pulse shadow-[0_0_15px_#f64d46]"></div>
      </div>
      
      {/* Server Units */}
      <div className="flex-1 flex flex-col gap-2 relative z-10">
        {[1, 2, 3, 4, 5].map((i) => (
          <div key={i} className="w-full h-8 bg-[#0a0a0f] border-2 border-[#1a1f1c] flex items-center justify-between px-2 relative overflow-hidden group/unit hover:border-[#32f08c] transition-colors">
             {/* Unit Highlight */}
             <div className="absolute top-0 left-0 w-full h-[2px] bg-white/5"></div>

             <div className="flex gap-1">
               <div className="w-2 h-2 rounded-full bg-[#0fdc78] animate-[pulse_1s_infinite]" style={{ animationDelay: `${i * 0.2}s` }}></div>
               <div className="w-2 h-2 rounded-full bg-[#32f08c] opacity-50"></div>
               <div className="w-2 h-2 rounded-full bg-[#c2a857] animate-[pulse_2s_infinite]" style={{ animationDelay: `${i * 0.5}s` }}></div>
             </div>

             <div className="flex gap-[2px]">
               <div className="w-1 h-4 bg-[#2d3139]"></div>
               <div className="w-1 h-4 bg-[#2d3139]"></div>
               <div className="w-1 h-4 bg-[#2d3139]"></div>
               <div className="w-1 h-4 bg-[#2d3139]"></div>
             </div>
             
             {/* Unit Screen / Vent detail */}
             <div className="absolute bottom-1 right-2 w-6 h-1 bg-[#1a1f1c] flex justify-between px-[1px]">
                <div className="w-[1px] h-full bg-black"></div>
                <div className="w-[1px] h-full bg-black"></div>
                <div className="w-[1px] h-full bg-black"></div>
             </div>
          </div>
        ))}
      </div>
      
      {/* Bottom Panel */}
      <div className="w-full h-4 bg-[#1a1f1c] border-2 border-[#0a0d0b] flex items-center justify-center gap-2">
         <div className="w-3 h-1 bg-[#2d3139]"></div>
         <div className="w-3 h-1 bg-[#2d3139]"></div>
      </div>
    </div>
    
    {/* Loose Cables */}
    <div className="absolute bottom-4 -left-4 w-6 h-12 border-l-2 border-b-2 border-[#f64d46] rounded-bl-lg -z-10 group-hover:border-[#ff6b6b] transition-colors"></div>
    <div className="absolute bottom-8 -right-6 w-8 h-8 border-r-2 border-b-2 border-[#c2a857] rounded-br-lg -z-10 group-hover:border-[#e0c675] transition-colors"></div>
    <div className="absolute bottom-2 -right-8 w-10 h-4 border-b-2 border-[#0fdc78] -z-10 group-hover:border-[#32f08c] transition-colors"></div>
  </div>
  );
};
