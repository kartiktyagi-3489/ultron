import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { addMemory } from '@/lib/memoryStore';

export async function GET(req: NextRequest) {
  try {
    const session: any = await getServerSession(authOptions);
    const accessToken = session?.accessToken;

    if (!accessToken) {
      // Sample today's calendar events
      const now = new Date();
      const todayStr = now.toISOString().split('T')[0];

      return NextResponse.json({
        connected: false,
        message: "Google Calendar not connected yet. Showing sample schedule.",
        events: [
          {
            id: 'evt-1',
            summary: 'Tech Strategy & Architecture Sync',
            start: `${todayStr}T11:00:00+05:30`,
            end: `${todayStr}T11:45:00+05:30`,
            location: 'Google Meet',
            isVirtual: true,
            meetLink: 'https://meet.google.com/abc-defg-hij',
          },
          {
            id: 'evt-2',
            summary: 'Ultron Voice AI Demo & Release Review',
            start: `${todayStr}T14:30:00+05:30`,
            end: `${todayStr}T15:15:00+05:30`,
            location: 'Conference Room Alpha',
            isVirtual: false,
          },
          {
            id: 'evt-3',
            summary: 'YouTube Video Production & Script Review',
            start: `${todayStr}T16:00:00+05:30`,
            end: `${todayStr}T17:00:00+05:30`,
            location: 'Studio',
            isVirtual: false,
          },
        ],
      });
    }

    // Query Google Calendar API for today's events
    const startOfDay = new Date();
    startOfDay.setHours(0, 0, 0, 0);
    const endOfDay = new Date();
    endOfDay.setHours(23, 59, 59, 999);

    const calRes = await fetch(
      `https://www.googleapis.com/calendar/v3/calendars/primary/events?timeMin=${startOfDay.toISOString()}&timeMax=${endOfDay.toISOString()}&singleEvents=true&orderBy=startTime`,
      { headers: { Authorization: `Bearer ${accessToken}` } }
    );

    if (!calRes.ok) {
      const err = await calRes.text();
      console.error('Google Calendar error:', calRes.status, err);
      return NextResponse.json({ connected: false, error: 'Could not fetch calendar events' });
    }

    const data = await calRes.json();
    const events = (data.items || []).map((e: any) => ({
      id: e.id,
      summary: e.summary || '(Untitled Event)',
      start: e.start?.dateTime || e.start?.date,
      end: e.end?.dateTime || e.end?.date,
      location: e.location || (e.hangoutLink ? 'Google Meet' : 'Direct'),
      isVirtual: Boolean(e.hangoutLink),
      meetLink: e.hangoutLink,
    }));

    return NextResponse.json({
      connected: true,
      events,
    });
  } catch (error: any) {
    console.error('Calendar GET error:', error);
    return NextResponse.json({ connected: false, error: error.message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const session: any = await getServerSession(authOptions);
    const accessToken = session?.accessToken;
    const body = await req.json();

    const { summary, startTime, endTime, dateOffsetDays = 0, timeString = "16:00", description = "Scheduled via Ultron Voice AI" } = body;

    let startIso: string;
    let endIso: string;

    if (startTime && endTime) {
      startIso = new Date(startTime).toISOString();
      endIso = new Date(endTime).toISOString();
    } else {
      const targetDate = new Date();
      targetDate.setDate(targetDate.getDate() + Number(dateOffsetDays));
      
      const [hours, mins] = timeString.split(':').map(Number);
      targetDate.setHours(hours || 16, mins || 0, 0, 0);
      
      startIso = targetDate.toISOString();
      const endTarget = new Date(targetDate.getTime() + 45 * 60 * 1000); // 45 min default
      endIso = endTarget.toISOString();
    }

    const eventTitle = summary || "Meeting with Boss";

    if (!accessToken) {
      // Simulate event creation and save to memory
      addMemory({
        category: 'task',
        fact: `Scheduled meeting: "${eventTitle}" on ${new Date(startIso).toLocaleString('en-IN')}`,
        source: 'Ultron Calendar Assistant',
      });

      return NextResponse.json({
        success: true,
        simulated: true,
        message: `Meeting "${eventTitle}" scheduled for ${new Date(startIso).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}. (Google OAuth not linked, event logged to Ultron memory).`,
        event: {
          id: `sim-${Date.now()}`,
          summary: eventTitle,
          start: startIso,
          end: endIso,
        },
      });
    }

    // Call live Google Calendar API
    const eventPayload = {
      summary: eventTitle,
      description: description,
      start: { dateTime: startIso },
      end: { dateTime: endIso },
    };

    const createRes = await fetch(
      'https://www.googleapis.com/calendar/v3/calendars/primary/events',
      {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(eventPayload),
      }
    );

    if (!createRes.ok) {
      const err = await createRes.text();
      console.error('Create Calendar Event error:', createRes.status, err);
      return NextResponse.json({ success: false, error: 'Failed to create Google Calendar event' }, { status: createRes.status });
    }

    const createdData = await createRes.json();

    // Log to Ultron memory
    addMemory({
      category: 'task',
      fact: `Scheduled Google Calendar event: "${eventTitle}" at ${new Date(startIso).toLocaleString('en-IN')}`,
      source: 'Google Calendar Sync',
    });

    return NextResponse.json({
      success: true,
      event: {
        id: createdData.id,
        summary: createdData.summary,
        start: createdData.start?.dateTime,
        end: createdData.end?.dateTime,
        htmlLink: createdData.htmlLink,
      },
      message: `Done Boss, event "${eventTitle}" has been added to your Google Calendar!`,
    });
  } catch (error: any) {
    console.error('Calendar POST error:', error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
