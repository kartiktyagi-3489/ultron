export interface Message {
  id: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  timestamp: string;
  audioUrl?: string;
  isAudioPlaying?: boolean;
  toolCall?: {
    name: string;
    status: 'pending' | 'success' | 'failed';
    data?: any;
  };
}

export interface MemoryItem {
  id: string;
  category: 'personal' | 'goal' | 'preference' | 'people' | 'task' | 'meeting' | 'general';
  fact: string;
  source?: string;
  createdAt: string;
  updatedAt: string;
}

export interface MeetingActionItem {
  id: string;
  task: string;
  assignee?: string;
  deadline?: string;
  done: boolean;
}

export interface MeetingRecord {
  id: string;
  title: string;
  timestamp: string;
  durationSeconds: number;
  transcript: string;
  summary: string;
  actionItems: MeetingActionItem[];
  savedToMemory: boolean;
}

export interface YouTubeVideo {
  id: string;
  title: string;
  publishedAt: string;
  views: string;
  likes: string;
  commentsCount: string;
  thumbnail: string;
}

export interface YouTubeCommentItem {
  id: string;
  author: string;
  authorAvatar?: string;
  text: string;
  videoTitle: string;
  publishedAt: string;
  suggestedReply?: string;
}

export interface YouTubeDataResponse {
  connected: boolean;
  channel?: {
    title: string;
    subscribers: string;
    totalViews: string;
    videoCount: string;
    avatar: string;
  };
  latestVideos?: YouTubeVideo[];
  topComments?: YouTubeCommentItem[];
  suggestedIdeas?: Array<{
    title: string;
    hook: string;
    angle: string;
  }>;
}

export interface CalendarEventItem {
  id: string;
  summary: string;
  start: string;
  end: string;
  location?: string;
  isVirtual?: boolean;
  meetLink?: string;
}

export interface MorningBriefResponse {
  date: string;
  greeting: string;
  calendarEvents: CalendarEventItem[];
  youtubeSummary?: {
    channelTitle: string;
    subscribers: string;
    newViews24h?: string;
  };
  watchlist: Array<{
    symbol: string;
    name: string;
    price: string;
    change: string;
    isPositive: boolean;
  }>;
  marketBrief: string;
  spokenBrief?: string;
  aiCommentary?: string;
  disclaimer: string;
}
