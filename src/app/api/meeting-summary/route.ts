import { NextRequest, NextResponse } from 'next/server';
import { GoogleGenerativeAI } from '@google/generative-ai';
import { addMemory } from '@/lib/memoryStore';

export async function POST(req: NextRequest) {
  try {
    const { transcript, title = "Strategy & Standup Call", durationSeconds = 120 } = await req.json();

    if (!transcript || typeof transcript !== 'string' || !transcript.trim()) {
      return NextResponse.json({ error: 'Meeting transcript is required' }, { status: 400 });
    }

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return NextResponse.json({
        summary: "Meeting concluded. Key points noted.",
        actionItems: [
          { id: '1', task: 'Follow up on discussed agenda items', done: false },
          { id: '2', task: 'Review notes with team', done: false }
        ],
        warning: "GEMINI_API_KEY is not set. Generated fallback summary."
      });
    }

    const genAI = new GoogleGenerativeAI(apiKey);
    const model = genAI.getGenerativeModel({ model: process.env.GEMINI_MODEL || 'gemini-3.8-flash' });

    const prompt = `You are ULTRON, personal AI assistant for Boss.
Boss activated MEETING MODE during a live call or meeting. Here is the raw transcript recorded from the speaker:

"""
${transcript.trim()}
"""

Provide a crisp, high-level executive briefing for Boss.
Output strictly valid JSON with this exact schema:
{
  "title": "Short descriptive title for this meeting",
  "summary": "Crisp 2-4 sentence executive summary of decisions made, core problems, and key outcomes.",
  "actionItems": [
    {
      "id": "1",
      "task": "Specific actionable next step",
      "assignee": "Name if mentioned or Boss",
      "deadline": "Deadline if discussed or Soon",
      "done": false
    }
  ],
  "keyDecisions": ["Decision 1", "Decision 2"],
  "memoryToSave": "One concise sentence capturing the primary takeaway to commit to Ultron's long-term memory for Boss."
}`;

    const res = await model.generateContent(prompt);
    const rawText = res.response.text().replace(/```json/g, '').replace(/```/g, '').trim();
    
    let parsed: any;
    try {
      parsed = JSON.parse(rawText);
    } catch (e) {
      console.warn("JSON parse failed, formatting basic summary:", e);
      parsed = {
        title: title || "Meeting Transcript Summary",
        summary: rawText,
        actionItems: [
          { id: '1', task: 'Review meeting takeaways', done: false }
        ],
        keyDecisions: [],
        memoryToSave: `Meeting on ${new Date().toLocaleDateString()}: Discussed key topics.`
      };
    }

    // Automatically save key takeaway to Ultron memory
    if (parsed.memoryToSave) {
      addMemory({
        category: 'meeting',
        fact: `Meeting [${parsed.title || title}]: ${parsed.memoryToSave}`,
        source: 'Meeting Mode AI Extraction',
      });
    }

    return NextResponse.json({
      success: true,
      data: parsed,
    });
  } catch (error: any) {
    console.error('Meeting summary error:', error);
    return NextResponse.json({ error: error.message || 'Failed to process meeting summary' }, { status: 500 });
  }
}
