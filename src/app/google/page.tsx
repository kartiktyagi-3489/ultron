'use client';

import React, { useState, useEffect } from 'react';
import { useSession, signIn, signOut } from 'next-auth/react';
import { 
  Youtube, 
  Calendar, 
  Sparkles, 
  Check, 
  Plus, 
  Video, 
  MessageSquare, 
  TrendingUp, 
  Clock, 
  Radio, 
  CheckCircle, 
  ExternalLink,
  Send,
  RefreshCw
} from 'lucide-react';
import { YouTubeDataResponse, CalendarEventItem } from '@/types';

export default function GoogleHubPage() {
  const { data: session, status } = useSession();
  const [activeTab, setActiveTab] = useState<'youtube' | 'calendar'>('youtube');

  // YouTube Data State
  const [ytData, setYtData] = useState<YouTubeDataResponse | null>(null);
  const [loadingYt, setLoadingYt] = useState(true);
  const [videoTopic, setVideoTopic] = useState('');
  const [generatingIdeas, setGeneratingIdeas] = useState(false);
  const [customIdeas, setCustomIdeas] = useState<any[]>([]);
  const [replyDrafts, setReplyDrafts] = useState<{ [commentId: string]: string }>({});
  const [approvedComments, setApprovedComments] = useState<{ [commentId: string]: boolean }>({});

  // Calendar State
  const [events, setEvents] = useState<CalendarEventItem[]>([]);
  const [loadingCal, setLoadingCal] = useState(true);
  const [quickSummary, setQuickSummary] = useState('');
  const [quickTime, setQuickTime] = useState('16:00');
  const [quickDaysOffset, setQuickDaysOffset] = useState('0');
  const [scheduling, setScheduling] = useState(false);
  const [calNotification, setCalNotification] = useState<string | null>(null);

  // Fetch YouTube data
  const fetchYouTubeData = async () => {
    try {
      setLoadingYt(true);
      const res = await fetch('/api/youtube');
      const data = await res.json();
      setYtData(data);
    } catch (err) {
      console.error('YouTube fetch error:', err);
    } finally {
      setLoadingYt(false);
    }
  };

  // Fetch Calendar data
  const fetchCalendarData = async () => {
    try {
      setLoadingCal(true);
      const res = await fetch('/api/calendar');
      const data = await res.json();
      if (data.events) {
        setEvents(data.events);
      }
    } catch (err) {
      console.error('Calendar fetch error:', err);
    } finally {
      setLoadingCal(false);
    }
  };

  useEffect(() => {
    fetchYouTubeData();
    fetchCalendarData();
  }, [session]);

  // Generate Video Ideas with Gemini
  const handleGenerateIdeas = async () => {
    try {
      setGeneratingIdeas(true);
      const res = await fetch('/api/youtube', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'generate_ideas', videoTopic }),
      });
      const data = await res.json();
      if (data.ideas) {
        setCustomIdeas(data.ideas);
      }
    } catch (err) {
      console.error('Failed to generate ideas:', err);
    } finally {
      setGeneratingIdeas(false);
    }
  };

  // Draft reply for a comment
  const handleDraftReply = async (commentId: string, commentText: string) => {
    try {
      const res = await fetch('/api/youtube', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'draft_reply', commentText }),
      });
      const data = await res.json();
      if (data.reply) {
        setReplyDrafts((prev) => ({ ...prev, [commentId]: data.reply }));
      }
    } catch (err) {
      console.error('Failed to draft reply:', err);
    }
  };

  // Approve Comment Reply
  const handleApproveReply = (commentId: string) => {
    setApprovedComments((prev) => ({ ...prev, [commentId]: true }));
  };

  // Create Calendar Event
  const handleCreateEvent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!quickSummary.trim() || scheduling) return;

    try {
      setScheduling(true);
      const res = await fetch('/api/calendar', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          summary: quickSummary,
          dateOffsetDays: Number(quickDaysOffset),
          timeString: quickTime,
        }),
      });
      const data = await res.json();
      if (data.success) {
        setCalNotification(data.message || 'Event scheduled successfully!');
        setQuickSummary('');
        fetchCalendarData();
      }
    } catch (err) {
      console.error('Failed to create calendar event:', err);
    } finally {
      setScheduling(false);
    }
  };

  return (
    <div className="flex flex-col gap-6 max-w-6xl mx-auto w-full">
      
      {/* Top Banner: Google OAuth Status */}
      <div className="bg-gradient-to-r from-ultron-card via-[#0c0d16] to-ultron-card border border-ultron-border p-5 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-glow-red">
        <div className="flex items-center gap-3.5">
          <div className="w-12 h-12 rounded-xl bg-black border border-ultron-red/40 flex items-center justify-center text-ultron-red shadow-glow-red">
            <Radio className="w-6 h-6 animate-pulse" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-base font-bold text-white tracking-wide">
                GOOGLE NEURAL LINK (YOUTUBE & CALENDAR)
              </h2>
              {status === 'authenticated' ? (
                <span className="text-[10px] font-mono bg-emerald-950 text-emerald-400 border border-emerald-800 px-2 py-0.5 rounded-full flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping" />
                  AUTHENTICATED
                </span>
              ) : (
                <span className="text-[10px] font-mono bg-amber-950 text-amber-400 border border-amber-800 px-2 py-0.5 rounded-full">
                  STANDBY MODE
                </span>
              )}
            </div>
            <p className="text-xs text-zinc-400 mt-0.5">
              {status === 'authenticated'
                ? `Connected as ${session?.user?.email}. Read-only YouTube analytics and Google Calendar events active.`
                : 'Connect your Google account with OAuth to enable live channel analytics and real Google Calendar events.'}
            </p>
          </div>
        </div>

        <div>
          {status === 'authenticated' ? (
            <button
              onClick={() => signOut()}
              className="text-xs font-mono text-zinc-400 hover:text-ultron-red border border-zinc-800 hover:border-ultron-red px-4 py-2 rounded-xl transition-all"
            >
              Disconnect Google
            </button>
          ) : (
            <button
              onClick={() => signIn('google')}
              className="flex items-center gap-2 text-xs font-semibold bg-white hover:bg-zinc-200 text-black px-4 py-2.5 rounded-xl shadow-lg transition-all"
            >
              <svg className="w-4 h-4" viewBox="0 0 24 24">
                <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" />
                <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" />
              </svg>
              <span>Connect with Google OAuth</span>
            </button>
          )}
        </div>
      </div>

      {/* Hub Tabs */}
      <div className="flex items-center gap-3 border-b border-zinc-800 pb-2">
        <button
          onClick={() => setActiveTab('youtube')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold transition-all ${
            activeTab === 'youtube'
              ? 'bg-ultron-red/20 text-white border border-ultron-red/50 shadow-glow-red'
              : 'text-zinc-400 hover:text-white'
          }`}
        >
          <Youtube className={`w-4 h-4 ${activeTab === 'youtube' ? 'text-ultron-red' : ''}`} />
          <span>YouTube Studio AI</span>
        </button>

        <button
          onClick={() => setActiveTab('calendar')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold transition-all ${
            activeTab === 'calendar'
              ? 'bg-ultron-cyan/20 text-white border border-ultron-cyan/50 shadow-glow-cyan'
              : 'text-zinc-400 hover:text-white'
          }`}
        >
          <Calendar className={`w-4 h-4 ${activeTab === 'calendar' ? 'text-ultron-cyan' : ''}`} />
          <span>Google Calendar AI</span>
        </button>
      </div>

      {/* YOUTUBE TAB CONTENT */}
      {activeTab === 'youtube' && (
        <div className="flex flex-col gap-6">
          
          {/* Stats Bar */}
          {ytData?.channel && (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="bg-ultron-card border border-ultron-border rounded-xl p-4 flex flex-col gap-1">
                <span className="text-[11px] font-mono text-zinc-500 uppercase">Channel Title</span>
                <span className="text-base font-bold text-white truncate">{ytData.channel.title}</span>
              </div>
              <div className="bg-ultron-card border border-ultron-border rounded-xl p-4 flex flex-col gap-1">
                <span className="text-[11px] font-mono text-zinc-500 uppercase">Subscribers</span>
                <span className="text-lg font-black text-ultron-red text-glow-red">{ytData.channel.subscribers}</span>
              </div>
              <div className="bg-ultron-card border border-ultron-border rounded-xl p-4 flex flex-col gap-1">
                <span className="text-[11px] font-mono text-zinc-500 uppercase">Total Channel Views</span>
                <span className="text-lg font-black text-white">{ytData.channel.totalViews}</span>
              </div>
              <div className="bg-ultron-card border border-ultron-border rounded-xl p-4 flex flex-col gap-1">
                <span className="text-[11px] font-mono text-zinc-500 uppercase">Uploaded Videos</span>
                <span className="text-lg font-black text-zinc-200">{ytData.channel.videoCount}</span>
              </div>
            </div>
          )}

          {/* Video Idea Brainstorming Studio */}
          <div className="bg-ultron-card border border-ultron-border rounded-2xl p-5 shadow-lg flex flex-col gap-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-ultron-red" />
                <h3 className="text-sm font-bold text-white">
                  ULTRON VIRAL CONTENT GENERATOR
                </h3>
              </div>
              <span className="text-[11px] font-mono text-zinc-500">Gemini 2.5 Flash</span>
            </div>

            <div className="flex gap-2">
              <input
                type="text"
                value={videoTopic}
                onChange={(e) => setVideoTopic(e.target.value)}
                placeholder="Target niche (e.g. AI Agents, Next.js tutorials, Tech Productivity)..."
                className="flex-1 bg-black/70 border border-zinc-800 rounded-xl px-4 py-2.5 text-xs text-zinc-200 placeholder-zinc-500 focus:border-ultron-red focus:outline-none"
              />
              <button
                onClick={handleGenerateIdeas}
                disabled={generatingIdeas}
                className="flex items-center gap-1.5 bg-ultron-red hover:bg-[#ff4d63] text-white text-xs font-semibold px-4 py-2.5 rounded-xl shadow-glow-red disabled:opacity-50 transition-all shrink-0"
              >
                {generatingIdeas ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
                <span>Generate Video Concepts</span>
              </button>
            </div>

            {/* Display Generated or Preset Ideas */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-2">
              {(customIdeas.length > 0 ? customIdeas : ytData?.suggestedIdeas || []).map((idea, idx) => (
                <div
                  key={idx}
                  className="bg-black/60 border border-zinc-800 hover:border-ultron-red/50 rounded-xl p-3.5 flex flex-col justify-between gap-2 transition-all group"
                >
                  <div className="flex flex-col gap-1.5">
                    <span className="text-[10px] font-mono text-ultron-red uppercase font-semibold">
                      Concept #{idx + 1}
                    </span>
                    <h4 className="text-xs font-bold text-zinc-100 group-hover:text-white leading-snug">
                      {idea.title}
                    </h4>
                    <p className="text-[11px] text-zinc-400 mt-1">
                      <span className="text-zinc-500 font-mono">Hook:</span> {idea.hook}
                    </p>
                  </div>
                  <span className="text-[10px] font-mono text-emerald-400 bg-emerald-950/40 px-2 py-0.5 rounded border border-emerald-800/40 self-start">
                    High CTR Potential
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Top Comments & Draft Reply Approvals */}
          <div className="bg-ultron-card border border-ultron-border rounded-2xl p-5 flex flex-col gap-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <MessageSquare className="w-5 h-5 text-ultron-cyan" />
                <h3 className="text-sm font-bold text-white">
                  AUDIENCE ENGAGEMENT & DRAFT REPLIES
                </h3>
              </div>
              <span className="text-[11px] font-mono text-amber-400">
                Boss Approval Required Before Posting
              </span>
            </div>

            <div className="flex flex-col gap-3">
              {(ytData?.topComments || []).map((comm) => {
                const currentDraft = replyDrafts[comm.id] || comm.suggestedReply;
                const isApproved = approvedComments[comm.id];

                return (
                  <div
                    key={comm.id}
                    className="bg-black/60 border border-zinc-800/90 rounded-xl p-4 flex flex-col gap-3"
                  >
                    {/* Comment Header */}
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <span className="text-xs font-bold text-zinc-200">{comm.author}</span>
                        <span className="text-[10px] text-zinc-500 font-mono ml-2">
                          on &ldquo;{comm.videoTitle}&rdquo;
                        </span>
                        <p className="text-xs text-zinc-300 mt-1">&ldquo;{comm.text}&rdquo;</p>
                      </div>
                    </div>

                    {/* Ultron's Draft Reply */}
                    <div className="bg-ultron-card/90 border border-ultron-border rounded-lg p-3 flex flex-col gap-2">
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-mono text-ultron-cyan uppercase font-semibold flex items-center gap-1">
                          <Sparkles className="w-3 h-3" /> Ultron Drafted Reply
                        </span>
                        {isApproved && (
                          <span className="text-[10px] font-mono text-emerald-400 flex items-center gap-1">
                            <CheckCircle className="w-3 h-3" /> APPROVED BY BOSS
                          </span>
                        )}
                      </div>

                      <p className="text-xs text-zinc-200">{currentDraft}</p>

                      <div className="flex items-center justify-end gap-2 pt-1">
                        <button
                          onClick={() => handleDraftReply(comm.id, comm.text)}
                          className="text-[11px] font-mono text-zinc-400 hover:text-white px-2.5 py-1 rounded transition-colors"
                        >
                          Re-draft with Gemini
                        </button>
                        <button
                          onClick={() => handleApproveReply(comm.id)}
                          disabled={isApproved}
                          className={`flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-lg transition-all ${
                            isApproved
                              ? 'bg-emerald-950 text-emerald-400 border border-emerald-800'
                              : 'bg-ultron-red hover:bg-[#ff4d63] text-white shadow-glow-red'
                          }`}
                        >
                          <Check className="w-3.5 h-3.5" />
                          <span>{isApproved ? 'Approved' : 'Approve Reply'}</span>
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* CALENDAR TAB CONTENT */}
      {activeTab === 'calendar' && (
        <div className="flex flex-col gap-6">
          
          {/* Calendar Toast Notification */}
          {calNotification && (
            <div className="bg-emerald-950 border border-emerald-800 text-emerald-300 text-xs font-mono p-3 rounded-xl flex items-center gap-2">
              <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>{calNotification}</span>
            </div>
          )}

          {/* Quick Schedule Creator Form */}
          <form
            onSubmit={handleCreateEvent}
            className="bg-ultron-card border border-ultron-cyan/40 rounded-2xl p-5 shadow-glow-cyan flex flex-col gap-4"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-mono font-bold text-ultron-cyan flex items-center gap-1.5 uppercase">
                <Calendar className="w-4 h-4" /> Quick Schedule Meeting / Event
              </span>
              <span className="text-[11px] font-mono text-zinc-500">
                Or say: &ldquo;Meeting kal 4 baje set karo&rdquo; in Voice Core
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <input
                type="text"
                value={quickSummary}
                onChange={(e) => setQuickSummary(e.target.value)}
                placeholder="Meeting Title / Agenda..."
                className="sm:col-span-1 bg-black/70 border border-zinc-800 rounded-xl px-4 py-2.5 text-xs text-zinc-200 placeholder-zinc-500 focus:border-ultron-cyan focus:outline-none"
              />

              <select
                value={quickDaysOffset}
                onChange={(e) => setQuickDaysOffset(e.target.value)}
                className="bg-black/70 border border-zinc-800 rounded-xl px-4 py-2.5 text-xs text-zinc-200 focus:border-ultron-cyan focus:outline-none"
              >
                <option value="0">Today</option>
                <option value="1">Tomorrow (Kal)</option>
                <option value="2">In 2 Days (Parso)</option>
              </select>

              <input
                type="time"
                value={quickTime}
                onChange={(e) => setQuickTime(e.target.value)}
                className="bg-black/70 border border-zinc-800 rounded-xl px-4 py-2.5 text-xs text-zinc-200 focus:border-ultron-cyan focus:outline-none"
              />
            </div>

            <div className="flex justify-end">
              <button
                type="submit"
                disabled={!quickSummary.trim() || scheduling}
                className="flex items-center gap-2 text-xs font-semibold bg-ultron-cyan hover:bg-[#38f3ff] text-black px-4 py-2.5 rounded-xl shadow-glow-cyan disabled:opacity-50 transition-all"
              >
                <Plus className="w-4 h-4" />
                <span>{scheduling ? 'Scheduling...' : 'Set Meeting on Calendar'}</span>
              </button>
            </div>
          </form>

          {/* Today's Agenda List */}
          <div className="bg-ultron-card border border-ultron-border rounded-2xl p-5 flex flex-col gap-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <Clock className="w-4 h-4 text-ultron-cyan" />
                TODAY&apos;S SCHEDULED MEETINGS
              </h3>
              <button
                onClick={fetchCalendarData}
                className="text-zinc-500 hover:text-white p-1 rounded transition-colors"
                title="Refresh Calendar"
              >
                <RefreshCw className="w-4 h-4" />
              </button>
            </div>

            {loadingCal ? (
              <div className="py-12 flex justify-center">
                <div className="w-8 h-8 rounded-full border-2 border-ultron-cyan border-t-transparent animate-spin" />
              </div>
            ) : events.length === 0 ? (
              <div className="py-10 text-center text-xs text-zinc-500">
                No events scheduled for today. Calendar clear, Boss.
              </div>
            ) : (
              <div className="flex flex-col gap-2.5">
                {events.map((evt) => (
                  <div
                    key={evt.id}
                    className="bg-black/60 border border-zinc-800 hover:border-ultron-cyan/50 rounded-xl p-3.5 flex items-center justify-between transition-all"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-2.5 h-10 rounded-full bg-ultron-cyan/80 shadow-glow-cyan" />
                      <div>
                        <h4 className="text-xs font-bold text-zinc-100">{evt.summary}</h4>
                        <div className="flex items-center gap-2 text-[10px] font-mono text-zinc-400 mt-0.5">
                          <span>
                            {new Date(evt.start).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </span>
                          {evt.location && <span>• {evt.location}</span>}
                        </div>
                      </div>
                    </div>

                    {evt.meetLink && (
                      <a
                        href={evt.meetLink}
                        target="_blank"
                        rel="noreferrer"
                        className="flex items-center gap-1.5 text-xs font-mono text-ultron-cyan bg-ultron-cyan/10 hover:bg-ultron-cyan/20 px-3 py-1.5 rounded-lg border border-ultron-cyan/30 transition-all"
                      >
                        <span>Join</span>
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
