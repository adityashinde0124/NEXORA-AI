import React, { useState, useRef, useEffect } from 'react';
import { useChat } from '../../context/ChatContext.jsx';
import { api } from '../../services/api.js';
import { FileUploadPreview } from './FileUploadPreview.jsx';
import { PersonalitySelector } from './PersonalitySelector.jsx';
import { ArrowUp, Paperclip, Square, Loader2, Sparkles, Mic, MicOff } from 'lucide-react';

export const ChatInput = () => {
  const { isGenerating, sendMessage, abortGeneration, addAttachment, showToast } = useChat();
  const [text, setText] = useState('');
  const [isUploading, setIsUploading] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const textareaRef = useRef(null);
  const fileInputRef = useRef(null);
  const recognitionRef = useRef(null);

  // Initialize Speech Recognition if supported
  useEffect(() => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (SpeechRecognition) {
      const recognition = new SpeechRecognition();
      recognition.continuous = true;
      recognition.interimResults = true;
      recognition.lang = 'en-US';

      recognition.onresult = (event) => {
        let transcript = '';
        for (let i = event.resultIndex; i < event.results.length; i++) {
          transcript += event.results[i][0].transcript;
        }
        setText((prev) => (prev ? `${prev} ${transcript}` : transcript));
      };

      recognition.onerror = (event) => {
        console.warn('Speech recognition error:', event.error);
        setIsListening(false);
        showToast(`Voice input: ${event.error}`, 'error');
      };

      recognition.onend = () => {
        setIsListening(false);
      };

      recognitionRef.current = recognition;
    }
  }, [showToast]);

  const toggleVoiceInput = () => {
    if (!recognitionRef.current) {
      showToast('Voice input is not supported in this browser.', 'info');
      return;
    }

    if (isListening) {
      recognitionRef.current.stop();
      setIsListening(false);
      showToast('Voice dictation stopped');
    } else {
      try {
        recognitionRef.current.start();
        setIsListening(true);
        showToast('Listening... Speak into your microphone', 'info');
      } catch (err) {
        console.error(err);
      }
    }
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
    } else if (e.key === 'Escape' && isGenerating) {
      e.preventDefault();
      abortGeneration();
    }
  };

  const handleSubmit = () => {
    if (isGenerating) {
      abortGeneration();
      return;
    }

    if (isListening && recognitionRef.current) {
      recognitionRef.current.stop();
      setIsListening(false);
    }

    if (!text.trim()) return;

    sendMessage(text);
    setText('');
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
    <div className="w-full max-w-4xl mx-auto px-4 pb-4">
      <div className="flex flex-col gap-2">
        {/* Personality Pills Bar */}
        <div className="flex items-center justify-between px-1">
          <PersonalitySelector />
        </div>

        {/* Input Card Container */}
        <div className={`relative rounded-2xl bg-nexora-surface/90 border shadow-[0_8px_32px_rgba(0,0,0,0.4)] backdrop-blur-xl transition-all duration-300 focus-within:shadow-[0_0_25px_rgba(77,217,255,0.18)] ${
          isListening
            ? 'border-red-500/60 ring-2 ring-red-500/20'
            : 'border-nexora-violet/25 focus-within:border-nexora-cyan/50'
        }`}>
          {/* Staged File Attachments Preview */}
          <FileUploadPreview />

          {/* Text Area and Buttons */}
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

            {/* Voice Input Button */}
            <button
              type="button"
              onClick={toggleVoiceInput}
              disabled={isGenerating}
              className={`p-2 rounded-xl transition duration-200 relative ${
                isListening
                  ? 'bg-red-500/20 text-red-400 animate-pulse border border-red-500/30'
                  : 'text-nexora-muted hover:text-nexora-cyan hover:bg-white/5'
              }`}
              title={isListening ? 'Stop listening' : 'Start voice dictation'}
            >
              {isListening ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
              {isListening && (
                <span className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-red-500 rounded-full animate-ping" />
              )}
            </button>

            {/* Expanding Textarea */}
            <textarea
              ref={textareaRef}
              value={text}
              onChange={(e) => setText(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder={
                isListening
                  ? '🎙️ Listening... Speak naturally...'
                  : isGenerating
                  ? 'NEXORA is streaming response... (Click square or Esc to stop)'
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
            NEXORA AI can analyze documents, synthesize code, and brainstorm solutions.
          </span>
          <span className="hidden sm:inline font-mono text-[10px]">Shift + Enter for new line</span>
        </div>
      </div>
    </div>
  );
};
