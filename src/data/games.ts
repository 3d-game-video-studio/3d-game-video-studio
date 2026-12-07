import type {
  CameraMode,
  DifficultyLevel,
  GameConfig,
  GameDefinition,
  MemoryMode,
  RaceTrackId,
  SpeedPreset,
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
  { name: 'White', hex: '#f8fafc' },
]

export function getColorHex(name: string): string {
  return COLOR_PALETTE.find((c) => c.name === name)?.hex ?? '#f59e0b'
}

export const CUP_COUNT_OPTIONS = [3, 4, 6, 8, 10, 15, 20] as const

export const CAMERA_MODE_OPTIONS: Array<{ id: CameraMode; label: string }> = [
  { id: 'cinematic', label: 'Cinematic Follow' },
  { id: 'top', label: 'Top View' },
  { id: 'front', label: 'Front View' },
  { id: 'side', label: 'Side View' },
  { id: 'closeup', label: 'Close-up' },
]

export const SPEED_PRESET_MAP: Record<SpeedPreset, number> = {
  slow: 0.75,
  medium: 1.0,
  fast: 1.55,
}

export const DIFFICULTY_META: Array<{ id: DifficultyLevel; label: string }> = [
  { id: 'easy', label: 'Easy' },
  { id: 'medium', label: 'Medium' },
  { id: 'hard', label: 'Hard' },
]

export const RACE_TRACK_META: Array<{ id: RaceTrackId; label: string; desc: string }> = [
  {
    id: 'mountain-track',
    label: 'Mountain Track',
    desc: 'High alpine drop with rock tunnel, sharp hairpins, and brass guardrails.',
  },
  {
    id: 'serpentine-chute',
    label: 'Serpentine S-Chute',
    desc: 'High-speed sweeping S-bends with mid-track deflection pegs.',
  },
  {
    id: 'canyon-slalom',
    label: 'Canyon Slalom',
    desc: 'Staggered pillar slalom and tunnel chicane.',
  },
  {
    id: 'spiral-ramp',
    label: 'Velocity Wave Ramp',
    desc: 'Dual-wave elevation drops, banked curve, and photo-finish straight.',
  },
]

export const MEMORY_MODE_META: Array<{ id: MemoryMode; label: string }> = [
  { id: 'number-memory', label: 'A: Number Memory' },
  { id: 'color-memory', label: 'B: Color Memory' },
  { id: 'position-memory', label: 'C: Position Memory' },
  { id: 'sequence-memory', label: 'D: Sequence Memory' },
  { id: 'missing-object', label: 'E: Missing Object' },
]

export const GAMES: GameDefinition[] = [
  {
    id: 'cup-ball-challenge',
    number: 1,
    title: 'Cup & Ball Challenge',
    subtitle: 'Traditional Weighted Shell Shuffle',
    badge: '3–20 CUPS',
    description:
      'Premium parlor shell cups reveal the starting ball, display "WATCH CAREFULLY!", shuffle smoothly across the dark walnut gaming table, and lift slowly to expose the true ball.',
    accentColor: '#f59e0b',
    stageBgCenter: '#0d3b2e',
    stageBgEdge: '#041410',
    sfxProfile: 'cup',
    defaultHook: 'CAN YOU FIND THE BALL?',
    defaultIntroPrompt: 'WATCH CAREFULLY!',
    defaultQuestion: 'WHICH CUP HOLDS THE BALL?',
    defaultAnswerPrefix: 'CORRECT ANSWER:',
  },
  {
    id: 'lucky-number-wheel',
    number: 2,
    title: 'Lucky Number Wheel',
    subtitle: '1–20 Precision Prize Wheel',
    badge: '1–20 SPINNER',
    description:
      'Weighted wood-and-brass prize wheel with customizable active numbers (1–20), Manual/Random/Custom Pool modes, real peg clicks, and precision slowdown onto your chosen number.',
    accentColor: '#fbbf24',
    stageBgCenter: '#27150b',
    stageBgEdge: '#0b0603',
    sfxProfile: 'wheel',
    defaultHook: 'CHOOSE YOUR LUCKY NUMBER!',
    defaultIntroPrompt: 'LOCK IN YOUR PICK!',
    defaultQuestion: 'WHICH NUMBER WILL WIN?',
    defaultAnswerPrefix: 'WINNING NUMBER:',
  },
  {
    id: 'rolling-ball-race',
    number: 3,
    title: 'Rolling Ball Race',
    subtitle: '3D Marble Physics Track Simulation',
    badge: '4 OR 6 BALLS',
    description:
      'Four or six glossy swirl marbles line up behind a starting gate countdown, roll through curves, tunnel, slopes, and bumper collisions until your winning ball crosses first.',
    accentColor: '#38bdf8',
    stageBgCenter: '#10253f',
    stageBgEdge: '#050b16',
    sfxProfile: 'race',
    defaultHook: 'PICK YOUR RACING BALL!',
    defaultIntroPrompt: '3, 2, 1, GO!',
    defaultQuestion: 'WHICH BALL CROSSES FIRST?',
    defaultAnswerPrefix: 'WINNER:',
  },
  {
    id: 'lucky-ball-machine',
    number: 4,
    title: 'Lucky Ball Machine',
    subtitle: 'Air-Jet Glass Mixing Chamber',
    badge: '10–50 BALLS',
    description:
      'Refractive acrylic lottery sphere mixes 10–50 numbered billiard balls via air circulation and collisions, extracts your winning ball through the chimney into the collection tray.',
    accentColor: '#34d399',
    stageBgCenter: '#1b143a',
    stageBgEdge: '#080515',
    sfxProfile: 'lottery',
    defaultHook: "LET'S FIND THE LUCKY BALL!",
    defaultIntroPrompt: 'WATCH THE MIXING CHAMBER!',
    defaultQuestion: 'WHICH BALL WILL EXIT?',
    defaultAnswerPrefix: 'SELECTED BALL:',
  },
  {
    id: 'color-selector',
    number: 5,
    title: 'Color Selector',
    subtitle: '6–10 Section Spectral Platter',
    badge: '6–10 COLORS',
    description:
      'Gloss-lacquered circular color selector with configurable 6 to 10 vibrant sections, spring metallic flapper, smooth slowdown, and spotlight illumination on the winning color.',
    accentColor: '#f43f5e',
    stageBgCenter: '#331124',
    stageBgEdge: '#10040b',
    sfxProfile: 'wheel',
    defaultHook: 'PICK YOUR COLOR!',
    defaultIntroPrompt: 'FOCUS ON YOUR COLOR!',
    defaultQuestion: 'WHICH COLOR WILL WIN?',
    defaultAnswerPrefix: 'WINNING COLOR:',
  },
  {
    id: 'follow-the-ball',
    number: 6,
    title: 'Follow The Ball',
    subtitle: 'Optical Tracking & Cross-Path Matrix',
    badge: 'CROSS PATHS',
    description:
      'Translucent crystal containers numbered 1–N perform ascending cross-path lane exchanges with figure-8 depth weaves before a 5-second visual tracking countdown reveal.',
    accentColor: '#22d3ee',
    stageBgCenter: '#0f2d3a',
    stageBgEdge: '#040e14',
    sfxProfile: 'cup',
    defaultHook: 'WATCH THE BALL CAREFULLY!',
    defaultIntroPrompt: 'TRACK EVERY CROSSOVER!',
    defaultQuestion: 'CAN YOU FOLLOW THE BALL?',
    defaultAnswerPrefix: 'CORRECT CUP:',
  },
  {
    id: 'memory-challenge',
    number: 7,
    title: 'Memory Challenge',
    subtitle: '5-Mode 3D Visual Recall Studio',
    badge: '5 MODES',
    description:
      'Interactive 3D tabletop board supporting Number Memory, Color Memory (spheres), Object Position (3D geometric relics), Sequence Spotlight, and Missing Object challenges.',
    accentColor: '#a78bfa',
    stageBgCenter: '#1e1b4b',
    stageBgEdge: '#09081c',
    sfxProfile: 'memory',
    defaultHook: 'TEST YOUR MEMORY!',
    defaultIntroPrompt: 'MEMORIZE EVERY DETAIL!',
    defaultQuestion: 'DO YOU REMEMBER?',
    defaultAnswerPrefix: 'ANSWER:',
  },
]

