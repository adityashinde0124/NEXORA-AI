import React, { useMemo } from 'react';
import { useShaderBackground } from '../../hooks/useShaderBackground.js';
import { useChat } from '../../context/ChatContext.jsx';
import { useVoice } from '../../context/VoiceContext.jsx';
import { useTheme } from '../../context/ThemeContext.jsx';

export const AnimatedShaderBackground = ({ isChatActive = false }) => {
  const { isGenerating, searchStatus } = useChat();
  const { isSpeaking } = useVoice();
  const { reducedMotion } = useTheme();

  // Determine current AI operational state for the shader
  // 0: Idle, 1: Listening, 2: Thinking, 3: Speaking, 4: Searching
  const shaderState = useMemo(() => {
    if (isSpeaking) return 3;
    if (searchStatus?.searching) return 4;
    if (isGenerating) return 2;
    return 0;
  }, [isSpeaking, searchStatus, isGenerating]);

  // Adjust intensity and speed according to context
  const intensity = useMemo(() => {
    if (isChatActive) {
      return isSpeaking ? 0.42 : isGenerating ? 0.38 : 0.28;
    }
    // Home view: prominent fluid clouds
    return isSpeaking ? 0.95 : isGenerating ? 0.9 : 0.85;
  }, [isChatActive, isSpeaking, isGenerating]);

  const speed = useMemo(() => {
    if (isSpeaking) return 0.7;
    if (isGenerating) return 0.85;
    if (searchStatus?.searching) return 0.75;
    return 0.32; // Serene breathing drift
  }, [isSpeaking, isGenerating, searchStatus]);

  const { canvasRef, isSupported } = useShaderBackground({
    intensity,
    speed,
    state: shaderState,
    reducedMotion,
  });

  return (
    <div
      className="fixed inset-0 pointer-events-none z-0 overflow-hidden select-none bg-nexora-black transition-opacity duration-700"
      aria-hidden="true"
    >
      {/* 1. Main WebGL2 Procedural Fluid Shader Canvas */}
      {isSupported && !reducedMotion ? (
        <canvas
          ref={canvasRef}
          className="w-full h-full object-cover block"
        />
      ) : (
        /* CSS Ambient Fallback for devices without WebGL2 or with reduced motion */
        <div className="w-full h-full relative">
          <div className="absolute -top-32 -left-32 w-96 h-96 rounded-full bg-nexora-violet/15 blur-[120px]" />
          <div className="absolute top-1/2 -right-32 w-[450px] h-[450px] rounded-full bg-nexora-cyan/15 blur-[150px]" />
          <div className="absolute -bottom-32 left-1/3 w-96 h-96 rounded-full bg-nexora-violetDark/20 blur-[130px]" />
        </div>
      )}

      {/* 2. Cybernetic Grid Texture Overlay */}
      <div
        className="absolute inset-0 opacity-[0.035]"
        style={{
          backgroundImage: `
            linear-gradient(to right, rgba(255, 255, 255, 0.4) 1px, transparent 1px),
            linear-gradient(to bottom, rgba(255, 255, 255, 0.4) 1px, transparent 1px)
          `,
          backgroundSize: '48px 48px',
          maskImage: 'radial-gradient(ellipse 70% 70% at 50% 45%, #000 30%, transparent 80%)',
          WebkitMaskImage: 'radial-gradient(ellipse 70% 70% at 50% 45%, #000 30%, transparent 80%)',
        }}
      />

      {/* 3. Cinema Dark Vignette & Readability Gradient */}
      <div
        className={`absolute inset-0 transition-all duration-500 ${
          isChatActive
            ? 'bg-gradient-to-b from-nexora-black/75 via-nexora-black/60 to-nexora-black/85 backdrop-blur-[2px]'
            : 'bg-gradient-to-b from-transparent via-transparent to-nexora-black/50'
        }`}
      />
    </div>
  );
};
