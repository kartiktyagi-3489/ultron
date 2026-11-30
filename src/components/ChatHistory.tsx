'use client';

import React from 'react';
import { Message } from '@/types';
import { Bot, User, Volume2, Sparkles, Calendar, Check, Copy } from 'lucide-react';

interface ChatHistoryProps {
  messages: Message[];
  onPlayAudio: (text: string) => void;
  onQuickPrompt: (prompt: string) => void;
}

export default function ChatHistory({ messages, onPlayAudio, onQuickPrompt }: ChatHistoryProps) {
  const [copiedId, setCopiedId] = React.useState<string | null>(null);

  const quickPrompts = [
    "Kya chal raha hai Ultron?",
    "Meeting kal 4 baje set karo",
    "Mera target 100k subscribers hai",
    "Morning brief prepare karo Boss ke liye",
  ];

  const handleCopy = (id: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  return (
    <div className="w-full max-w-3xl flex flex-col gap-4">
      {/* Quick Prompts Carousel if conversation is fresh */}
      {messages.length <= 1 && (
        <div className="flex flex-col gap-2 mb-2">
          <span className="text-[11px] font-mono text-zinc-500 uppercase tracking-widest text-center">
            Suggested Commands for Boss:
          </span>
          <div className="flex flex-wrap items-center justify-center gap-2">
            {quickPrompts.map((prompt, idx) => (
              <button
                key={idx}
                onClick={() => onQuickPrompt(prompt)}
                className="text-xs bg-ultron-card/80 hover:bg-ultron-card border border-ultron-border hover:border-ultron-red text-zinc-300 hover:text-white px-3 py-1.5 rounded-full transition-all text-left flex items-center gap-1.5 shadow-sm"
              >
                <Sparkles className="w-3 h-3 text-ultron-red shrink-0" />
                <span>&ldquo;{prompt}&rdquo;</span>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Messages Feed */}
      <div className="flex flex-col gap-3.5 max-h-[420px] overflow-y-auto px-1 pr-2">
        {messages.map((msg) => {
          const isUser = msg.role === 'user';

          return (
            <div
              key={msg.id}
              className={`flex items-start gap-3 p-3.5 rounded-xl transition-all ${
                isUser
                  ? 'bg-zinc-900/60 border border-zinc-800 ml-auto max-w-[85%]'
                  : 'bg-ultron-card border border-ultron-border mr-auto max-w-[90%] shadow-glow-red'
              }`}
            >
              {/* Avatar Icon */}
              <div
                className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
                  isUser
                    ? 'bg-zinc-800 text-zinc-300 border border-zinc-700'
                    : 'bg-black text-ultron-red border border-ultron-red/50 shadow-glow-red'
                }`}
              >
                {isUser ? <User className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
              </div>

              {/* Message Content */}
              <div className="flex flex-col gap-1.5 flex-1 min-w-0">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-mono font-semibold tracking-wide text-zinc-400">
                    {isUser ? 'BOSS' : 'ULTRON CORE'}
                  </span>
                  <div className="flex items-center gap-1.5">
                    <span className="text-[10px] font-mono text-zinc-500">
                      {msg.timestamp}
                    </span>
                    {!isUser && (
                      <button
                        onClick={() => onPlayAudio(msg.content)}
                        title="Speak this response"
                        className="text-zinc-500 hover:text-ultron-red p-1 rounded transition-colors"
                      >
                        <Volume2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                    <button
                      onClick={() => handleCopy(msg.id, msg.content)}
                      title="Copy text"
                      className="text-zinc-500 hover:text-zinc-300 p-1 rounded transition-colors"
                    >
                      {copiedId === msg.id ? (
                        <Check className="w-3.5 h-3.5 text-emerald-400" />
                      ) : (
                        <Copy className="w-3.5 h-3.5" />
                      )}
                    </button>
                  </div>
                </div>

                <p className="text-sm leading-relaxed text-zinc-200 whitespace-pre-wrap">
                  {msg.content}
                </p>

                {/* Display any auto-executed action badge */}
                {msg.toolCall && (
                  <div className="mt-1 flex items-center gap-1.5 text-xs text-emerald-400 bg-emerald-950/40 border border-emerald-800/40 px-2.5 py-1 rounded-md">
                    <Calendar className="w-3.5 h-3.5" />
                    <span>Action Executed: {msg.toolCall.name}</span>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
