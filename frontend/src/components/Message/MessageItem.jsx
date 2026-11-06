import React, { useState } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { motion, AnimatePresence } from 'framer-motion';
import { CodeBlock } from './CodeBlock.jsx';
import { AudioWave } from '../Common/AudioWave.jsx';
import { useChat } from '../../context/ChatContext.jsx';
import { useVoice } from '../../context/VoiceContext.jsx';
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
  Play,
  Pause,
  Square,
  Globe,
  ExternalLink,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';

export const MessageItem = ({ message, isLastMessage }) => {
  const { isGenerating, regenerateResponse, rateMessage, showToast } = useChat();
  const {
    speakText,
    pauseSpeech,
    resumeSpeech,
    stopSpeech,
    isSpeaking,
    isPaused,
    currentSpeakingId,
  } = useVoice();

  const [copied, setCopied] = useState(false);
  const [showAllSources, setShowAllSources] = useState(false);

  const isUser = message.role === 'user';
  const isStreaming = !isUser && isLastMessage && isGenerating;
  const isThisMessageSpeaking = currentSpeakingId === message.id && isSpeaking;
  const isThisMessagePaused = currentSpeakingId === message.id && isPaused;

  const handleCopy = async () => {
    const success = await copyToClipboard(message.content);
    if (success) {
      setCopied(true);
      showToast('Message copied to clipboard', 'success');
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleVoicePlay = () => {
    if (isThisMessageSpeaking) {
      pauseSpeech();
    } else if (isThisMessagePaused) {
      resumeSpeech();
    } else {
      speakText(message.content, message.id);
    }
  };

  const handleVoiceStop = () => {
    stopSpeech();
  };

  const handleReplay = () => {
    speakText(message.content, message.id);
  };

  const sources = message.sources || [];
  const visibleSources = showAllSources ? sources : sources.slice(0, 3);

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

          {/* Grounding Sources & Citations Section */}
          {!isUser && sources.length > 0 && (
            <div className="mt-4 pt-3 border-t border-white/10 select-none">
              <div className="flex items-center justify-between mb-2">
                <span className="flex items-center gap-1.5 text-xs font-semibold text-nexora-cyan tracking-wide">
                  <Globe className="w-3.5 h-3.5" />
                  Verified Google Sources ({sources.length})
                </span>

                {sources.length > 3 && (
                  <button
                    onClick={() => setShowAllSources((prev) => !prev)}
                    className="flex items-center gap-1 text-[11px] text-nexora-muted hover:text-white transition"
                  >
                    <span>{showAllSources ? 'Show Less' : `+${sources.length - 3} more`}</span>
                    {showAllSources ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
                  </button>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
                {visibleSources.map((src, index) => (
                  <a
                    key={index}
                    href={src.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group/src flex items-center justify-between p-2 rounded-xl bg-nexora-surface/70 hover:bg-nexora-surface border border-white/5 hover:border-nexora-cyan/30 transition-all text-xs"
                    title={src.title}
                  >
                    <div className="flex items-center gap-2 truncate">
                      <span className="w-4 h-4 rounded-full bg-white/5 flex items-center justify-center font-mono text-[10px] text-nexora-cyan shrink-0">
                        {index + 1}
                      </span>
                      <div className="flex flex-col truncate">
                        <span className="text-slate-200 font-medium truncate group-hover/src:text-nexora-cyan transition-colors">
                          {src.title}
                        </span>
                        <span className="text-[10px] text-nexora-muted truncate font-mono">
                          {src.domain}
                        </span>
                      </div>
                    </div>
                    <ExternalLink className="w-3 h-3 text-nexora-muted group-hover/src:text-white shrink-0 ml-1.5 opacity-60 group-hover/src:opacity-100 transition" />
                  </a>
                ))}
              </div>
            </div>
          )}

          {/* Active Speaking Audio Visualizer Pill */}
          {(isThisMessageSpeaking || isThisMessagePaused) && (
            <div className="flex items-center gap-3 mt-3 px-3 py-1.5 rounded-xl bg-nexora-surface/90 border border-nexora-cyan/30 text-xs w-fit select-none">
              <AudioWave isActive={isThisMessageSpeaking} color="bg-nexora-cyan" size="sm" count={4} />
              <span className="font-medium text-nexora-cyan">
                {isThisMessagePaused ? 'Speech Paused' : 'NEXORA is speaking...'}
              </span>

              {/* In-pill speech controls */}
              <div className="flex items-center gap-1.5 ml-2 border-l border-white/10 pl-2">
                <button
                  onClick={handleVoicePlay}
                  className="p-1 rounded hover:bg-white/10 text-white transition"
                  title={isThisMessageSpeaking ? 'Pause' : 'Resume'}
                >
                  {isThisMessageSpeaking ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                </button>
                <button
                  onClick={handleVoiceStop}
                  className="p-1 rounded hover:bg-white/10 text-red-400 transition"
                  title="Stop Speaking"
                >
                  <Square className="w-3.5 h-3.5 fill-current" />
                </button>
              </div>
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

              {/* Complete Voice Controls (Play / Pause / Stop / Replay) */}
              <button
                onClick={handleVoicePlay}
                className={`p-1 rounded hover:bg-white/5 transition ${
                  isThisMessageSpeaking
                    ? 'text-nexora-cyan'
                    : isThisMessagePaused
                    ? 'text-amber-400'
                    : 'text-nexora-muted hover:text-white'
                }`}
                title={
                  isThisMessageSpeaking
                    ? 'Pause speech'
                    : isThisMessagePaused
                    ? 'Resume speech'
                    : 'Read response aloud'
                }
              >
                {isThisMessageSpeaking ? (
                  <Pause className="w-3.5 h-3.5" />
                ) : isThisMessagePaused ? (
                  <Play className="w-3.5 h-3.5" />
                ) : (
                  <Volume2 className="w-3.5 h-3.5" />
                )}
              </button>

              {/* Stop button when active */}
              {(isThisMessageSpeaking || isThisMessagePaused) && (
                <button
                  onClick={handleVoiceStop}
                  className="p-1 rounded hover:bg-white/5 text-red-400 hover:text-red-300 transition"
                  title="Stop speech"
                >
                  <Square className="w-3.5 h-3.5 fill-current" />
                </button>
              )}

              {/* Replay */}
              <button
                onClick={handleReplay}
                className="p-1 rounded hover:bg-white/5 text-nexora-muted hover:text-white transition"
                title="Replay from beginning"
              >
                <RotateCw className="w-3.5 h-3.5" />
              </button>

              {/* Regenerate (if last message) */}
              {isLastMessage && (
                <button
                  onClick={regenerateResponse}
                  className="p-1 rounded hover:bg-white/5 text-nexora-muted hover:text-white transition"
                  title="Regenerate response"
                >
                  <RotateCw className="w-3.5 h-3.5 text-nexora-cyan" />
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
