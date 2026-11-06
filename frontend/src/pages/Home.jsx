import React from 'react';
import { motion } from 'framer-motion';
import { AIOrb } from '../components/AIOrb/AIOrb.jsx';
import { ChatInput } from '../components/Input/ChatInput.jsx';
import { SuggestedPrompts } from '../components/Chat/SuggestedPrompts.jsx';

export const Home = () => {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, y: -20 }}
      transition={{ duration: 0.4 }}
      className="flex-1 flex flex-col justify-between items-center w-full max-w-5xl mx-auto px-4 py-6 z-10 overflow-y-auto"
    >
      {/* Top / Center Hero Area */}
      <div className="flex flex-col items-center text-center my-auto w-full pt-4 pb-2">
        {/* Animated AI Orb */}
        <motion.div
          initial={{ scale: 0.85, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
          className="mb-4"
        >
          <AIOrb size={170} />
        </motion.div>

        {/* Main Heading Reveal */}
        <motion.h1
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.15, duration: 0.6 }}
          className="font-display font-extrabold text-3xl sm:text-4xl md:text-5xl text-white tracking-tight mb-3"
        >
          What would you like to{' '}
          <span className="bg-clip-text text-transparent bg-gradient-to-r from-nexora-violet via-nexora-highlight to-nexora-cyan">
            explore?
          </span>
        </motion.h1>

        {/* Subtitle */}
        <motion.p
          initial={{ y: 15, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.25, duration: 0.6 }}
          className="text-nexora-muted text-sm sm:text-base max-w-xl mx-auto font-normal leading-relaxed mb-6"
        >
          An intelligent space for ideas, knowledge, creativity and problem-solving.
        </motion.p>

        {/* Suggested Prompts Cards */}
        <SuggestedPrompts />
      </div>

      {/* Bottom Center Input Area */}
      <div className="w-full shrink-0">
        <ChatInput />
      </div>
    </motion.div>
  );
};

