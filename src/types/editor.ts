export type VideoResolution = '1080x1920' | '720x1280'
export type DurationPreset = 15 | 18 | 20 | 30 | 45 | 60

export type SlideAnimationType =
  | 'fade-in'
  | 'fade-out'
  | 'zoom-in'
  | 'zoom-out'
  | 'slide-left'
  | 'slide-right'
  | 'slide-up'
  | 'slide-down'
  | 'scale'
  | 'rotate'
  | 'bounce'

export type TextAnimationType =
  | 'typewriter'
  | 'fade'
  | 'zoom'
  | 'slide'
  | 'pop-up'

export type TransitionType =
  | 'fade'
  | 'zoom'
  | 'swipe'
  | 'push'
  | 'dissolve'
  | 'slide-left'
  | 'slide-right'

export type BackgroundPresetId =
  | 'gold-particle'
  | 'gaming-neon'
  | 'purple-cinematic'
  | 'black-luxury'
  | 'cash-celebration'
  | 'trophy-background'
  | 'winner-celebration'
  | 'abstract-motion'

export type DecorKind =
  | 'trophy'
  | 'crown'
  | 'cash'
  | 'star'
  | 'verified'
  | 'sparkle'
  | 'ribbon'
  | 'flame'

export type ImageElementKind = 'custom' | 'winner' | 'payment'

export interface TextElement {
  id: string
  text: string
  x: number // percentage 0..100
  y: number // percentage 0..100
  fontSize: number // px at 1080px reference width
  color: string
  fontWeight: 700 | 800 | 900
  fontFamily:
    | 'gaming'
    | 'royal'
    | 'sans'
    | 'hindi-yatra'
    | 'hindi-modak'
    | 'hindi-amita'
    | 'hindi-laila'
    | 'hindi-arya'
    | 'hindi-ranga'
    | 'hindi-tillana'
    | 'hindi-gotu'
    | 'hindi-eczar'
    | 'hindi-poppins'
    | 'hindi-teko'
    | 'hindi-rozha'
    | 'hindi-kalam'
  align: 'left' | 'center' | 'right'
  shape?: 'pill' | 'circle'
  bgColor: string // e.g. 'transparent' or 'rgba(10, 8, 22, 0.78)'
  borderColor: string // e.g. 'transparent' or '#f5c542'
  glow: boolean
  animation: TextAnimationType
  animDuration: number // seconds
  animDelay: number // seconds
}

export interface ImageElement {
  id: string
  kind: ImageElementKind
  src: string // data URL or object URL in browser memory
  label: string
  subLabel: string
  x: number // center x percentage 0..100
  y: number // center y percentage 0..100
  width: number // percentage of canvas width 12..94
  height: number // percentage of canvas height 8..80
  borderRadius: 'circle' | 'rounded' | 'sharp'
  borderColor: string
  animDelay: number // seconds
  hideAtSec?: number // optional seconds when hidden
  rotationDeg?: number // optional slight tilt for stacked cards
}

export interface DecorElement {
  id: string
  kind: DecorKind
  x: number // percentage 0..100
  y: number // percentage 0..100
  size: number // px at 1080px reference width
  rotation: number // degrees -45..45
  opacity: number // 0.1..1
  color: string
}

export interface Slide {
  id: string
  title: string
  durationSec: number
  backgroundPreset: BackgroundPresetId
  customBackgroundUrl: string | null
  backgroundOverlayOpacity: number // 0..0.85
  slideAnimation: SlideAnimationType
  slideAnimDuration: number // seconds
  slideAnimDelay: number // seconds
  transition: TransitionType
  transitionDuration: number // seconds
  texts: TextElement[]
  images: ImageElement[]
  decors: DecorElement[]
}

export interface MusicTrack {
  fileName: string
  objectUrl: string
  audioBuffer: AudioBuffer | null
  durationSec: number
  volume: number // 0..1.5
  fadeInSec: number
  fadeOutSec: number
  trimStartSec: number
  trimEndSec: number
}

export interface ExportResult {
  blob: Blob
  objectUrl: string
  fileName: string
  mimeType: string
  width: number
  height: number
  durationSec: number
  sizeBytes: number
  encoderUsed: 'webcodecs-mp4' | 'mediarecorder'
}

export type SelectedElementRef =
  | { type: 'text'; id: string }
  | { type: 'image'; id: string }
  | { type: 'decor'; id: string }
  | null
