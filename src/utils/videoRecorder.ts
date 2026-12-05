import type {
  RecordedVideoAsset,
  StudioSettings,
  TimelinePhase,
  VideoQuality,
  GameDefinition,
} from '../types/studio'
import { audioEngine } from './audioEngine'
import { getOriginalGameName } from '../data/games'

export interface RecorderFrameState {
  game: GameDefinition
  resultLabel: string
  phase: TimelinePhase
  progress: number
  elapsedSec: number
  totalDurationSec: number
  settings: StudioSettings
}

const QUALITY_MAP: Record<VideoQuality, { width: number; height: number; bitrate: number }> = {
  '1080p': { width: 1080, height: 1920, bitrate: 6_500_000 },
  '720p': { width: 720, height: 1280, bitrate: 3_800_000 },
  '540p': { width: 540, height: 960, bitrate: 2_200_000 },
}

export function detectBestMimeType(preferred: StudioSettings['preferredFormat']): {
  mimeType: string
  extension: 'mp4' | 'webm'
} {
  if (typeof MediaRecorder === 'undefined') {
    return { mimeType: 'video/webm', extension: 'webm' }
  }

  const mp4Candidates = [
    'video/mp4;codecs=avc1.42E01E,mp4a.40.2',
    'video/mp4;codecs=avc1',
    'video/mp4',
  ]
  const webmCandidates = [
    'video/webm;codecs=vp9,opus',
    'video/webm;codecs=vp8,opus',
    'video/webm;codecs=vp9',
    'video/webm',
  ]

  if (preferred === 'auto-mp4') {
    for (const mime of mp4Candidates) {
      if (MediaRecorder.isTypeSupported(mime)) {
        return { mimeType: mime, extension: 'mp4' }
      }
    }
  }

  for (const mime of webmCandidates) {
    if (MediaRecorder.isTypeSupported(mime)) {
      return { mimeType: mime, extension: 'webm' }
    }
  }

  return { mimeType: '', extension: 'webm' }
}

export class StudioVideoRecorder {
  private ctx: CanvasRenderingContext2D | null = null
  private recorder: MediaRecorder | null = null
  private chunks: BlobPart[] = []
  private rafId: number | null = null
  private lastDrawAt = 0
  private activeStream: MediaStream | null = null
  private isActive = false
  private mimeInfo: { mimeType: string; extension: 'mp4' | 'webm' } = {
    mimeType: 'video/webm',
    extension: 'webm',
  }
  private dimensions = { width: 1080, height: 1920 }
  private cachedLogoSrc = ''
  private cachedLogoImg: HTMLImageElement | null = null

  private getLogoImage(src: string): HTMLImageElement | null {
    if (!src) {
      this.cachedLogoSrc = ''
      this.cachedLogoImg = null
      return null
    }
    if (src !== this.cachedLogoSrc) {
      this.cachedLogoSrc = src
      const img = new Image()
      img.src = src
      this.cachedLogoImg = img
    }
    if (this.cachedLogoImg && this.cachedLogoImg.complete && this.cachedLogoImg.naturalWidth > 0) {
      return this.cachedLogoImg
    }
    return null
  }

