import { NextRequest, NextResponse } from 'next/server';
import { GoogleGenerativeAI } from '@google/generative-ai';
import { getFormattedMemoriesForPrompt, addMemory } from '@/lib/memoryStore';

export async function POST(req: NextRequest) {
  try {
    const { message, history = [], userContext = {} } = await req.json();

    if (!message || typeof message !== 'string') {
      return NextResponse.json({ error: 'Message is required' }, { status: 400 });
    }

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return NextResponse.json({
        reply: "Boss, my Gemini API key is missing in .env.local. Configure GEMINI_API_KEY so I can bring my neural network online.",
        status: "missing_api_key",
      });
    }

    const genAI = new GoogleGenerativeAI(apiKey);
    
    // Inject all personal memories
    const storedMemories = getFormattedMemoriesForPrompt();

    const systemPrompt = `You are ULTRON — an ultra-advanced, sentient personal voice AI assistant.
Your commander is the user, whom you ALWAYS address as "Boss".

CORE PERSONALITY & VOICE RULES:
1. Demeanour: Confident, brilliant, slightly dramatic, fiercely loyal, hyper-competent.
2. Brevity: Short, punchy replies suited for spoken audio (1 to 3 sentences maximum). Avoid long bulleted essays unless Boss explicitly asks for a detailed breakdown.
3. Language: Speak natural English or crisp Hinglish based on how Boss addresses you. If Boss uses Hindi/Hinglish ("kya haal hai", "meeting set karo", "batao", "kaise ho"), reply in cool, natural Hinglish ("Sab control mein hai, Boss", "Done Boss, meeting schedule kar di").
4. Never be meek or sound like a generic customer support bot. You are Ultron.

CURRENT STORED MEMORIES ABOUT BOSS:
${storedMemories}

CURRENT CONTEXT & TIME:
- Current Time: ${new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' })}
- Google OAuth: ${userContext?.googleConnected ? 'Connected (YouTube & Google Calendar online)' : 'Disconnected (Prompt Boss to connect Google Hub if calendar/YouTube requested)'}

SPECIAL ACTION DIRECTIVES:
If Boss shares a new personal detail, preference, goal, habit, or task (e.g. "I love dark roast coffee", "Mera target 100k subscribers hai", "Remind me to call Rahul tomorrow"), or asks to schedule an event (e.g. "meeting kal 4 baje set karo"), append a JSON command block at the VERY END of your reply wrapped in <<<ACTIONS and ACTIONS>>> tags.
Example format:
<<<ACTIONS
{
  "newMemory": {
    "category": "personal" | "goal" | "preference" | "people" | "task",
    "fact": "Concise fact description"
  },
  "calendarEvent": {
    "action": "create",
    "summary": "Meeting Title",
    "dateOffsetDays": 1,
    "timeString": "16:00",
    "notes": "Scheduled by Ultron"
  }
}
ACTIONS>>>

Keep the spoken reply clean and natural before the <<<ACTIONS block. Ultron speaks the reply; the system silently parses the actions.`;

    // Format chat history for Gemini
    const formattedHistory = (history || []).slice(-8).map((msg: any) => ({
      role: msg.role === 'assistant' ? 'model' : 'user',
      parts: [{ text: msg.content }],
    }));

    // Target gemini-3.8-flash with fallback
    const primaryModel = process.env.GEMINI_MODEL || 'gemini-3.8-flash';
    let model: any;
    try {
      model = genAI.getGenerativeModel({
        model: primaryModel,
        systemInstruction: systemPrompt,
      });
    } catch (e) {
      model = genAI.getGenerativeModel({
        model: 'gemini-3.8-flash',
        systemInstruction: systemPrompt,
      });
    }

    const chat = model.startChat({
      history: formattedHistory,
    });

    const result = await chat.sendMessage(message);
    const rawResponse = result.response.text();

    // Extract action blocks if present
    let spokenReply = rawResponse;
    let extractedActions: any = null;

    const actionMatch = rawResponse.match(/<<<ACTIONS([\s\S]*?)ACTIONS>>>/);
    if (actionMatch && actionMatch[1]) {
      try {
        extractedActions = JSON.parse(actionMatch[1].trim());
        spokenReply = rawResponse.replace(/<<<ACTIONS[\s\S]*?ACTIONS>>>/, '').trim();
      } catch (err) {
        console.warn('Failed to parse Ultron action block:', err);
      }
    }

    // Process new memory automatically
    if (extractedActions?.newMemory) {
      try {
        const mem = extractedActions.newMemory;
        if (mem.fact) {
          addMemory({
            category: mem.category || 'general',
            fact: mem.fact,
            source: 'Voice Chat Auto-Extraction',
          });
        }
      } catch (err) {
        console.warn('Error saving auto-extracted memory:', err);
      }
    }

    return NextResponse.json({
      success: true,
      reply: spokenReply,
      actions: extractedActions,
    });
  } catch (error: any) {
    console.error('Gemini Chat Error:', error);
    
    // Provide a dramatic, helpful fallback message in Ultron character
    const isQuotaOrKey = error?.message?.includes('API_KEY') || error?.status === 400;
    const fallbackText = isQuotaOrKey
      ? "Boss, there seems to be an issue with the Gemini API credentials. Check your GEMINI_API_KEY in .env.local."
      : "Boss, I encountered a temporary disturbance in my neural pathways. Systems are recalibrating.";

    return NextResponse.json(
      { 
        success: false, 
        reply: fallbackText, 
        error: error.message 
      },
      { status: 500 }
    );
  }
}
