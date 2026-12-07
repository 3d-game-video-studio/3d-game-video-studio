export type GameId =
  | 'cup-ball-challenge'
  | 'lucky-number-wheel'
  | 'rolling-ball-race'
  | 'lucky-ball-machine'
  | 'color-selector'
  | 'follow-the-ball'
  | 'memory-challenge'

export type NavSection =
  | 'home'
  | 'all-games'
  | 'create-video'
  | 'video-preview'
  | 'my-videos'
  | 'game-settings'
  | 'export-videos'

export type TimelinePhase =
  | 'idle'
  | 'intro'     // 0–8%
  | 'setup'     // 8–14%
  | 'action'    // 14–72%
  | 'thinking'  // 72–86%
  | 'reveal'    // 86–94%
  | 'ending'    // 94–100%

export type VideoQuality = '1080p' | '720p' | '540p'

export type AudioMode = 'sfx-only' | 'music-and-sfx' | 'muted'

export type RaceTrackId = 'serpentine-chute' | 'canyon-slalom' | 'spiral-ramp'

export type FollowComplexity = 'standard' | 'pro' | 'extreme'

export type MemoryMode =
  | 'number-memory'
  | 'color-memory'
  | 'position-memory'
  | 'sequence-memory'
  | 'missing-object'

export type MemoryDifficulty = 'easy' | 'medium' | 'hard'

export interface ResultOption {
  value: string
  label: string
  colorHex?: string
}

export type CupCountOption = 3 | 4 | 6 | 8 | 10 | 15 | 20

export interface InstagramAccount {
  id: string
  handle: string
  displayName: string
}

export interface GameConfig {
  // Common
  revealAnswer: boolean
  speedMultiplier: number // 0.6..2.0
  // Game 1: Cup & Ball Challenge (3, 4, 6, 8, 10, 15, 20 cups)
  cupCount: CupCountOption
  startingCup: number // 1..cupCount
  shuffleCount: number // 6..24
  // Game 2: Lucky Number Wheel (1-5, 1-10, 1-20)
  availableNumbers: number[]
  winningNumber: number
  // Game 3: Rolling Ball Race (4 or 6 balls)
  raceBallCount: 4 | 6
  raceColors: string[]
  raceTrack: RaceTrackId
  winningBallColor: string
  // Game 4: Lucky Ball Machine
  lotteryNumbers: number[]
  lotteryColors: string[]
  winningLotteryNumber: number
  // Game 5: Color Selector (6..10 colors)
  selectorColors: string[]
  winningColor: string
  // Game 6: Follow The Ball (3, 4, 6, 8, 10, 15, 20 translucent cups)
  followContainerCount: CupCountOption
  followStartPos: number // 1..followContainerCount
  followFinalPos: number // 1..followContainerCount
  followComplexity: FollowComplexity
  followShuffleCount: number // 6..20
  // Game 7: Memory Challenge (6..12 objects)
  memoryMode: MemoryMode
  memoryObjectCount: 6 | 8 | 10 | 12
  memoryDifficulty: MemoryDifficulty
  memoryDisplaySec: number // 3..10
}

export interface VideoTextOverlays {
  customTitle: string
  openingText: string
  challengeText: string
  questionText: string
  engagementText: string
  endingText: string
}

export interface StudioSettings {
  audioMode: AudioMode
  sfxEnabled: boolean
  musicEnabled: boolean
  masterVolume: number
  videoQuality: VideoQuality
  videoDurationSec: number // 45-60 primary presets, 15-120 custom testing range
  fps: 30
  overlays: VideoTextOverlays
  instagramAccounts: InstagramAccount[]
  publishingWebhookUrl: string
}

export interface GameDefinition {
  id: GameId
  number: number
  title: string
  subtitle: string
  badge: string
  description: string
  accentColor: string
  stageBgCenter: string
  stageBgEdge: string
  sfxProfile: 'cup' | 'wheel' | 'race' | 'lottery' | 'memory'
  defaultQuestion: string
}

export interface RecordedVideoAsset {
  id: string
  gameId: GameId
  gameTitle: string
  resultLabel: string
  blob: Blob
  objectUrl: string
  mimeType: string
  fileExtension: 'mp4' | 'webm'
  durationSec: number
  width: number
  height: number
  fps: number
  sizeBytes: number
  createdAtLabel: string
}

export interface GameSceneProps {
  gameId: GameId
  config: GameConfig
  progress: number
  phase: TimelinePhase
  isPlaying: boolean
  totalDurationSec: number
  roundSeed: number
  resolvedAnswerLabel: string
  resolvedQuestionLabel: string
  onWheelTick?: (pitchFactor?: number) => void
  onCue?: (cue: 'shuffle' | 'bounce' | 'rattle' | 'pop' | 'flip' | 'finish') => void
}
