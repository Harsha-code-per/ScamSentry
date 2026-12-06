/**
 * Particle vortex geometry, palette, and frame-rate constants for the HeroParticleCanvas.
 * Keeping numeric parameters in config/ keeps component logic clean and concise.
 * Collaborators: src/client/components/layout/HeroParticleCanvas.tsx
 * Governs: EFFICIENCY.md › Bounded Canvas DPR & Motion
 */

/** Tunable parameters for the swirling forensic particle constellation. */
export const HERO_CANVAS_CONFIG = {
  particleCount: 460,
  maxDpr: 1.5,
  arms: 3,
  angularVelocity: 0.00018,
  centerOffsetXRatio: 0.72,
  centerOffsetYRatio: 0.44,
  baseRadiusRatio: 0.42,
  minRadiusPx: 14,
  maxDotRadiusPx: 2.8,
  minDotRadiusPx: 0.9,
  forestColor: 'rgba(12, 56, 44, 0.78)',
  emeraldColor: 'rgba(15, 118, 110, 0.62)',
  limeColor: 'rgba(132, 204, 22, 0.56)',
} as const;
