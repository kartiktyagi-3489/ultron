'use client';

import React from 'react';

interface AudioVisualizerProps {
  active: boolean;
  type?: 'red' | 'cyan';
  barsCount?: number;
}

export default function AudioVisualizer({ active, type = 'red', barsCount = 24 }: AudioVisualizerProps) {
  const bars = Array.from({ length: barsCount });

  return (
    <div className="flex items-center justify-center gap-1.5 h-10 px-4 py-2">
      {bars.map((_, i) => {
        // Vary heights and animation speeds for organic sci-fi wave
        const delay = (i % 6) * 0.15;
        const baseHeight = active ? Math.sin((i / barsCount) * Math.PI) * 28 + 6 : 4;
        
        return (
          <div
            key={i}
            className={`w-1 rounded-full transition-all duration-150 ${
              type === 'red'
                ? active
                  ? 'bg-gradient-to-t from-ultron-darkred via-ultron-red to-[#ff7b8c] shadow-glow-red'
                  : 'bg-zinc-800'
                : active
                ? 'bg-gradient-to-t from-ultron-darkcyan via-ultron-cyan to-white shadow-glow-cyan'
                : 'bg-zinc-800'
            }`}
            style={{
              height: `${baseHeight}px`,
              animation: active ? `soundwave 1.2s ease-in-out ${delay}s infinite` : 'none',
            }}
          />
        );
      })}
    </div>
  );
}
