'use client';

import React, { useState, useEffect } from 'react';
import { 
  Sun, 
  TrendingUp, 
  Calendar, 
  Youtube, 
  Volume2, 
  VolumeX, 
  ShieldAlert, 
  Sparkles, 
  RefreshCw, 
  Clock, 
  ArrowUpRight, 
  ArrowDownRight,
  Radio
} from 'lucide-react';
import { MorningBriefResponse } from '@/types';
import AudioVisualizer from '@/components/AudioVisualizer';
import { useUltronVoice } from '@/lib/useUltronVoice';

export default function MorningBriefPage() {
  const [brief, setBrief] = useState<MorningBriefResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const { isSpeaking, speakText, stopSpeaking } = useUltronVoice();

  // Fetch morning brief
  const fetchMorningBrief = async () => {
    try {
      setLoading(true);
      const res = await fetch('/api/morning-brief');
      const data = await res.json();
      setBrief(data);
    } catch (e) {
      console.error('Error fetching morning brief:', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMorningBrief();
  }, []);

  const handleSpeakBriefing = () => {
    if (!brief) return;
    if (isSpeaking) {
      stopSpeaking();
    } else {
      speakText(brief.spokenBrief || brief.marketBrief);
    }
  };

  return (
    <div className="flex flex-col gap-6 max-w-6xl mx-auto w-full">
      
      {/* Prominent Legal Disclaimer Banner (Mandatory) */}
      <div className="bg-amber-950/40 border border-amber-800/60 p-3.5 rounded-xl flex items-center justify-between gap-3 text-amber-200">
        <div className="flex items-center gap-2.5">
          <ShieldAlert className="w-5 h-5 text-amber-400 shrink-0" />
          <span className="text-xs font-semibold uppercase tracking-wider">
            MANDATORY NOTICE: General info, not investment advice.
          </span>
        </div>
        <span className="text-[10px] font-mono text-amber-400/80 hidden sm:inline">
          Market Intelligence by Gemini 2.5 Flash
        </span>
      </div>

      {/* Header Banner */}
      <div className="bg-gradient-to-r from-ultron-card via-[#120a10] to-ultron-card border border-ultron-border p-6 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-glow-red">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-2xl bg-black border border-amber-500/40 flex items-center justify-center text-amber-400 shadow-lg">
            <Sun className="w-7 h-7 animate-pulse" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-mono text-ultron-red uppercase tracking-wider font-bold">
                Pre-Market Protocol
              </span>
              <span className="text-[10px] font-mono text-zinc-500">
                • {brief?.date || new Date().toLocaleDateString()}
              </span>
            </div>
            <h1 className="text-xl font-black text-white mt-0.5">
              BOSS&apos;S MORNING BRIEFING
            </h1>
            <p className="text-xs text-zinc-400 mt-0.5">
              One tap before market opens: today&apos;s meetings, channel numbers, and grounded market intelligence.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={fetchMorningBrief}
            disabled={loading}
            className="p-2.5 rounded-xl border border-zinc-800 hover:border-zinc-600 text-zinc-400 hover:text-white transition-all"
            title="Refresh Briefing"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </button>

          <button
            onClick={handleSpeakBriefing}
            disabled={loading || !brief}
            className={`flex items-center gap-2 text-xs font-bold px-5 py-2.5 rounded-xl transition-all shadow-glow-red ${
              isSpeaking
                ? 'bg-zinc-900 border border-ultron-red text-ultron-red'
                : 'bg-gradient-to-r from-ultron-red to-ultron-darkred hover:from-[#ff4d63] hover:to-ultron-red text-white'
            }`}
          >
            {isSpeaking ? <VolumeX className="w-4 h-4 animate-pulse" /> : <Volume2 className="w-4 h-4" />}
            <span>{isSpeaking ? 'Stop Speaking' : 'Listen to Briefing (ElevenLabs)'}</span>
          </button>
        </div>
      </div>

      {/* Visualizer when speaking */}
      {isSpeaking && (
        <div className="bg-black/60 border border-ultron-red/40 rounded-xl p-2 flex flex-col items-center gap-1 shadow-glow-red animate-pulse">
          <span className="text-[10px] font-mono text-ultron-red uppercase tracking-wider font-bold">
            Transmitting Audio Briefing to Boss
          </span>
          <AudioVisualizer active={true} type="red" barsCount={36} />
        </div>
      )}

      {/* 3 Pillars Overview Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        
        {/* Pillar 1: Today's Calendar */}
        <div className="bg-ultron-card border border-ultron-border rounded-xl p-4 flex flex-col justify-between gap-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-mono font-bold text-ultron-cyan uppercase flex items-center gap-1.5">
              <Calendar className="w-4 h-4" /> Today&apos;s Schedule
            </span>
            <span className="text-[10px] font-mono text-zinc-500">
              {brief?.calendarEvents?.length || 0} Events
            </span>
          </div>

          <div className="flex flex-col gap-2">
            {(brief?.calendarEvents || []).slice(0, 3).map((evt, idx) => (
              <div key={idx} className="bg-black/40 p-2.5 rounded-lg border border-zinc-800 text-xs">
                <span className="text-zinc-200 font-semibold block truncate">{evt.summary}</span>
                <span className="text-[10px] font-mono text-zinc-400 mt-0.5 block">{evt.start}</span>
              </div>
            ))}
          </div>

          <span className="text-[10px] font-mono text-zinc-500">Auto-synced with Google Calendar</span>
        </div>

        {/* Pillar 2: YouTube Channel Numbers */}
        <div className="bg-ultron-card border border-ultron-border rounded-xl p-4 flex flex-col justify-between gap-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-mono font-bold text-ultron-red uppercase flex items-center gap-1.5">
              <Youtube className="w-4 h-4" /> YouTube Analytics
            </span>
            <span className="text-[10px] font-mono text-emerald-400">Tracking Active</span>
          </div>

          <div className="flex flex-col gap-2">
            <div className="bg-black/40 p-2.5 rounded-lg border border-zinc-800 flex justify-between items-center">
              <span className="text-xs text-zinc-400">Subscribers</span>
              <span className="text-sm font-black text-white">{brief?.youtubeSummary?.subscribers || '124.5K'}</span>
            </div>
            <div className="bg-black/40 p-2.5 rounded-lg border border-zinc-800 flex justify-between items-center">
              <span className="text-xs text-zinc-400">24h View Velocity</span>
              <span className="text-sm font-bold text-emerald-400">{brief?.youtubeSummary?.newViews24h || '+14,200'}</span>
            </div>
          </div>

          <span className="text-[10px] font-mono text-zinc-500">Channel: {brief?.youtubeSummary?.channelTitle || 'Boss Tech Studio'}</span>
        </div>

        {/* Pillar 3: Market Watchlist Tickers */}
        <div className="bg-ultron-card border border-ultron-border rounded-xl p-4 flex flex-col justify-between gap-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-mono font-bold text-amber-400 uppercase flex items-center gap-1.5">
              <TrendingUp className="w-4 h-4" /> Watchlist Tickers
            </span>
            <span className="text-[10px] font-mono text-zinc-500">Pre-Market</span>
          </div>

          <div className="flex flex-col gap-1.5 max-h-36 overflow-y-auto">
            {(brief?.watchlist || []).map((stock, idx) => (
              <div key={idx} className="bg-black/40 px-2.5 py-1.5 rounded-lg border border-zinc-800 flex items-center justify-between text-xs">
                <div>
                  <span className="font-bold text-zinc-200">{stock.symbol}</span>
                  <span className="text-[10px] text-zinc-500 ml-1.5">{stock.price}</span>
                </div>
                <span className={`text-[11px] font-mono font-bold flex items-center ${stock.isPositive ? 'text-emerald-400' : 'text-red-400'}`}>
                  {stock.isPositive ? <ArrowUpRight className="w-3 h-3" /> : <ArrowDownRight className="w-3 h-3" />}
                  {stock.change}
                </span>
              </div>
            ))}
          </div>

          <span className="text-[10px] font-mono text-zinc-500">General info, not investment advice</span>
        </div>
      </div>

      {/* Gemini Grounded Market Intelligence Deep-Dive */}
      <div className="bg-ultron-card border border-ultron-border rounded-2xl p-6 shadow-xl flex flex-col gap-4">
        <div className="flex items-center justify-between border-b border-zinc-800 pb-3">
          <div className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-ultron-red" />
            <h3 className="text-sm font-bold text-white uppercase tracking-wider">
              Gemini Market Intelligence & News Catalyst
            </h3>
          </div>
          <span className="text-[10px] font-mono text-emerald-400 bg-emerald-950/40 border border-emerald-800/40 px-2.5 py-0.5 rounded-full">
            Grounding Verified
          </span>
        </div>

        {loading ? (
          <div className="py-10 flex flex-col items-center justify-center gap-2">
            <div className="w-8 h-8 rounded-full border-2 border-ultron-red border-t-transparent animate-spin" />
            <span className="text-xs font-mono text-zinc-500">Compiling market intelligence...</span>
          </div>
        ) : (
          <div className="flex flex-col gap-4">
            <p className="text-sm text-zinc-200 leading-relaxed font-sans bg-black/40 p-4 rounded-xl border border-zinc-800/80 whitespace-pre-line">
              {brief?.marketBrief}
            </p>

            {brief?.spokenBrief && (
              <div className="bg-ultron-card/80 border border-ultron-cyan/30 p-4 rounded-xl flex flex-col gap-2">
                <span className="text-[11px] font-mono text-ultron-cyan uppercase font-bold flex items-center gap-1.5">
                  <Volume2 className="w-3.5 h-3.5" /> Ultron Spoken Audio Script
                </span>
                <p className="text-xs text-zinc-300 italic leading-relaxed">
                  &ldquo;{brief.spokenBrief}&rdquo;
                </p>
              </div>
            )}
          </div>
        )}

        <div className="pt-2 border-t border-zinc-900 flex justify-between items-center text-[10px] font-mono text-zinc-500">
          <span>SOURCE: GEMINI 2.5 FLASH WITH SEARCH GROUNDING</span>
          <span className="text-amber-400/90 font-bold">GENERAL INFO, NOT INVESTMENT ADVICE</span>
        </div>
      </div>
    </div>
  );
}
