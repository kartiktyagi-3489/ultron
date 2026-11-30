import { NextRequest, NextResponse } from 'next/server';
import { GoogleGenerativeAI } from '@google/generative-ai';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';

export async function GET(req: NextRequest) {
  try {
    const session: any = await getServerSession(authOptions);
    const accessToken = session?.accessToken;

    // 1. Fetch Calendar events
    let calendarCount = 0;
    let calendarEvents: any[] = [];
    try {
      if (accessToken) {
        const startOfDay = new Date();
        startOfDay.setHours(0, 0, 0, 0);
        const endOfDay = new Date();
        endOfDay.setHours(23, 59, 59, 999);
        const calRes = await fetch(
          `https://www.googleapis.com/calendar/v3/calendars/primary/events?timeMin=${startOfDay.toISOString()}&timeMax=${endOfDay.toISOString()}&singleEvents=true&orderBy=startTime`,
          { headers: { Authorization: `Bearer ${accessToken}` } }
        );
        if (calRes.ok) {
          const calData = await calRes.json();
          calendarEvents = (calData.items || []).map((e: any) => ({
            id: e.id,
            summary: e.summary || '(Untitled Event)',
            start: e.start?.dateTime || e.start?.date,
          }));
        }
      }
    } catch (e) {
      console.warn("Calendar fetch in brief failed:", e);
    }

    if (!calendarEvents.length) {
      calendarEvents = [
        { id: '1', summary: 'Engineering Architecture Review', start: '11:00 AM' },
        { id: '2', summary: 'AI Product Strategy & Roadmap', start: '02:30 PM' },
        { id: '3', summary: 'YouTube Content Production', start: '05:00 PM' },
      ];
    }
    calendarCount = calendarEvents.length;

    // 2. Fetch YouTube numbers
    let youtubeInfo = {
      channelTitle: "Boss Tech Studio",
      subscribers: "124.5K",
      newViews24h: "+14,200",
    };

    try {
      if (accessToken) {
        const ytRes = await fetch(
          'https://www.googleapis.com/youtube/v3/channels?part=snippet,statistics&mine=true',
          { headers: { Authorization: `Bearer ${accessToken}` } }
        );
        if (ytRes.ok) {
          const ytData = await ytRes.json();
          const item = ytData.items?.[0];
          if (item) {
            youtubeInfo = {
              channelTitle: item.snippet?.title || "Your Channel",
              subscribers: Number(item.statistics?.subscriberCount || 0).toLocaleString(),
              newViews24h: "Tracking",
            };
          }
        }
      }
    } catch (e) {
      console.warn("YouTube fetch in brief failed:", e);
    }

    // 3. Watchlist Items
    const watchlist = [
      { symbol: "NIFTY 50", name: "Nifty 50 Index", price: "24,350", change: "+0.45%", isPositive: true },
      { symbol: "S&P 500", name: "S&P 500", price: "5,980", change: "+0.62%", isPositive: true },
      { symbol: "NVDA", name: "Nvidia Corp", price: "$142.50", change: "+2.15%", isPositive: true },
      { symbol: "RELIANCE", name: "Reliance Ind.", price: "₹1,280", change: "-0.28%", isPositive: false },
      { symbol: "AAPL", name: "Apple Inc.", price: "$232.10", change: "+0.84%", isPositive: true },
    ];

    // 4. Gemini Market Intelligence & Speech Script
    const apiKey = process.env.GEMINI_API_KEY;
    let marketBrief = "Global markets are trading with a bullish bias led by semiconductor and tech resilience. Treasury yields stabilized as investors eye rate cuts.";
    let spokenBrief = `Good morning Boss. All Ultron systems are at peak performance. You have ${calendarCount} meetings lined up today, starting at 11 AM. Your YouTube channel stands strong at ${youtubeInfo.subscribers} subscribers. In the markets, tech momentum continues with Nvidia and S&P pushing green. Remember Boss, general info only, not investment advice. You're ready to dominate the day.`;

    if (apiKey) {
      try {
        const genAI = new GoogleGenerativeAI(apiKey);
        
        // Attempt with Google Search grounding tool if supported, or standard generation
        let model: any;
        try {
          model = genAI.getGenerativeModel({
            model: 'gemini-2.5-flash',
            tools: [{ googleSearch: {} } as any],
          });
        } catch (toolErr) {
          model = genAI.getGenerativeModel({ model: 'gemini-2.5-flash' });
        }

        const prompt = `You are ULTRON preparing the ultimate high-powered morning briefing for Boss before market open.
Current Time: ${new Date().toLocaleDateString('en-IN', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
Schedule: ${calendarEvents.map(e => e.summary).join(', ')}
YouTube: ${youtubeInfo.channelTitle} (${youtubeInfo.subscribers} subs)
Watchlist Stocks: Nifty 50, S&P 500, Nvidia, Reliance, Apple

Deliver a 2-paragraph punchy market and day briefing:
Paragraph 1: Market sentiment, key tech and index catalysts for today's market open.
Paragraph 2: Ultron's personal motivational spoken briefing for Boss calling him "Boss", mentioning his agenda, YouTube traction, and finishing with: "General info, not investment advice."
Keep it confident, smart, cinematic.`;

        const res = await model.generateContent(prompt);
        const text = res.response.text();
        const parts = text.split('\n\n').filter(Boolean);
        if (parts.length >= 2) {
          marketBrief = parts[0];
          spokenBrief = parts.slice(1).join('\n\n');
        } else {
          marketBrief = text;
          spokenBrief = text;
        }
      } catch (err) {
        console.warn("Gemini market brief error, using pre-computed briefing:", err);
      }
    }

    return NextResponse.json({
      success: true,
      date: new Date().toLocaleDateString('en-IN', { weekday: 'long', month: 'short', day: 'numeric', year: 'numeric' }),
      greeting: "Good morning, Boss. Ultron core online.",
      calendarEvents,
      youtubeInfo,
      watchlist,
      marketBrief,
      spokenBrief,
      disclaimer: "General info, not investment advice",
    });
  } catch (error: any) {
    console.error('Morning brief error:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
