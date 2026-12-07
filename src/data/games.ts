import type {
  CameraMode,
  DifficultyLevel,
  GameConfig,
  GameDefinition,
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
