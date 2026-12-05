export type GameId =
  | 'number-roulette'
  | 'color-wheel'
  | 'three-cup-ball'
  | 'four-cup-challenge'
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

export type VoiceLanguage = 'en' | 'hi' | 'mr'

export type TimelinePhase =
  | 'idle'
  | 'intro'     // 0–5s
  | 'setup'     // 5–10s
  | 'action'    // 10–30s
  | 'suspense'  // 30–40s
  | 'reveal'    // 40–45s
  | 'ending'    // 45–50s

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
  options: ResultOption[]
  defaultResult: string
  sfxProfile: 'wheel' | 'cup' | 'dice' | 'lottery'
}

export interface VoiceScripts {
  intro: Record<VoiceLanguage, string>
  countdown: Record<VoiceLanguage, string>
  midPromo: Record<VoiceLanguage, string>
  suspense: Record<VoiceLanguage, string>
  reveal: Record<VoiceLanguage, string>
}

export interface StudioSettings {
  language: VoiceLanguage
  selectedVoiceURI: string
  voiceEnabled: boolean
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
  disclaimerText: string
  endingHeadline: string
  endingSubheadline: string
  endingCta: string
  theme: StudioTheme
  scripts: VoiceScripts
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
  progress: number // 0..1
  roundSeed: number
}
