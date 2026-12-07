import type { TimelinePhase } from '../types/studio'

export function getPhaseFromProgress(progress: number, isPlaying: boolean): TimelinePhase {
  if (!isPlaying && progress <= 0) return 'idle'
  if (progress < 0.08) return 'intro'
  if (progress < 0.14) return 'setup'
  if (progress < 0.72) return 'action'
  if (progress < 0.86) return 'thinking'
  if (progress < 0.94) return 'reveal'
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

/**
 * Smooth C1-continuous spin/action curve across 0.14..0.72:
 * Accelerate -> high-speed peak -> smooth gradual deceleration to clean settle.
 */
const SEG1_END = 0.16
const SEG2_END = 0.52
const SEG2_WIDTH = SEG2_END - SEG1_END
const SEG3_WIDTH = 1 - SEG2_END
const BOOST_AMP = 1.1
const AREA_1 = 0.5 * SEG1_END
const AREA_2 = SEG2_WIDTH + BOOST_AMP * ((2 * SEG2_WIDTH) / Math.PI)
const AREA_3 = SEG3_WIDTH / 2.9
const TOTAL_AREA = AREA_1 + AREA_2 + AREA_3

export function getSpinMotionCurve(progress: number, start = 0.14, end = 0.72): number {
  if (progress <= start) return 0
  if (progress >= end) return 1

  const t = (progress - start) / (end - start)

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
  const integral = AREA_1 + AREA_2 + AREA_3 * (1 - Math.pow(1 - u, 2.9))
  return integral / TOTAL_AREA
}

export function getSpinMotionSpeed(progress: number, start = 0.14, end = 0.72): number {
  if (progress <= start || progress >= end) return 0
  const t = (progress - start) / (end - start)
  const peak = 1 + BOOST_AMP

  if (t <= SEG1_END) {
    return (t / SEG1_END) / peak
  }
  if (t <= SEG2_END) {
    const x = t - SEG1_END
    return (1 + BOOST_AMP * Math.sin((Math.PI * x) / SEG2_WIDTH)) / peak
  }
  const u = (t - SEG2_END) / SEG3_WIDTH
  return Math.pow(Math.max(0, 1 - u), 1.9) / peak
}

export function seededRandom(seed: number): () => number {
  let state = (Math.abs(Math.floor(seed)) % 2147483647) + 1
  return () => {
    state = (state * 16807) % 2147483647
    return (state - 1) / 2147483646
  }
}
