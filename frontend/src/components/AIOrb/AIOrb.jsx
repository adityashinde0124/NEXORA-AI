import React, { useEffect, useRef } from 'react';
import { useChat } from '../../context/ChatContext.jsx';
import { useVoice } from '../../context/VoiceContext.jsx';
import { useTheme } from '../../context/ThemeContext.jsx';

export const AIOrb = ({ size = 220, className = '' }) => {
  const canvasRef = useRef(null);
  const { isGenerating, searchStatus } = useChat();
  const { isSpeaking } = useVoice();
  const { reducedMotion } = useTheme();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    let animationFrameId;
    let time = 0;

    // High DPI scaling
    const dpr = window.devicePixelRatio || 1;
    canvas.width = size * dpr;
    canvas.height = size * dpr;
    ctx.scale(dpr, dpr);

    const centerX = size / 2;
    const centerY = size / 2;
    const baseRadius = size * 0.32;

    // Interactive mouse tracking
    let mouse = { x: centerX, y: centerY, targetX: centerX, targetY: centerY };

    const handleMouseMove = (e) => {
      const rect = canvas.getBoundingClientRect();
      mouse.targetX = e.clientX - rect.left;
      mouse.targetY = e.clientY - rect.top;
    };

    window.addEventListener('mousemove', handleMouseMove, { passive: true });

    // Particle nodes for outer constellation
    const particleCount = 42;
    const particles = Array.from({ length: particleCount }).map((_, i) => ({
      angle: (i / particleCount) * Math.PI * 2,
      distance: baseRadius * (1.1 + Math.random() * 0.4),
      speed: 0.006 + Math.random() * 0.012,
      radius: 1 + Math.random() * 1.8,
      opacity: 0.3 + Math.random() * 0.7,
      pulseSpeed: 0.03 + Math.random() * 0.04,
    }));

    const isSearching = Boolean(searchStatus?.searching);

    const render = () => {
      const speedMultiplier = isGenerating ? 0.045 : isSpeaking ? 0.035 : isSearching ? 0.03 : 0.016;
      time += speedMultiplier;

      ctx.clearRect(0, 0, size, size);

      // Smooth mouse follow
      mouse.x += (mouse.targetX - mouse.x) * 0.05;
      mouse.y += (mouse.targetY - mouse.y) * 0.05;
      const offsetX = (mouse.x - centerX) * 0.12;
      const offsetY = (mouse.y - centerY) * 0.12;

      const orbX = centerX + (reducedMotion ? 0 : offsetX);
      const orbY = centerY + (reducedMotion ? 0 : offsetY);

      // Dynamic breathing effect
      const amplitude = isGenerating ? 7 : isSpeaking ? 6 : isSearching ? 5 : 4;
      const breathe = Math.sin(time * 1.5) * amplitude;
      const currentRadius = baseRadius + (reducedMotion ? 0 : breathe);

      // 1. Deep Core Outer Aura (Blurry Glow)
      const outerGlow = ctx.createRadialGradient(orbX, orbY, currentRadius * 0.4, orbX, orbY, currentRadius * 1.6);
      if (isSpeaking) {
        outerGlow.addColorStop(0, 'rgba(155, 109, 255, 0.45)');
        outerGlow.addColorStop(0.6, 'rgba(77, 217, 255, 0.25)');
      } else if (isSearching) {
        outerGlow.addColorStop(0, 'rgba(77, 217, 255, 0.5)');
        outerGlow.addColorStop(0.6, 'rgba(0, 112, 243, 0.2)');
      } else if (isGenerating) {
        outerGlow.addColorStop(0, 'rgba(77, 217, 255, 0.4)');
        outerGlow.addColorStop(0.6, 'rgba(155, 109, 255, 0.2)');
      } else {
        outerGlow.addColorStop(0, 'rgba(155, 109, 255, 0.35)');
        outerGlow.addColorStop(0.6, 'rgba(77, 217, 255, 0.15)');
      }
      outerGlow.addColorStop(1, 'rgba(8, 9, 13, 0)');

      ctx.fillStyle = outerGlow;
      ctx.beginPath();
      ctx.arc(orbX, orbY, currentRadius * 1.6, 0, Math.PI * 2);
      ctx.fill();

      // 2. Multi-layered Rotating Pulsating Orbital Rings
      const ringCount = 3;
      for (let r = 0; r < ringCount; r++) {
        const ringRadius = currentRadius * (1.15 + r * 0.2) + Math.sin(time + r) * 3;
        const ringRotation = time * (0.8 - r * 0.4);

        ctx.save();
        ctx.translate(orbX, orbY);
        ctx.rotate(ringRotation);

        ctx.beginPath();
        ctx.ellipse(0, 0, ringRadius, ringRadius * 0.85, 0, 0, Math.PI * 2);
        ctx.strokeStyle = r === 0 
          ? (isSpeaking ? 'rgba(155, 109, 255, 0.45)' : 'rgba(77, 217, 255, 0.35)')
          : r === 1 
          ? 'rgba(155, 109, 255, 0.25)' 
          : 'rgba(245, 243, 255, 0.15)';
        ctx.lineWidth = isSpeaking ? 1.6 : 1.2;
        ctx.setLineDash([4 + r * 3, 6 + r * 2]);
        ctx.stroke();

        ctx.restore();
      }

      // 3. Main Intelligent Quantum Sphere Gradient
      const orbGrad = ctx.createRadialGradient(
        orbX - currentRadius * 0.3,
        orbY - currentRadius * 0.35,
        currentRadius * 0.05,
        orbX,
        orbY,
        currentRadius
      );

      if (isSpeaking) {
        // Harmonic Voice Synthesis Mode (Violet & Cyan Waves)
        orbGrad.addColorStop(0, '#FFFFFF');
        orbGrad.addColorStop(0.25, '#EDE9FE');
        orbGrad.addColorStop(0.5, '#9B6DFF');
        orbGrad.addColorStop(0.8, '#4DD9FF');
        orbGrad.addColorStop(1, '#0D101C');
      } else if (isSearching) {
        // Google Search Grounding Mode (Electric Cyan dominant)
        orbGrad.addColorStop(0, '#FFFFFF');
        orbGrad.addColorStop(0.2, '#E0F7FF');
        orbGrad.addColorStop(0.5, '#4DD9FF');
        orbGrad.addColorStop(0.8, '#0070F3');
        orbGrad.addColorStop(1, '#08090D');
      } else if (isGenerating) {
        // Quantum Thinking Mode
        orbGrad.addColorStop(0, '#FFFFFF');
        orbGrad.addColorStop(0.2, '#E0F7FF');
        orbGrad.addColorStop(0.45, '#4DD9FF');
        orbGrad.addColorStop(0.75, '#7928CA');
        orbGrad.addColorStop(1, '#0D101C');
      } else {
        // Serene Idle Mode
        orbGrad.addColorStop(0, '#F5F3FF');
        orbGrad.addColorStop(0.25, '#D8B4FE');
        orbGrad.addColorStop(0.55, '#9B6DFF');
        orbGrad.addColorStop(0.85, '#2A1F52');
        orbGrad.addColorStop(1, '#08090D');
      }

      ctx.save();
      ctx.beginPath();
      ctx.arc(orbX, orbY, currentRadius, 0, Math.PI * 2);
      ctx.fillStyle = orbGrad;
      ctx.shadowColor = isSpeaking ? '#9B6DFF' : isSearching ? '#4DD9FF' : isGenerating ? '#4DD9FF' : '#9B6DFF';
      ctx.shadowBlur = isSpeaking ? 30 : isGenerating ? 35 : 22;
      ctx.fill();
      ctx.restore();

      // 4. Subtle Internal Light Caustics / Plasma wave
      ctx.save();
      ctx.beginPath();
      ctx.arc(orbX, orbY, currentRadius * 0.96, 0, Math.PI * 2);
      ctx.clip();

      const waveCount = 2;
      for (let w = 0; w < waveCount; w++) {
        ctx.beginPath();
        const waveOffset = time * (w === 0 ? 1.2 : -1.5);
        for (let angle = 0; angle <= Math.PI * 2; angle += 0.2) {
          const distortion = Math.sin(angle * 3 + waveOffset) * (currentRadius * 0.12);
          const r = currentRadius * 0.75 + distortion;
          const px = orbX + Math.cos(angle) * r;
          const py = orbY + Math.sin(angle) * r;
          if (angle === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.closePath();
        ctx.fillStyle = w === 0 ? 'rgba(77, 217, 255, 0.18)' : 'rgba(155, 109, 255, 0.15)';
        ctx.fill();
      }
      ctx.restore();

      // 5. Orbital Quantum Particles
      particles.forEach((p) => {
        p.angle += p.speed * (isGenerating || isSpeaking ? 2.5 : 1);
        const px = orbX + Math.cos(p.angle) * p.distance;
        const py = orbY + Math.sin(p.angle) * (p.distance * 0.9);
        const pOpacity = p.opacity * (0.6 + Math.sin(time * 5 * p.pulseSpeed) * 0.4);

        ctx.beginPath();
        ctx.arc(px, py, p.radius, 0, Math.PI * 2);
        ctx.fillStyle = isGenerating || isSearching ? `rgba(77, 217, 255, ${pOpacity})` : `rgba(216, 180, 254, ${pOpacity})`;
        ctx.shadowColor = isGenerating || isSearching ? '#4DD9FF' : '#9B6DFF';
        ctx.shadowBlur = 6;
        ctx.fill();
      });

      if (!reducedMotion) {
        animationFrameId = requestAnimationFrame(render);
      }
    };

    render();

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      if (animationFrameId) {
        cancelAnimationFrame(animationFrameId);
      }
    };
  }, [size, isGenerating, isSpeaking, searchStatus, reducedMotion]);

  return (
    <div className={`relative flex items-center justify-center select-none ${className}`}>
      <canvas
        ref={canvasRef}
        style={{ width: size, height: size }}
        className="cursor-pointer transition-transform duration-300 hover:scale-105"
        title={
          isSpeaking
            ? 'NEXORA is speaking...'
            : isGenerating
            ? 'NEXORA is processing intelligence...'
            : searchStatus?.searching
            ? 'NEXORA is searching the web...'
            : 'NEXORA Neural Core: Active'
        }
      />
    </div>
  );
};
