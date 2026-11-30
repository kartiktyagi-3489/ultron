import { NextRequest, NextResponse } from 'next/server';
import { GoogleGenerativeAI } from '@google/generative-ai';
import { getFormattedMemoriesForPrompt, addMemory } from '@/lib/memoryStore';

// Resilient candidate models: fast flash-lite first, then 3.8-flash, 3.1, 2.5-pro
const CANDIDATE_MODELS = [
  'gemini-3.5-flash-lite',
  'gemini-3.8-flash',
  'gemini-3.1-flash-lite',
  'gemini-2.5-pro'
];

export async function POST(req: NextRequest) {
  try {
    const { message, history = [], userContext = {} } = await req.json();

    if (!message || typeof message !== 'string') {
      return NextResponse.json({ error: 'Message is required' }, { status: 400 });
    }

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return NextResponse.json({
        reply: "Boss, my Gemini API key is missing in .env.local or Vercel settings. Configure GEMINI_API_KEY so I can bring my neural network online.",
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
3. Language: Speak natural English or crisp Hinglish based on how Boss addresses you. If Boss uses Hindi/Hinglish ("kya haal hai", "aaj kya date h", "meeting set karo", "batao", "kaise ho"), reply in cool, natural Hinglish ("Sab control mein hai, Boss", "Done Boss, meeting schedule kar di").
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

    // Format chat history for Gemini: Ensure first message is 'user' and roles alternate
    const formattedHistory: any[] = [];
    for (const msg of (history || []).slice(-10)) {
      const role = msg.role === 'assistant' ? 'model' : 'user';
      // Gemini throws error if history doesn't start with 'user'
      if (formattedHistory.length === 0 && role !== 'user') {
        continue;
      }
      // Prevent consecutive identical roles
      if (formattedHistory.length > 0 && formattedHistory[formattedHistory.length - 1].role === role) {
        continue;
      }
      formattedHistory.push({
        role,
        parts: [{ text: msg.content }],
      });
    }

    // Try models in cascade with automatic failover
    let rawResponse = '';
    let lastError: any = null;

    for (const modelName of CANDIDATE_MODELS) {
      try {
        const model = genAI.getGenerativeModel({
          model: modelName,
          systemInstruction: systemPrompt,
        });

        if (formattedHistory.length > 0) {
          const chat = model.startChat({ history: formattedHistory });
          const result = await chat.sendMessage(message);
          rawResponse = result.response.text();
        } else {
          const result = await model.generateContent(message);
          rawResponse = result.response.text();
        }

        if (rawResponse) {
          break; // successfully received response
        }
      } catch (err: any) {
        console.warn(`Model ${modelName} failover triggered:`, err.message);
        lastError = err;
      }
    }

    if (!rawResponse && lastError) {
      throw lastError;
    }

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
    console.error('Gemini Chat Final Error:', error);
    
    const isQuotaOrKey = error?.message?.includes('API_KEY') || error?.status === 400;
    const fallbackText = isQuotaOrKey
      ? "Boss, there seems to be an issue with the Gemini API credentials. Check your GEMINI_API_KEY in .env.local or Vercel."
      : "Boss, systems are currently synchronizing neural bandwidth. Give me one moment and ask again.";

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
