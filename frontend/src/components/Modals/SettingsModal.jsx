import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useChat } from '../../context/ChatContext.jsx';
import { useTheme } from '../../context/ThemeContext.jsx';
import {
  X,
  Sparkles,
  Sliders,
  Cpu,
  Database,
  Trash2,
  CheckCircle2,
  AlertCircle,
  Palette,
  Shield,
  Info,
} from 'lucide-react';

export const SettingsModal = () => {
  const {
    isSettingsOpen,
    setIsSettingsOpen,
    clearAllHistory,
    systemHealth,
    showToast,
  } = useChat();

  const { accentColor, setAccentColor, reducedMotion, setReducedMotion } = useTheme();

  if (!isSettingsOpen) return null;

  const handleClearHistory = () => {
    if (window.confirm('Are you sure you want to delete all conversation history? This cannot be undone.')) {
      clearAllHistory();
      setIsSettingsOpen(false);
    }
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        {/* Backdrop */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={() => setIsSettingsOpen(false)}
          className="fixed inset-0 bg-black/70 backdrop-blur-md"
        />

        {/* Modal Window */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 15 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 15 }}
          transition={{ duration: 0.25 }}
          className="relative w-full max-w-lg rounded-2xl bg-nexora-charcoal border border-nexora-violet/30 shadow-[0_20px_60px_rgba(0,0,0,0.8)] overflow-hidden z-10 flex flex-col max-h-[90vh]"
        >
          {/* Header */}
          <div className="flex items-center justify-between p-5 border-b border-white/5 bg-nexora-surface/50">
            <div className="flex items-center gap-2.5">
              <div className="p-2 rounded-xl bg-nexora-violet/10 border border-nexora-violet/30 text-nexora-cyan">
                <Sliders className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-display font-bold text-white text-base">Settings & System</h3>
                <p className="text-xs text-nexora-muted">Preferences, model telemetry, and data</p>
              </div>
            </div>
            <button
              onClick={() => setIsSettingsOpen(false)}
              className="p-1.5 rounded-lg text-nexora-muted hover:text-white hover:bg-white/5 transition"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Modal Body */}
          <div className="p-6 space-y-6 overflow-y-auto">
            {/* 1. AI Model Telemetry */}
            <div className="space-y-3">
              <span className="text-xs font-semibold text-nexora-muted uppercase tracking-wider flex items-center gap-1.5">
                <Cpu className="w-4 h-4 text-nexora-cyan" />
                Intelligence Engine
              </span>

              <div className="p-4 rounded-xl bg-nexora-surface/70 border border-white/5 space-y-2.5 text-xs">
                <div className="flex justify-between items-center">
                  <span className="text-nexora-muted">Active Model</span>
                  <span className="font-mono text-white bg-white/5 px-2 py-0.5 rounded border border-white/5">
                    {systemHealth?.gemini?.model || 'gemini-2.5-flash'}
                  </span>
                </div>

                <div className="flex justify-between items-center">
                  <span className="text-nexora-muted">Gemini API Status</span>
                  {systemHealth?.gemini?.isConfigured ? (
                    <span className="flex items-center gap-1 text-emerald-400 font-medium">
                      <CheckCircle2 className="w-3.5 h-3.5" /> Live & Connected
                    </span>
                  ) : (
                    <span className="flex items-center gap-1 text-amber-400 font-medium">
                      <AlertCircle className="w-3.5 h-3.5" /> Awaiting GEMINI_API_KEY
                    </span>
                  )}
                </div>

                <div className="flex justify-between items-center">
                  <span className="text-nexora-muted">Streaming Protocol</span>
                  <span className="text-nexora-cyan font-mono">Server-Sent Events (SSE)</span>
                </div>
              </div>
            </div>

            {/* 2. Persistence / Database Telemetry */}
            <div className="space-y-3">
              <span className="text-xs font-semibold text-nexora-muted uppercase tracking-wider flex items-center gap-1.5">
                <Database className="w-4 h-4 text-nexora-violet" />
                Data Persistence
              </span>

              <div className="p-4 rounded-xl bg-nexora-surface/70 border border-white/5 space-y-2.5 text-xs">
                <div className="flex justify-between items-center">
                  <span className="text-nexora-muted">Storage Layer</span>
                  <span className="font-medium text-white">
                    {systemHealth?.database?.connected ? 'MongoDB Atlas / Local' : 'In-Memory Guest Session'}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-nexora-muted">Connection State</span>
                  <span className={`font-mono ${systemHealth?.database?.connected ? 'text-emerald-400' : 'text-amber-400'}`}>
                    {systemHealth?.database?.connected ? 'Connected' : 'Standalone Memory Fallback'}
                  </span>
                </div>
              </div>
            </div>

            {/* 3. Visual & Motion Preferences */}
            <div className="space-y-3">
              <span className="text-xs font-semibold text-nexora-muted uppercase tracking-wider flex items-center gap-1.5">
                <Palette className="w-4 h-4 text-pink-400" />
                Visual & Motion
              </span>

              <div className="p-4 rounded-xl bg-nexora-surface/70 border border-white/5 space-y-3 text-xs">
                <div className="flex justify-between items-center">
                  <div>
                    <span className="text-white font-medium block">Reduced Motion</span>
                    <span className="text-[11px] text-nexora-muted">
                      Disable canvas particles and dynamic parallax
                    </span>
                  </div>
                  <input
                    type="checkbox"
                    checked={reducedMotion}
                    onChange={(e) => setReducedMotion(e.target.checked)}
                    className="w-4 h-4 accent-nexora-cyan rounded cursor-pointer"
                  />
                </div>
              </div>
            </div>

            {/* 4. Danger Zone */}
            <div className="space-y-3 pt-2">
              <span className="text-xs font-semibold text-red-400 uppercase tracking-wider flex items-center gap-1.5">
                <Trash2 className="w-4 h-4 text-red-400" />
                Conversation Management
              </span>

              <div className="p-4 rounded-xl bg-red-950/20 border border-red-500/20 flex items-center justify-between">
                <div>
                  <h4 className="text-xs font-semibold text-red-200">Clear All Chat History</h4>
                  <p className="text-[11px] text-nexora-muted">Permanently delete all sessions for your device</p>
                </div>
                <button
                  onClick={handleClearHistory}
                  className="px-3 py-1.5 rounded-lg bg-red-500/20 hover:bg-red-500/30 text-red-300 text-xs font-medium border border-red-500/30 transition active:scale-95"
                >
                  Clear All
                </button>
              </div>
            </div>

            {/* 5. About NEXORA AI */}
            <div className="pt-2 text-center border-t border-white/5 text-[11px] text-nexora-muted space-y-1">
              <p className="font-semibold text-white">NEXORA AI</p>
              <p className="italic">"Beyond Answers. Into Intelligence."</p>
              <p className="text-[10px] text-nexora-muted/60">Engineered with React 18, Google Gemini API & Node.js</p>
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};