  public start(
    getWebGLCanvas: () => HTMLCanvasElement | null,
    getState: () => RecorderFrameState,
    onStopComplete: (asset: RecordedVideoAsset) => void,
    onError: (msg: string) => void,
  ): boolean {
    if (this.isActive) return false
    const state = getState()
    const preset = QUALITY_MAP[state.settings.videoQuality]
    this.dimensions = { width: preset.width, height: preset.height }

    const compositor = document.createElement('canvas')
    compositor.width = preset.width
    compositor.height = preset.height
    const ctx = compositor.getContext('2d')
    if (!ctx) {
      onError('Could not initialize 2D compositor canvas for video recording.')
      return false
    }

    if (typeof compositor.captureStream !== 'function' || typeof MediaRecorder === 'undefined') {
      onError('Video recording (MediaRecorder / captureStream) is not supported in this browser.')
      return false
    }

    this.ctx = ctx
    this.chunks = []
    this.mimeInfo = detectBestMimeType(state.settings.preferredFormat)

    // Draw initial frame before creating stream
    this.drawFrame(getWebGLCanvas(), state)

    const videoStream = compositor.captureStream(30)
    const audioStream = audioEngine.getRecordingAudioStream(state.settings)
    const combinedTracks: MediaStreamTrack[] = [...videoStream.getVideoTracks()]
    if (audioStream) {
      combinedTracks.push(...audioStream.getAudioTracks())
    }
    const combinedStream = new MediaStream(combinedTracks)
    this.activeStream = combinedStream

    try {
      const options: MediaRecorderOptions = {
        videoBitsPerSecond: preset.bitrate,
      }
      if (this.mimeInfo.mimeType) {
        options.mimeType = this.mimeInfo.mimeType
      }
      const recorder = new MediaRecorder(combinedStream, options)
      this.recorder = recorder

      recorder.ondataavailable = (ev) => {
        if (ev.data && ev.data.size > 0) {
          this.chunks.push(ev.data)
        }
      }

      recorder.onerror = () => {
        this.cleanupTracks()
        this.isActive = false
        onError('MediaRecorder encountered an error during video encoding.')
      }

      recorder.onstop = () => {
        const finalMime = recorder.mimeType || this.mimeInfo.mimeType || 'video/webm'
        const ext: 'mp4' | 'webm' = finalMime.includes('mp4') ? 'mp4' : 'webm'
        const blob = new Blob(this.chunks, { type: finalMime })
        const objectUrl = URL.createObjectURL(blob)
        const latestState = getState()

        this.chunks = []
        this.cleanupTracks()
        this.isActive = false

        onStopComplete({
          id: `clip-${Date.now()}`,
          gameId: latestState.game.id,
          gameTitle: latestState.game.title,
          resultLabel: latestState.resultLabel,
          blob,
          objectUrl,
          mimeType: finalMime,
          fileExtension: ext,
          durationSec: latestState.totalDurationSec,
          width: this.dimensions.width,
          height: this.dimensions.height,
          sizeBytes: blob.size,
          createdAtLabel: new Date().toLocaleTimeString(),
        })
      }

      recorder.start(500)
      this.isActive = true
      this.lastDrawAt = 0

      const tick = (now: number) => {
        if (!this.isActive) return
        if (now - this.lastDrawAt >= 32) {
          this.lastDrawAt = now
          this.drawFrame(getWebGLCanvas(), getState())
        }
        this.rafId = window.requestAnimationFrame(tick)
      }
      this.rafId = window.requestAnimationFrame(tick)
      return true
    } catch (err) {
      this.cleanupTracks()
      this.isActive = false
      onError(err instanceof Error ? err.message : 'Failed to start MediaRecorder.')
      return false
    }
  }

  public stop(): void {
    if (this.rafId !== null) {
      window.cancelAnimationFrame(this.rafId)
      this.rafId = null
    }
    this.isActive = false
    if (this.recorder && this.recorder.state !== 'inactive') {
      try {
        this.recorder.stop()
      } catch {
        this.cleanupTracks()
      }
    } else {
      this.cleanupTracks()
    }
  }

  public abort(): void {
    if (this.rafId !== null) {
      window.cancelAnimationFrame(this.rafId)
      this.rafId = null
    }
    this.isActive = false
    if (this.recorder && this.recorder.state !== 'inactive') {
      this.recorder.onstop = null
      try {
        this.recorder.stop()
      } catch {
        // Ignore
      }
    }
    this.chunks = []
    this.cleanupTracks()
  }

  private cleanupTracks(): void {
    if (this.activeStream) {
      this.activeStream.getTracks().forEach((t) => t.stop())
      this.activeStream = null
    }
    this.recorder = null
  }

