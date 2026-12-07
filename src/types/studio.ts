export type GameId = 'cup-ball-challenge' | 'lucky-number-wheel'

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
  | 'intro'     // 0–5s default (Opening)
  | 'setup'     // 5–10s default (Game Introduction + Options)
  | 'action'    // 10–35s default (Main Game 3D animation)
  | 'thinking'  // 35–45s default (Thinking Time / Countdown)
  | 'reveal'    // 45–53s default (Result Reveal)
  | 'ending'    // 53–60s default (Outro)

export type VideoQuality = '1080p' | '720p' | '540p'

export type AudioMode = 'sfx-only' | 'music-and-sfx' | 'muted'

export type ResultMode = 'manual' | 'random' | 'custom-pool'

export type CameraMode = 'cinematic' | 'top' | 'front' | 'side' | 'closeup'

export type SpeedPreset = 'slow' | 'medium' | 'fast'

export type DifficultyLevel = 'easy' | 'medium' | 'hard'

export type CupCountOption = 3 | 4 | 6 | 8 | 10 | 15 | 20

export interface InstagramAccount {
  id: string
  handle: string
  displayName: string
}

export interface TimelineSectionDurations {
  openingSec: number
  introSec: number
  mainGameSec: number
  thinkingSec: number
  revealSec: number
  outroSec: number
}

export interface ResultOption {
  value: string
  label: string
  colorHex?: string
}

export interface GameConfig {
  // Central Result Control + Camera + Common Controls
  resultMode: ResultMode
  customPool: string[]
  cameraMode: CameraMode
  revealAnswer: boolean
  speedMultiplier: number // 0.6..2.0
  speedPreset: SpeedPreset

  // Game 1: Cup & Ball Challenge
  cupCount: CupCountOption
  startingCup: number // 1..cupCount
  shuffleCount: number // 5..24
  cupDifficulty: DifficultyLevel

  // Game 2: Lucky Number Wheel (1..20)
  availableNumbers: number[]
  winningNumber: number
}

export interface VideoTextOverlays {
  customTitle: string
  openingText: string
  introText: string
  challengeText: string
  questionText: string
  answerPrefixText: string
  engagementText: string
  endingText: string
}

export interface StudioSettings {
  audioMode: AudioMode
  sfxEnabled: boolean
  musicEnabled: boolean
  masterVolume: number
  videoQuality: VideoQuality
  videoDurationSec: number
  sectionDurations: TimelineSectionDurations
  fps: 30
  overlays: VideoTextOverlays
  instagramAccounts: InstagramAccount[]
  publishingWebhookUrl: string
}

export interface SavedGamePreset {
  id: string
  name: string
  gameId: GameId
  config: GameConfig
  overlays: VideoTextOverlays
  createdAtLabel: string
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
  sfxProfile: 'cup' | 'wheel'
  defaultHook: string
  defaultIntroPrompt: string
  defaultQuestion: string
  defaultAnswerPrefix: string
}

export interface RecordedVideoAsset {
  id: string
  gameId: GameId
  gameTitle: string
  resultLabel: string
  thumbnailDataUrl?: string
  configSnapshot?: GameConfig
  overlaysSnapshot?: VideoTextOverlays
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
  actionProgress: number // normalized 0..1 within Main Game phase!
  isPlaying: boolean
  totalDurationSec: number
  roundSeed: number
  resolvedResultValue: string
  resolvedAnswerLabel: string
  resolvedQuestionLabel: string
  onWheelTick?: (pitchFactor?: number) => void
  onCue?: (cue: 'shuffle' | 'bounce' | 'rattle' | 'pop' | 'flip' | 'finish' | 'countdown') => void
}
