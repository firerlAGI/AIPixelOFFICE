import React from 'react';
import { useBotStore, type BotId } from '../../store/useBotStore';

interface BotExpressionsProps {
  botId: BotId;
  baseColor?: string;
}

export const BotExpressions: React.FC<BotExpressionsProps> = ({ botId = 'traebot', baseColor }) => {
  const { bots } = useBotStore();
  const { state } = bots[botId];

  const getEyeColor = () => {
    if (baseColor) return baseColor;
    if (state === 'confused') return 'bg-[#f87171]';
    if (state === 'thinking') return 'bg-[#c2a857]';
    if (state === 'happy') return 'bg-[#0fdc78]';
    return 'bg-[#32f08c]';
  };

  if (state === 'thinking') {
    return (
      <div className="w-full h-2 bg-[#0c0c0d] relative overflow-hidden">
        <div className={`absolute top-0 left-0 w-4 h-full ${getEyeColor()} animate-[scan_1s_ease-in-out_infinite]`} />
      </div>
    );
  }

  if (state === 'blink') {
    return <div className="flex gap-4"><div className="w-3 h-[2px] bg-gray-600" /><div className="w-3 h-[2px] bg-gray-600" /></div>;
  }

  if (state === 'happy') {
    return (
      <div className="flex gap-4">
        <div className={`w-3 h-2 ${getEyeColor()} rounded-t-full`} style={{ clipPath: 'polygon(0 100%, 50% 0, 100% 100%)' }} />
        <div className={`w-3 h-2 ${getEyeColor()} rounded-t-full`} style={{ clipPath: 'polygon(0 100%, 50% 0, 100% 100%)' }} />
      </div>
    );
  }

  if (state === 'confused') {
    return (
      <div className="flex gap-4 items-center">
        <div className={`w-3 h-3 ${getEyeColor()}`} />
        <div className={`w-3 h-1 ${getEyeColor()}`} />
      </div>
    );
  }

  // Default idle / listening
  return (
    <div className="flex gap-4">
      <div className={`w-3 h-3 ${getEyeColor()}`} />
      <div className={`w-3 h-3 ${getEyeColor()}`} />
    </div>
  );
};
