import React from 'react';
import { useLogStore } from '../../store/useLogStore';

export const ActionLog: React.FC = () => {
  const { logs } = useLogStore();
  const containerRef = React.useRef<HTMLDivElement | null>(null);
  const stickToBottomRef = React.useRef(true);
  const formatTime = (timestamp: string | number | Date) =>
    new Date(timestamp).toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    });

  React.useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const syncStickiness = () => {
      stickToBottomRef.current = el.scrollHeight - el.scrollTop - el.clientHeight < 80;
    };

    syncStickiness();
    el.addEventListener('scroll', syncStickiness);

    return () => {
      el.removeEventListener('scroll', syncStickiness);
    };
  }, []);

  React.useEffect(() => {
    if (!stickToBottomRef.current) return;
    requestAnimationFrame(() => {
      const el = containerRef.current;
      if (!el) return;
      el.scrollTop = el.scrollHeight;
    });
  }, [logs]);

  return (
    <div ref={containerRef} className="h-full overflow-y-auto font-sans text-[11px] sm:text-xs flex flex-col gap-2 pr-1 sm:pr-2 scrollbar-hide">
      {logs.length === 0 ? (
        <div className="text-gray-500 italic mt-2">&gt; Waiting for signals...</div>
      ) : (
        logs.map((log) => (
          <div key={log.id} className={`flex flex-col gap-1 ${log.role === 'user' ? 'items-end' : 'items-start'}`}>
            <span
              className={`text-[10px] ${
                log.role === 'user'
                  ? 'text-gray-400'
                  : log.role === 'bot'
                    ? log.botId === 'astbot'
                      ? 'text-[#4da6f6]'
                      : 'text-[#32f08c]'
                    : 'text-gray-400'
              }`}
            >
              {log.role === 'user'
                ? 'USER'
                : log.role === 'bot'
                  ? log.botId === 'astbot'
                    ? 'ASTBOT'
                    : 'TRAEBOT'
                  : 'SYSTEM'}{' '}
              [{formatTime(log.timestamp)}]
            </span>
            <div className={`p-2 rounded-sm border ${
              log.role === 'user' 
                ? 'bg-[#141518] border-[#32f08c] text-[#edeff2]' 
                : log.role === 'bot'
                  ? log.botId === 'astbot'
                    ? 'bg-[#0b1220] border-[#1b3b5d] text-[#a8d0ff]'
                    : 'bg-[#0c0c0d] border-[#2d3139] text-[#0fdc78]'
                  : 'bg-[#0c0c0d] border-[#2d3139] text-gray-300'
            } max-w-full sm:max-w-[90%] break-words whitespace-pre-wrap`}>
              {log.content}
            </div>
          </div>
        ))
      )}
    </div>
  );
};
