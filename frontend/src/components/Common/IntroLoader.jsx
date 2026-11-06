import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

export const IntroLoader = ({ onComplete }) => {
  const [progress, setProgress] = useState(0);
  const [isDone, setIsDone] = useState(false);

  useEffect(() => {
    const interval = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          clearInterval(interval);
          setTimeout(() => {
            setIsDone(true);
            setTimeout(onComplete, 600);
          }, 300);
          return 100;
        }
        // Smooth non-linear progress
        const diff = Math.floor(Math.random() * 12) + 6;
        return Math.min(prev + diff, 100);
      });
    }, 60);

    return () => clearInterval(interval);
  }, [onComplete]);

  return (
    <AnimatePresence>
      {!isDone && (
        <motion.div
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, scale: 1.04, filter: 'blur(10px)' }}
          transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
          className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-nexora-black overflow-hidden select-none"
        >
          {/* Ambient background aura */}
          <div className="absolute w-[500px] h-[500px] rounded-full bg-radial-gradient-glow blur-3xl opacity-70 pointer-events-none" />

          {/* Core Animated Emblem */}
          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.8, ease: 'easeOut' }}
            className="relative flex items-center justify-center mb-8"
          >
            {/* Pulsing rings */}
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 15, repeat: Infinity, ease: 'linear' }}
              className="w-28 h-28 rounded-full border border-dashed border-nexora-violet/40 absolute"
            />
            <motion.div
              animate={{ rotate: -360 }}
              transition={{ duration: 25, repeat: Infinity, ease: 'linear' }}
              className="w-36 h-36 rounded-full border border-nexora-cyan/20 absolute"
            />

            {/* Glowing Logo Icon */}
            <div className="w-20 h-20 rounded-2xl bg-gradient-to-tr from-nexora-violetDark via-nexora-violet to-nexora-cyan flex items-center justify-center shadow-[0_0_50px_rgba(155,109,255,0.5)] p-0.5">
              <div className="w-full h-full bg-nexora-charcoal/90 rounded-[14px] flex items-center justify-center backdrop-blur-sm">
                <span className="font-display font-extrabold text-3xl bg-clip-text text-transparent bg-gradient-to-r from-nexora-violet to-nexora-cyan tracking-wider">
                  N
                </span>
              </div>
            </div>
          </motion.div>

          {/* Title & Tagline */}
          <motion.div
            initial={{ y: 15, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.2, duration: 0.6 }}
            className="text-center mb-10"
          >
            <h1 className="font-display font-bold text-3xl tracking-tight text-white mb-2">
              NEXORA <span className="text-nexora-cyan">AI</span>
            </h1>
            <p className="text-nexora-muted text-sm font-medium tracking-wide">
              Beyond Answers. Into Intelligence.
            </p>
          </motion.div>

          {/* Progress Bar Container */}
          <div className="w-64 max-w-[80vw] flex flex-col items-center">
            <div className="w-full h-1 bg-nexora-surface rounded-full overflow-hidden border border-white/5 relative">
              <motion.div
                className="h-full bg-gradient-to-r from-nexora-violet to-nexora-cyan rounded-full shadow-[0_0_12px_rgba(77,217,255,0.8)]"
                style={{ width: `${progress}%` }}
                transition={{ ease: 'easeOut', duration: 0.2 }}
              />
            </div>

            <div className="flex justify-between w-full mt-3 text-xs text-nexora-muted font-mono">
              <span className="tracking-widest uppercase text-[10px] text-nexora-muted/80">
                Initializing Neural Core
              </span>
              <span className="text-nexora-cyan font-semibold">{progress}%</span>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

