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
 * Exact C1-continuous motion completion (0..1) across action + suspense (progress 0.20..0.80):
 * 1) Smooth launch acceleration (t: 0..0.18)
 * 2) Noticeable fast speed boost in the middle (t: 0.18..0.56, peaking at 2.15x)
 * 3) Smooth progressive slowdown to a clean stop (t: 0.56..1.00)
 */
const SEG1_END = 0.18
const SEG2_END = 0.56
const SEG2_WIDTH = SEG2_END - SEG1_END // 0.38
const SEG3_WIDTH = 1 - SEG2_END // 0.44
const BOOST_AMP = 1.15
const AREA_1 = 0.5 * SEG1_END // 0.09
const AREA_2 = SEG2_WIDTH + BOOST_AMP * ((2 * SEG2_WIDTH) / Math.PI)
const AREA_3 = SEG3_WIDTH / 2.8
const TOTAL_AREA = AREA_1 + AREA_2 + AREA_3

export function getSpinMotionCurve(progress: number): number {
  if (progress <= 0.2) return 0
  if (progress >= 0.8) return 1

  const t = (progress - 0.2) / 0.6

  if (t <= SEG1_END) {
    const integral = (t * t) / (2 * SEG1_END)
    return integral / TOTAL_AREA
  }

  if (t <= SEG2_END) {
    const x = t - SEG1_END
    const integral =
      AREA_1 + x + BOOST_AMP * (SEG2_WIDTH / Math.PI) * (1 - Math.cos((Math.PI * x) / SEG2_WIDTH))
    return integral / TOTAL_AREA
  }

  const u = (t - SEG2_END) / SEG3_WIDTH
  const integral = AREA_1 + AREA_2 + AREA_3 * (1 - Math.pow(1 - u, 2.8))
  return integral / TOTAL_AREA
}

/**
 * Normalized instantaneous speed (0..1) matching getSpinMotionCurve for audio & swirl FX.
 */
export function getSpinMotionSpeed(progress: number): number {
  if (progress <= 0.2 || progress >= 0.8) return 0
  const t = (progress - 0.2) / 0.6
  const peak = 1 + BOOST_AMP

  if (t <= SEG1_END) {
    return (t / SEG1_END) / peak
  }
  if (t <= SEG2_END) {
    const x = t - SEG1_END
    return (1 + BOOST_AMP * Math.sin((Math.PI * x) / SEG2_WIDTH)) / peak
  }
  const u = (t - SEG2_END) / SEG3_WIDTH
  return Math.pow(Math.max(0, 1 - u), 1.8) / peak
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
