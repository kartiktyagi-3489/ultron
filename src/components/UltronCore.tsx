'use client';

import React from 'react';

export type CoreState = 'idle' | 'listening' | 'thinking' | 'speaking';

interface UltronCoreProps {
  state: CoreState;
  audioLevel?: number; // 0 to 1
  onClick?: () => void;
}

export default function UltronCore({ state, audioLevel = 0, onClick }: UltronCoreProps) {
  // Compute dynamic scale and brightness based on state and audio level
  const isListening = state === 'listening';
  const isSpeaking = state === 'speaking';
  const isThinking = state === 'thinking';

  // Dynamic scale multiplier
  const dynamicScale = isSpeaking 
    ? 1 + Math.min(audioLevel * 0.35, 0.4) 
    : isListening 
    ? 1 + Math.sin(Date.now() / 200) * 0.05 
    : 1;

  return (
    <div 
      className="relative flex items-center justify-center cursor-pointer select-none group"
      onClick={onClick}
      style={{ width: '280px', height: '280px' }}
    >
      {/* Outer Cyan Cyber Ring */}
      <div 
        className={`absolute inset-0 rounded-full border border-ultron-cyan/30 pointer-events-none transition-all duration-700 ${
          isThinking ? 'animate-spin-slow' : 'animate-spin-reverse'
        }`}
        style={{
          borderStyle: 'dashed',
          borderWidth: '2px',
          borderColor: isThinking ? 'rgba(0, 240, 255, 0.7)' : 'rgba(0, 240, 255, 0.25)',
          boxShadow: isThinking ? '0 0 25px rgba(0, 240, 255, 0.5)' : 'none',
        }}
      />

      {/* Outer Red Glowing Aura */}
      <div 
        className={`absolute rounded-full transition-all duration-500 pointer-events-none ${
          isSpeaking 
            ? 'w-72 h-72 bg-gradient-to-r from-ultron-red/30 to-ultron-cyan/20 blur-2xl animate-pulse' 
            : isListening
            ? 'w-64 h-64 bg-ultron-red/25 blur-xl animate-core-active'
            : isThinking
            ? 'w-64 h-64 bg-ultron-cyan/20 blur-xl animate-pulse-slow'
            : 'w-56 h-56 bg-ultron-red/15 blur-lg animate-pulse-slow'
        }`}
      />

      {/* Secondary HUD Ring with segmented dashes */}
      <div 
        className="absolute w-56 h-56 rounded-full border border-ultron-red/40 pointer-events-none animate-spin-slow"
        style={{
          borderTopWidth: '4px',
          borderRightWidth: '1px',
          borderBottomWidth: '4px',
          borderLeftWidth: '1px',
        }}
      />

      {/* Mechanical Iris SVG */}
      <svg 
        viewBox="0 0 200 200" 
        className="w-48 h-48 relative z-10 transition-transform duration-300"
        style={{ transform: `scale(${dynamicScale})` }}
      >
        <defs>
          {/* Radial Gradient for Ultron Heart */}
          <radialGradient id="coreGlowGrad" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="1" />
            <stop offset="25%" stopColor="#ff4d63" stopOpacity="0.95" />
            <stop offset="65%" stopColor="#ff1744" stopOpacity="0.9" />
            <stop offset="95%" stopColor="#7a0010" stopOpacity="0.8" />
            <stop offset="100%" stopColor="#250005" stopOpacity="1" />
          </radialGradient>

          <filter id="coreBlur" x="-30%" y="-30%" width="160%" height="160%">
            <feGaussianBlur stdDeviation="4" result="glow" />
            <feMerge>
              <feMergeNode in="glow" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {/* Outer Dark Chasis */}
        <circle cx="100" cy="100" r="92" fill="#08080d" stroke="#2a1017" strokeWidth="3" />
        
        {/* HUD tick marks */}
        <circle cx="100" cy="100" r="82" fill="none" stroke="#00f0ff" strokeWidth="1" strokeDasharray="4 14" opacity="0.6" />
        <circle cx="100" cy="100" r="70" fill="none" stroke="#ff3046" strokeWidth="2" strokeDasharray="30 15" opacity="0.8" />

        {/* Inner Reactor Chamber */}
        <circle 
          cx="100" 
          cy="100" 
          r="54" 
          fill="#130104" 
          stroke="#ff3046" 
          strokeWidth="3"
        />

        {/* Glowing Heart */}
        <circle 
          cx="100" 
          cy="100" 
          r="42" 
          fill="url(#coreGlowGrad)" 
          filter="url(#coreBlur)"
          className={isSpeaking ? 'animate-core-active' : isListening ? 'animate-core-pulse' : ''}
        />

        {/* Central Pure Energy Spark */}
        <circle 
          cx="100" 
          cy="100" 
          r={isSpeaking ? "18" : isListening ? "14" : "12"} 
          fill="#ffffff" 
          opacity={isThinking ? 0.7 : 0.95}
          filter="url(#coreBlur)"
        />

        {/* Reticle crosshairs */}
        <line x1="100" y1="18" x2="100" y2="34" stroke="#00f0ff" strokeWidth="2" opacity="0.8" />
        <line x1="100" y1="166" x2="100" y2="182" stroke="#00f0ff" strokeWidth="2" opacity="0.8" />
        <line x1="18" y1="100" x2="34" y2="100" stroke="#00f0ff" strokeWidth="2" opacity="0.8" />
        <line x1="166" y1="100" x2="182" y2="100" stroke="#00f0ff" strokeWidth="2" opacity="0.8" />
      </svg>

      {/* Status Label Under Core */}
      <div className="absolute -bottom-8 flex flex-col items-center pointer-events-none">
        <span className="text-[11px] font-mono tracking-widest uppercase font-bold flex items-center gap-1.5">
          {isListening && (
            <span className="text-ultron-cyan text-glow-cyan animate-pulse">
              [ LISTENING TO BOSS ]
            </span>
          )}
          {isThinking && (
            <span className="text-amber-400 animate-pulse">
              [ SYNAPSE PROCESSING ]
            </span>
          )}
          {isSpeaking && (
            <span className="text-ultron-red text-glow-red animate-pulse">
              [ ULTRON TRANSMITTING ]
            </span>
          )}
          {!isListening && !isThinking && !isSpeaking && (
            <span className="text-zinc-500 group-hover:text-zinc-300 transition-colors">
              [ CORE STANDBY • TAP TO ENGAGE ]
            </span>
          )}
        </span>
      </div>
    </div>
  );
}
