import { NextRequest, NextResponse } from 'next/server';

export async function POST(req: NextRequest) {
  try {
    const { text, voiceId: customVoiceId } = await req.json();

    if (!text || typeof text !== 'string') {
      return NextResponse.json({ error: 'Text is required' }, { status: 400 });
    }

    const apiKey = process.env.ELEVENLABS_API_KEY;
    const voiceId = customVoiceId || process.env.ELEVENLABS_VOICE_ID || '21m00Tcm4TlvDq8ikWAM'; // Default to ElevenLabs voice ID

    if (!apiKey) {
      return NextResponse.json(
        { 
          error: 'ELEVENLABS_API_KEY is not configured in .env.local',
          fallbackToBrowserSpeech: true 
        }, 
        { status: 503 }
      );
    }

    // Call ElevenLabs stream endpoint
    const response = await fetch(
      `https://api.elevenlabs.io/v1/text-to-speech/${voiceId}/stream`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'xi-api-key': apiKey,
          'Accept': 'audio/mpeg',
        },
        body: JSON.stringify({
          text: text.trim(),
          model_id: 'eleven_multilingual_v2', // Ideal for English + Hinglish
          voice_settings: {
            stability: 0.45,
            similarity_boost: 0.85,
            style: 0.35,
            use_speaker_boost: true,
          },
        }),
      }
    );

    if (!response.ok) {
      const errText = await response.text();
      console.error('ElevenLabs API error:', response.status, errText);
      return NextResponse.json(
        { 
          error: `ElevenLabs error: ${response.statusText}`, 
          details: errText,
          fallbackToBrowserSpeech: true 
        },
        { status: response.status }
      );
    }

    // Stream the audio response back to the client
    return new Response(response.body, {
      headers: {
        'Content-Type': 'audio/mpeg',
        'Cache-Control': 'no-cache',
      },
    });
  } catch (error: any) {
    console.error('TTS Route Exception:', error);
    return NextResponse.json(
      { error: error.message || 'Internal TTS server error', fallbackToBrowserSpeech: true },
      { status: 500 }
    );
  }
}
