import React from 'react';
import { motion } from 'framer-motion';
import { Sparkles } from 'lucide-react';

export const TypingIndicator = () => {
  return (
    <div className="flex items-center gap-3 py-2 px-4 rounded-xl bg-nexora-surface/60 border border-nexora-violet/20 w-fit backdrop-blur-md">
      <div className="w-5 h-5 rounded-lg bg-gradient-to-tr from-nexora-violet to-nexora-cyan flex items-center justify-center p-0.5">
        <Sparkles className="w-3 h-3 text-white animate-pulse" />
      </div>
      <div className="flex items-center gap-1.5">
        {[0, 1, 2].map((i) => (
          <motion.div
            key={i}
            animate={{
              y: [0, -6, 0],
              opacity: [0.4, 1, 0.4],
            }}
            transition={{
              duration: 0.9,
              repeat: Infinity,
              delay: i * 0.18,
              ease: 'easeInOut',
            }}
            className="w-2 h-2 rounded-full bg-nexora-cyan"
          />
        ))}
      </div>
      <span className="text-xs font-medium text-nexora-muted tracking-wide ml-1">
        NEXORA is thinking...
      </span>
    </div>
  );
};

