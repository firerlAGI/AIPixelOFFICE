import React, { useState } from 'react';
import { useBotStore } from '../../store/useBotStore';
import { useLogStore } from '../../store/useLogStore';
import { useGameStore } from '../../store/useGameStore';
import { BotExpressions } from './BotExpressions';
import { getTargetPosition } from '../../constants/mapZones';
import { getSpeechBubbleSizing } from './speechBubbleSizing';
import traeLogo from '../../assets/trae-logo.svg';

export const TraeBot: React.FC<{ mode?: 'map' | 'podcast', flip?: boolean }> = ({ mode = 'map', flip = false }) => {
  const { bots, setState } = useBotStore();
  const { state, zone } = bots.traebot;
  const { logs, addLog } = useLogStore();
  const updateStats = useGameStore((state) => state.updateStats);
  const [floatText, setFloatText] = useState<{id: number, text: string}[]>([]);

  const handleHeadClick = (e: React.MouseEvent) => {
    e.stopPropagation();

    // Stats update
    updateStats({ affinity: 10, mood: 10 });

    // Bot state update
    setState('traebot', 'happy');
    setTimeout(() => setState('traebot', 'idle'), 2500);

    // Log
    addLog({ role: 'system', content: 'User patted the bot (+Affinity, +Mood)' });

    // Floating text
    const id = Date.now();
    setFloatText(prev => [...prev, { id, text: '❤️ +10 Affinity' }]);
    setTimeout(() => {
      setFloatText(prev => prev.filter(t => t.id !== id));
    }, 1500);
  };

  const isWorking = ['thinking', 'listening', 'responding', 'nod', 'shake'].includes(state);
  const isPodcast = mode === 'podcast';
  const isSharedPodcastConversation = mode === 'podcast' || (zone === 'podcast' && bots.astbot.zone === 'podcast');

  const position = getTargetPosition(state, zone, 'traebot');

  const getPositionStyle = () => {
    if (isPodcast) return { transform: 'scale(2.5)' };
    return {
      left: `${position.x}px`,
      top: `${position.y}px`,
      transform: 'translate(-50%, -100%)',
    };
  };

  const latestBotLog = [...logs].reverse().find(l => l.role === 'bot' && l.botId === 'traebot');
  // 气泡一直显示，直到下一个角色发言或者被清空
  const showBubble = !!latestBotLog;
  const bubbleSizing = latestBotLog ? getSpeechBubbleSizing(latestBotLog.content) : null;
  const bubbleClassName = isSharedPodcastConversation
    ? `absolute right-[-0.75rem] bg-[#141518] border-2 border-[#32f08c] text-[#edeff2] px-4 sm:px-6 py-3 sm:py-4 text-sm sm:text-base text-left bubble-anim font-sans z-30 shadow-[0_0_20px_rgba(50,240,140,0.3)] transition-[width] duration-200 ${bubbleSizing?.widthClassName ?? 'w-[min(18rem,calc(100vw-1.5rem))] sm:w-80'}`
    : `absolute left-1/2 -translate-x-1/2 bg-[#141518] border-2 border-[#32f08c] text-[#edeff2] px-4 sm:px-6 py-3 sm:py-4 text-sm sm:text-base text-left bubble-anim font-sans z-30 shadow-[0_0_20px_rgba(50,240,140,0.3)] transition-[width] duration-200 ${bubbleSizing?.widthClassName ?? 'w-[min(18rem,calc(100vw-1.5rem))] sm:w-80'}`;

  return (
    <div
      className={isPodcast ? 'relative z-20 flex items-center justify-center' : 'absolute transition-all duration-[2000ms] ease-in-out z-20'}
      style={getPositionStyle()}
    >
      {/* Speech Bubble */}
      {showBubble && latestBotLog && (
        <div 
          key={latestBotLog.id}
          className={bubbleClassName}
          style={{ 
            bottom: isPodcast ? 'calc(100% + 0.75rem)' : 'calc(100% + 1rem)',
            transform: isPodcast ? 'scale(0.8)' : undefined,
            transformOrigin: isSharedPodcastConversation ? 'bottom right' : 'bottom center',
          }}
        >
          <div className="whitespace-pre-wrap break-words leading-relaxed">
            {latestBotLog.content}
          </div>
          <div className={`absolute -bottom-3 w-0 h-0 border-l-8 border-r-8 border-t-8 border-transparent border-t-[#32f08c] ${isSharedPodcastConversation ? 'right-6' : 'left-1/2 -translate-x-1/2'}`}></div>
          <div className={`absolute -bottom-2 w-0 h-0 border-l-6 border-r-6 border-t-6 border-transparent border-t-[#141518] ${isSharedPodcastConversation ? 'right-[1.625rem]' : 'left-1/2 -translate-x-1/2'}`}></div>
        </div>
      )}

      {/* The 3D Pixel Robot Body */}
      <div 
        className={`relative w-24 h-32 flex flex-col items-center justify-start ${isWorking ? 'thinking-glow' : ''} ${state === 'idle' ? 'walking' : ''}`}
        style={flip ? { transform: 'scaleX(-1)' } : undefined}
      >
        
        {/* Head Container (3D Cube illusion) */}
        <div 
          className="relative w-24 h-24 mb-1 cursor-pointer group transition-transform hover:-translate-y-1"
          onClick={handleHeadClick}
        >
          {/* Floating Texts */}
          {floatText.map(ft => (
            <div key={ft.id} className="absolute -top-6 left-1/2 -translate-x-1/2 whitespace-nowrap text-sm font-bold text-[#ff6b6b] animate-float-up pointer-events-none drop-shadow-md z-50">
              {ft.text}
            </div>
          ))}
          
          {/* Top Face (3D effect) */}
          <div className="absolute top-0 left-2 w-20 h-4 bg-[#2a302c] group-hover:bg-[#353b37] skew-x-[-45deg] origin-bottom-left border-t-2 border-r-2 border-[#1a1f1c] transition-colors"></div>
          
          {/* Right Face (3D effect) */}
          <div className="absolute top-4 right-0 w-4 h-20 bg-[#151a17] group-hover:bg-[#202622] skew-y-[-45deg] origin-top-left border-r-2 border-b-2 border-[#0a0d0b] transition-colors"></div>
          
          {/* Main Front Face (Screen) */}
          <div className="absolute top-4 left-0 w-20 h-20 bg-[#1e2421] group-hover:bg-[#252a27] border-2 border-[#0a0d0b] shadow-[4px_4px_0px_0px_rgba(0,0,0,0.5)] flex flex-col items-center justify-center p-1 z-10 transition-colors">
            {/* The Black Screen Area */}
            <div className="w-[90%] h-[80%] bg-[#0a0a0f] border-2 border-[#0a0d0b] flex items-center justify-center overflow-hidden shadow-inner">
               {state === 'idle' ? (
                 <img src={traeLogo} alt="TraeBot logo" className="w-8 h-8 animate-pulse opacity-90 filter drop-shadow-[0_0_8px_#32f08c]" />
               ) : (
                 <BotExpressions botId="traebot" />
               )}
            </div>
          </div>
        </div>

        {/* Body Container */}
        <div className="relative w-12 h-10 bg-[#1e2421] border-2 border-[#0a0d0b] z-0 -mt-1 shadow-[2px_2px_0px_0px_rgba(0,0,0,0.5)]">
          {/* Subtle Trae Logo on chest */}
          <div className="absolute inset-0 flex items-center justify-center opacity-30">
             <img src={traeLogo} alt="" aria-hidden="true" className="w-4 h-4 grayscale" />
          </div>
        </div>

        {/* Arms (simple pixel blocks) */}
        <div className="absolute top-[6.5rem] -left-2 w-4 h-10 bg-[#151a17] border-2 border-[#0a0d0b] transform rotate-12 -z-10 shadow-[2px_2px_0px_0px_rgba(0,0,0,0.5)]"></div>
        <div className="absolute top-[6.5rem] -right-2 w-4 h-10 bg-[#151a17] border-2 border-[#0a0d0b] transform -rotate-12 -z-10 shadow-[2px_2px_0px_0px_rgba(0,0,0,0.5)]"></div>
        
        {/* Legs */}
        <div className="absolute top-[8.5rem] left-2 w-4 h-8 bg-[#1a1f1c] border-2 border-[#0a0d0b] -z-20"></div>
        <div className="absolute top-[8.5rem] right-2 w-4 h-8 bg-[#1a1f1c] border-2 border-[#0a0d0b] -z-20"></div>
        
        {/* Shadow */}
        <div className="absolute -bottom-2 left-1/2 -translate-x-1/2 w-16 h-3 bg-black/40 blur-sm rounded-full -z-20"></div>
      </div>
    </div>
  );
};
