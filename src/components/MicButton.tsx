'use client';

import React from 'react';
import { Mic, MicOff, Radio, Volume2 } from 'lucide-react';

interface MicButtonProps {
  isListening: boolean;
  isProcessing: boolean;
  isSpeaking: boolean;
  wakeWordActive: boolean;
  onToggleMic: () => void;
  onToggleWakeWord: () => void;
  transcript?: string;
}

export default function MicButton({
  isListening,
  isProcessing,
  isSpeaking,
  wakeWordActive,
  onToggleMic,
  onToggleWakeWord,
  transcript = '',
}: MicButtonProps) {
  return (
    <div className="flex flex-col items-center gap-4">
      
      {/* Live Transcript / Speech Indicator */}
      <div className="min-h-[28px] max-w-md px-4 text-center">
        {transcript ? (
          <p className="text-sm font-mono text-ultron-cyan bg-ultron-card/90 px-3 py-1 rounded-full border border-ultron-cyan/30 shadow-glow-cyan animate-pulse">
            &ldquo;{transcript}&rdquo;
          </p>
        ) : isListening ? (
          <p className="text-xs font-mono text-zinc-400 tracking-wider">
            Listening for voice input in English or Hinglish...
          </p>
        ) : isSpeaking ? (
          <p className="text-xs font-mono text-ultron-red tracking-wider flex items-center justify-center gap-1.5">
            <Volume2 className="w-3.5 h-3.5 animate-pulse" /> Ultron is speaking...
          </p>
        ) : (
          <p className="text-xs font-mono text-zinc-500">
            {wakeWordActive ? 'Say "Hey Ultron" or tap mic to speak' : 'Tap mic to talk to Ultron'}
          </p>
        )}
      </div>

      {/* Main Big Mic Button with Interactive Rings */}
      <div className="relative flex items-center justify-center">
        
        {/* Animated outer pulsing shockwave when listening */}
        {isListening && (
          <>
            <div className="absolute w-28 h-28 rounded-full border-2 border-ultron-red/60 animate-ping pointer-events-none" />
            <div className="absolute w-36 h-36 rounded-full border border-ultron-cyan/40 animate-pulse pointer-events-none" />
          </>
        )}

        {/* Big Mic Button */}
        <button
          onClick={onToggleMic}
          disabled={isProcessing}
          aria-label={isListening ? "Stop listening" : "Start speaking"}
          className={`relative z-10 w-20 h-20 rounded-full flex items-center justify-center transition-all duration-300 transform active:scale-95 ${
            isListening
              ? 'bg-gradient-to-tr from-ultron-darkred via-ultron-red to-[#ff5266] text-white shadow-glow-red-lg scale-105 border-2 border-white/60'
              : isSpeaking
              ? 'bg-gradient-to-tr from-[#1a0006] via-ultron-darkred to-black text-ultron-red border border-ultron-red shadow-glow-red'
              : 'bg-gradient-to-b from-[#14141d] to-[#0a0a0f] hover:from-[#1e1e2c] hover:to-[#101016] text-zinc-300 hover:text-white border border-ultron-border shadow-lg'
          }`}
        >
          {isListening ? (
            <Mic className="w-9 h-9 animate-pulse" />
          ) : isSpeaking ? (
            <Volume2 className="w-9 h-9 animate-bounce" />
          ) : (
            <Mic className="w-8 h-8 text-zinc-300" />
          )}
        </button>
      </div>

      {/* Wake Word Switcher Control */}
      <div className="flex items-center gap-2 pt-1">
        <button
          onClick={onToggleWakeWord}
          className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-mono transition-all border ${
            wakeWordActive
              ? 'bg-ultron-cyan/10 text-ultron-cyan border-ultron-cyan/40 shadow-glow-cyan'
              : 'bg-zinc-900/60 text-zinc-500 border-zinc-800 hover:text-zinc-400'
          }`}
          title="When active, Ultron continuously listens for the wake phrase 'Hey Ultron'"
        >
          <Radio className={`w-3 h-3 ${wakeWordActive ? 'animate-pulse text-ultron-cyan' : ''}`} />
          Wake Phrase: &ldquo;Hey Ultron&rdquo; [{wakeWordActive ? 'ACTIVE' : 'STANDBY'}]
        </button>
      </div>
    </div>
  );
}
