'use client';

import React, { useState, useEffect, useRef } from 'react';
import { 
  Mic2, 
  Square, 
  Play, 
  Sparkles, 
  CheckSquare, 
  Brain, 
  Clock, 
  FileText, 
  ListChecks, 
  Share2, 
  Copy, 
  Check,
  RefreshCw
} from 'lucide-react';
import AudioVisualizer from '@/components/AudioVisualizer';

export default function MeetingModePage() {
  const [isRecording, setIsRecording] = useState(false);
  const [seconds, setSeconds] = useState(0);
  const [transcript, setTranscript] = useState('');
  const [meetingTitle, setMeetingTitle] = useState('Product & Strategy Sync');
  const [summarizing, setSummarizing] = useState(false);
  const [summaryData, setSummaryData] = useState<any | null>(null);
  const [copied, setCopied] = useState(false);

  const recognitionRef = useRef<any>(null);
  const timerRef = useRef<any>(null);

  // Timer counter
  useEffect(() => {
    if (isRecording) {
      timerRef.current = setInterval(() => {
        setSeconds((prev) => prev + 1);
      }, 1000);
    } else {
      if (timerRef.current) clearInterval(timerRef.current);
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isRecording]);

  // Speech Recognition listener for meeting audio on speaker
  const startMeetingListener = () => {
    if (typeof window === 'undefined') return;

    const SpeechRecognition =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

    if (!SpeechRecognition) {
      alert('Speech Recognition is not supported in this browser. Please use Chrome/Edge or paste your transcript below.');
      return;
    }

    const rec = new SpeechRecognition();
    rec.continuous = true;
    rec.interimResults = true;
    rec.lang = 'en-IN';

    rec.onresult = (event: any) => {
      let fullText = '';
      for (let i = 0; i < event.results.length; ++i) {
        fullText += event.results[i][0].transcript + ' ';
      }
      setTranscript(fullText);
    };

    rec.onerror = (e: any) => {
      console.warn('Meeting speech error:', e);
    };

    rec.onend = () => {
      if (isRecording) {
        try {
          rec.start();
        } catch (err) {}
      }
    };

    try {
      rec.start();
      recognitionRef.current = rec;
      setIsRecording(true);
      setSummaryData(null);
    } catch (e) {
      console.error(e);
    }
  };

  const stopMeetingListener = () => {
    setIsRecording(false);
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch (e) {}
    }
  };

  // Process & Summarize meeting
  const handleSummarize = async () => {
    if (!transcript.trim() || summarizing) return;

    stopMeetingListener();
    setSummarizing(true);

    try {
      const res = await fetch('/api/meeting-summary', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          transcript: transcript.trim(),
          title: meetingTitle,
          durationSeconds: seconds,
        }),
      });

      const result = await res.json();
      if (result.data) {
        setSummaryData(result.data);
      }
    } catch (e) {
      console.error('Failed to summarize meeting:', e);
    } finally {
      setSummarizing(false);
    }
  };

  // Format time display (00:00)
  const formatTime = (totalSec: number) => {
    const mins = Math.floor(totalSec / 60);
    const secs = totalSec % 60;
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  };

  // Demo transcript helper
  const loadDemoTranscript = () => {
    setTranscript(
      "Alright team, let's lock in Q1 deliverables for the Ultron release. Boss confirmed we are deploying the voice AI on Vercel with Gemini 2.5 Flash as the core brain and ElevenLabs streaming for the voice layer. Aman will handle testing the Google OAuth scopes for YouTube and Calendar. Boss also wants meeting mode to extract action items directly into memory so we never drop a task. Deadline for staging build is this Friday at 4 PM. Also, make sure market morning briefs include the standard disclaimer: General info, not investment advice. Meeting adjourned!"
    );
    setSeconds(154);
  };

  const handleCopySummary = () => {
    if (!summaryData) return;
    const textToCopy = `MEETING SUMMARY: ${summaryData.title}\n\nSUMMARY:\n${summaryData.summary}\n\nACTION ITEMS:\n${(summaryData.actionItems || []).map((a: any) => `• [ ] ${a.task} (${a.assignee || 'Boss'})`).join('\n')}`;
    navigator.clipboard.writeText(textToCopy);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="flex flex-col gap-6 max-w-5xl mx-auto w-full">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-ultron-border pb-5">
        <div>
          <div className="flex items-center gap-2">
            <Mic2 className="w-6 h-6 text-ultron-red animate-pulse" />
            <h1 className="text-2xl font-black tracking-wide text-white">
              ULTRON MEETING MODE
            </h1>
          </div>
          <p className="text-xs text-zinc-400 mt-1">
            Put your phone or laptop on speaker during any meeting or call. Ultron listens, transcribes, structures action items, and commits takeaways directly to memory.
          </p>
        </div>

        <div className="flex items-center gap-2">
          {!transcript && !isRecording && (
            <button
              onClick={loadDemoTranscript}
              className="text-xs font-mono text-zinc-400 hover:text-ultron-cyan border border-zinc-800 hover:border-ultron-cyan/40 px-3 py-1.5 rounded-xl transition-all"
            >
              Load Demo Transcript
            </button>
          )}
        </div>
      </div>

      {/* Main Recording Console */}
      <div className="bg-ultron-card border border-ultron-border rounded-2xl p-6 shadow-glow-red flex flex-col items-center gap-6">
        
        {/* Timer & Live Status */}
        <div className="flex flex-col items-center gap-2">
          <div className="flex items-center gap-2 text-2xl font-mono font-black tracking-widest text-white">
            <Clock className={`w-5 h-5 ${isRecording ? 'text-ultron-red animate-pulse' : 'text-zinc-500'}`} />
            <span>{formatTime(seconds)}</span>
          </div>
          <span className="text-[11px] font-mono tracking-wider uppercase text-zinc-400 flex items-center gap-1.5">
            <span className={`w-2 h-2 rounded-full ${isRecording ? 'bg-ultron-red animate-ping' : 'bg-zinc-600'}`} />
            {isRecording ? 'LISTENING TO CALL AUDIO ON SPEAKER...' : 'MEETING LISTENER INACTIVE'}
          </span>
        </div>

        {/* Audio Visualizer Wave */}
        <div className="w-full max-w-md">
          <AudioVisualizer active={isRecording} type="red" barsCount={32} />
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-4">
          {!isRecording ? (
            <button
              onClick={startMeetingListener}
              className="flex items-center gap-2 bg-gradient-to-r from-ultron-red to-ultron-darkred hover:from-[#ff4d63] hover:to-ultron-red text-white text-sm font-semibold px-6 py-3 rounded-full shadow-glow-red transition-all scale-105"
            >
              <Mic2 className="w-5 h-5" />
              <span>Start Listening to Meeting</span>
            </button>
          ) : (
            <button
              onClick={stopMeetingListener}
              className="flex items-center gap-2 bg-zinc-900 border border-ultron-red text-ultron-red hover:bg-zinc-800 text-sm font-semibold px-6 py-3 rounded-full shadow-glow-red transition-all"
            >
              <Square className="w-4 h-4 fill-current" />
              <span>Pause Listening</span>
            </button>
          )}

          {transcript && (
            <button
              onClick={handleSummarize}
              disabled={summarizing}
              className="flex items-center gap-2 bg-gradient-to-r from-ultron-cyan to-teal-400 hover:from-[#38f3ff] hover:to-cyan-300 text-black text-sm font-bold px-6 py-3 rounded-full shadow-glow-cyan disabled:opacity-50 transition-all"
            >
              {summarizing ? (
                <RefreshCw className="w-4 h-4 animate-spin" />
              ) : (
                <Sparkles className="w-4 h-4" />
              )}
              <span>{summarizing ? 'Processing Intelligence...' : 'Generate Executive Summary'}</span>
            </button>
          )}
        </div>

        {/* Live Rolling Transcript Box */}
        <div className="w-full bg-black/60 border border-zinc-800 rounded-xl p-4 flex flex-col gap-2">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-mono uppercase text-zinc-500 font-bold flex items-center gap-1.5">
              <FileText className="w-3.5 h-3.5" /> Live Meeting Transcript
            </span>
            <span className="text-[10px] font-mono text-zinc-600">
              {transcript.split(' ').filter(Boolean).length} words captured
            </span>
          </div>

          <textarea
            value={transcript}
            onChange={(e) => setTranscript(e.target.value)}
            placeholder="Live spoken words will accumulate here, or paste any meeting transcript to analyze..."
            rows={4}
            className="w-full bg-transparent text-xs text-zinc-200 placeholder-zinc-600 focus:outline-none resize-none leading-relaxed font-mono"
          />
        </div>
      </div>

      {/* Generated Summary & Action Items Output */}
      {summaryData && (
        <div className="bg-ultron-card border border-ultron-border rounded-2xl p-6 shadow-xl flex flex-col gap-5 animate-in fade-in duration-300">
          
          {/* Header */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-zinc-800 pb-4">
            <div>
              <span className="text-[10px] font-mono text-ultron-red uppercase tracking-wider font-bold">
                Executive Briefing
              </span>
              <h2 className="text-lg font-black text-white mt-0.5">
                {summaryData.title}
              </h2>
            </div>

            <button
              onClick={handleCopySummary}
              className="flex items-center gap-1.5 text-xs font-mono text-zinc-400 hover:text-white border border-zinc-800 hover:border-zinc-600 px-3 py-1.5 rounded-lg transition-all self-start sm:self-auto"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copied ? 'Copied to Clipboard' : 'Copy Summary'}</span>
            </button>
          </div>

          {/* Executive Summary */}
          <div className="flex flex-col gap-1.5">
            <span className="text-xs font-mono font-bold text-zinc-400 uppercase tracking-wide">
              Summary of Discussion:
            </span>
            <p className="text-sm text-zinc-200 leading-relaxed bg-black/40 p-4 rounded-xl border border-zinc-800/80">
              {summaryData.summary}
            </p>
          </div>

          {/* Action Items Checklist */}
          <div className="flex flex-col gap-2">
            <span className="text-xs font-mono font-bold text-ultron-cyan uppercase tracking-wide flex items-center gap-1.5">
              <ListChecks className="w-4 h-4" /> Action Items & Deliverables:
            </span>
            <div className="flex flex-col gap-2">
              {(summaryData.actionItems || []).map((action: any, idx: number) => (
                <div
                  key={idx}
                  className="bg-black/60 border border-zinc-800 hover:border-ultron-cyan/40 p-3 rounded-xl flex items-center justify-between gap-3 transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <input
                      type="checkbox"
                      defaultChecked={action.done}
                      className="w-4 h-4 rounded accent-ultron-cyan cursor-pointer"
                    />
                    <span className="text-xs font-medium text-zinc-200">{action.task}</span>
                  </div>
                  {action.assignee && (
                    <span className="text-[10px] font-mono bg-zinc-900 border border-zinc-700 text-zinc-300 px-2 py-0.5 rounded-full shrink-0">
                      @{action.assignee}
                    </span>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Memory Integration Confirmation Badge */}
          <div className="bg-emerald-950/40 border border-emerald-800/50 p-3.5 rounded-xl flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <Brain className="w-5 h-5 text-emerald-400 shrink-0" />
              <div>
                <span className="text-xs font-bold text-emerald-300 block">
                  Committed to Ultron Synaptic Memory
                </span>
                <span className="text-[11px] text-emerald-400/80">
                  {summaryData.memoryToSave || 'Meeting key takeaways saved for future context.'}
                </span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