  private drawFrame(webglCanvas: HTMLCanvasElement | null, state: RecorderFrameState): void {
    const ctx = this.ctx
    if (!ctx) return
    const W = this.dimensions.width
    const H = this.dimensions.height
    const s = W / 1080 // scale factor relative to 1080x1920

    // Seamless vibrant non-black radial backdrop unique to each game
    const centerHex = state.game.stageBgCenter || '#0f6b47'
    const edgeHex = state.game.stageBgEdge || '#064e3b'
    const bg = ctx.createRadialGradient(W / 2, H * 0.45, 80 * s, W / 2, H * 0.48, H * 0.68)
    bg.addColorStop(0, centerHex)
    bg.addColorStop(0.55, centerHex)
    bg.addColorStop(1, edgeHex)
    ctx.fillStyle = bg
    ctx.fillRect(0, 0, W, H)

    // Draw 3D WebGL scene seamlessly into the center (no rectangular box border!)
    const stageTop = 255 * s
    const stageH = 1140 * s
    const stageX = 0
    const stageW = W

    ctx.save()
    ctx.beginPath()
    ctx.rect(stageX, stageTop, stageW, stageH)
    ctx.clip()

    if (webglCanvas && webglCanvas.width > 0 && webglCanvas.height > 0) {
      const srcRatio = webglCanvas.width / webglCanvas.height
      const dstRatio = stageW / stageH
      let dw = stageW
      let dh = stageH
      let dx = stageX
      let dy = stageTop

      // Contain-fit so the entire 3D game stays 100% visible with zero side cropping
      if (srcRatio > dstRatio) {
        dw = stageW
        dh = dw / srcRatio
        dy = stageTop + (stageH - dh) / 2
      } else {
        dh = stageH
        dw = dh * srcRatio
        dx = stageX + (stageW - dw) / 2
      }
      try {
        ctx.drawImage(webglCanvas, dx, dy, dw, dh)
      } catch {
        // Ignore transient WebGL frame errors
      }
    }

    // Smooth edge feathering into the game's unique stageBgCenter color
    const topFade = ctx.createLinearGradient(0, stageTop, 0, stageTop + 80 * s)
    topFade.addColorStop(0, centerHex)
    topFade.addColorStop(1, hexToRgba(centerHex, 0))
    ctx.fillStyle = topFade
    ctx.fillRect(stageX, stageTop, stageW, 80 * s)

    const botFade = ctx.createLinearGradient(0, stageTop + stageH - 80 * s, 0, stageTop + stageH)
    botFade.addColorStop(0, hexToRgba(centerHex, 0))
    botFade.addColorStop(1, centerHex)
    ctx.fillStyle = botFade
    ctx.fillRect(stageX, stageTop + stageH - 80 * s, stageW, 80 * s)

    ctx.restore()

    // Top Safe-Zone: Dead-center Circular YOUTH GAMES Logo + Original Game Name directly below (without "3D")
    const logoImg = this.getLogoImage(state.settings.logoDataUrl || './youth-games-logo.jpg')
    if (logoImg) {
      const lr = 66 * s
      const lcx = W / 2
      const lcy = 115 * s
      ctx.save()
      ctx.beginPath()
      ctx.arc(lcx, lcy, lr, 0, Math.PI * 2)
      ctx.clip()
      const minSide = Math.min(logoImg.naturalWidth, logoImg.naturalHeight)
      const sx = (logoImg.naturalWidth - minSide) / 2
      const sy = (logoImg.naturalHeight - minSide) / 2
      ctx.drawImage(logoImg, sx, sy, minSide, minSide, lcx - lr, lcy - lr, lr * 2, lr * 2)
      ctx.restore()

      ctx.save()
      ctx.beginPath()
      ctx.arc(lcx, lcy, lr + 2 * s, 0, Math.PI * 2)
      ctx.lineWidth = 4 * s
      ctx.strokeStyle = '#fbbf24'
      ctx.stroke()
      ctx.restore()
    }

    ctx.save()
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillStyle = '#fde68a'
    ctx.font = `800 ${42 * s}px "Cinzel", serif`
    ctx.shadowColor = 'rgba(0, 0, 0, 0.55)'
    ctx.shadowBlur = 12 * s
    ctx.fillText(getOriginalGameName(state.game.title).toUpperCase(), W / 2, 216 * s, W - 120 * s)
    ctx.restore()

    // Phase-specific Overlays inside the middle game area
    if (state.phase === 'setup') {
      const rawCd = ((state.progress - 0.1) / 0.1) * 4
      const cdIdx = Math.min(3, Math.max(0, Math.floor(rawCd)))
      const cdBeat = Math.min(1, Math.max(0, rawCd - cdIdx))
      const zoomScale = 1.38 - cdBeat * 0.42
      const cdLabel = ['3', '2', '1', 'GO!'][cdIdx]

      // Clean box-free centered countdown text with crisp drop shadow
      ctx.save()
      ctx.translate(W / 2, stageTop + stageH / 2)
      ctx.scale(zoomScale, zoomScale)
      ctx.shadowColor = 'rgba(0, 0, 0, 0.72)'
      ctx.shadowBlur = 24 * s
      ctx.shadowOffsetY = 6 * s
      ctx.fillStyle = cdIdx === 3 ? '#fbbf24' : '#ffffff'
      ctx.font = `900 ${cdIdx === 3 ? 150 * s : 210 * s}px "Cinzel", serif`
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      ctx.fillText(cdLabel, 0, 0)
      ctx.restore()
    } else if (state.phase === 'reveal' || state.phase === 'ending') {
      // Huge bold centered winning result directly over the center of the game
      ctx.save()
      const centerY = stageTop + stageH / 2
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      ctx.shadowColor = 'rgba(0, 0, 0, 0.85)'
      ctx.shadowBlur = 28 * s
      ctx.shadowOffsetY = 6 * s

      ctx.fillStyle = '#fde68a'
      ctx.font = `800 ${36 * s}px "Plus Jakarta Sans", sans-serif`
      ctx.fillText('WINNER', W / 2, centerY - 96 * s)

      ctx.fillStyle = '#ffffff'
      ctx.font = `900 ${136 * s}px "Cinzel", serif`
      ctx.fillText(state.resultLabel.toUpperCase(), W / 2, centerY + 14 * s, W - 120 * s)
      ctx.restore()
    }

    // Bottom English Telegram-Bio Gift Promo + Very Small English Rules Notice Below
    const capX = 52 * s
    const capY = 1435 * s
    const capW = W - 104 * s
    const capH = 295 * s

    ctx.fillStyle = 'rgba(255, 255, 255, 0.14)'
    roundRectFill(ctx, capX, capY, capW, capH, 32 * s)
    ctx.strokeStyle = 'rgba(253, 230, 138, 0.7)'
    ctx.lineWidth = 3 * s
    roundRectStroke(ctx, capX, capY, capW, capH, 32 * s)

    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'

    ctx.fillStyle = '#fbbf24'
    ctx.font = `800 ${26 * s}px "Plus Jakarta Sans", sans-serif`
    ctx.fillText(state.settings.endingHeadline, W / 2, capY + 62 * s)

    ctx.fillStyle = '#ffffff'
    ctx.font = `700 ${31 * s}px "Plus Jakarta Sans", sans-serif`
    drawWrappedText(
      ctx,
      state.settings.videoBottomCaption || state.settings.midPromoBannerText || state.settings.endingCta,
      W / 2,
      capY + 132 * s,
      capW - 88 * s,
      44 * s,
      3,
    )

    // Very small English entertainment rules at the very bottom
    if (state.settings.disclaimerText.trim()) {
      ctx.fillStyle = 'rgba(255, 255, 255, 0.76)'
      ctx.font = `500 ${17 * s}px "Plus Jakarta Sans", sans-serif`
      drawWrappedText(
        ctx,
        state.settings.disclaimerText,
        W / 2,
        1775 * s,
        W - 110 * s,
        24 * s,
        3,
      )
    }
  }
}

