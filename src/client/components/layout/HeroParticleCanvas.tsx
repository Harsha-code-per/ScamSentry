/**
 * Lightweight HTML5 2D canvas rendering a swirling spiral particle constellation in the hero.
 * Capped at 1.5x device pixel ratio and renders a single static frame under prefers-reduced-motion.
 * Collaborators: src/client/config/hero-canvas.ts, src/client/pages/LandingPage.tsx
 * Governs: ACCESSIBILITY.md › Reduced Motion, EFFICIENCY.md › Zero Heavy Libraries
 */
import { useEffect, useRef, type JSX } from 'react';
import { HERO_CANVAS_CONFIG } from '../../config/hero-canvas.js';

interface VortexParticle {
  readonly arm: number;
  readonly progress: number;
  readonly jitterAngle: number;
  readonly jitterRadial: number;
  readonly size: number;
  readonly color: string;
}

function buildParticles(): readonly VortexParticle[] {
  const palette = [
    HERO_CANVAS_CONFIG.forestColor,
    HERO_CANVAS_CONFIG.emeraldColor,
    HERO_CANVAS_CONFIG.limeColor,
  ];
  const items: VortexParticle[] = [];
  for (let i = 0; i < HERO_CANVAS_CONFIG.particleCount; i += 1) {
    const seed = (i * 9301 + 49297) % 233280;
    const norm = seed / 233280;
    const progress = (i % 150) / 150;
    items.push({
      arm: i % HERO_CANVAS_CONFIG.arms,
      progress,
      jitterAngle: (norm - 0.5) * 0.85,
      jitterRadial: ((i % 19) / 19 - 0.5) * 44,
      size:
        HERO_CANVAS_CONFIG.minDotRadiusPx +
        norm * (HERO_CANVAS_CONFIG.maxDotRadiusPx - HERO_CANVAS_CONFIG.minDotRadiusPx),
      color: palette[i % palette.length] ?? HERO_CANVAS_CONFIG.forestColor,
    });
  }
  return items;
}

interface VortexFrameInput {
  readonly width: number;
  readonly height: number;
  readonly phase: number;
  readonly particles: readonly VortexParticle[];
}

function drawVortexFrame(ctx: CanvasRenderingContext2D, frame: VortexFrameInput): void {
  const { width, height, phase, particles } = frame;
  ctx.clearRect(0, 0, width, height);
  const cx = width * HERO_CANVAS_CONFIG.centerOffsetXRatio;
  const cy = height * HERO_CANVAS_CONFIG.centerOffsetYRatio;
  const maxR = Math.min(width, height) * HERO_CANVAS_CONFIG.baseRadiusRatio;

  for (const p of particles) {
    const armAngle = (p.arm / HERO_CANVAS_CONFIG.arms) * Math.PI * 2;
    const spiral = p.progress * 3.8 + phase;
    const angle = armAngle + spiral + p.jitterAngle;
    const radius = HERO_CANVAS_CONFIG.minRadiusPx + p.progress * maxR + p.jitterRadial;
    const x = cx + Math.cos(angle) * radius;
    const y = cy + Math.sin(angle) * radius * 0.82;
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.arc(x, y, p.size, 0, Math.PI * 2);
    ctx.fill();
  }
}

/** Render the ambient swirling particle constellation behind the landing hero. */
export function HeroParticleCanvas(): JSX.Element {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) {
      return;
    }
    const particles = buildParticles();
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let rafId = 0;

    const resize = (): void => {
      const dpr = Math.min(window.devicePixelRatio || 1, HERO_CANVAS_CONFIG.maxDpr);
      const rect = canvas.getBoundingClientRect();
      canvas.width = Math.max(1, Math.round(rect.width * dpr));
      canvas.height = Math.max(1, Math.round(rect.height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize);

    const renderLoop = (now: number): void => {
      const rect = canvas.getBoundingClientRect();
      const phase = reduced ? 0.5 : now * HERO_CANVAS_CONFIG.angularVelocity;
      drawVortexFrame(ctx, { width: rect.width, height: rect.height, phase, particles });
      if (!reduced) {
        rafId = window.requestAnimationFrame(renderLoop);
      }
    };
    rafId = window.requestAnimationFrame(renderLoop);

    return () => {
      window.removeEventListener('resize', resize);
      if (rafId) {
        window.cancelAnimationFrame(rafId);
      }
    };
  }, []);

  return (
    <div className="hero-canvas-layer" aria-hidden="true">
      <canvas ref={canvasRef} />
    </div>
  );
}
