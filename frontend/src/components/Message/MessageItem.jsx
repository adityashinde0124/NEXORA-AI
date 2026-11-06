import React, { useState, useEffect } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { motion } from 'framer-motion';
import { CodeBlock } from './CodeBlock.jsx';
import { useChat } from '../../context/ChatContext.jsx';
import { copyToClipboard, formatFileSize, formatRelativeTime } from '../../utils/formatters.js';
import {
  Copy,
  Check,
  RotateCw,
  ThumbsUp,
  ThumbsDown,
  FileText,
  User,
  Sparkles,
  Volume2,
  VolumeX,
} from 'lucide-react';

export const MessageItem = ({ message, isLastMessage }) => {
  const { isGenerating, regenerateResponse, rateMessage, showToast } = useChat();
  const [copied, setCopied] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);

  const isUser = message.role === 'user';
  const isStreaming = !isUser && isLastMessage && isGenerating;

  // Cleanup speech synthesis if component unmounts
  useEffect(() => {
    return () => {
      if (isSpeaking && window.speechSynthesis) {
        window.speechSynthesis.cancel();
      }
    };
  }, [isSpeaking]);

  const handleCopy = async () => {
    const success = await copyToClipboard(message.content);
    if (success) {
      setCopied(true);
      showToast('Message copied to clipboard', 'success');
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const toggleSpeech = () => {
    if (!('speechSynthesis' in window)) {
      showToast('Text-to-speech is not supported in this browser', 'info');
      return;
    }

    if (isSpeaking) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
      showToast('Audio playback stopped');
    } else {
      window.speechSynthesis.cancel(); // Stop any previous speech
      // Clean markdown tags for spoken audio
      const cleanText = message.content
        .replace(/```[\s\S]*?```/g, 'Code block omitted.')
        .replace(/[#*`_~]/g, '')
        .trim();

      if (!cleanText) return;

      const utterance = new SpeechSynthesisUtterance(cleanText);
      utterance.rate = 1.0;
      utterance.pitch = 1.0;

      utterance.onend = () => setIsSpeaking(false);
      utterance.onerror = () => setIsSpeaking(false);

      window.speechSynthesis.speak(utterance);
      setIsSpeaking(true);
      showToast('Reading response aloud...', 'info');
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease: 'easeOut' }}
      className={`group flex gap-4 w-full py-4 px-2 md:px-4 rounded-2xl transition-colors duration-200 ${
        isUser ? 'justify-end' : 'justify-start hover:bg-white/[0.015]'
      }`}
    >
      {/* AI Emblem (Only for Assistant) */}
      {!isUser && (
        <div className="shrink-0 pt-0.5">
          <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-nexora-violet via-nexora-violetDark to-nexora-cyan flex items-center justify-center shadow-[0_0_15px_rgba(155,109,255,0.35)] p-0.5">
            <div className="w-full h-full bg-nexora-charcoal rounded-[10px] flex items-center justify-center">
              <Sparkles className="w-4 h-4 text-nexora-cyan" />
            </div>
          </div>
        </div>
      )}

      {/* Message Body Content */}
      <div className={`flex flex-col max-w-[88%] md:max-w-[80%] ${isUser ? 'items-end' : 'items-start'}`}>
        {/* User Attachments (if any) */}
        {message.attachments && message.attachments.length > 0 && (
          <div className="flex flex-wrap gap-2 mb-2 justify-end">
            {message.attachments.map((att, idx) => (
              <div
                key={idx}
                className="flex items-center gap-2 p-2 rounded-lg bg-nexora-surface border border-nexora-surfaceBorder text-xs text-nexora-highlight"
              >
                {att.previewUrl ? (
                  <img
                    src={att.previewUrl}
                    alt={att.name}
                    className="w-10 h-10 rounded object-cover border border-white/10"
                  />
                ) : (
                  <FileText className="w-4 h-4 text-nexora-cyan" />
                )}
                <div className="flex flex-col">
                  <span className="font-medium truncate max-w-[140px]">{att.name}</span>
                  <span className="text-[10px] text-nexora-muted">{formatFileSize(att.size)}</span>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Message Bubble / Container */}
        <div
          className={`relative rounded-2xl px-4 py-3.5 leading-relaxed text-sm ${
            isUser
              ? 'bg-gradient-to-r from-nexora-violetDark to-nexora-surface border border-nexora-violet/30 text-white shadow-md rounded-tr-sm'
              : message.isError
              ? 'bg-red-950/30 border border-red-500/30 text-red-200 rounded-tl-sm'
              : 'text-slate-100 bg-transparent rounded-tl-sm w-full'
          }`}
        >
          {isUser ? (
            <p className="whitespace-pre-wrap select-text">{message.content}</p>
          ) : (
            <div className="markdown-content prose prose-invert max-w-none prose-p:my-2 prose-headings:text-white prose-a:text-nexora-cyan prose-strong:text-nexora-highlight">
              <ReactMarkdown
                remarkPlugins={[remarkGfm]}
                components={{
                  code({ node, inline, className, children, ...props }) {
                    const match = /language-(\w+)/.exec(className || '');
                    return !inline && match ? (
                      <CodeBlock
                        language={match[1]}
                        value={String(children).replace(/\n$/, '')}
                        {...props}
                      />
                    ) : (
                      <code
                        className="bg-nexora-surface px-1.5 py-0.5 rounded text-nexora-cyan font-mono text-xs border border-white/5"
                        {...props}
                      >
                        {children}
                      </code>
                    );
                  },
                }}
              >
                {message.content}
              </ReactMarkdown>

              {/* Streaming Cursor */}
              {isStreaming && (
                <span className="inline-block w-2 h-4 ml-1 bg-nexora-cyan animate-pulse align-middle shadow-[0_0_8px_#4DD9FF]" />
              )}
            </div>
          )}
        </div>

        {/* Footer / Actions Bar */}
        <div className="flex items-center gap-3 mt-1.5 px-1 text-[11px] text-nexora-muted select-none">
          {message.timestamp && <span>{formatRelativeTime(message.timestamp)}</span>}

          {!isUser && !isStreaming && message.content && (
            <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
              {/* Copy */}
              <button
                onClick={handleCopy}
                className="p-1 rounded hover:bg-white/5 text-nexora-muted hover:text-white transition"
                title="Copy response"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
              </button>

              {/* Text-to-Speech */}
              <button
                onClick={toggleSpeech}
                className={`p-1 rounded hover:bg-white/5 transition ${
                  isSpeaking ? 'text-nexora-cyan animate-pulse' : 'text-nexora-muted hover:text-white'
                }`}
                title={isSpeaking ? 'Stop reading' : 'Read response aloud'}
              >
                {isSpeaking ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
              </button>

              {/* Regenerate (if last) */}
              {isLastMessage && (
                <button
                  onClick={regenerateResponse}
                  className="p-1 rounded hover:bg-white/5 text-nexora-muted hover:text-white transition"
                  title="Regenerate response"
                >
                  <RotateCw className="w-3.5 h-3.5" />
                </button>
              )}

              {/* Like / Dislike */}
              <button
                onClick={() => rateMessage(message.id, 'like')}
                className={`p-1 rounded hover:bg-white/5 transition ${
                  message.rating === 'like' ? 'text-nexora-cyan' : 'text-nexora-muted hover:text-white'
                }`}
                title="Helpful"
              >
                <ThumbsUp className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={() => rateMessage(message.id, 'dislike')}
                className={`p-1 rounded hover:bg-white/5 transition ${
                  message.rating === 'dislike' ? 'text-red-400' : 'text-nexora-muted hover:text-white'
                }`}
                title="Unhelpful"
              >
                <ThumbsDown className="w-3.5 h-3.5" />
              </button>
            </div>
          )}
        </div>
      </div>

      {/* User Avatar */}
      {isUser && (
        <div className="shrink-0 pt-0.5">
          <div className="w-8 h-8 rounded-xl bg-nexora-surface border border-nexora-surfaceBorder flex items-center justify-center text-nexora-muted">
            <User className="w-4 h-4 text-nexora-violet" />
          </div>
        </div>
      )}
    </motion.div>
  );
};
