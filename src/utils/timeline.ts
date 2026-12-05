import type { TimelinePhase } from '../types/studio'

export function getPhaseFromProgress(progress: number, isPlaying: boolean): TimelinePhase {
  if (!isPlaying && progress <= 0) return 'idle'
  if (progress < 0.1) return 'intro'
  if (progress < 0.2) return 'setup'
  if (progress < 0.6) return 'action'
  if (progress < 0.8) return 'suspense'
  if (progress < 0.9) return 'reveal'
  return 'ending'
}

export function clamp01(v: number): number {
  return Math.max(0, Math.min(1, v))
}

export function easeOutCubic(t: number): number {
  const x = clamp01(t)
  return 1 - Math.pow(1 - x, 3)
}

export function easeInOutCubic(t: number): number {
  const x = clamp01(t)
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2
}

export function easeOutQuint(t: number): number {
  const x = clamp01(t)
  return 1 - Math.pow(1 - x, 5)
}

/**
 * Returns normalized 0..1 motion completion for wheels/pointers across action (0.20..0.60)
 * and slow-motion suspense (0.60..0.80), reaching 1.00 cleanly at progress = 0.80.
 */
export function getSpinMotionCurve(progress: number): number {
  if (progress <= 0.2) return 0
  if (progress >= 0.8) return 1

  if (progress < 0.6) {
    // 0.20 -> 0.60 covers 0 -> 0.84 of motion with smooth ramp-up
    const u = (progress - 0.2) / 0.4
    const ramp = u < 0.15 ? (u * u) / (2 * 0.15) : u - 0.075
    const maxRamp = 1 - 0.075
    return 0.84 * (ramp / maxRamp)
  }

  // 0.60 -> 0.80 covers 0.84 -> 1.00 in slow-motion cubic ease-out
  const v = (progress - 0.6) / 0.2
  return 0.84 + 0.16 * easeOutCubic(v)
}

/**
 * Deterministic pseudo-random helper for seeded visual variations (shuffles, bounces).
 */
export function seededRandom(seed: number): () => number {
  let state = (seed % 2147483647) + 1
  return () => {
    state = (state * 16807) % 2147483647
    return (state - 1) / 2147483646
  }
}

export interface GameSceneProps {
  targetResult: string
  progress: number
  phase: TimelinePhase
  isPlaying: boolean
  roundSeed: number
  onWheelTick?: (pitchFactor?: number) => void
  onCue?: (cue: 'shuffle' | 'bounce' | 'rattle' | 'pop') => void
}
