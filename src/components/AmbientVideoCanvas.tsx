import React, { useEffect, useRef } from 'react';
import { audioEngine } from '../engine/audioEngine';

interface AmbientVideoCanvasProps {
  className?: string;
  intensity?: number;
}

/**
 * Animated neon broadcast wave backdrop synced to live audio energy.
 * Gives a smooth, realistic motion-video feel with zero external video loading failure.
 */
export const AmbientVideoCanvas: React.FC<AmbientVideoCanvasProps> = ({
  className = '',
  intensity = 1,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    let t = 0;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      canvas.width = Math.max(320, Math.floor(rect.width * window.devicePixelRatio));
      canvas.height = Math.max(160, Math.floor(rect.height * window.devicePixelRatio));
    };
    resize();
    window.addEventListener('resize', resize);

    const render = () => {
      t += 0.018;
      const w = canvas.width;
      const h = canvas.height;
      ctx.clearRect(0, 0, w, h);

      const bars = audioEngine.getFrequencyBars(12);
      const energy = bars.reduce((a, b) => a + b, 0) / bars.length;

      // Subtle glowing nebula orbs
      const orb1 = ctx.createRadialGradient(
        w * (0.25 + Math.sin(t * 0.4) * 0.08),
        h * 0.45,
        10,
        w * 0.25,
        h * 0.45,
        w * 0.42
      );
      orb1.addColorStop(0, `rgba(139, 92, 246, ${0.24 * intensity})`);
      orb1.addColorStop(1, 'rgba(139, 92, 246, 0)');
      ctx.fillStyle = orb1;
      ctx.fillRect(0, 0, w, h);

      const orb2 = ctx.createRadialGradient(
        w * (0.78 + Math.cos(t * 0.35) * 0.07),
        h * 0.55,
        10,
        w * 0.78,
        h * 0.55,
        w * 0.38
      );
      orb2.addColorStop(0, `rgba(236, 72, 153, ${0.22 * intensity})`);
      orb2.addColorStop(1, 'rgba(236, 72, 153, 0)');
      ctx.fillStyle = orb2;
      ctx.fillRect(0, 0, w, h);

      // 3 smooth neon broadcast waves
      const waveConfigs = [
        { color: 'rgba(168, 85, 247, 0.55)', amp: 24, freq: 0.008, speed: 1.2, offset: 0 },
        { color: 'rgba(236, 72, 153, 0.48)', amp: 18, freq: 0.011, speed: -0.9, offset: 1.8 },
        { color: 'rgba(6, 182, 212, 0.42)', amp: 14, freq: 0.014, speed: 1.6, offset: 3.2 },
      ];

      waveConfigs.forEach((wc) => {
        ctx.beginPath();
        const midY = h * 0.62;
        const dynamicAmp = wc.amp * (0.7 + energy * 1.4) * intensity;
        for (let x = 0; x <= w; x += 8) {
          const y =
            midY +
            Math.sin(x * wc.freq + t * wc.speed + wc.offset) * dynamicAmp +
            Math.cos(x * wc.freq * 0.5 - t * 0.7) * (dynamicAmp * 0.45);
          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.strokeStyle = wc.color;
        ctx.lineWidth = 2.2;
        ctx.stroke();
      });

      rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, [intensity]);

  return (
    <canvas
      ref={canvasRef}
      className={`pointer-events-none select-none ${className}`}
    />
  );
};
