export type GameId =
  | 'number-roulette'
  | 'color-wheel'
  | 'two-cup-ball'
  | 'three-cup-ball'
  | 'four-cup-challenge'
  | 'six-cup-challenge'
  | 'eight-cup-challenge'
  | 'ten-cup-challenge'
  | 'fifteen-cup-challenge'
  | 'dice-roll'
  | 'lucky-number-wheel'
  | 'ball-lottery-machine'
  | 'number-pointer'
  | 'color-dice'
  | 'mystery-wheel'

export type GameCategory =
  | 'wheel'
  | 'number'
  | 'color'
  | 'cup'
  | 'dice'
  | 'lottery'

export type NavSection =
  | 'dashboard'
  | 'wheel'
  | 'number'
  | 'color'
  | 'cup'
  | 'dice'
  | 'lottery'
  | 'video-studio'
  | 'sunday-live'
  | 'settings'

export type TimelinePhase =
  | 'idle'
  | 'intro'     // 0–10%
  | 'setup'     // 10–20% (3-2-1-GO)
  | 'action'    // 20–60%
  | 'suspense'  // 60–80%
  | 'reveal'    // 80–90%
  | 'ending'    // 90–100%

export type VideoQuality = '1080p' | '720p' | '540p'

export type StudioTheme = 'obsidian-gold' | 'midnight-velvet' | 'royal-emerald'

export interface ResultOption {
  value: string
  label: string
  colorHex?: string
}

export interface GameDefinition {
  id: GameId
  number: number
  title: string
  shortTitle: string
  category: GameCategory
  categoryLabel: string
  description: string
  accentColor: string
  stageBgCenter: string
  stageBgEdge: string
  options: ResultOption[]
  defaultResult: string
  sfxProfile: 'wheel' | 'cup' | 'dice' | 'lottery'
}

export interface StudioSettings {
  sfxEnabled: boolean
  musicEnabled: boolean
  masterVolume: number
  videoQuality: VideoQuality
  videoDurationSec: number
  animationSpeed: number
  preferredFormat: 'auto-mp4' | 'webm'
  telegramUrl: string
  sundayLiveTitle: string
  sundayLiveMessage: string
  midPromoBannerText: string
  videoBottomCaption: string
  logoDataUrl: string
  disclaimerText: string
  endingHeadline: string
  endingSubheadline: string
  endingCta: string
  theme: StudioTheme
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
  sizeBytes: number
  createdAtLabel: string
}

export interface PlaybackState {
  isPlaying: boolean
  isRecording: boolean
  isLocked: boolean
  phase: TimelinePhase
  elapsedSec: number
  totalDurationSec: number
  progress: number
  roundSeed: number
}
