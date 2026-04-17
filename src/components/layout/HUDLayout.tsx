import React, { useEffect, useState } from 'react';
import { ApiConfigModal } from '../settings/ApiConfigModal';
import { OnboardingModal } from '../settings/OnboardingModal';
import { Settings } from 'lucide-react';
import { ActionLog } from '../panels/ActionLog';
import { TraeBot } from '../robot/TraeBot';
import { AstBot } from '../robot/BugBot';
import { useBotStore } from '../../store/useBotStore';
import { getTargetPosition, MAP_ZONES, MAP_WIDTH, MAP_HEIGHT } from '../../constants/mapZones';
import { Sofa } from '../props/Sofa';
import { Desk } from '../props/Desk';
import { ServerRack } from '../props/ServerRack';
import { PodcastSet } from '../props/PodcastSet';
import { InterjectionBar } from '../controls/InterjectionBar';
import { PromptDock } from '../controls/PromptDock';
import { useLogStore } from '../../store/useLogStore';
import { useDialogueEngineStore } from '../../store/useDialogueEngineStore';
import traeLogo from '../../assets/trae-logo.svg';

export const HUDLayout: React.FC = () => {
  const [isConfigOpen, setIsConfigOpen] = React.useState(false);
  const { bots, setZone, setState } = useBotStore();
  const traebot = bots.traebot;
  const state = traebot.state;
  const zone = traebot.zone;
  const addLog = useLogStore((s) => s.addLog);
  const engine = useDialogueEngineStore();
  const stageRef = React.useRef<HTMLDivElement | null>(null);
  const [viewport, setViewport] = useState({ width: 1280, height: 500 });
  const [cameraPos, setCameraPos] = useState({ x: 0, y: 0 });
  const isPhoneViewport = viewport.width < 640;
  const isCompactViewport = viewport.width < 768;
  const isCondensedViewport = viewport.width < 1024;
  const isPodcastFocus = traebot.zone === 'podcast' && bots.astbot.zone === 'podcast';
  const isEngineActive = engine.status === 'running' || engine.status === 'backoff' || engine.status === 'paused';
  const baseMapScale = Math.min(viewport.width / MAP_WIDTH, viewport.height / MAP_HEIGHT) * 0.98;
  const podcastZoomMultiplier = isPhoneViewport ? 2.3 : isCompactViewport ? 1.9 : isCondensedViewport ? 1.45 : 1.65;
  const mapScale = isPodcastFocus
    ? Math.min(baseMapScale * podcastZoomMultiplier, 1.05)
    : baseMapScale;
  const mapOffsetX = Math.max(0, (viewport.width - MAP_WIDTH * mapScale) / 2);
  const mapOffsetY = Math.max(0, (viewport.height - MAP_HEIGHT * mapScale) / 2);

  useEffect(() => {
    const update = () => {
      const rect = stageRef.current?.getBoundingClientRect();
      if (!rect) return;
      setViewport({ width: rect.width, height: rect.height });
    };

    update();
    const resizeObserver = typeof ResizeObserver !== 'undefined' && stageRef.current
      ? new ResizeObserver(update)
      : null;

    if (stageRef.current && resizeObserver) {
      resizeObserver.observe(stageRef.current);
    }

    window.addEventListener('resize', update);
    window.visualViewport?.addEventListener('resize', update);

    return () => {
      resizeObserver?.disconnect();
      window.removeEventListener('resize', update);
      window.visualViewport?.removeEventListener('resize', update);
    };
  }, []);

  useEffect(() => {
    const targetZone = isPodcastFocus
      ? { x: MAP_ZONES.podcast.x, y: MAP_ZONES.podcast.y - (isCompactViewport ? 120 : isCondensedViewport ? 100 : 80) }
      : getTargetPosition(state, zone);

    const viewWorldWidth = viewport.width / mapScale;
    const viewWorldHeight = viewport.height / mapScale;

    let targetX = targetZone.x - viewWorldWidth / 2;
    let targetY = targetZone.y - viewWorldHeight / 2;

    targetX = Math.max(0, Math.min(targetX, MAP_WIDTH - viewWorldWidth));
    targetY = Math.max(0, Math.min(targetY, MAP_HEIGHT - viewWorldHeight));

    setCameraPos({ x: targetX, y: targetY });
  }, [state, zone, isPodcastFocus, isCompactViewport, isCondensedViewport, viewport.width, viewport.height, mapScale]);

  const toggleEngine = () => {
    if (isEngineActive) {
      engine.stop();
      return;
    }
    setZone('traebot', 'podcast');
    setZone('astbot', 'podcast');
    setState('traebot', 'idle');
    setState('astbot', 'idle');
    engine.start();
  };

  return (
    <div
      className="w-full overflow-x-hidden flex flex-col items-center font-sans text-gray-300"
      style={{
        paddingTop: isPhoneViewport ? 'max(0.55rem, env(safe-area-inset-top))' : 'max(0.9rem, env(safe-area-inset-top))',
        paddingBottom: isPhoneViewport ? 'max(0.7rem, env(safe-area-inset-bottom))' : 'max(1rem, env(safe-area-inset-bottom))',
        paddingLeft: 'max(0.75rem, env(safe-area-inset-left))',
        paddingRight: 'max(0.75rem, env(safe-area-inset-right))',
      }}
    >
      {!isPhoneViewport && (
        <div className="w-full max-w-[1280px] flex flex-col lg:flex-row lg:justify-between lg:items-center gap-3 mb-3 sm:mb-4">
          <div className="min-w-0 text-base sm:text-xl font-bold tracking-wider text-[#32f08c] flex items-center gap-3">
            <img src={traeLogo} alt="Trae Logo" className="w-7 h-7 sm:w-8 sm:h-8" />
            <span className="hidden sm:inline">&gt; TRAE_PIXEL_OFFICE</span>
            <span className="sm:hidden truncate">&gt; TRAE_PIXEL</span>
          </div>
          <div className="grid w-full lg:w-auto grid-cols-1 min-[420px]:grid-cols-3 lg:flex items-stretch gap-2 sm:gap-3 justify-stretch lg:justify-end">
            <div className="flex flex-1 sm:flex-none items-center justify-center gap-2 pixel-panel px-3 py-2 bg-[#141518]/70 border-[#2d3139] min-w-[7rem]">
              <div className={`w-2 h-2 ${engine.status === 'running' ? 'bg-[#f64d46] animate-pulse shadow-[0_0_10px_#f64d46]' : 'bg-gray-600'} rounded-sm`} />
              <div className="text-[10px] text-gray-400 tracking-widest whitespace-nowrap">
                {engine.status === 'running' ? 'ON AIR' : 'OFF AIR'}
              </div>
            </div>

            <button
              className={`pixel-btn flex-1 sm:flex-none ${isEngineActive ? 'bg-[#141518] text-gray-300 border-[#2d3139]' : ''}`}
              onClick={toggleEngine}
            >
              {isEngineActive ? 'STOP' : 'START'}
            </button>

            <button onClick={() => setIsConfigOpen(true)} className="pixel-btn flex-1 sm:flex-none flex items-center justify-center gap-2">
              <Settings size={16} /> SETTINGS
            </button>
          </div>
        </div>
      )}

      {/* Main Stage (Game Container) */}
      <div 
        id="main-stage" 
        ref={stageRef}
        className={`relative w-full max-w-[1280px] pixel-panel overflow-hidden bg-[#0c0d10] ${
          isPhoneViewport
            ? isPodcastFocus
              ? 'h-[72dvh] min-h-[460px] max-h-[calc(100dvh-4.75rem)]'
              : 'h-[68dvh] min-h-[420px] max-h-[calc(100dvh-6.25rem)]'
            : 'h-[43svh] min-h-[260px] max-h-[420px] min-[480px]:h-[47svh] min-[480px]:min-h-[300px] sm:h-[52svh] sm:min-h-[340px] sm:max-h-[520px] lg:h-[500px] lg:max-h-[620px]'
        }`}
      >
        {isPhoneViewport && (
          <div className="absolute inset-x-2 top-2 z-40 flex items-start justify-between gap-2">
            <div className="pixel-panel px-2 py-1 bg-[#141518]/80 border-[#2d3139] backdrop-blur-sm">
              <div className="flex items-center gap-2 text-[10px] tracking-[0.2em] text-gray-300 whitespace-nowrap">
                <div className={`w-2 h-2 rounded-sm ${isEngineActive ? 'bg-[#f64d46] animate-pulse shadow-[0_0_10px_#f64d46]' : 'bg-gray-600'}`} />
                <span>{isEngineActive ? '直播中' : '待机中'}</span>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button
                className={`pixel-btn px-3 py-2 text-[11px] ${isEngineActive ? 'bg-[#141518] text-gray-300 border-[#2d3139]' : ''}`}
                onClick={toggleEngine}
              >
                {isEngineActive ? '停止' : '开始'}
              </button>
              <button
                onClick={() => setIsConfigOpen(true)}
                aria-label="打开设置"
                className="pixel-btn px-2.5 py-2 flex items-center justify-center"
              >
                <Settings size={15} />
              </button>
            </div>
          </div>
        )}
        {!isPhoneViewport && !isCondensedViewport && (
          <div className="absolute bottom-2 sm:bottom-3 left-1/2 -translate-x-1/2 z-40 px-2 w-full flex justify-center">
            <InterjectionBar />
          </div>
        )}
        <div 
          className="absolute top-0 left-0 transition-transform duration-[2000ms] ease-in-out"
          style={{
            width: `${MAP_WIDTH}px`,
            height: `${MAP_HEIGHT}px`,
            transformOrigin: 'top left',
            transform: `translate(${mapOffsetX - cameraPos.x * mapScale}px, ${mapOffsetY - cameraPos.y * mapScale}px) scale(${mapScale})`
          }}
        >
          {/* Map Background with Isometric Grid */}
          <div className="absolute inset-0 z-0 overflow-hidden flex items-center justify-center">
             <div 
               className="w-[200%] h-[200%] pointer-events-none"
               style={{
                 backgroundImage: `url('https://coresg-normal.trae.ai/api/ide/v1/text_to_image?prompt=dark%20isometric%20sci-fi%20floor%20tiles%2C%20cyberpunk%20metal%20grid%2C%20neon%20green%20accents%2C%20seamless%20texture%2C%20pixel%20art&image_size=landscape_16_9')`,
                 backgroundSize: '800px 450px',
                 backgroundRepeat: 'repeat',
                 transform: 'perspective(1200px) rotateX(60deg) scale(1.5)',
                 transformOrigin: 'center 60%',
                 opacity: 0.15,
                 mixBlendMode: 'lighten'
               }}
             />
             {/* Lighting Overlay */}
             <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_transparent_0%,_#0a0b0d_90%)] z-10" />
             
             {/* Ambient lighting spots for each zone */}
             <div className="absolute w-[600px] h-[600px] bg-[#32f08c]/10 rounded-full blur-[100px] z-10" style={{ left: '200px', top: '200px' }} />
             <div className="absolute w-[600px] h-[600px] bg-[#32f08c]/15 rounded-full blur-[100px] z-10" style={{ left: '800px', top: '100px' }} />
             <div className="absolute w-[600px] h-[600px] bg-[#f64d46]/15 rounded-full blur-[100px] z-10" style={{ left: '1400px', top: '0px' }} />
          </div>

          {/* Room Floor Areas (visual hints) */}
          <div 
            className="absolute z-10 flex flex-col items-center justify-center cursor-pointer group"
            style={{ left: '100px', top: '450px', width: '400px', height: '240px' }}
            onClick={() => {
              setZone('traebot', 'idle');
              setState('traebot', 'idle');
              addLog({ role: 'system', content: 'SYSTEM: Navigate to REST AREA.' });
            }}
          >
            <Sofa className="mb-4 transform scale-150" />
            <div className="text-[#32f08c] font-bold text-xl tracking-widest mb-2 border-b-2 border-dashed border-[#32f08c]/50 pb-1">[REST AREA]</div>
          </div>

          <div 
            className="absolute z-10 flex flex-col items-center justify-center cursor-pointer group"
            style={{ left: '800px', top: '300px', width: '400px', height: '240px' }}
            onClick={() => {
              setZone('traebot', 'working');
              setState('traebot', 'idle');
              addLog({ role: 'system', content: 'SYSTEM: Navigate to WORK DESK.' });
            }}
          >
            <Desk className="mb-8 transform scale-125" />
            <div className="text-[#32f08c] font-bold text-xl tracking-widest mb-2 border-b-2 border-solid border-[#32f08c] pb-1">[WORK DESK]</div>
          </div>

          <div 
            className="absolute z-10 flex flex-col items-center justify-center cursor-pointer group"
            style={{ left: '1500px', top: '150px', width: '400px', height: '240px' }}
            onClick={() => {
              setZone('traebot', 'error');
              setState('traebot', 'idle');
              addLog({ role: 'system', content: 'SYSTEM: Navigate to DEBUG ZONE.' });
            }}
          >
            <ServerRack className="mb-8 transform scale-125" />
            <div className="text-[#f64d46] font-bold text-xl tracking-widest mb-2 border-b-2 border-dashed border-[#f64d46] pb-1">[DEBUG ZONE]</div>
          </div>

          <div
            className="absolute z-10 flex flex-col items-center justify-center"
            style={{ left: '620px', top: '470px', width: '760px', height: '340px' }}
          >
            <PodcastSet className="transform scale-[1.25]" />
          </div>

          {/* The Character Components */}
          <TraeBot />
          <AstBot />
        </div>

        {isPhoneViewport && (
          <div className="absolute inset-x-2 bottom-2 z-40">
            <InterjectionBar compact />
          </div>
        )}
      </div>

      {!isPhoneViewport && isCondensedViewport && (
        <div className="w-full max-w-[1280px] mt-3">
          <InterjectionBar />
        </div>
      )}

      {/* Bottom Panels */}
      {!isPhoneViewport && (
        <div 
          id="bottom-panels" 
          className="w-full max-w-[1280px] flex gap-4 sm:gap-5 mt-3 sm:mt-5 min-h-0"
        >
          {/* Left: Action Log (Memo Style) */}
          <div className="flex-1 min-w-0 pixel-panel p-3 sm:p-4 flex flex-col min-h-[14rem] min-[480px]:min-h-[16rem] sm:min-h-[18rem] sm:h-56">
            <div className="text-[#32f08c] mb-2 text-sm">CHAT</div>
            <div className="w-full h-[2px] bg-[#2d3139] mb-3 opacity-50"></div>
            <div className="flex-1 overflow-hidden">
              <ActionLog />
            </div>
            <div className="mt-3">
              <PromptDock />
            </div>
          </div>
        </div>
      )}

      <ApiConfigModal 
        isOpen={isConfigOpen} 
        onClose={() => setIsConfigOpen(false)} 
      />

      <OnboardingModal />
    </div>
  );
};
