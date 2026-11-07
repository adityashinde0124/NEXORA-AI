import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Command, Keyboard } from 'lucide-react';

export const ShortcutsModal = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  const SHORTCUTS = [
    { key: 'Enter', desc: 'Send message' },
    { key: 'Shift + Enter', desc: 'Insert new line in message prompt' },
    { key: 'Esc', desc: 'Stop active stream generation / Close modals' },
    { key: 'Ctrl + K', desc: 'Quick search / switcher' },
    { key: '?', desc: 'Toggle keyboard shortcuts menu' },
  ];

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        {/* Backdrop */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 bg-black/70 backdrop-blur-md"
        />

        {/* Modal Window */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 15 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 15 }}
          transition={{ duration: 0.2 }}
          className="relative w-full max-w-md rounded-2xl bg-nexora-charcoal border border-nexora-violet/30 shadow-2xl p-5 z-10 space-y-4"
        >
          <div className="flex items-center justify-between pb-3 border-b border-white/5">
            <div className="flex items-center gap-2">
              <Keyboard className="w-5 h-5 text-nexora-cyan" />
              <h3 className="font-display font-semibold text-white text-sm">Keyboard Shortcuts</h3>
            </div>
            <button
              onClick={onClose}
              className="p-1 rounded-lg text-nexora-muted hover:text-white hover:bg-white/5 transition"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="space-y-2 text-xs">
            {SHORTCUTS.map((item, idx) => (
              <div
                key={idx}
                className="flex items-center justify-between py-2 px-2.5 rounded-lg bg-nexora-surface/60 border border-white/5"
              >
                <span className="text-nexora-muted">{item.desc}</span>
                <kbd className="font-mono bg-white/10 px-2 py-1 rounded text-white font-medium border border-white/10">
                  {item.key}
                </kbd>
              </div>
            ))}
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};

