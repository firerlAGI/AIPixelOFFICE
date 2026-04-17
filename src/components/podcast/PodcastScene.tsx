import React from 'react';
import { TraeBot } from '../robot/TraeBot';
import { AstBot } from '../robot/BugBot';
import { useDialogueEngineStore } from '../../store/useDialogueEngineStore';
import { useBotStore } from '../../store/useBotStore';

export const PodcastScene: React.FC = () => {
  const engine = useDialogueEngineStore();
  const { bots } = useBotStore();

  return (
    <div className="w-full h-full relative overflow-hidden bg-[#0c0d10] flex flex-col items-center justify-end pb-24">
      {/* Background */}
      <div 
        className="absolute inset-0 z-0 opacity-40 pointer-events-none"
        style={{
          backgroundImage: `url('https://coresg-normal.trae.ai/api/ide/v1/text_to_image?prompt=dark%20cozy%20cyberpunk%20podcast%20studio%20interior%2C%20neon%20lights%2C%20pixel%20art%20style%2C%20highly%20detailed&image_size=landscape_16_9')`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          filter: 'blur(2px)'
        }}
      />

      {/* Overlay gradient to blend bottom */}
      <div className="absolute inset-0 bg-gradient-to-t from-[#0c0d10] via-transparent to-transparent z-0" />

      {/* "LIVE" Indicator */}
      <div className="absolute top-6 left-6 z-10 flex items-center gap-3 pixel-panel px-4 py-2 bg-[#141518]/80 backdrop-blur-sm">
        <div className={`w-3 h-3 rounded-full ${engine.status === 'running' ? 'bg-[#f64d46] animate-pulse shadow-[0_0_8px_#f64d46]' : 'bg-gray-600'}`}></div>
        <span className="text-[#f64d46] font-bold tracking-widest text-sm">
          {engine.status === 'running' ? 'ON AIR' : 'OFF AIR'}
        </span>
      </div>

      {/* Topic / Status Banner */}
      <div className="absolute top-6 right-6 z-10 pixel-panel px-4 py-2 bg-[#141518]/80 backdrop-blur-sm text-gray-300 text-sm">
        <span className="text-[#32f08c]">TOPIC: </span>
        Continuous Discussion
      </div>

      {/* The Stage */}
      <div className="relative z-10 w-full max-w-[900px] flex justify-between items-end px-12">
        
        {/* Left Bot: TraeBot */}
        <div className="flex flex-col items-center gap-8">
          <div className="relative w-48 h-64 flex items-center justify-center">
            <TraeBot mode="podcast" />
          </div>
          <div className="pixel-panel bg-[#141518] px-4 py-2 text-center w-40">
            <div className="text-[#32f08c] font-bold mb-1">TraeBot</div>
            <div className="text-[10px] text-gray-400 uppercase">{bots.traebot.state}</div>
          </div>
        </div>

        {/* Center: Podcast Desk / Mics */}
        <div className="flex-1 flex flex-col items-center justify-end pb-8">
          <div className="w-64 h-32 relative flex items-end justify-center">
            {/* Microphones */}
            <div className="absolute bottom-16 flex gap-12">
               {/* Left Mic */}
               <div className="relative flex flex-col items-center">
                 <div className="w-4 h-8 bg-[#2d3139] rounded-t-full border-2 border-[#1a1f1c] shadow-[0_0_10px_#32f08c55]"></div>
                 <div className="w-1 h-12 bg-[#1a1f1c]"></div>
                 <div className="w-8 h-2 bg-[#1a1f1c] rounded-t-sm"></div>
               </div>
               {/* Right Mic */}
               <div className="relative flex flex-col items-center">
                 <div className="w-4 h-8 bg-[#2d3139] rounded-t-full border-2 border-[#0a101f] shadow-[0_0_10px_#4da6f655]"></div>
                 <div className="w-1 h-12 bg-[#0a101f]"></div>
                 <div className="w-8 h-2 bg-[#0a101f] rounded-t-sm"></div>
               </div>
            </div>
            {/* The Desk */}
            <div className="w-full h-16 bg-[#1a1f1c] border-t-4 border-[#2d3139] shadow-2xl relative flex items-center justify-center">
               <div className="absolute top-2 w-3/4 h-1 bg-[#2d3139] opacity-30 rounded-full"></div>
               <div className="text-gray-600 text-xs font-bold tracking-widest opacity-50">TRAE STUDIO</div>
            </div>
          </div>
        </div>

        {/* Right Bot: AstBot */}
        <div className="flex flex-col items-center gap-8">
          <div className="relative w-48 h-64 flex items-center justify-center">
            <AstBot mode="podcast" flip={true} />
          </div>
          <div className="pixel-panel bg-[#141518] px-4 py-2 text-center w-40">
            <div className="text-[#4da6f6] font-bold mb-1">AstBot</div>
            <div className="text-[10px] text-gray-400 uppercase">{bots.astbot.state}</div>
          </div>
        </div>

      </div>
    </div>
  );
};
