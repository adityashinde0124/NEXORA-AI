import React, { useState, useRef, useEffect, useCallback } from 'react';
import { useChat } from '../../context/ChatContext.jsx';
import { useVoice } from '../../context/VoiceContext.jsx';
import { useSpeechRecognition } from '../../hooks/useSpeechRecognition.js';
import { api } from '../../services/api.js';
import { FileUploadPreview } from './FileUploadPreview.jsx';
import { PersonalitySelector } from './PersonalitySelector.jsx';
import { AudioWave } from '../Common/AudioWave.jsx';
import {
  ArrowUp,
  Paperclip,
  Square,
  Loader2,
  Sparkles,
  Mic,
  MicOff,
  Globe,
  Volume2,
  VolumeX,
  X,
  Radio,
} from 'lucide-react';

const RECOGNITION_LANGUAGES = [
  { code: 'en-US', label: 'English (US)' },
  { code: 'hi-IN', label: 'Hindi (हिंदी)' },
  { code: 'es-ES', label: 'Spanish' },
  { code: 'fr-FR', label: 'French' },
  { code: 'de-DE', label: 'German' },
];

export const ChatInput = () => {
  const {
    isGenerating,
    sendMessage,
    abortGeneration,
    addAttachment,
    showToast,
    isWebSearchEnabled,
    setIsWebSearchEnabled,
    searchStatus,
    setIsVoiceConvMode,
  } = useChat();

  const { isVoiceEnabled, toggleVoiceEnabled, stopSpeech } = useVoice();

  const [text, setText] = useState('');
  const [isUploading, setIsUploading] = useState(false);
  const [showLangMenu, setShowLangMenu] = useState(false);

  const textareaRef = useRef(null);
  const fileInputRef = useRef(null);
  const baseTextRef = useRef('');

  // Speech Recognition Hook
  const {
    isSupported,
    status: speechStatus,
    isListening,
    interimText,
    selectedLanguage,
    setSelectedLanguage,
    startListening,
    stopListening,
    cancelListening,
  } = useSpeechRecognition({
    onFinalTranscript: ({ final, interim, isEnd }) => {
      const base = baseTextRef.current ? baseTextRef.current.trim() : '';
      const combined = [base, final, interim].filter(Boolean).join(' ').trim();
      setText(combined);

      if (isEnd) {
        baseTextRef.current = combined;
      }
    },
    onError: (err) => {
      showToast(err, 'error');
    },
  });

  // Toggle Push-To-Talk Mic
  const handleMicClick = () => {
    if (!isSupported) {
      showToast('Speech recognition is not supported in this browser.', 'info');
      return;
    }

    if (isListening) {
      stopListening();
    } else {
      // Stop any AI audio when user begins speaking
      stopSpeech();
      baseTextRef.current = text;
      startListening({ language: selectedLanguage });
    }
  };

  // Handle Cancel Recording
  const handleCancelRecording = () => {
    cancelListening();
    setText(baseTextRef.current);
    showToast('Voice recording cancelled');
  };

  // Auto-resize textarea
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 180)}px`;
    }
  }, [text]);

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    } else if (e.key === 'Escape') {
      if (isListening) {
        cancelListening();
      } else if (isGenerating) {
        abortGeneration();
      }
    }
  };

  const handleSubmit = () => {
    if (isListening) {
      stopListening();
    }

    if (isGenerating) {
      abortGeneration();
      return;
    }

    if (!text.trim()) return;

    sendMessage(text);
    setText('');
    baseTextRef.current = '';
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
    }
  };

  const handleFileChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    try {
      const res = await api.uploadFile(file);
      if (res.success && res.data) {
        addAttachment(res.data);
        showToast(`Attached: ${res.data.name}`, 'success');
      } else {
        showToast(res.error || 'File upload failed', 'error');
      }
    } catch (err) {
      showToast('Network error uploading file', 'error');
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  return (
    <div className="w-full max-w-4xl mx-auto px-4 pb-4 select-none">
      <div className="flex flex-col gap-2">
        {/* Top Control Bar: Personality & Modes */}
        <div className="flex items-center justify-between gap-2 px-1 flex-wrap">
          <PersonalitySelector />

          {/* Quick Feature Toggles: Web Grounding & Voice Output */}
          <div className="flex items-center gap-1.5 ml-auto">
            {/* Live Web Search Toggle */}
            <button
              onClick={() => {
                setIsWebSearchEnabled((prev) => !prev);
                showToast(
                  !isWebSearchEnabled
                    ? 'Google Web Grounding: ON'
                    : 'Google Web Grounding: OFF'
                );
              }}
              className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium transition-all duration-200 ${
                isWebSearchEnabled
                  ? 'bg-nexora-cyan/15 text-nexora-cyan border border-nexora-cyan/40 shadow-[0_0_12px_rgba(77,217,255,0.25)]'
                  : 'bg-white/[0.03] hover:bg-white/[0.06] text-nexora-muted border border-white/5 hover:text-white'
              }`}
              title="Toggle Google Search live internet grounding"
            >
              <Globe className={`w-3.5 h-3.5 ${isWebSearchEnabled ? 'animate-spin-slow' : ''}`} />
              <span className="hidden sm:inline">Web Search</span>
            </button>

            {/* AI Voice Output Toggle */}
            <button
              onClick={() => {
                toggleVoiceEnabled();
                showToast(
                  !isVoiceEnabled
                    ? 'AI Voice Output: Enabled'
                    : 'AI Voice Output: Muted'
                );
              }}
              className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium transition-all duration-200 ${
                isVoiceEnabled
                  ? 'bg-nexora-violet/20 text-nexora-violet border border-nexora-violet/40 shadow-[0_0_12px_rgba(155,109,255,0.25)]'
                  : 'bg-white/[0.03] hover:bg-white/[0.06] text-nexora-muted border border-white/5 hover:text-white'
              }`}
              title="Toggle automatic AI voice responses"
            >
              {isVoiceEnabled ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
              <span className="hidden sm:inline">Voice</span>
            </button>

            {/* Voice Conversation Mode Button */}
            <button
              onClick={() => setIsVoiceConvMode(true)}
              className="flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-gradient-to-r from-nexora-violet/20 to-nexora-cyan/20 border border-nexora-cyan/30 text-white hover:border-nexora-cyan/60 transition shadow-sm"
              title="Launch Hands-Free Voice Conversation Mode"
            >
              <Radio className="w-3.5 h-3.5 text-nexora-cyan animate-pulse" />
              <span className="hidden sm:inline">Hands-Free</span>
            </button>
          </div>
        </div>

        {/* Live Search Status Pill if search grounding is active */}
        {searchStatus && (
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-nexora-cyan/10 border border-nexora-cyan/30 text-xs text-nexora-cyan backdrop-blur-md animate-pulse">
            <Globe className="w-4 h-4 animate-spin-slow" />
            <span>{searchStatus.message || 'Searching Google for verified information...'}</span>
          </div>
        )}

        {/* Live Listening Banner if Microphone is Active */}
        {isListening && (
          <div className="flex items-center justify-between px-3.5 py-2 rounded-xl bg-red-950/40 border border-red-500/30 text-xs text-red-200 backdrop-blur-md">
            <div className="flex items-center gap-2.5">
              <AudioWave isActive={true} color="bg-red-400" size="sm" count={4} />
              <span className="font-medium">
                Listening ({RECOGNITION_LANGUAGES.find((l) => l.code === selectedLanguage)?.label})...
              </span>
              {interimText && (
                <span className="italic text-red-300 truncate max-w-xs md:max-w-md">
                  "{interimText}"
                </span>
              )}
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={handleCancelRecording}
                className="flex items-center gap-1 px-2 py-0.5 rounded-md bg-white/10 hover:bg-white/20 text-[11px] text-white transition"
              >
                <X className="w-3 h-3" />
                <span>Cancel</span>
              </button>
              <button
                onClick={stopListening}
                className="flex items-center gap-1 px-2.5 py-0.5 rounded-md bg-red-500 hover:bg-red-600 text-[11px] font-semibold text-white transition shadow-sm"
              >
                <span>Done</span>
              </button>
            </div>
          </div>
        )}

        {/* Main Input Card Container */}
        <div
          className={`relative rounded-2xl bg-nexora-surface/90 border shadow-[0_8px_32px_rgba(0,0,0,0.4)] backdrop-blur-xl transition-all duration-300 focus-within:shadow-[0_0_25px_rgba(77,217,255,0.18)] ${
            isListening
              ? 'border-red-500/60 ring-2 ring-red-500/20'
              : 'border-nexora-violet/25 focus-within:border-nexora-cyan/50'
          }`}
        >
          {/* Staged File Attachments Preview */}
          <FileUploadPreview />

          {/* Text Area and Action Buttons */}
          <div className="flex items-end gap-2 p-3">
            {/* Attachment Button */}
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileChange}
              accept=".pdf,.txt,.md,.csv,.json,.png,.jpg,.jpeg,.webp"
              className="hidden"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              disabled={isUploading || isGenerating}
              className="p-2 rounded-xl text-nexora-muted hover:text-nexora-cyan hover:bg-white/5 transition duration-200 disabled:opacity-40"
              title="Attach document or image (PDF, TXT, PNG, JPG)"
            >
              {isUploading ? (
                <Loader2 className="w-5 h-5 animate-spin text-nexora-cyan" />
              ) : (
                <Paperclip className="w-5 h-5" />
              )}
            </button>

            {/* Microphone Button with Push-To-Talk */}
            <div className="relative">
              <button
                type="button"
                onClick={handleMicClick}
                disabled={isGenerating}
                className={`p-2 rounded-xl transition duration-200 relative ${
                  isListening
                    ? 'bg-red-500/25 text-red-400 border border-red-500/50 shadow-[0_0_15px_rgba(239,68,68,0.4)]'
                    : 'text-nexora-muted hover:text-nexora-cyan hover:bg-white/5'
                }`}
                title={isListening ? 'Click to stop listening' : 'Speak into microphone'}
              >
                {isListening ? (
                  <MicOff className="w-5 h-5 animate-pulse" />
                ) : (
                  <Mic className="w-5 h-5" />
                )}
                {isListening && (
                  <span className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-red-500 rounded-full animate-ping" />
                )}
              </button>

              {/* Language Selector Popover Trigger */}
              <button
                type="button"
                onClick={() => setShowLangMenu((prev) => !prev)}
                className="absolute -bottom-2.5 left-1/2 -translate-x-1/2 text-[9px] font-mono text-nexora-muted/70 hover:text-nexora-cyan transition"
                title="Change microphone language"
              >
                {selectedLanguage.split('-')[0].toUpperCase()}
              </button>

              {/* Language Selection Menu */}
              {showLangMenu && (
                <div className="absolute left-0 bottom-10 w-36 rounded-xl bg-nexora-charcoal border border-white/10 shadow-2xl py-1 z-50 text-xs">
                  {RECOGNITION_LANGUAGES.map((lang) => (
                    <button
                      key={lang.code}
                      onClick={() => {
                        setSelectedLanguage(lang.code);
                        setShowLangMenu(false);
                        showToast(`Microphone: ${lang.label}`);
                      }}
                      className={`w-full text-left px-3 py-1.5 transition ${
                        selectedLanguage === lang.code
                          ? 'text-nexora-cyan font-semibold bg-white/5'
                          : 'text-nexora-muted hover:text-white hover:bg-white/5'
                      }`}
                    >
                      {lang.label}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Expanding Textarea */}
            <textarea
              ref={textareaRef}
              value={text}
              onChange={(e) => {
                setText(e.target.value);
                baseTextRef.current = e.target.value;
              }}
              onKeyDown={handleKeyDown}
              placeholder={
                isListening
                  ? '🎙️ Listening... Speak naturally (click Done when finished)...'
                  : isGenerating
                  ? 'NEXORA is streaming response... (Click square or Esc to stop)'
                  : isWebSearchEnabled
                  ? 'Ask NEXORA anything with live Google Search grounding...'
                  : 'Ask NEXORA anything, explore ideas, or paste code... (Enter to send)'
              }
              rows={1}
              className="flex-1 max-h-44 bg-transparent resize-none text-sm text-white placeholder-nexora-muted focus:outline-none py-1.5 px-2 leading-relaxed font-sans"
            />

            {/* Action Button: Send or Stop */}
            <button
              type="button"
              onClick={handleSubmit}
              disabled={!isGenerating && !text.trim()}
              className={`p-2.5 rounded-xl transition-all duration-200 flex items-center justify-center shrink-0 ${
                isGenerating
                  ? 'bg-red-500/20 text-red-400 hover:bg-red-500/30 border border-red-500/40 active:scale-95'
                  : text.trim()
                  ? 'bg-gradient-to-tr from-nexora-violet to-nexora-cyan text-white shadow-[0_0_15px_rgba(77,217,255,0.4)] hover:brightness-110 active:scale-95'
                  : 'bg-white/5 text-nexora-muted/40 cursor-not-allowed'
              }`}
              title={isGenerating ? 'Stop generation' : 'Send message'}
            >
              {isGenerating ? (
                <Square className="w-4 h-4 fill-current" />
              ) : (
                <ArrowUp className="w-4 h-4 stroke-[2.5]" />
              )}
            </button>
          </div>
        </div>

        {/* Minimal Sub-caption */}
        <div className="flex items-center justify-between px-2 text-[11px] text-nexora-muted/70">
          <span className="flex items-center gap-1.5">
            <Sparkles className="w-3 h-3 text-nexora-cyan/70" />
            {isWebSearchEnabled
              ? 'Web Grounding Active: Current sources will be cited beneath the response.'
              : 'NEXORA AI can analyze documents, synthesize code, and brainstorm solutions.'}
          </span>
          <span className="hidden sm:inline font-mono text-[10px]">Shift + Enter for new line</span>
        </div>
      </div>
    </div>
  );
};
