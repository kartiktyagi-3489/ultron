import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { GoogleGenerativeAI } from '@google/generative-ai';

export async function GET(req: NextRequest) {
  try {
    const session: any = await getServerSession(authOptions);
    const accessToken = session?.accessToken;

    if (!accessToken) {
      // Return sample demo data when Google OAuth is not yet signed in
      return NextResponse.json({
        connected: false,
        message: "Google account not connected yet. Sign in to link your live YouTube channel.",
        channel: {
          title: "Boss Tech & AI Studio",
          subscribers: "124,500",
          totalViews: "8,920,000",
          videoCount: "142",
          avatar: "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=150&auto=format&fit=crop&q=80",
        },
        latestVideos: [
          {
            id: "vid-1",
            title: "I Built My Own Jarvis Voice AI with Gemini 2.5 Flash",
            publishedAt: "2 days ago",
            views: "45,210",
            likes: "3,890",
            commentsCount: "342",
            thumbnail: "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=600&auto=format&fit=crop&q=80",
          },
          {
            id: "vid-2",
            title: "Next.js 15 Full Stack AI Assistant - Production Guide",
            publishedAt: "5 days ago",
            views: "28,400",
            likes: "2,150",
            commentsCount: "189",
            thumbnail: "https://images.unsplash.com/photo-1620712943543-bcc4688e7485?w=600&auto=format&fit=crop&q=80",
          },
        ],
        topComments: [
          {
            id: "comm-1",
            author: "Aman Sharma",
            authorAvatar: "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100&auto=format&fit=crop&q=80",
            text: "Boss, this Ultron UI looks insane! Can we integrate local Whisper too?",
            videoTitle: "I Built My Own Jarvis Voice AI",
            publishedAt: "3 hours ago",
            suggestedReply: "Thanks Aman! Ultron is built modularly, so integrating local Whisper or Web Speech alongside Gemini is super easy. Glad you loved the UI!",
          },
          {
            id: "comm-2",
            author: "TechVoyager",
            authorAvatar: "https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?w=100&auto=format&fit=crop&q=80",
            text: "How does the ElevenLabs streaming latency feel in real-time?",
            videoTitle: "Next.js 15 Full Stack AI Assistant",
            publishedAt: "5 hours ago",
            suggestedReply: "Latency is sub-second thanks to the Next.js streaming API route! Video on optimizing audio chunking drops next.",
          },
        ],
        suggestedIdeas: [
          {
            title: "How I Automated My Entire Morning Routine with AI Agents",
            hook: "Stop checking 5 apps every morning. Here's how 1 voice command briefs me.",
            angle: "High retention, productivity, showcasing real Google Calendar + YouTube API hooks.",
          },
          {
            title: "Gemini 2.5 Flash vs GPT-4o Voice: The Brutal Truth",
            hook: "Speed, latency, Hinglish comprehension — real head-to-head test.",
            angle: "Tech comparison, benchmark charts, voice demonstration.",
          },
          {
            title: "Building an Autonomous Voice Assistant for $0 on Vercel",
            hook: "Everything you need to deploy your own personal AI assistant for free.",
            angle: "Developer tutorial, code walkthrough, instant deployment.",
          },
        ],
      });
    }

    // Call live YouTube Data API v3
    const channelRes = await fetch(
      'https://www.googleapis.com/youtube/v3/channels?part=snippet,statistics&mine=true',
      { headers: { Authorization: `Bearer ${accessToken}` } }
    );

    if (!channelRes.ok) {
      const err = await channelRes.text();
      console.error('YouTube API error:', channelRes.status, err);
      return NextResponse.json({ connected: false, error: 'Failed to fetch YouTube channel details' });
    }

    const channelData = await channelRes.json();
    const item = channelData.items?.[0];

    const channel = {
      title: item?.snippet?.title || 'Your Channel',
      subscribers: Number(item?.statistics?.subscriberCount || 0).toLocaleString(),
      totalViews: Number(item?.statistics?.viewCount || 0).toLocaleString(),
      videoCount: item?.statistics?.videoCount || '0',
      avatar: item?.snippet?.thumbnails?.medium?.url || '',
    };

    // Fetch latest uploads
    let latestVideos: any[] = [];
    try {
      const searchRes = await fetch(
        'https://www.googleapis.com/youtube/v3/search?part=snippet&forMine=true&order=date&type=video&maxResults=4',
        { headers: { Authorization: `Bearer ${accessToken}` } }
      );
      if (searchRes.ok) {
        const searchData = await searchRes.json();
        latestVideos = (searchData.items || []).map((v: any) => ({
          id: v.id?.videoId || v.etag,
          title: v.snippet?.title,
          publishedAt: new Date(v.snippet?.publishedAt).toLocaleDateString(),
          thumbnail: v.snippet?.thumbnails?.medium?.url,
          views: "Active",
          likes: "Recent",
          commentsCount: "-",
        }));
      }
    } catch (e) {
      console.warn("Could not fetch videos list:", e);
    }

    return NextResponse.json({
      connected: true,
      channel,
      latestVideos,
      topComments: [],
      suggestedIdeas: [
        {
          title: "How I Built Ultron: My AI Personal Assistant",
          hook: "Voice, memory, calendar, YouTube analytics all in one command center.",
          angle: "Behind the scenes build and live demonstration.",
        },
      ],
    });
  } catch (error: any) {
    console.error('YouTube route error:', error);
    return NextResponse.json({ connected: false, error: error.message }, { status: 500 });
  }
}

// POST endpoint to generate AI video ideas or draft comments with Gemini
export async function POST(req: NextRequest) {
  try {
    const { action, videoTopic, commentText } = await req.json();
    const apiKey = process.env.GEMINI_API_KEY;

    if (!apiKey) {
      return NextResponse.json({ error: 'GEMINI_API_KEY required' }, { status: 500 });
    }

    const genAI = new GoogleGenerativeAI(apiKey);
    const model = genAI.getGenerativeModel({ model: process.env.GEMINI_MODEL || 'gemini-3.8-flash' });

    if (action === 'generate_ideas') {
      const prompt = `You are Ultron, creative strategist for Boss's YouTube channel.
Generate 3 viral, high-CTR YouTube video concepts for topic: "${videoTopic || 'AI and Tech Development'}".
Return clean JSON array only:
[
  {
    "title": "Compelling Title",
    "hook": "First 10 seconds visual hook",
    "angle": "Why this video will blow up"
  }
]`;
      const res = await model.generateContent(prompt);
      const text = res.response.text().replace(/```json/g, '').replace(/```/g, '').trim();
      const ideas = JSON.parse(text);
      return NextResponse.json({ success: true, ideas });
    }

    if (action === 'draft_reply') {
      const prompt = `Draft a confident, friendly, engaging YouTube comment reply for Boss to the following fan comment:
Comment: "${commentText}"
Rules:
- Address them warmly, sound smart, short and engaging.
- Include a subtle invitation to subscribe or look out for next video.
- Boss will approve before anything is posted.
Draft reply only, no markdown quotes.`;
      const res = await model.generateContent(prompt);
      return NextResponse.json({ success: true, reply: res.response.text().trim() });
    }

    return NextResponse.json({ error: 'Invalid action' }, { status: 400 });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