function hexToRgba(hex: string, alpha: number): string {
  const clean = hex.replace('#', '')
  if (clean.length !== 6) return `rgba(15, 107, 71, ${alpha})`
  const r = parseInt(clean.slice(0, 2), 16)
  const g = parseInt(clean.slice(2, 4), 16)
  const b = parseInt(clean.slice(4, 6), 16)
  return `rgba(${r}, ${g}, ${b}, ${alpha})`
}

function drawWrappedText(
  ctx: CanvasRenderingContext2D,
  text: string,
  cx: number,
  startY: number,
  maxWidth: number,
  lineHeight: number,
  maxLines: number,
) {
  const words = text.trim().split(/\s+/)
  const lines: string[] = []
  let line = ''

  for (const w of words) {
    const test = line ? `${line} ${w}` : w
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line)
      line = w
      if (lines.length === maxLines - 1) break
    } else {
      line = test
    }
  }
  if (line && lines.length < maxLines) {
    lines.push(line)
  }

  lines.forEach((ln, idx) => {
    ctx.fillText(ln, cx, startY + idx * lineHeight)
  })
}

function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath()
  ctx.moveTo(x + r, y)
  ctx.arcTo(x + w, y, x + w, y + h, r)
  ctx.arcTo(x + w, y + h, x, y + h, r)
  ctx.arcTo(x, y + h, x, y, r)
  ctx.arcTo(x, y, x + w, y, r)
  ctx.closePath()
}

function roundRectFill(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  roundRect(ctx, x, y, w, h, r)
  ctx.fill()
}

function roundRectStroke(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  roundRect(ctx, x, y, w, h, r)
  ctx.stroke()
}

export const studioVideoRecorder = new StudioVideoRecorder()
