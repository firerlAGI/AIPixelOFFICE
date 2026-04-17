import React, { useState } from 'react';
import { useGameStore } from '../../store/useGameStore';
import { useBotStore } from '../../store/useBotStore';
import { useLogStore } from '../../store/useLogStore';

export const Desk: React.FC<{ className?: string }> = ({ className }) => {
  const updateStats = useGameStore((state) => state.updateStats);
  const setBotState = useBotStore((state) => state.setState);
  const setZone = useBotStore((state) => state.setZone);
  const addLog = useLogStore((state) => state.addLog);
  const [floatText, setFloatText] = useState<{id: number, text: string}[]>([]);

  const handleCoffeeClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    
    setZone('traebot', 'working');

    // Stats update
    updateStats({ energy: 10, mood: 5 });
    
    // Bot state update
    setBotState('traebot', 'nod');
    setTimeout(() => setBotState('traebot', 'idle'), 2000);
    
    // Log
    addLog({ role: 'system', content: 'User gave the bot coffee (+Energy, +Mood)' });
    
    // Floating text
    const id = Date.now();
    setFloatText(prev => [...prev, { id, text: '+10 Energy' }]);
    setTimeout(() => {
      setFloatText(prev => prev.filter(t => t.id !== id));
    }, 1500);
  };

  return (
    <div className={`relative ${className}`}>
      {/* Base Shadow */}
      <div className="absolute -bottom-4 left-4 w-56 h-10 bg-black/50 blur-lg rounded-full"></div>
    
    {/* Table Top */}
    <div className="absolute bottom-16 left-0 w-64 h-12 bg-[#2a302c] border-2 border-[#0a0d0b] skew-x-[-30deg] shadow-[0px_4px_0px_0px_#151a17,4px_4px_0px_0px_rgba(0,0,0,0.5)] z-20 flex items-center justify-center overflow-hidden">
      {/* Carbon fiber / metal mesh texture */}
      <div className="absolute inset-0 opacity-10" style={{ backgroundImage: 'radial-gradient(#ffffff 1px, transparent 1px)', backgroundSize: '4px 4px' }}></div>
      
      {/* Keyboard Hint */}
      <div className="w-16 h-3 bg-[#0a0a0f] border border-[#1a1f1c] opacity-80 transform skew-x-[10deg] ml-8 mt-4 flex justify-between px-[2px] items-center">
         <div className="w-1 h-1 bg-[#32f08c] animate-pulse"></div>
         <div className="w-1 h-1 bg-[#32f08c]"></div>
         <div className="w-1 h-1 bg-[#f64d46]"></div>
         <div className="w-1 h-1 bg-[#c2a857] animate-pulse"></div>
      </div>
      {/* Glowing Mouse */}
      <div className="w-4 h-3 bg-[#0a0a0f] border border-[#1a1f1c] opacity-80 transform skew-x-[10deg] ml-2 mt-4 flex items-center justify-center">
         <div className="w-1 h-1 bg-[#32f08c] rounded-full shadow-[0_0_4px_#32f08c]"></div>
      </div>
    </div>
    
    {/* Monitor 1 (Main) */}
    <div className="absolute bottom-[6.5rem] left-12 w-20 h-16 bg-[#1e2421] border-2 border-[#0a0d0b] shadow-[2px_2px_0px_0px_rgba(0,0,0,0.5)] z-10 flex flex-col items-center p-1">
      <div className="w-full flex-1 bg-[#0a0a0f] border border-[#0a0d0b] flex flex-col p-1 gap-[2px]">
        {/* Code lines */}
        <div className="w-1/2 h-[2px] bg-[#32f08c] opacity-60"></div>
        <div className="w-3/4 h-[2px] bg-[#32f08c] opacity-60"></div>
        <div className="w-1/3 h-[2px] bg-[#c2a857] opacity-60"></div>
        <div className="w-full h-[2px] bg-[#32f08c] opacity-60 mt-1"></div>
        <div className="w-2/3 h-[2px] bg-[#32f08c] opacity-60"></div>
      </div>
      <div className="w-full h-1 mt-1 flex justify-center"><div className="w-2 h-full bg-[#32f08c] opacity-50"></div></div>
    </div>
    
    {/* Monitor Stand 1 */}
    <div className="absolute bottom-[5rem] left-[4.5rem] w-2 h-6 bg-[#1a1f1c] border border-[#0a0d0b] z-0"></div>

    {/* Monitor 2 (Vertical) */}
    <div className="absolute bottom-[6rem] right-12 w-12 h-20 bg-[#1e2421] border-2 border-[#0a0d0b] shadow-[2px_2px_0px_0px_rgba(0,0,0,0.5)] z-10 flex flex-col items-center p-1 transform rotate-[-5deg]">
      <div className="w-full flex-1 bg-[#0a0a0f] border border-[#0a0d0b] overflow-hidden relative">
         <div className="absolute top-0 w-full h-full bg-gradient-to-b from-[#32f08c]/20 to-transparent animate-pulse"></div>
         <div className="mt-1 ml-1 w-2 h-2 bg-[#f64d46] opacity-60"></div>
         <div className="mt-1 ml-1 w-2 h-2 bg-[#32f08c] opacity-60"></div>
         <div className="mt-1 ml-1 w-2 h-2 bg-[#32f08c] opacity-60"></div>
      </div>
    </div>
    {/* Monitor Stand 2 */}
    <div className="absolute bottom-[5rem] right-[3.5rem] w-2 h-4 bg-[#1a1f1c] border border-[#0a0d0b] z-0"></div>

    {/* Left Leg */}
    <div className="absolute bottom-0 left-6 w-4 h-16 bg-[#1a1f1c] border-2 border-[#0a0d0b] z-0"></div>
    {/* Right Leg */}
    <div className="absolute bottom-0 right-10 w-4 h-16 bg-[#1a1f1c] border-2 border-[#0a0d0b] z-0"></div>
    
    {/* Coffee Mug */}
    <div 
      className="absolute bottom-[5rem] left-8 w-4 h-5 bg-[#edeff2] border border-[#0a0d0b] z-30 rounded-sm cursor-pointer hover:brightness-125 hover:-translate-y-1 transition-all group"
      onClick={handleCoffeeClick}
    >
      <div className="absolute -right-2 top-1 w-2 h-3 border border-[#edeff2] rounded-r-md group-hover:border-white"></div>
      <div className="absolute -top-3 left-1 w-1 h-2 bg-white/30 animate-[float_2s_infinite]"></div>
      <div className="absolute -top-4 left-2 w-1 h-2 bg-white/30 animate-[float_2s_infinite_0.5s]"></div>
      
      {/* Floating Texts */}
      {floatText.map(ft => (
        <div key={ft.id} className="absolute -top-8 -left-8 whitespace-nowrap text-sm font-bold text-[#32f08c] animate-float-up pointer-events-none drop-shadow-md z-50">
          {ft.text}
        </div>
      ))}
    </div>
  </div>
  );
};
