import React, { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useChat } from '../../context/ChatContext.jsx';
import { useVoice } from '../../context/VoiceContext.jsx';
import { useSpeechRecognition } from '../../hooks/useSpeechRecognition.js';
import { AIOrb } from '../AIOrb/AIOrb.jsx';
import { AudioWave } from '../Common/AudioWave.jsx';
import {
  X,
  Mic,
  MicOff,
  Square,
  Sparkles,
  Volume2,
  VolumeX,
  Radio,
  ArrowRight,
} from 'lucide-react';

export const VoiceConversationModal = () => {
  const {
    isVoiceConvMode,
    setIsVoiceConvMode,
    sendMessage,
    isGenerating,
    messages,
    showToast,
  } = useChat();

  const {
    isSpeaking,
    isPaused,
    stopSpeech,
    speakText,
    isVoiceEnabled,
    setIsVoiceEnabled,
  } = useVoice();

  const [modeState, setModeState] = useState('idle'); // 'idle' | 'listening' | 'thinking' | 'speaking'
  const [liveTranscript, setLiveTranscript] = useState('');
  const [lastAnswer, setLastAnswer] = useState('');

  const hasSubmittedRef = useRef(false);
  const pendingSpeechMsgIdRef = useRef(null);

  // Speech Recognition Hook
  const {
    isSupported,
    status: speechStatus,
    isListening,
    interimText,
    startListening,
    stopListening,
    cancelListening,
  } = useSpeechRecognition({
    onFinalTranscript: ({ final, interim, isEnd }) => {
      const full = [final, interim].filter(Boolean).join(' ').trim();
      setLiveTranscript(full);

      // Auto-submit when speech naturally ends and we have recognized words
      if (isEnd && full && !hasSubmittedRef.current && !isGenerating && !isSpeaking) {
        handleSendVoicePrompt(full);
      }
    },
    onError: (err) => {
      showToast(err, 'error');
      setModeState('idle');
    },
  });

  // Ensure Voice Output is active when entering Conversation Mode
  useEffect(() => {
    if (isVoiceConvMode && !isVoiceEnabled) {
      setIsVoiceEnabled(true);
    }
  }, [isVoiceConvMode, isVoiceEnabled, setIsVoiceEnabled]);

  // Handle closing modal
  const handleClose = useCallback(() => {
    stopListening();
    cancelListening();
    stopSpeech();
    setIsVoiceConvMode(false);
    setModeState('idle');
    setLiveTranscript('');
    hasSubmittedRef.current = false;
  }, [stopListening, cancelListening, stopSpeech, setIsVoiceConvMode]);

  // Handle submitting voice prompt to NEXORA AI
  const handleSendVoicePrompt = useCallback((promptText) => {
    if (!promptText || !promptText.trim()) return;
    if (hasSubmittedRef.current || isGenerating) return;

    hasSubmittedRef.current = true;
    stopListening();
    setModeState('thinking');
    sendMessage(promptText);
  }, [isGenerating, sendMessage, stopListening]);

  // Synchronize state machine: listening vs thinking vs speaking
  useEffect(() => {
    if (!isVoiceConvMode) return;

    if (isSpeaking) {
      setModeState('speaking');
    } else if (isGenerating) {
      setModeState('thinking');
    } else if (isListening) {
      setModeState('listening');
    } else {
      setModeState('idle');
    }
  }, [isVoiceConvMode, isSpeaking, isGenerating, isListening]);

  // Track latest AI response for speech feedback
  useEffect(() => {
    if (!isVoiceConvMode) return;

    if (messages.length > 0) {
      const lastMsg = messages[messages.length - 1];
      if (lastMsg.role === 'model' && lastMsg.content) {
        setLastAnswer(lastMsg.content);

        // When generation finishes, reset submission flag
        if (!isGenerating && hasSubmittedRef.current) {
          hasSubmittedRef.current = false;
        }
      }
    }
  }, [isVoiceConvMode, messages, isGenerating]);

  // Trigger microphone listening
  const handleStartSpeaking = () => {
    if (!isSupported) {
      showToast('Speech recognition is not supported in this browser.', 'error');
      return;
    }

    // Never record while AI is speaking (echo loop prevention)
    if (isSpeaking) {
      stopSpeech();
    }

    hasSubmittedRef.current = false;
    setLiveTranscript('');
    startListening();
  };

  const handleStopSpeakingAndSend = () => {
    if (isListening) {
      stopListening();
      if (liveTranscript.trim()) {
        handleSendVoicePrompt(liveTranscript.trim());
      }
    }
  };

  // Keyboard Escape
  useEffect(() => {
    if (!isVoiceConvMode) return;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        handleClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isVoiceConvMode, handleClose]);

  if (!isVoiceConvMode) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        {/* Deep cinematic backdrop */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={handleClose}
          className="fixed inset-0 bg-nexora-black/90 backdrop-blur-2xl"
        />

        {/* Modal Content */}
        <motion.div
          initial={{ opacity: 0, scale: 0.9, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.9, y: 20 }}
          transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
          className="relative w-full max-w-2xl rounded-3xl bg-gradient-to-b from-nexora-charcoal/95 to-nexora-surface/95 border border-nexora-cyan/30 shadow-[0_20px_70px_rgba(0,0,0,0.9)] p-6 md:p-8 z-10 flex flex-col items-center text-center overflow-hidden"
        >
          {/* Close button */}
          <button
            onClick={handleClose}
            className="absolute top-4 right-4 p-2 rounded-xl text-nexora-muted hover:text-white hover:bg-white/5 transition"
            title="Exit Voice Conversation Mode (Esc)"
          >
            <X className="w-5 h-5" />
          </button>

          {/* Mode Pill Header */}
          <div className="flex items-center gap-2 px-3 py-1 rounded-full bg-nexora-cyan/10 border border-nexora-cyan/30 text-xs font-semibold text-nexora-cyan mb-6">
            <Radio className="w-3.5 h-3.5 animate-pulse" />
            <span>NEXORA Voice Conversation Mode</span>
          </div>

          {/* Holographic AI Neural Orb */}
          <div className="my-2 relative flex items-center justify-center">
            <AIOrb size={210} />
          </div>

          {/* State Text & Waveform */}
          <div className="mt-4 mb-6 flex flex-col items-center">
            <div className="flex items-center gap-2.5 mb-2">
              <AudioWave
                isActive={modeState === 'listening' || modeState === 'speaking'}
                color={modeState === 'listening' ? 'bg-red-400' : 'bg-nexora-cyan'}
                count={6}
                size="md"
              />
              <h3 className="font-display font-bold text-lg md:text-xl text-white">
                {modeState === 'listening'
                  ? 'Listening to you...'
                  : modeState === 'thinking'
                  ? 'Synthesizing response...'
                  : modeState === 'speaking'
                  ? 'NEXORA is speaking...'
                  : 'Ready — tap to speak'}
              </h3>
            </div>

            <p className="text-xs text-nexora-muted max-w-md">
              {modeState === 'listening'
                ? 'Speak naturally. When you finish speaking, your prompt will be processed automatically.'
                : modeState === 'speaking'
                ? 'NEXORA is reading the response. Click Stop to interrupt at any time.'
                : modeState === 'thinking'
                ? 'Generating answer with Google Gemini intelligence...'
                : 'Natural hands-free voice dialogue with automatic turn-taking.'}
            </p>
          </div>

          {/* Live Transcript / Response Preview Card */}
          <div className="w-full min-h-[90px] max-h-48 overflow-y-auto p-4 rounded-2xl bg-black/40 border border-white/5 text-xs text-left mb-6">
            {modeState === 'listening' ? (
              <div>
                <span className="text-[10px] font-mono font-semibold uppercase tracking-wider text-red-400 block mb-1">
                  Live Transcription:
                </span>
                <p className="text-white text-sm leading-relaxed">
                  {liveTranscript || (
                    <span className="text-nexora-muted italic">Speak your question...</span>
                  )}
                </p>
              </div>
            ) : modeState === 'speaking' || lastAnswer ? (
              <div>
                <span className="text-[10px] font-mono font-semibold uppercase tracking-wider text-nexora-cyan block mb-1">
                  NEXORA Response:
                </span>
                <p className="text-slate-200 line-clamp-4 leading-relaxed">
                  {lastAnswer}
                </p>
              </div>
            ) : (
              <p className="text-nexora-muted italic text-center py-4">
                "Ask me about technical architecture, brainstorming, or current news..."
              </p>
            )}
          </div>

          {/* Push-to-Talk and Control Buttons */}
          <div className="flex items-center gap-3">
            {modeState === 'speaking' ? (
              <button
                onClick={stopSpeech}
                className="flex items-center gap-2 px-6 py-3 rounded-2xl bg-red-500/20 hover:bg-red-500/30 text-red-300 border border-red-500/40 text-sm font-semibold transition active:scale-95 shadow-lg"
              >
                <Square className="w-4 h-4 fill-current" />
                <span>Stop Speaking</span>
              </button>
            ) : modeState === 'listening' ? (
              <button
                onClick={handleStopSpeakingAndSend}
                className="flex items-center gap-2 px-6 py-3 rounded-2xl bg-red-500 hover:bg-red-600 text-white text-sm font-semibold transition active:scale-95 shadow-[0_0_20px_rgba(239,68,68,0.5)]"
              >
                <Square className="w-4 h-4 fill-current" />
                <span>Finish & Send</span>
              </button>
            ) : (
              <button
                onClick={handleStartSpeaking}
                disabled={isGenerating}
                className="flex items-center gap-2.5 px-7 py-3 rounded-2xl bg-gradient-to-r from-nexora-violet via-nexora-violetDark to-nexora-cyan text-white text-sm font-semibold hover:brightness-110 transition active:scale-95 shadow-[0_0_25px_rgba(155,109,255,0.4)] disabled:opacity-40"
              >
                <Mic className="w-4 h-4 stroke-[2.5]" />
                <span>Start Speaking</span>
              </button>
            )}

            {/* Exit Mode */}
            <button
              onClick={handleClose}
              className="px-4 py-3 rounded-2xl bg-white/5 hover:bg-white/10 text-nexora-muted hover:text-white border border-white/5 text-xs font-medium transition"
            >
              Exit Voice Mode
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};

