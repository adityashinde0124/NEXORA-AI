import React from 'react';
import { motion } from 'framer-motion';
import { AIOrb } from '../components/AIOrb/AIOrb.jsx';
import { ChatInput } from '../components/Input/ChatInput.jsx';
import { SuggestedPrompts } from '../components/Chat/SuggestedPrompts.jsx';

export const Home = () => {
  const headingWords = ['What', 'would', 'you', 'like', 'to'];

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, y: -25, scale: 0.98 }}
      transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
      className="flex-1 flex flex-col justify-between items-center w-full max-w-5xl mx-auto px-4 py-6 z-10 overflow-y-auto"
    >
      {/* Top / Center Hero Area */}
      <div className="flex flex-col items-center text-center my-auto w-full pt-4 pb-2">
        {/* Animated AI Orb */}
        <motion.div
          initial={{ scale: 0.8, opacity: 0, y: 15 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
          className="mb-4"
        >
          <AIOrb size={175} />
        </motion.div>

        {/* Staggered Word-by-Word Main Heading Reveal */}
        <h1 className="font-display font-extrabold text-3xl sm:text-4xl md:text-5xl text-white tracking-tight mb-3 flex flex-wrap justify-center gap-x-2 gap-y-1">
          {headingWords.map((word, idx) => (
            <motion.span
              key={idx}
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.12 + idx * 0.07, duration: 0.5, ease: 'easeOut' }}
            >
              {word}
            </motion.span>
          ))}
          <motion.span
            initial={{ y: 20, opacity: 0, filter: 'blur(8px)' }}
            animate={{ y: 0, opacity: 1, filter: 'blur(0px)' }}
            transition={{ delay: 0.12 + headingWords.length * 0.07, duration: 0.6, ease: 'easeOut' }}
            className="bg-clip-text text-transparent bg-gradient-to-r from-nexora-violet via-nexora-highlight to-nexora-cyan"
          >
            explore?
          </motion.span>
        </h1>

        {/* Animated Subtitle */}
        <motion.p
          initial={{ y: 15, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.45, duration: 0.6, ease: 'easeOut' }}
          className="text-nexora-muted text-sm sm:text-base max-w-xl mx-auto font-normal leading-relaxed mb-6"
        >
          An intelligent space for ideas, knowledge, creativity and problem-solving.
        </motion.p>

        {/* Suggested Prompts Cards */}
        <SuggestedPrompts />
      </div>

      {/* Bottom Center Input Area */}
      <motion.div
        initial={{ y: 25, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.35, duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
        className="w-full shrink-0"
      >
        <ChatInput />
      </motion.div>
    </motion.div>
  );
};
