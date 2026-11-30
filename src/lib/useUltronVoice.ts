'use client';

import { useState, useEffect, useRef, useCallback } from 'react';

interface VoiceOptions {
  onWakePhraseDetected?: () => void;
  onTranscriptComplete?: (transcript: string) => void;
}

export function useUltronVoice(options?: VoiceOptions) {
  const [isListening, setIsListening] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [wakeWordActive, setWakeWordActive] = useState(true);
  const [transcript, setTranscript] = useState('');
  const [audioLevel, setAudioLevel] = useState(0);

  const recognitionRef = useRef<any>(null);
  const currentAudioRef = useRef<HTMLAudioElement | null>(null);
  const audioAnimationRef = useRef<number | null>(null);

  // Initialize Speech Recognition
  useEffect(() => {
    if (typeof window === 'undefined') return;

    const SpeechRecognition =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

    if (!SpeechRecognition) {
      console.warn('Web Speech API is not supported in this browser.');
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.lang = 'en-IN'; // Optimized for English + Hinglish accents

    recognition.onresult = (event: any) => {
      let currentInterim = '';
      let finalTranscript = '';

      for (let i = event.resultIndex; i < event.results.length; ++i) {
        const item = event.results[i];
        if (item.isFinal) {
          finalTranscript += item[0].transcript;
        } else {
          currentInterim += item[0].transcript;
        }
      }

      const activeText = (finalTranscript || currentInterim).trim();
      setTranscript(activeText);

      // Check for Wake Phrase "Hey Ultron" or "Ultron"
      const lower = activeText.toLowerCase();
      if (wakeWordActive && !isSpeaking && (lower.includes('hey ultron') || lower.includes('hello ultron') || lower.startsWith('ultron'))) {
        console.log("Wake phrase detected: Hey Ultron");
        // Remove wake phrase from command
        const command = lower.replace(/^(hey|hello)?\s*ultron\s*/i, '').trim();
        if (command && options?.onTranscriptComplete) {
          recognition.stop();
          setIsListening(false);
          setTranscript('');
          options.onTranscriptComplete(command);
          return;
        }
      }

      if (finalTranscript && options?.onTranscriptComplete && isListening) {
        options.onTranscriptComplete(finalTranscript.trim());
        setTranscript('');
      }
    };

    recognition.onerror = (event: any) => {
      console.warn('Speech recognition error:', event.error);
      if (event.error === 'not-allowed') {
        setIsListening(false);
      }
    };

    recognition.onend = () => {
      // If wake word is active and we're not currently speaking, restart listening
      if (wakeWordActive && !isSpeaking) {
        try {
          recognition.start();
        } catch (e) {
          // Already running
        }
      } else {
        setIsListening(false);
      }
    };

    recognitionRef.current = recognition;

    // Start recognition if wake word is active on mount
    if (wakeWordActive) {
      try {
        recognition.start();
      } catch (e) {
        // Ignored
      }
    }

    return () => {
      try {
        recognition.stop();
      } catch (e) {
        // Ignored
      }
    };
  }, [wakeWordActive, isSpeaking, isListening, options]);

  // Toggle manual mic recording
  const toggleMic = useCallback(() => {
    if (isListening) {
      try {
        recognitionRef.current?.stop();
      } catch (e) {}
      setIsListening(false);
    } else {
      // Stop current speech playback if Ultron was talking
      stopSpeaking();

      try {
        recognitionRef.current?.start();
        setIsListening(true);
      } catch (e) {
        setIsListening(true);
      }
    }
  }, [isListening]);

  // Toggle wake word feature
  const toggleWakeWord = useCallback(() => {
    setWakeWordActive((prev) => {
      const next = !prev;
      if (!next && !isListening) {
        try {
          recognitionRef.current?.stop();
        } catch (e) {}
      } else if (next) {
        try {
          recognitionRef.current?.start();
        } catch (e) {}
      }
      return next;
    });
  }, [isListening]);

  // Stop currently playing speech
  const stopSpeaking = useCallback(() => {
    if (currentAudioRef.current) {
      currentAudioRef.current.pause();
      currentAudioRef.current = null;
    }
    if (typeof window !== 'undefined' && window.speechSynthesis) {
      window.speechSynthesis.cancel();
    }
    if (audioAnimationRef.current) {
      cancelAnimationFrame(audioAnimationRef.current);
    }
    setIsSpeaking(false);
    setAudioLevel(0);
  }, []);

  // Speak text using ElevenLabs Streaming (with Web Speech API fallback)
  const speakText = useCallback(async (text: string) => {
    if (!text || typeof window === 'undefined') return;

    stopSpeaking();
    setIsSpeaking(true);

    // Animate audio level reactively
    const startTime = Date.now();
    const animateSoundWave = () => {
      const elapsed = (Date.now() - startTime) / 1000;
      const simulatedWave = (Math.sin(elapsed * 12) + Math.cos(elapsed * 7) + 2) / 4;
      setAudioLevel(simulatedWave);
      audioAnimationRef.current = requestAnimationFrame(animateSoundWave);
    };
    audioAnimationRef.current = requestAnimationFrame(animateSoundWave);

    try {
      // 1. Try ElevenLabs TTS API Route
      const response = await fetch('/api/tts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text }),
      });

      if (response.ok) {
        const audioBlob = await response.blob();
        const audioUrl = URL.createObjectURL(audioBlob);
        const audio = new Audio(audioUrl);
        currentAudioRef.current = audio;

        audio.onended = () => {
          stopSpeaking();
        };

        audio.onerror = () => {
          console.warn('ElevenLabs audio playback failed, falling back to Web Speech.');
          fallbackBrowserSpeech(text);
        };

        await audio.play();
        return;
      }
    } catch (err) {
      console.warn('ElevenLabs fetch failed, using browser speech synthesis:', err);
    }

    // 2. Fallback to Browser Web Speech API
    fallbackBrowserSpeech(text);
  }, [stopSpeaking]);

  const fallbackBrowserSpeech = (text: string) => {
    if (typeof window === 'undefined' || !window.speechSynthesis) {
      stopSpeaking();
      return;
    }

    const utterance = new SpeechSynthesisUtterance(text);
    // Find best voice: dramatic or English-Indian
    const voices = window.speechSynthesis.getVoices();
    const voice = voices.find(v => v.lang.includes('en-IN') || v.name.includes('Google') || v.name.includes('David') || v.name.includes('Daniel'));
    if (voice) utterance.voice = voice;
    utterance.pitch = 0.9; // Lower pitch for dramatic AI persona
    utterance.rate = 1.05;

    utterance.onend = () => {
      stopSpeaking();
    };

    utterance.onerror = () => {
      stopSpeaking();
    };

    window.speechSynthesis.speak(utterance);
  };

  return {
    isListening,
    isSpeaking,
    wakeWordActive,
    transcript,
    audioLevel,
    toggleMic,
    toggleWakeWord,
    speakText,
    stopSpeaking,
  };
}
