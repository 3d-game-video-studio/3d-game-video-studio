import type {
  GameConfig,
  GameDefinition,
  RecordedVideoAsset,
  StudioSettings,
  TimelinePhase,
  VideoQuality,
} from '../types/studio'
import { audioEngine } from './audioEngine'

export interface RecorderFrameState {
  game: GameDefinition
  config: GameConfig
  resultLabel: string
  questionLabel: string
  phase: TimelinePhase
  progress: number
  elapsedSec: number
  totalDurationSec: number
  settings: StudioSettings
}

const QUALITY_MAP: Record<VideoQuality, { width: number; height: number; bitrate: number }> = {
  '1080p': { width: 1080, height: 1920, bitrate: 7_000_000 },
  '720p': { width: 720, height: 1280, bitrate: 4_000_000 },
  '540p': { width: 540, height: 960, bitrate: 2_400_000 },
}

export function detectBestMimeType(): {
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

  for (const mime of mp4Candidates) {
    if (MediaRecorder.isTypeSupported(mime)) {
      return { mimeType: mime, extension: 'mp4' }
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
  private isPaused = false
  private mimeInfo: { mimeType: string; extension: 'mp4' | 'webm' } = {
    mimeType: 'video/webm',
    extension: 'webm',
  }
  private dimensions = { width: 1080, height: 1920 }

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
    this.isPaused = false
    this.mimeInfo = detectBestMimeType()

    this.drawFrame(getWebGLCanvas(), state)

    const videoStream = compositor.captureStream(state.settings.fps)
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
        this.isPaused = false
        onError('MediaRecorder encountered an error during encoding.')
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
        this.isPaused = false

        onStopComplete({
          id: `clip-${Date.now()}`,
          gameId: latestState.game.id,
          gameTitle: latestState.settings.overlays.customTitle.trim() || latestState.game.title,
          resultLabel: latestState.config.revealAnswer ? latestState.resultLabel : 'Challenge (Mystery)',
          blob,
          objectUrl,
          mimeType: finalMime,
          fileExtension: ext,
          durationSec: latestState.totalDurationSec,
          width: this.dimensions.width,
          height: this.dimensions.height,
          fps: latestState.settings.fps,
          sizeBytes: blob.size,
          createdAtLabel: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        })
      }

      recorder.start(400)
      this.isActive = true
      this.lastDrawAt = 0

      const tick = (now: number) => {
        if (!this.isActive) return
        if (!this.isPaused && now - this.lastDrawAt >= 31) {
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

  public pause(): void {
    this.isPaused = true
    if (this.recorder && this.recorder.state === 'recording' && typeof this.recorder.pause === 'function') {
      try {
        this.recorder.pause()
      } catch {
        // Ignore if unsupported
      }
    }
  }

  public resume(): void {
    this.isPaused = false
    if (this.recorder && this.recorder.state === 'paused' && typeof this.recorder.resume === 'function') {
      try {
        this.recorder.resume()
      } catch {
        // Ignore if unsupported
      }
    }
  }

  public stop(): void {
    if (this.rafId !== null) {
      window.cancelAnimationFrame(this.rafId)
      this.rafId = null
    }
    this.isActive = false
    this.isPaused = false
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
    this.isPaused = false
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
    const s = W / 1080

    const centerHex = state.game.stageBgCenter || '#0f2d3a'
    const edgeHex = state.game.stageBgEdge || '#040e14'
    const bg = ctx.createRadialGradient(W / 2, H * 0.48, 80 * s, W / 2, H * 0.5, H * 0.7)
    bg.addColorStop(0, centerHex)
    bg.addColorStop(0.55, centerHex)
    bg.addColorStop(1, edgeHex)
    ctx.fillStyle = bg
    ctx.fillRect(0, 0, W, H)

    const stageTop = 320 * s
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

    const topFade = ctx.createLinearGradient(0, stageTop, 0, stageTop + 90 * s)
    topFade.addColorStop(0, centerHex)
    topFade.addColorStop(1, hexToRgba(centerHex, 0))
    ctx.fillStyle = topFade
    ctx.fillRect(stageX, stageTop, stageW, 90 * s)

    const botFade = ctx.createLinearGradient(0, stageTop + stageH - 90 * s, 0, stageTop + stageH)
    botFade.addColorStop(0, hexToRgba(centerHex, 0))
    botFade.addColorStop(1, centerHex)
    ctx.fillStyle = botFade
    ctx.fillRect(stageX, stageTop + stageH - 90 * s, stageW, 90 * s)
    ctx.restore()

    // Top Safe-Zone Title Bar (customTitle or Game Title)
    const displayTitle = (state.settings.overlays.customTitle.trim() || state.game.title).toUpperCase()
    ctx.save()
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillStyle = '#fde68a'
    ctx.font = `800 ${46 * s}px "Cinzel", serif`
    ctx.shadowColor = 'rgba(0, 0, 0, 0.7)'
    ctx.shadowBlur = 16 * s
    ctx.fillText(displayTitle, W / 2, 210 * s, W - 120 * s)
    ctx.restore()

    // Phase-specific Overlays matching Intro -> Setup -> Action -> Thinking -> Reveal -> Ending
    const ov = state.settings.overlays
    const centerY = stageTop + stageH / 2

    if (state.phase === 'intro' && ov.openingText.trim()) {
      ctx.save()
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      ctx.shadowColor = 'rgba(0, 0, 0, 0.85)'
      ctx.shadowBlur = 22 * s
      ctx.fillStyle = '#ffffff'
      ctx.font = `900 ${52 * s}px "Plus Jakarta Sans", sans-serif`
      drawWrappedText(ctx, ov.openingText.toUpperCase(), W / 2, 310 * s, W - 140 * s, 64 * s, 2)
      ctx.restore()
    } else if (state.phase === 'setup') {
      const rawCd = ((state.progress - 0.08) / 0.06) * 4
      const cdIdx = Math.min(3, Math.max(0, Math.floor(rawCd)))
      const cdBeat = Math.min(1, Math.max(0, rawCd - cdIdx))
      const zoomScale = 1.38 - cdBeat * 0.4

      if (ov.challengeText.trim()) {
        ctx.save()
        ctx.textAlign = 'center'
        ctx.textBaseline = 'middle'
        ctx.fillStyle = '#fde68a'
        ctx.font = `800 ${36 * s}px "Plus Jakarta Sans", sans-serif`
        ctx.fillText(ov.challengeText.toUpperCase(), W / 2, 305 * s, W - 140 * s)
        ctx.restore()
      }

      ctx.save()
      ctx.translate(W / 2, centerY)
      ctx.scale(zoomScale, zoomScale)
      ctx.shadowColor = 'rgba(0, 0, 0, 0.85)'
      ctx.shadowBlur = 26 * s
      ctx.fillStyle = cdIdx === 3 ? '#fbbf24' : '#ffffff'
      ctx.font = `900 ${cdIdx === 3 ? 148 * s : 210 * s}px "Cinzel", serif`
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      ctx.fillText(['3', '2', '1', 'GO!'][cdIdx], 0, 0)
      ctx.restore()
    } else if (state.phase === 'action' && state.progress > 0.36 && ov.challengeText.trim()) {
      ctx.save()
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      ctx.fillStyle = 'rgba(253, 230, 138, 0.92)'
      ctx.font = `800 ${30 * s}px "Plus Jakarta Sans", sans-serif`
      ctx.fillText(ov.challengeText.toUpperCase(), W / 2, 295 * s, W - 140 * s)
      ctx.restore()
    } else if (state.phase === 'thinking') {
      const prompt = (ov.questionText.trim() || state.questionLabel).toUpperCase()
      drawCenteredBanner(ctx, W / 2, 305 * s, W - 120 * s, 120 * s, s, prompt, ov.engagementText.toUpperCase())
    } else if (state.phase === 'reveal') {
      if (state.config.revealAnswer) {
        ctx.save()
        ctx.textAlign = 'center'
        ctx.textBaseline = 'middle'
        ctx.shadowColor = 'rgba(0, 0, 0, 0.9)'
        ctx.shadowBlur = 30 * s
        ctx.fillStyle = '#fde68a'
        ctx.font = `800 ${36 * s}px "Plus Jakarta Sans", sans-serif`
        ctx.fillText('FINAL ANSWER', W / 2, centerY - 90 * s)

        ctx.fillStyle = '#ffffff'
        ctx.font = `900 ${116 * s}px "Cinzel", serif`
        ctx.fillText(state.resultLabel.toUpperCase(), W / 2, centerY + 18 * s, W - 120 * s)
        ctx.restore()
      } else {
        const prompt = (ov.questionText.trim() || state.questionLabel).toUpperCase()
        drawCenteredBanner(ctx, W / 2, 305 * s, W - 120 * s, 120 * s, s, prompt, ov.engagementText.toUpperCase())
      }
    } else if (state.phase === 'ending') {
      if (state.config.revealAnswer) {
        ctx.save()
        ctx.textAlign = 'center'
        ctx.textBaseline = 'middle'
        ctx.shadowColor = 'rgba(0, 0, 0, 0.85)'
        ctx.shadowBlur = 24 * s
        ctx.fillStyle = '#fde68a'
        ctx.font = `800 ${32 * s}px "Plus Jakarta Sans", sans-serif`
        ctx.fillText('WINNER', W / 2, 305 * s)
        ctx.fillStyle = '#ffffff'
        ctx.font = `900 ${86 * s}px "Cinzel", serif`
        ctx.fillText(state.resultLabel.toUpperCase(), W / 2, 385 * s, W - 120 * s)
        ctx.restore()
      }
    }

    // Bottom Safe-Zone Engagement & Ending Card
    const capX = 64 * s
    const capY = 1520 * s
    const capW = W - 128 * s
    const capH = 245 * s

    ctx.fillStyle = 'rgba(15, 23, 42, 0.62)'
    roundRectFill(ctx, capX, capY, capW, capH, 30 * s)
    ctx.strokeStyle = 'rgba(251, 191, 36, 0.65)'
    ctx.lineWidth = 3 * s
    roundRectStroke(ctx, capX, capY, capW, capH, 30 * s)

    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'

    const bottomTop =
      state.phase === 'ending'
        ? ov.endingText.trim() || ov.engagementText
        : ov.questionText.trim() || state.questionLabel
    const bottomSub = state.phase === 'ending' ? ov.engagementText : ov.engagementText

    ctx.fillStyle = '#fde68a'
    ctx.font = `800 ${32 * s}px "Plus Jakarta Sans", sans-serif`
    drawWrappedText(ctx, bottomTop.toUpperCase(), W / 2, capY + 80 * s, capW - 80 * s, 42 * s, 2)

    ctx.fillStyle = '#e2e8f0'
    ctx.font = `700 ${26 * s}px "Plus Jakarta Sans", sans-serif`
    ctx.fillText(bottomSub.toUpperCase(), W / 2, capY + 185 * s, capW - 80 * s)
  }
}

function drawCenteredBanner(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  w: number,
  h: number,
  s: number,
  title: string,
  subtitle: string,
) {
  ctx.save()
  ctx.fillStyle = 'rgba(9, 11, 16, 0.78)'
  roundRectFill(ctx, cx - w / 2, cy - h / 2, w, h, 24 * s)
  ctx.strokeStyle = 'rgba(251, 191, 36, 0.7)'
  ctx.lineWidth = 2.5 * s
  roundRectStroke(ctx, cx - w / 2, cy - h / 2, w, h, 24 * s)
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillStyle = '#ffffff'
  ctx.font = `800 ${34 * s}px "Plus Jakarta Sans", sans-serif`
  ctx.fillText(title, cx, cy - 18 * s, w - 60 * s)
  ctx.fillStyle = '#fde68a'
  ctx.font = `700 ${24 * s}px "Plus Jakarta Sans", sans-serif`
  ctx.fillText(subtitle, cx, cy + 28 * s, w - 60 * s)
  ctx.restore()
}

function hexToRgba(hex: string, alpha: number): string {
  const clean = hex.replace('#', '')
  if (clean.length !== 6) return `rgba(15, 45, 58, ${alpha})`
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
