import type {
  FollowComplexity,
  GameConfig,
  GameDefinition,
  MemoryDifficulty,
  MemoryMode,
  RaceTrackId,
  StudioSettings,
} from '../types/studio'

export interface ColorOptionMeta {
  name: string
  hex: string
}

export const COLOR_PALETTE: ColorOptionMeta[] = [
  { name: 'Crimson', hex: '#dc2626' },
  { name: 'Cobalt', hex: '#2563eb' },
  { name: 'Emerald', hex: '#059669' },
  { name: 'Amber', hex: '#d97706' },
  { name: 'Violet', hex: '#7c3aed' },
  { name: 'Cyan', hex: '#0891b2' },
  { name: 'Rose', hex: '#e11d48' },
  { name: 'Teal', hex: '#0d9488' },
  { name: 'Gold', hex: '#eab308' },
  { name: 'Indigo', hex: '#4f46e5' },
]

export function getColorHex(name: string): string {
  return COLOR_PALETTE.find((c) => c.name === name)?.hex ?? '#f59e0b'
}

export const RACE_TRACK_META: Array<{ id: RaceTrackId; label: string; desc: string }> = [
  {
    id: 'serpentine-chute',
    label: 'Serpentine S-Chute',
    desc: 'High-speed sweeping S-bends with mid-track speed bumpers and brass guardrails.',
  },
  {
    id: 'canyon-slalom',
    label: 'Canyon Obstacle Slalom',
    desc: 'Steep drop incline with staggered deflection pillars and narrowing chicane.',
  },
  {
    id: 'spiral-ramp',
    label: 'Velocity Wave Ramp',
    desc: 'Rolling dual-wave elevation drops, banked curve, and photo-finish straight.',
  },
]

export const FOLLOW_COMPLEXITY_META: Array<{ id: FollowComplexity; label: string }> = [
  { id: 'standard', label: 'Standard Crosses' },
  { id: 'pro', label: 'Pro Accelerating' },
  { id: 'extreme', label: 'Extreme Simultaneous' },
]

export const MEMORY_MODE_META: Array<{ id: MemoryMode; label: string; promptPrefix: string }> = [
  { id: 'number-memory', label: 'Number Memory', promptPrefix: 'WHICH SLOT HAD' },
  { id: 'color-memory', label: 'Color Memory', promptPrefix: 'WHICH COLOR WAS IN' },
  { id: 'position-memory', label: 'Object Position Memory', promptPrefix: 'WHERE WAS OBJECT' },
  { id: 'sequence-memory', label: 'Sequence Memory', promptPrefix: 'WHAT CAME AFTER' },
  { id: 'missing-object', label: 'Missing Object Challenge', promptPrefix: 'WHICH ONE VANISHED?' },
]

export const MEMORY_DIFFICULTY_META: Array<{ id: MemoryDifficulty; label: string }> = [
  { id: 'easy', label: 'Easy (Orderly)' },
  { id: 'medium', label: 'Medium (Swapped)' },
  { id: 'hard', label: 'Hard (Dense Scramble)' },
]

