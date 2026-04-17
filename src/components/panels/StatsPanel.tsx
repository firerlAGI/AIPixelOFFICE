import React from 'react';
import { useGameStore } from '../../store/useGameStore';

const StatBar: React.FC<{ label: string; value: number; max: number; colorClass: string }> = ({ label, value, max, colorClass }) => {
  const percentage = Math.min(100, Math.max(0, (value / max) * 100));
  
  return (
    <div className="flex flex-col gap-1 mb-3">
      <div className="flex justify-between text-xs text-gray-400">
        <span>{label}</span>
        <span>{value}/{max}</span>
      </div>
      <div className="w-full h-3 bg-[#0c0c0d] border border-[#2d3139] p-[1px]">
        <div 
          className={`h-full ${colorClass} transition-all duration-300`} 
          style={{ width: `${percentage}%` }} 
        />
      </div>
    </div>
  );
};

export const StatsPanel: React.FC = () => {
  const stats = useGameStore((state) => state.stats);

  return (
    <div className="h-full flex flex-col font-sans p-2">
      <StatBar label="MOOD" value={stats.mood} max={100} colorClass="bg-[#c2a857]" />
      <StatBar label="ENERGY" value={stats.energy} max={100} colorClass="bg-[#0fdc78]" />
      <StatBar label="AFFINITY" value={stats.affinity} max={100} colorClass="bg-[#f64d46]" />
      <StatBar label="TRUST" value={stats.trust} max={100} colorClass="bg-[#32f08c]" />
    </div>
  );
};
