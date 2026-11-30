'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';
import UltronCore, { CoreState } from '@/components/UltronCore';
import AudioVisualizer from '@/components/AudioVisualizer';
import MicButton from '@/components/MicButton';
import ChatHistory from '@/components/ChatHistory';
import { useUltronVoice } from '@/lib/useUltronVoice';
import { Message } from '@/types';
import { Send, Sparkles, Volume2, VolumeX, ShieldAlert, Cpu } from 'lucide-react';
import { useSession } from 'next-auth/react';

export default function Home() {
  const { data: session } = useSession();
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 'welcome-1',
      role: 'assistant',
      content: "All systems online, Boss. Core temperature optimal. What are your orders?",
      timestamp: 'Just now',
    },
  ]);
  const [textInput, setTextInput] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [voiceCoreState, setVoiceCoreState] = useState<CoreState>('idle');
  const [notification, setNotification] = useState<string | null>(null);

  // Send message to Gemini API
  const handleSendMessage = useCallback(async (contentToSend: string) => {
    if (!contentToSend.trim() || isProcessing) return;

    const userText = contentToSend.trim();
    setTextInput('');

    const userMessage: Message = {
      id: `usr-${Date.now()}`,
      role: 'user',
      content: userText,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages((prev) => [...prev, userMessage]);
    setIsProcessing(true);
    setVoiceCoreState('thinking');

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: userText,
          history: messages,
          userContext: {
            googleConnected: Boolean(session?.user),
          },
        }),
      });

      const data = await response.json();
      const assistantReply = data.reply || "Systems operational, Boss.";

      let toolActionData: any = undefined;

      // Handle Calendar Action if detected
      if (data.actions?.calendarEvent) {
        const cal = data.actions.calendarEvent;
        toolActionData = {
          name: `Calendar: ${cal.summary || 'Meeting'}`,
          status: 'success',
        };

        // Call calendar endpoint to persist
        try {
          await fetch('/api/calendar', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(cal),
          });
          setNotification(`Meeting "${cal.summary}" scheduled.`);
        } catch (e) {
          console.warn("Failed to auto-create calendar event:", e);
        }
      }

      // Handle auto-extracted memory notification
      if (data.actions?.newMemory) {
        setNotification(`Memory stored: "${data.actions.newMemory.fact}"`);
      }

      const assistantMessage: Message = {
        id: `asst-${Date.now()}`,
        role: 'assistant',
        content: assistantReply,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        toolCall: toolActionData,
      };

      setMessages((prev) => [...prev, assistantMessage]);
      setVoiceCoreState('speaking');

      // Ultron speaks response out loud using ElevenLabs streaming
      await speakText(assistantReply);
    } catch (error) {
      console.error('Chat error:', error);
      const errReply = "Boss, my communication link encountered an anomaly. Check your network or credentials.";
      setMessages((prev) => [
        ...prev,
        {
          id: `err-${Date.now()}`,
          role: 'assistant',
          content: errReply,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        },
      ]);
      await speakText(errReply);
    } finally {
      setIsProcessing(false);
      setVoiceCoreState('idle');
    }
  }, [isProcessing, messages, session]);

  // Hook for Web Speech and ElevenLabs
  const {
    isListening,
    isSpeaking,
    wakeWordActive,
    transcript,
    audioLevel,
    toggleMic,
    toggleWakeWord,
    speakText,
    stopSpeaking,
  } = useUltronVoice({
    onTranscriptComplete: (recognizedText) => {
      handleSendMessage(recognizedText);
    },
  });

  // Keep Core State in sync with speech hooks
  useEffect(() => {
    if (isProcessing) {
      setVoiceCoreState('thinking');
    } else if (isSpeaking) {
      setVoiceCoreState('speaking');
    } else if (isListening) {
      setVoiceCoreState('listening');
    } else {
      setVoiceCoreState('idle');
    }
  }, [isListening, isSpeaking, isProcessing]);

  // Clear toast notifications after 5 seconds
  useEffect(() => {
    if (notification) {
      const timer = setTimeout(() => setNotification(null), 5000);
      return () => clearTimeout(timer);
    }
  }, [notification]);

  return (
    <div className="flex flex-col items-center justify-between min-h-[calc(100vh-6rem)] gap-8 relative">
      
      {/* Dynamic Toast Notification for Ultron Actions */}
      {notification && (
        <div className="fixed top-20 z-50 animate-bounce bg-black/90 border border-ultron-cyan text-ultron-cyan px-4 py-2 rounded-full text-xs font-mono shadow-glow-cyan flex items-center gap-2">
          <Sparkles className="w-3.5 h-3.5 text-ultron-red" />
          <span>{notification}</span>
        </div>
      )}

      {/* Top Status & Core HUD */}
      <div className="w-full flex items-center justify-between text-xs font-mono text-zinc-500 border-b border-ultron-border/30 pb-3">
        <div className="flex items-center gap-2">
          <Cpu className="w-3.5 h-3.5 text-ultron-red" />
          <span>CORE: GEMINI 3.8 FLASH</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-ultron-red animate-ping" />
          <span className="text-zinc-300">VOICE: ELEVENLABS STREAM</span>
        </div>
      </div>

      {/* CENTER SCREEN: The Animated Glowing Core */}
      <div className="flex flex-col items-center justify-center pt-2 relative">
        <UltronCore
          state={voiceCoreState}
          audioLevel={audioLevel}
          onClick={toggleMic}
        />

        {/* Dynamic Audio Visualizer Waves */}
        <div className="mt-8">
          <AudioVisualizer
            active={isListening || isSpeaking}
            type={isListening ? 'cyan' : 'red'}
            barsCount={28}
          />
        </div>
      </div>

      {/* Mic Button & Wake Word Trigger */}
      <div className="flex flex-col items-center w-full">
        <MicButton
          isListening={isListening}
          isProcessing={isProcessing}
          isSpeaking={isSpeaking}
          wakeWordActive={wakeWordActive}
          onToggleMic={toggleMic}
          onToggleWakeWord={toggleWakeWord}
          transcript={transcript}
        />

        {/* Text Input Fallback Bar */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSendMessage(textInput);
          }}
          className="w-full max-w-xl mt-5 flex items-center gap-2 bg-[#0a0a10]/90 border border-ultron-border rounded-full p-1.5 pl-4 shadow-lg focus-within:border-ultron-red focus-within:shadow-glow-red transition-all"
        >
          <input
            type="text"
            value={textInput}
            onChange={(e) => setTextInput(e.target.value)}
            placeholder="Type a command or speak in English / Hinglish..."
            className="flex-1 bg-transparent text-sm text-zinc-100 placeholder-zinc-500 focus:outline-none"
            disabled={isProcessing}
          />
          <button
            type="submit"
            disabled={!textInput.trim() || isProcessing}
            aria-label="Send message"
            className="w-9 h-9 rounded-full bg-ultron-red/20 hover:bg-ultron-red text-ultron-red hover:text-white flex items-center justify-center transition-all disabled:opacity-40 disabled:hover:bg-ultron-red/20 disabled:hover:text-ultron-red"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>
      </div>

      {/* Chat History Section */}
      <div className="w-full flex justify-center pb-6">
        <ChatHistory
          messages={messages}
          onPlayAudio={(text) => speakText(text)}
          onQuickPrompt={(prompt) => handleSendMessage(prompt)}
        />
      </div>
    </div>
  );
}