export const GAMES: GameDefinition[] = [
  {
    id: 'cup-ball-challenge',
    number: 1,
    title: 'Cup & Ball Challenge',
    subtitle: '4-Cup Realistic Shell Shuffle',
    badge: '4 CUPS • TRACK',
    description:
      'Four weighted metallic-trimmed shell cups accelerate across an emerald felt table while tracking camera motion reveals the exact final cup location.',
    accentColor: '#f59e0b',
    stageBgCenter: '#0d3b2e',
    stageBgEdge: '#041410',
    sfxProfile: 'cup',
    defaultQuestion: 'WHICH CUP HOLDS THE BALL?',
  },
  {
    id: 'lucky-number-wheel',
    number: 2,
    title: 'Lucky Number Wheel',
    subtitle: '1–20 Precision Spin Wheel',
    badge: '1–20 • SPINNER',
    description:
      'Brushed brass & mahogany wheel with customizable active numbers (1–20), spring steel peg clicks, and physical deceleration onto your selected result.',
    accentColor: '#fbbf24',
    stageBgCenter: '#27150b',
    stageBgEdge: '#0b0603',
    sfxProfile: 'wheel',
    defaultQuestion: 'WHICH NUMBER WILL WIN?',
  },
  {
    id: 'rolling-ball-race',
    number: 3,
    title: 'Rolling Ball Race',
    subtitle: '3D Physics Slope & Track Race',
    badge: '4 OR 6 BALLS',
    description:
      'Four or six polished spheres race down banked 3D tracks with real rolling inertia, bumps, and dynamic chase camera while finishing cleanly in your chosen order.',
    accentColor: '#38bdf8',
    stageBgCenter: '#10253f',
    stageBgEdge: '#050b16',
    sfxProfile: 'race',
    defaultQuestion: 'WHICH BALL CROSSES FIRST?',
  },
  {
    id: 'lucky-ball-machine',
    number: 4,
    title: 'Lucky Ball Machine',
    subtitle: 'Air-Jet Glass Mixing Chamber',
    badge: 'LOTTERY DRAW',
    description:
      'Refractive crystal mixing globe circulates numbered colored spheres via air turbulence until your chosen ball climbs the brass extraction tube to close-up view.',
    accentColor: '#34d399',
    stageBgCenter: '#1b143a',
    stageBgEdge: '#080515',
    sfxProfile: 'lottery',
    defaultQuestion: 'WHICH NUMBERED BALL EXITS?',
  },
  {
    id: 'color-selector',
    number: 5,
    title: 'Color Selector',
    subtitle: '6–10 Section Platter Wheel',
    badge: '6–10 COLORS',
    description:
      'Rich PBR rotating color platter with configurable 6 to 10 spectral wedges, spring pointer deflection, glossy lighting sweep, and spotlight reveal on your color.',
    accentColor: '#f43f5e',
    stageBgCenter: '#331124',
    stageBgEdge: '#10040b',
    sfxProfile: 'wheel',
    defaultQuestion: 'WHICH COLOR WILL IT STOP ON?',
  },
  {
    id: 'follow-the-ball',
    number: 6,
    title: 'Follow The Ball',
    subtitle: 'Translucent Crystal Cup Tracking',
    badge: '3 OR 4 CUPS',
    description:
      'Three or four optical glass containers cross and swap along escalating trajectories while keeping the glowing golden sphere visibly tracked inside.',
    accentColor: '#22d3ee',
    stageBgCenter: '#0f2d3a',
    stageBgEdge: '#040e14',
    sfxProfile: 'cup',
    defaultQuestion: 'WHERE DID THE BALL END UP?',
  },
  {
    id: 'memory-challenge',
    number: 7,
    title: 'Memory Challenge',
    subtitle: '5-Mode 3D Visual Recall Studio',
    badge: '6–12 OBJECTS',
    description:
      'Interactive 3D plinth grid supporting Number, Color, Position, Sequence, and Missing Object modes with configurable display window before question & reveal.',
    accentColor: '#a78bfa',
    stageBgCenter: '#1e1b4b',
    stageBgEdge: '#09081c',
    sfxProfile: 'memory',
    defaultQuestion: 'DO YOU REMEMBER THE ANSWER?',
  },
]

export const CUP_COUNT_OPTIONS = [3, 4, 6, 8, 10, 15, 20] as const

export const DEFAULT_GAME_CONFIG: GameConfig = {
  revealAnswer: true,
  speedMultiplier: 1.0,
  cupCount: 4,
  startingCup: 2,
  shuffleCount: 12,
  availableNumbers: Array.from({ length: 20 }, (_, i) => i + 1),
  winningNumber: 7,
  raceBallCount: 6,
  raceColors: ['Crimson', 'Cobalt', 'Emerald', 'Amber', 'Violet', 'Cyan'],
  raceTrack: 'serpentine-chute',
  winningBallColor: 'Gold',
  lotteryNumbers: Array.from({ length: 15 }, (_, i) => i + 1),
  lotteryColors: ['Crimson', 'Cobalt', 'Emerald', 'Amber', 'Violet', 'Cyan', 'Rose', 'Gold'],
  winningLotteryNumber: 9,
  selectorColors: ['Crimson', 'Cobalt', 'Emerald', 'Amber', 'Violet', 'Cyan', 'Rose', 'Gold'],
  winningColor: 'Emerald',
  followContainerCount: 4,
  followStartPos: 2,
  followFinalPos: 4,
  followComplexity: 'pro',
  followShuffleCount: 10,
  memoryMode: 'missing-object',
  memoryObjectCount: 8,
  memoryDifficulty: 'medium',
  memoryDisplaySec: 5,
}

export const DEFAULT_SETTINGS: StudioSettings = {
  audioMode: 'sfx-only',
  sfxEnabled: true,
  musicEnabled: false,
  masterVolume: 0.85,
  videoQuality: '1080p',
  videoDurationSec: 45,
  fps: 30,
  overlays: {
    customTitle: '',
    openingText: 'CAN YOU FIND THE BALL?',
    challengeText: 'FOCUS CAREFULLY!',
    questionText: 'WHICH NUMBER WILL WIN?',
    engagementText: 'COMMENT YOUR ANSWER!',
    endingText: 'HOW MANY DID YOU GET RIGHT?',
  },
  instagramAccounts: [
    { id: 'ig-1', handle: '@reels_page_1', displayName: 'Instagram Page 1' },
    { id: 'ig-2', handle: '@reels_page_2', displayName: 'Instagram Page 2' },
  ],
  publishingWebhookUrl: '',
}