export const DEFAULT_GAME_CONFIG: GameConfig = {
  resultMode: 'manual',
  customPool: [],
  cameraMode: 'cinematic',
  revealAnswer: true,
  speedMultiplier: 1.0,
  speedPreset: 'medium',
  cupCount: 4,
  startingCup: 2,
  shuffleCount: 12,
  cupDifficulty: 'medium',
  availableNumbers: Array.from({ length: 20 }, (_, i) => i + 1),
  winningNumber: 14,
  raceBallCount: 6,
  raceColors: ['Crimson', 'Cobalt', 'Emerald', 'Gold', 'Violet', 'Amber'],
  raceTrack: 'mountain-track',
  obstaclesEnabled: true,
  winningBallColor: 'Cobalt',
  lotteryTotalBalls: 20,
  lotteryNumbers: Array.from({ length: 20 }, (_, i) => i + 1),
  lotteryColors: ['Crimson', 'Cobalt', 'Emerald', 'Amber', 'Violet', 'Cyan', 'Rose', 'Gold'],
  winningLotteryNumber: 17,
  lotteryCameraStyle: 'closeup',
  selectorColors: ['Crimson', 'Cobalt', 'Emerald', 'Gold', 'Amber', 'Violet', 'Rose', 'White'],
  winningColor: 'Emerald',
  followContainerCount: 4,
  followStartPos: 2,
  followFinalPos: 4,
  followComplexity: 'medium',
  followShuffleCount: 12,
  memoryMode: 'number-memory',
  memoryObjectCount: 8,
  memoryDifficulty: 'medium',
  memoryDisplaySec: 5,
  memoryShuffleEnabled: true,
}

export const DEFAULT_SETTINGS: StudioSettings = {
  audioMode: 'sfx-only',
  sfxEnabled: true,
  musicEnabled: false,
  masterVolume: 0.85,
  videoQuality: '1080p',
  videoDurationSec: 45,
  sectionDurations: {
    openingSec: 4,
    introSec: 4,
    mainGameSec: 19,
    thinkingSec: 8,
    revealSec: 6,
    outroSec: 4,
  },
  fps: 30,
  overlays: {
    customTitle: '',
    openingText: 'CAN YOU FIND THE BALL?',
    introText: 'FOCUS CAREFULLY!',
    challengeText: 'WATCH CLOSELY!',
    questionText: 'WHICH NUMBER WILL WIN?',
    answerPrefixText: '',
    engagementText: 'COMMENT YOUR ANSWER!',
    endingText: 'HOW MANY DID YOU GET RIGHT?',
  },
  instagramAccounts: [
    { id: 'ig-1', handle: '@reels_page_1', displayName: 'Instagram Page 1' },
    { id: 'ig-2', handle: '@reels_page_2', displayName: 'Instagram Page 2' },
  ],
  publishingWebhookUrl: '',
}
