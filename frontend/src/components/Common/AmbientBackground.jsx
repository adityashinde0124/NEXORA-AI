import React, { useEffect, useState, useRef } from 'react';
import { useTheme } from '../../context/ThemeContext.jsx';

export const AmbientBackground = () => {
  const { reducedMotion } = useTheme();
  const [mousePos, setMousePos] = useState({ x: 0.5, y: 0.3 });
  const containerRef = useRef(null);

  useEffect(() => {
    if (reducedMotion) return;

    const handleMouseMove = (e) => {
      const x = e.clientX / window.innerWidth;
      const y = e.clientY / window.innerHeight;
      setMousePos({ x, y });
    };

    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, [reducedMotion]);

  return (
    <div
      ref={containerRef}
      className="fixed inset-0 pointer-events-none z-0 overflow-hidden bg-nexora-black select-none"
      aria-hidden="true"
    >
      {/* 1. Dynamic Cursor Spotlight Glow */}
      <div
        className="absolute w-[600px] h-[600px] rounded-full blur-[140px] opacity-25 transition-transform duration-700 ease-out"
        style={{
          background: 'radial-gradient(circle, #9B6DFF 0%, #4DD9FF 40%, transparent 70%)',
          transform: `translate(${mousePos.x * 100}vw, ${mousePos.y * 100}vh) translate(-50%, -50%)`,
        }}
      />

      {/* 2. Static Ambient Aura Spheres */}
      <div className="absolute -top-32 -left-32 w-96 h-96 rounded-full bg-nexora-violet/10 blur-[120px]" />
      <div className="absolute top-1/2 -right-32 w-[450px] h-[450px] rounded-full bg-nexora-cyan/10 blur-[150px]" />
      <div className="absolute -bottom-32 left-1/3 w-96 h-96 rounded-full bg-nexora-violetDark/15 blur-[130px]" />

      {/* 3. Subtle Futuristic Cybernetic Grid */}
      <div
        className="absolute inset-0 opacity-[0.035]"
        style={{
          backgroundImage: `
            linear-gradient(to right, rgba(255, 255, 255, 0.4) 1px, transparent 1px),
            linear-gradient(to bottom, rgba(255, 255, 255, 0.4) 1px, transparent 1px)
          `,
          backgroundSize: '48px 48px',
          maskImage: 'radial-gradient(ellipse 65% 65% at 50% 45%, #000 30%, transparent 80%)',
          WebkitMaskImage: 'radial-gradient(ellipse 65% 65% at 50% 45%, #000 30%, transparent 80%)',
        }}
      />

      {/* 4. Fine Noise Overlay for Cinema Feel */}
      <div
        className="absolute inset-0 opacity-[0.02] mix-blend-screen"
        style={{
          backgroundImage:
            'url("data:image/svg+xml,%3Csvg viewBox=\'0 0 200 200\' xmlns=\'http://www.w3.org/2000/svg\'%3E%3Cfilter id=\'noiseFilter\'%3E%3CfeTurbulence type=\'fractalNoise\' baseFrequency=\'0.8\' numOctaves=\'3\' stitchTiles=\'stitch\'/%3E%3C/filter%3E%3Crect width=\'100%25\' height=\'100%25\' filter=\'url(%23noiseFilter)\'/%3E%3C/svg%3E")',
        }}
      />
    </div>
  );
};

