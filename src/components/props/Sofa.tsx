import React, { useState } from 'react';
import { useGameStore } from '../../store/useGameStore';
import { useBotStore } from '../../store/useBotStore';
import { useLogStore } from '../../store/useLogStore';

export const Sofa: React.FC<{ className?: string }> = ({ className }) => {
  const updateStats = useGameStore((state) => state.updateStats);
  const setBotState = useBotStore((state) => state.setState);
  const setZone = useBotStore((state) => state.setZone);
  const addLog = useLogStore((state) => state.addLog);
  const [floatText, setFloatText] = useState<{id: number, text: string}[]>([]);

  const handleSofaClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    
    setZone('traebot', 'idle');

    // Stats update
    updateStats({ energy: 10, mood: 10 });
    
    // Bot state update
    setBotState('traebot', 'blink');
    setTimeout(() => setBotState('traebot', 'idle'), 2500);
    
    // Log
    addLog({ role: 'system', content: 'User told the bot to rest (+Energy, +Mood)' });
    
    // Floating text
    const id = Date.now();
    setFloatText(prev => [...prev, { id, text: '+10 Energy' }]);
    setTimeout(() => {
      setFloatText(prev => prev.filter(t => t.id !== id));
    }, 1500);
  };

  return (
    <div 
      className={`relative ${className} cursor-pointer group hover:-translate-y-1 transition-all`}
      onClick={handleSofaClick}
    >
      {/* Floating Texts */}
      {floatText.map(ft => (
        <div key={ft.id} className="absolute -top-6 left-1/2 -translate-x-1/2 whitespace-nowrap text-sm font-bold text-[#32f08c] animate-float-up pointer-events-none drop-shadow-md z-50">
          {ft.text}
        </div>
      ))}
      
      {/* Base Shadow */}
    <div className="absolute -bottom-2 left-4 w-40 h-8 bg-black/40 blur-md rounded-full group-hover:bg-black/60 transition-colors"></div>

    {/* Seat Base */}
    <div className="absolute bottom-0 w-48 h-12 bg-[#1a1f1c] border-2 border-[#0a0d0b] group-hover:bg-[#252a27] shadow-[2px_2px_0px_0px_rgba(0,0,0,0.5)] z-10 transition-colors overflow-hidden">
       {/* Neon underglow strip */}
       <div className="absolute bottom-0 left-0 w-full h-1 bg-[#32f08c] opacity-80 shadow-[0_0_8px_#32f08c]"></div>
    </div>

    {/* Backrest */}
    <div className="absolute bottom-10 left-2 w-44 h-20 bg-[#2a302c] border-2 border-[#0a0d0b] group-hover:bg-[#353b37] shadow-[2px_2px_0px_0px_rgba(0,0,0,0.5)] skew-x-[-10deg] z-0 transition-colors overflow-hidden">
       {/* Leather/Fabric stitching pattern */}
       <div className="absolute inset-0 opacity-[0.15]" style={{ backgroundImage: 'repeating-linear-gradient(45deg, transparent, transparent 4px, #000 4px, #000 5px)' }}></div>
    </div>
    
    {/* Left Armrest */}
    <div className="absolute bottom-0 -left-2 w-8 h-16 bg-[#2a302c] border-2 border-[#0a0d0b] group-hover:bg-[#353b37] shadow-[2px_2px_0px_0px_rgba(0,0,0,0.5)] z-20 transition-colors"></div>
    
    {/* Right Armrest */}
    <div className="absolute bottom-0 right-0 w-8 h-16 bg-[#2a302c] border-2 border-[#0a0d0b] group-hover:bg-[#353b37] shadow-[2px_2px_0px_0px_rgba(0,0,0,0.5)] z-20 transition-colors"></div>
    
    {/* Cushions */}
    <div className="absolute bottom-12 left-6 w-16 h-10 bg-[#32f08c] opacity-20 border border-[#0fdc78] rounded-sm z-10 group-hover:opacity-40 transition-opacity"></div>
    <div className="absolute bottom-12 right-6 w-16 h-10 bg-[#32f08c] opacity-20 border border-[#0fdc78] rounded-sm z-10 group-hover:opacity-40 transition-opacity"></div>
  </div>
  );
};
