import React, { createContext, useContext, useState, useEffect, useRef, useCallback } from 'react';

const VoiceContext = createContext();

// Clean Markdown and code blocks for crystal-clear natural speech synthesis
export const sanitizeForSpeech = (markdown = '') => {
  if (!markdown) return '';

  return markdown
    // Replace fenced code blocks with a clean announcement
    .replace(/```[\w]*\n([\s\S]*?)```/g, ' A code snippet is provided in the message. ')
    // Replace inline code with text
    .replace(/`([^`]+)`/g, '$1')
    // Remove Markdown links, keep text: [Title](url) -> Title
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    // Remove raw URLs
    .replace(/https?:\/\/[^\s)]+/g, '')
    // Remove markdown headers
    .replace(/#{1,6}\s+/g, '')
    // Remove bold and italic markers
    .replace(/[*_]{1,3}([^*_]+)[*_]{1,3}/g, '$1')
    // Remove blockquotes
    .replace(/^>\s+/gm, '')
    // Remove horizontal rules
    .replace(/^[-*_]{3,}\s*$/gm, '')
    // Remove bullet symbols
    .replace(/^[\s]*[-*+]\s+/gm, '')
    // Remove numbered lists symbols
    .replace(/^[\s]*\d+\.\s+/gm, '')
    // Collapse multiple whitespaces and newlines
    .replace(/\n+/g, '. ')
    .replace(/\s+/g, ' ')
    .trim();
};

// Split long text into natural sentence-based utterance chunks
export const splitIntoSentences = (text, maxChars = 200) => {
  if (!text) return [];

  // Match sentences ending in punctuation
  const rawSentences = text.match(/[^.!?]+[.!?]+(\s+|$)|[^.!?]+$/g) || [text];
  const chunks = [];
  let currentChunk = '';

  for (const sentence of rawSentences) {
    const trimmed = sentence.trim();
    if (!trimmed) continue;

    if ((currentChunk + ' ' + trimmed).length <= maxChars) {
      currentChunk += (currentChunk ? ' ' : '') + trimmed;
    } else {
      if (currentChunk) chunks.push(currentChunk);
      currentChunk = trimmed;
    }
  }

  if (currentChunk) chunks.push(currentChunk);
  return chunks;
};

export const VoiceProvider = ({ children }) => {
  // Persisted Voice State
  const [isVoiceEnabled, setIsVoiceEnabled] = useState(() => {
    return localStorage.getItem('nexora_voice_enabled') === 'true';
  });

  const [speechState, setSpeechState] = useState('idle'); // 'idle' | 'speaking' | 'paused' | 'stopped'
  const [currentSpeakingId, setCurrentSpeakingId] = useState(null);
  const [availableVoices, setAvailableVoices] = useState([]);
  const [selectedVoiceURI, setSelectedVoiceURI] = useState(() => {
    return localStorage.getItem('nexora_selected_voice') || '';
  });

  // Settings
  const [voiceSettings, setVoiceSettings] = useState(() => {
    const saved = localStorage.getItem('nexora_voice_settings');
    if (saved) {
      try { return JSON.parse(saved); } catch (e) {}
    }
    return {
      rate: 1.0,
      pitch: 1.0,
      volume: 1.0,
      autoSpeak: true,
      language: 'en-US',
    };
  });

  const queueRef = useRef([]);
  const activeUtteranceRef = useRef(null);
  const isCancelledRef = useRef(false);

  // Sync to localStorage
  useEffect(() => {
    localStorage.setItem('nexora_voice_enabled', String(isVoiceEnabled));
  }, [isVoiceEnabled]);

  useEffect(() => {
    localStorage.setItem('nexora_voice_settings', JSON.stringify(voiceSettings));
  }, [voiceSettings]);

  useEffect(() => {
    if (selectedVoiceURI) {
      localStorage.setItem('nexora_selected_voice', selectedVoiceURI);
    }
  }, [selectedVoiceURI]);

  // Load available system voices
  useEffect(() => {
    if (!('speechSynthesis' in window)) return;

    const loadVoices = () => {
      const voices = window.speechSynthesis.getVoices();
      if (voices && voices.length > 0) {
        setAvailableVoices(voices);
        // Default to a high-quality English voice if not selected
        if (!selectedVoiceURI) {
          const defaultVoice =
            voices.find((v) => v.lang.startsWith('en') && (v.name.includes('Natural') || v.name.includes('Google') || v.name.includes('Siri') || v.name.includes('Samantha'))) ||
            voices.find((v) => v.lang.startsWith('en')) ||
            voices[0];
          if (defaultVoice) {
            setSelectedVoiceURI(defaultVoice.voiceURI);
          }
        }
      }
    };

    loadVoices();
    window.speechSynthesis.onvoiceschanged = loadVoices;

    return () => {
      if ('speechSynthesis' in window) {
        window.speechSynthesis.onvoiceschanged = null;
      }
    };
  }, [selectedVoiceURI]);

  // Stop all speech immediately
  const stopSpeech = useCallback(() => {
    isCancelledRef.current = true;
    queueRef.current = [];
    activeUtteranceRef.current = null;

    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }

    setSpeechState('stopped');
    setCurrentSpeakingId(null);

    setTimeout(() => {
      setSpeechState('idle');
    }, 200);
  }, []);

  // Pause speech
  const pauseSpeech = useCallback(() => {
    if ('speechSynthesis' in window && speechState === 'speaking') {
      window.speechSynthesis.pause();
      setSpeechState('paused');
    }
  }, [speechState]);

  // Resume speech
  const resumeSpeech = useCallback(() => {
    if ('speechSynthesis' in window && speechState === 'paused') {
      window.speechSynthesis.resume();
      setSpeechState('speaking');
    }
  }, [speechState]);

  // Play next utterance in queue
  const playNextInQueue = useCallback(() => {
    if (isCancelledRef.current || queueRef.current.length === 0) {
      setSpeechState('idle');
      setCurrentSpeakingId(null);
      activeUtteranceRef.current = null;
      return;
    }

    const nextSentence = queueRef.current.shift();
    const utterance = new SpeechSynthesisUtterance(nextSentence);
    activeUtteranceRef.current = utterance;

    // Apply voice
    if (availableVoices.length > 0 && selectedVoiceURI) {
      const matched = availableVoices.find((v) => v.voiceURI === selectedVoiceURI);
      if (matched) utterance.voice = matched;
    }

    // Apply settings
    utterance.rate = voiceSettings.rate;
    utterance.pitch = voiceSettings.pitch;
    utterance.volume = voiceSettings.volume;

    utterance.onstart = () => {
      if (!isCancelledRef.current) {
        setSpeechState('speaking');
      }
    };

    utterance.onend = () => {
      if (!isCancelledRef.current) {
        playNextInQueue();
      }
    };

    utterance.onerror = (e) => {
      console.warn('SpeechSynthesisUtterance error:', e.error);
      if (e.error !== 'interrupted' && e.error !== 'canceled') {
        playNextInQueue();
      } else {
        setSpeechState('idle');
        setCurrentSpeakingId(null);
      }
    };

    window.speechSynthesis.speak(utterance);
  }, [availableVoices, selectedVoiceURI, voiceSettings]);

  // Speak text with ID
  const speakText = useCallback(
    (rawText, messageId = null) => {
      if (!('speechSynthesis' in window)) return;
      if (!rawText || !rawText.trim()) return;

      // Stop any active speech first
      stopSpeech();

      const cleanText = sanitizeForSpeech(rawText);
      if (!cleanText) return;

      const sentenceChunks = splitIntoSentences(cleanText);
      if (sentenceChunks.length === 0) return;

      isCancelledRef.current = false;
      queueRef.current = sentenceChunks;
      setCurrentSpeakingId(messageId);
      setSpeechState('speaking');

      playNextInQueue();
    },
    [stopSpeech, playNextInQueue]
  );

  // Toggle Voice Mode Enable/Disable
  const toggleVoiceEnabled = useCallback(() => {
    setIsVoiceEnabled((prev) => {
      const nextVal = !prev;
      if (!nextVal) {
        stopSpeech();
      }
      return nextVal;
    });
  }, [stopSpeech]);

  // Update Settings
  const updateVoiceSettings = useCallback((newSettings) => {
    setVoiceSettings((prev) => ({ ...prev, ...newSettings }));
  }, []);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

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
      }}
    >
      {children}
    </VoiceContext.Provider>
  );
};

export const useVoice = () => useContext(VoiceContext);

