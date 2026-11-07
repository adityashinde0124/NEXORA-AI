import React from 'react';
import { motion } from 'framer-motion';

export const AudioWave = ({ isActive = false, color = 'bg-nexora-cyan', count = 5, size = 'md' }) => {
  const heightClasses = {
    sm: 'h-3.5',
    md: 'h-5',
    lg: 'h-8',
  };

  const heights = [
    [0.2, 0.9, 0.4, 1.0, 0.3],
    [0.4, 0.2, 0.8, 0.3, 0.9],
    [0.8, 0.5, 1.0, 0.4, 0.6],
    [0.3, 1.0, 0.3, 0.8, 0.4],
    [0.6, 0.3, 0.7, 0.2, 0.9],
  ];

  return (
    <div className={`flex items-center gap-1 ${heightClasses[size] || 'h-5'} select-none`}>
      {Array.from({ length: count }).map((_, i) => (
        <motion.div
          key={i}
          className={`w-1 rounded-full ${color}`}
          animate={
            isActive
              ? {
                  scaleY: heights[i % heights.length],
                }
              : {
                  scaleY: 0.25,
                }
          }
          transition={
            isActive
              ? {
                  duration: 0.5,
                  repeat: Infinity,
                  repeatType: 'mirror',
                  ease: 'easeInOut',
                  delay: i * 0.1,
                }
              : {
                  duration: 0.2,
                }
          }
          style={{ originY: 0.5 }}
        />
      ))}
    </div>
  );
};

