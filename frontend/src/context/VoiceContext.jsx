import React, { createContext, useContext, useState, useEffect, useRef, useCallback } from 'react';
import { sanitizeForSpeech, splitIntoSentences } from '../utils/speechUtils.js';

export { sanitizeForSpeech, splitIntoSentences };

const VoiceContext = createContext();

export const VoiceProvider = ({ children }) => {
  // Persisted Voice State
  const [isVoiceEnabled, setIsVoiceEnabled] = useState(() => {
    return localStorage.getItem('nexora_voice_enabled') === 'true';
  });

  const [speechState, setSpeechState] = useState('idle'); // 'idle' | 'speaking' | 'paused'
  const [currentSpeakingId, setCurrentSpeakingId] = useState(null);
  const [availableVoices, setAvailableVoices] = useState([]);
  const [selectedVoiceURI, setSelectedVoiceURI] = useState(() => {
    return localStorage.getItem('nexora_selected_voice') || '';
  });

  // Voice playback settings
  const [voiceSettings, setVoiceSettings] = useState(() => {
    const saved = localStorage.getItem('nexora_voice_settings');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {}
    }
    return {
      rate: 1.0,
      pitch: 1.0,
      volume: 1.0,
      autoSpeak: true,
      language: 'en-US',
    };
  });

  // Playback Refs
  const chunksRef = useRef([]);
  const currentIndexRef = useRef(0);
  const sessionIdRef = useRef(0);
  const isPausedRef = useRef(false);
  const isStoppedRef = useRef(false);
  const isVoiceEnabledRef = useRef(isVoiceEnabled);
  const voiceSettingsRef = useRef(voiceSettings);
  const selectedVoiceURIRef = useRef(selectedVoiceURI);

  // V8 Garbage Collection Protection: Hold strong references to active utterances
  const activeUtterancesRef = useRef(new Set());

  // Timers
  const watchdogTimerRef = useRef(null);
  const nextChunkTimerRef = useRef(null);
  const startDelayTimerRef = useRef(null);

  // Keep refs in sync with state
  useEffect(() => {
    isVoiceEnabledRef.current = isVoiceEnabled;
    localStorage.setItem('nexora_voice_enabled', String(isVoiceEnabled));
  }, [isVoiceEnabled]);

  useEffect(() => {
    voiceSettingsRef.current = voiceSettings;
    localStorage.setItem('nexora_voice_settings', JSON.stringify(voiceSettings));
  }, [voiceSettings]);

  useEffect(() => {
    selectedVoiceURIRef.current = selectedVoiceURI;
    if (selectedVoiceURI) {
      localStorage.setItem('nexora_selected_voice', selectedVoiceURI);
    }
  }, [selectedVoiceURI]);

  // 1. Asynchronous Voice Loading & Selection
  useEffect(() => {
    if (!('speechSynthesis' in window)) return;

    const populateVoices = () => {
      const voices = window.speechSynthesis.getVoices();
      if (voices && voices.length > 0) {
        setAvailableVoices(voices);

        // Pick preferred default voice if none or invalid
        const currentURI = selectedVoiceURIRef.current;
        const exists = voices.some((v) => v.voiceURI === currentURI);

        if (!currentURI || !exists) {
          const naturalVoice =
            voices.find(
              (v) =>
                v.lang.startsWith('en') &&
                (v.name.includes('Natural') ||
                  v.name.includes('Google') ||
                  v.name.includes('Neural') ||
                  v.name.includes('Samantha') ||
                  v.name.includes('Zira') ||
                  v.name.includes('David'))
            ) ||
            voices.find((v) => v.lang.startsWith('en')) ||
            voices[0];

          if (naturalVoice) {
            setSelectedVoiceURI(naturalVoice.voiceURI);
            selectedVoiceURIRef.current = naturalVoice.voiceURI;
          }
        }
      }
    };

    populateVoices();
    window.speechSynthesis.onvoiceschanged = populateVoices;

    // Polling retry for browsers where onvoiceschanged does not fire reliably on initial load
    const retryInterval = setInterval(() => {
      if (window.speechSynthesis.getVoices().length > 0) {
        populateVoices();
        clearInterval(retryInterval);
      }
    }, 250);

    return () => {
      clearInterval(retryInterval);
      if ('speechSynthesis' in window) {
        window.speechSynthesis.onvoiceschanged = null;
      }
    };
  }, []);

  // 2. Chrome 15-Second Watchdog Timer: Keeps Chromium audio pipeline alive during long playback
  const startWatchdog = useCallback(() => {
    if (watchdogTimerRef.current) clearInterval(watchdogTimerRef.current);

    watchdogTimerRef.current = setInterval(() => {
      if (!('speechSynthesis' in window)) return;
      if (window.speechSynthesis.speaking && !window.speechSynthesis.paused) {
        window.speechSynthesis.pause();
        window.speechSynthesis.resume();
      }
    }, 10000);
  }, []);

  const stopWatchdog = useCallback(() => {
    if (watchdogTimerRef.current) {
      clearInterval(watchdogTimerRef.current);
      watchdogTimerRef.current = null;
    }
  }, []);

  // 3. Clear all playback timers
  const clearAllTimers = useCallback(() => {
    stopWatchdog();
    if (nextChunkTimerRef.current) {
      clearTimeout(nextChunkTimerRef.current);
      nextChunkTimerRef.current = null;
    }
    if (startDelayTimerRef.current) {
      clearTimeout(startDelayTimerRef.current);
      startDelayTimerRef.current = null;
    }
  }, [stopWatchdog]);

  // 4. Stop speech playback immediately
  const stopSpeech = useCallback(() => {
    isStoppedRef.current = true;
    isPausedRef.current = false;
    sessionIdRef.current += 1; // Invalidate any ongoing session callbacks

    clearAllTimers();

    if ('speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
      } catch (e) {
        console.warn('Speech cancellation error:', e);
      }
    }

    activeUtterancesRef.current.clear();
    chunksRef.current = [];
    currentIndexRef.current = 0;

    setSpeechState('idle');
    setCurrentSpeakingId(null);
  }, [clearAllTimers]);

  // 5. Play a specific chunk from the active playback queue
  const playChunk = useCallback(
    (index, sessionId) => {
      // Validate session ID and active state
      if (sessionId !== sessionIdRef.current || isStoppedRef.current || isPausedRef.current) {
        return;
      }

      if (!('speechSynthesis' in window)) return;

      const totalChunks = chunksRef.current.length;

      // When all chunks have finished speaking
      if (index >= totalChunks) {
        stopWatchdog();
        activeUtterancesRef.current.clear();
        setSpeechState('idle');
        setCurrentSpeakingId(null);
        return;
      }

      const chunkText = chunksRef.current[index];
      if (!chunkText || !chunkText.trim()) {
        // Skip empty chunk and continue to next
        playChunk(index + 1, sessionId);
        return;
      }

      // Create SpeechSynthesisUtterance for this chunk
      const utterance = new SpeechSynthesisUtterance(chunkText);

      // Prevent V8 Garbage Collection by holding strong reference
      activeUtterancesRef.current.add(utterance);

      // Apply Voice
      const voices = window.speechSynthesis.getVoices();
      const targetURI = selectedVoiceURIRef.current;
      if (voices.length > 0 && targetURI) {
        const matched = voices.find((v) => v.voiceURI === targetURI);
        if (matched) utterance.voice = matched;
      }

      // Apply Settings
      const settings = voiceSettingsRef.current;
      utterance.rate = settings.rate || 1.0;
      utterance.pitch = settings.pitch || 1.0;
      utterance.volume = settings.volume || 1.0;
      utterance.lang = settings.language || 'en-US';

      // Event: onstart
      utterance.onstart = () => {
        if (sessionId !== sessionIdRef.current || isStoppedRef.current) {
          try {
            window.speechSynthesis.cancel();
          } catch (e) {}
          return;
        }

        setSpeechState('speaking');
        startWatchdog();
      };

      // Event: onend
      utterance.onend = () => {
        activeUtterancesRef.current.delete(utterance);

        if (sessionId !== sessionIdRef.current || isStoppedRef.current || isPausedRef.current) {
          return;
        }

        currentIndexRef.current = index + 1;

        // CRITICAL FIX FOR CHROMIUM/EDGE/SAFARI:
        // Do NOT call speechSynthesis.speak() synchronously inside onend!
        // A brief 35ms pause allows the browser's audio hardware thread to cleanly finalize.
        if (nextChunkTimerRef.current) clearTimeout(nextChunkTimerRef.current);
        nextChunkTimerRef.current = setTimeout(() => {
          playChunk(index + 1, sessionId);
        }, 35);
      };

      // Event: onerror
      utterance.onerror = (e) => {
        activeUtterancesRef.current.delete(utterance);

        if (sessionId !== sessionIdRef.current || isStoppedRef.current) {
          return;
        }

        console.warn(`Speech synthesis chunk ${index + 1}/${totalChunks} error:`, e.error);

        // If cancelled or interrupted because of a legitimate stop, return
        if (e.error === 'canceled' || e.error === 'interrupted') {
          if (isStoppedRef.current) return;
        }

        // Recover gracefully: attempt next chunk after brief delay so one character doesn't kill the speech
        currentIndexRef.current = index + 1;
        if (nextChunkTimerRef.current) clearTimeout(nextChunkTimerRef.current);
        nextChunkTimerRef.current = setTimeout(() => {
          playChunk(index + 1, sessionId);
        }, 50);
      };

      // Ensure browser is unpaused before dispatching
      if (window.speechSynthesis.paused) {
        window.speechSynthesis.resume();
      }

      window.speechSynthesis.speak(utterance);
    },
    [startWatchdog, stopWatchdog]
  );

  // 6. Speak complete text from start to finish
  const speakText = useCallback(
    (rawText, messageId = null) => {
      if (!('speechSynthesis' in window)) return;
      if (!rawText || !rawText.trim()) return;

      // Cancel any ongoing playback cleanly
      isStoppedRef.current = true;
      isPausedRef.current = false;
      sessionIdRef.current += 1;
      const currentSessionId = sessionIdRef.current;

      clearAllTimers();

      try {
        window.speechSynthesis.cancel();
      } catch (e) {}

      activeUtterancesRef.current.clear();

      // Clean Markdown into natural spoken sentences
      const cleanText = sanitizeForSpeech(rawText);
      if (!cleanText) return;

      // Divide into sentence chunks
      const chunks = splitIntoSentences(cleanText);
      if (chunks.length === 0) return;

      chunksRef.current = chunks;
      currentIndexRef.current = 0;
      isStoppedRef.current = false;
      isPausedRef.current = false;

      setCurrentSpeakingId(messageId);
      setSpeechState('speaking');

      // Schedule initial chunk on small delay (40ms) to allow cancel() to flush on browser thread
      startDelayTimerRef.current = setTimeout(() => {
        playChunk(0, currentSessionId);
      }, 40);
    },
    [clearAllTimers, playChunk]
  );

  // 7. Pause speech playback
  const pauseSpeech = useCallback(() => {
    if (!('speechSynthesis' in window)) return;

    if (speechState === 'speaking') {
      isPausedRef.current = true;
      stopWatchdog();

      try {
        window.speechSynthesis.pause();
      } catch (e) {
        console.warn('Speech pause error:', e);
      }

      setSpeechState('paused');
    }
  }, [speechState, stopWatchdog]);

  // 8. Resume speech playback
  const resumeSpeech = useCallback(() => {
    if (!('speechSynthesis' in window)) return;

    if (speechState === 'paused' || isPausedRef.current) {
      isPausedRef.current = false;
      isStoppedRef.current = false;
      setSpeechState('speaking');
      startWatchdog();

      try {
        window.speechSynthesis.resume();
      } catch (e) {
        console.warn('Speech resume error:', e);
      }

      // Safeguard: If the browser dropped the utterance during pause,
      // restart seamlessly from the current chunk index
      setTimeout(() => {
        if (!window.speechSynthesis.speaking && chunksRef.current.length > 0) {
          playChunk(currentIndexRef.current, sessionIdRef.current);
        }
      }, 100);
    }
  }, [speechState, startWatchdog, playChunk]);

  // 9. Replay active or specified message from beginning
  const replaySpeech = useCallback(
    (rawText, messageId = null) => {
      speakText(rawText, messageId);
    },
    [speakText]
  );

  // 10. Toggle Voice Mode Enable/Disable
  const toggleVoiceEnabled = useCallback(() => {
    setIsVoiceEnabled((prev) => {
      const nextVal = !prev;
      if (!nextVal) {
        stopSpeech();
      }
      return nextVal;
    });
  }, [stopSpeech]);

  // 11. Update Settings
  const updateVoiceSettings = useCallback((newSettings) => {
    setVoiceSettings((prev) => ({ ...prev, ...newSettings }));
  }, []);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      stopSpeech();
    };
  }, [stopSpeech]);

  return (
    <VoiceContext.Provider
      value={{
        isVoiceEnabled,
        setIsVoiceEnabled,
        toggleVoiceEnabled,
        speechState,
        isSpeaking: speechState === 'speaking',
        isPaused: speechState === 'paused',
        currentSpeakingId,
        availableVoices,
        selectedVoiceURI,
        setSelectedVoiceURI,
        voiceSettings,
        updateVoiceSettings,
        speakText,
        pauseSpeech,
        resumeSpeech,
        stopSpeech,
        replaySpeech,
      }}
    >
      {children}
    </VoiceContext.Provider>
  );
};

export const useVoice = () => useContext(VoiceContext);
