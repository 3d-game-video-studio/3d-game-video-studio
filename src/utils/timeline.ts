import type { TimelinePhase, TimelineSectionDurations } from '../types/studio'

export interface PhaseBounds {
  introEnd: number
  setupEnd: number
  actionEnd: number
  thinkingEnd: number
  revealEnd: number
  totalSec: number
}

export function computePhaseBounds(sections: TimelineSectionDurations): PhaseBounds {
  const o = Math.max(2, sections.openingSec)
  const i = Math.max(2, sections.introSec)
  const a = Math.max(5, sections.mainGameSec)
  const t = Math.max(2, sections.thinkingSec)
  const r = Math.max(2, sections.revealSec)
  const e = Math.max(2, sections.outroSec)
  const totalSec = o + i + a + t + r + e
  return {
    introEnd: o / totalSec,
    setupEnd: (o + i) / totalSec,
    actionEnd: (o + i + a) / totalSec,
    thinkingEnd: (o + i + a + t) / totalSec,
    revealEnd: (o + i + a + t + r) / totalSec,
    totalSec,
  }
}

export function getPhaseFromProgress(
  progress: number,
  isPlaying: boolean,
  bounds?: PhaseBounds,
): TimelinePhase {
  if (!isPlaying && progress <= 0) return 'idle'
  const b = bounds ?? {
    introEnd: 5 / 60,
    setupEnd: 10 / 60,
    actionEnd: 35 / 60,
    thinkingEnd: 45 / 60,
    revealEnd: 53 / 60,
    totalSec: 60,
  }
  if (progress < b.introEnd) return 'intro'
  if (progress < b.setupEnd) return 'setup'
  if (progress < b.actionEnd) return 'action'
  if (progress < b.thinkingEnd) return 'thinking'
  if (progress < b.revealEnd) return 'reveal'
  return 'ending'
}

export function getActionProgress(progress: number, bounds?: PhaseBounds): number {
  const b = bounds ?? {
    introEnd: 5 / 60,
    setupEnd: 10 / 60,
    actionEnd: 35 / 60,
    thinkingEnd: 45 / 60,
    revealEnd: 53 / 60,
    totalSec: 60,
  }
  if (progress <= b.setupEnd) return 0
  if (progress >= b.actionEnd) return 1
  return (progress - b.setupEnd) / Math.max(0.01, b.actionEnd - b.setupEnd)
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
 * Smooth C1-continuous Slow Start -> Fast Middle Cruise -> Slow Finish curve
 * shared across Cup Shuffling and Number Wheel Spinning (0..1 action progress).
 */
const SEG1_END = 0.25
const SEG2_END = 0.56
const SEG2_WIDTH = SEG2_END - SEG1_END
const SEG3_WIDTH = 1 - SEG2_END
const BOOST_AMP = 1.15
const AREA_1 = 0.5 * SEG1_END
const AREA_2 = SEG2_WIDTH + BOOST_AMP * ((2 * SEG2_WIDTH) / Math.PI)
const AREA_3 = SEG3_WIDTH / 2.9
const TOTAL_AREA = AREA_1 + AREA_2 + AREA_3

export function getSpinMotionCurve(tNorm: number, start = 0, end = 1): number {
  if (tNorm <= start) return 0
  if (tNorm >= end) return 1

  const t = (tNorm - start) / Math.max(0.0001, end - start)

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

export function getSpinMotionSpeed(tNorm: number, start = 0, end = 1): number {
  if (tNorm <= start || tNorm >= end) return 0
  const t = (tNorm - start) / Math.max(0.0001, end - start)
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
