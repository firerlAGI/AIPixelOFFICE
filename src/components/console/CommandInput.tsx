import React from 'react';
import { useBotStore } from '../../store/useBotStore';
import { useLogStore } from '../../store/useLogStore';
import { useGameStore } from '../../store/useGameStore';
import { getApiResponse } from '../../services/api';

export const CommandInput: React.FC = () => {
  const [input, setInput] = React.useState('');
  const [isProcessing, setIsProcessing] = React.useState(false);
  const { setState, setZone } = useBotStore();
  const { addLog, logs } = useLogStore();
  const updateStats = useGameStore((state) => state.updateStats);

  const handleExecute = async () => {
    if (!input.trim() || isProcessing) return;

    const userMessage = input.trim();
    setInput('');
    setIsProcessing(true);

    addLog({ role: 'user', content: userMessage });

    setZone('traebot', 'working');
    setState('traebot', 'listening');
    
    setTimeout(() => {
      setState('traebot', 'thinking');
    }, 600);

    try {
      const response = await getApiResponse('traebot', userMessage, logs);
      
      setState('traebot', response.action);
      if (response.stats) updateStats(response.stats);

      addLog({
        role: 'bot',
        botId: 'traebot',
        content: response.text
      });

      setTimeout(() => {
        setState('traebot', 'idle');
      }, 3000);
    } catch (error) {
      setZone('traebot', 'error');
      setState('traebot', 'confused');
      addLog({
        role: 'system',
        content: '[ERROR] Communication failure.'
      });
      setTimeout(() => setState('traebot', 'idle'), 2000);
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="flex flex-col gap-2">
      <div className="flex gap-2">
        <span className="text-[#0fdc78]">&gt;</span>
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleExecute()}
          placeholder={isProcessing ? 'Computing...' : 'Input command...'}
          disabled={isProcessing}
          className="flex-1 bg-transparent outline-none border-b border-[#2d3139] text-[#edeff2] placeholder-gray-600 pb-1"
          autoFocus
        />
      </div>
      <div className="flex justify-between items-center mt-2">
        <span className="text-[10px] text-gray-500">
          {isProcessing ? 'Status: BUSY' : 'Status: IDLE'}
        </span>
        <button
          onClick={handleExecute}
          disabled={isProcessing || !input.trim()}
          className="pixel-btn disabled:opacity-50 disabled:cursor-not-allowed"
        >
          EXECUTE
        </button>
      </div>
    </div>
  );
};
