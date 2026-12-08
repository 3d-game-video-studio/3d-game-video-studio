import type {
  GameConfig,
  GameDefinition,
  RecordedVideoAsset,
  StudioSettings,
  TimelinePhase,
  VideoQuality,
} from '../types/studio'
import { audioEngine } from './audioEngine'
import type { PhaseBounds } from './timeline'

export interface RecorderFrameState {
  game: GameDefinition
  config: GameConfig
  resultLabel: string
  questionLabel: string
  phase: TimelinePhase
  progress: number
  bounds: PhaseBounds
  elapsedSec: number
  totalDurationSec: number
  settings: StudioSettings
}

const QUALITY_MAP: Record<VideoQuality, { width: number; height: number; bitrate: number }> = {
  '1080p': { width: 1080, height: 1920, bitrate: 7_000_000 },
  '720p': { width: 720, height: 1280, bitrate: 4_000_000 },
  '540p': { width: 540, height: 960, bitrate: 2_400_000 },
}

export function detectBestMimeType(hasAudio: boolean): {
  mimeType: string
  extension: 'mp4' | 'webm'
} {
  if (typeof MediaRecorder === 'undefined') {
    return { mimeType: 'video/webm', extension: 'webm' }
  }

  const candidates: Array<{ mimeType: string; extension: 'mp4' | 'webm' }> = hasAudio
    ? [
        { mimeType: 'video/mp4;codecs=avc1.42E01E,mp4a.40.2', extension: 'mp4' },
        { mimeType: 'video/webm;codecs=vp9,opus', extension: 'webm' },
        { mimeType: 'video/webm;codecs=vp8,opus', extension: 'webm' },
        { mimeType: 'video/mp4', extension: 'mp4' },
        { mimeType: 'video/webm', extension: 'webm' },
      ]
    : [
        { mimeType: 'video/mp4;codecs=avc1.42E01E', extension: 'mp4' },
        { mimeType: 'video/mp4', extension: 'mp4' },
        { mimeType: 'video/webm;codecs=vp9', extension: 'webm' },
        { mimeType: 'video/webm', extension: 'webm' },
      ]

  for (const c of candidates) {
    if (MediaRecorder.isTypeSupported(c.mimeType)) {
      return c
    }
  }

  return { mimeType: '', extension: 'webm' }
}

export class StudioVideoRecorder {
  private ctx: CanvasRenderingContext2D | null = null
  private compositorCanvas: HTMLCanvasElement | null = null
  private recorder: MediaRecorder | null = null
  private chunks: BlobPart[] = []
  private rafId: number | null = null
  private lastDrawAt = 0
  private activeStream: MediaStream | null = null
  private isActive = false
  private isPaused = false
  private capturedThumbUrl = ''
  private logoImage: HTMLImageElement | null = null
  private logoReady = false
  private mimeInfo: { mimeType: string; extension: 'mp4' | 'webm' } = {
    mimeType: 'video/webm',
    extension: 'webm',
  }
  private dimensions = { width: 1080, height: 1920 }

  constructor() {
    if (typeof Image !== 'undefined') {
      this.ensureLogoLoaded()
    }
  }

  private ensureLogoLoaded(): void {
    if (this.logoImage) return
    const img = new Image()
    img.onload = () => {
      this.logoReady = true
    }
    img.src = `${import.meta.env.BASE_URL}youth-games-logo.jpg`
    this.logoImage = img
  }

  public start(
    getWebGLCanvas: () => HTMLCanvasElement | null,
    getState: () => RecorderFrameState,
    onStopComplete: (asset: RecordedVideoAsset) => void,
    onError: (msg: string) => void,
  ): boolean {
    if (this.isActive) return false
    this.ensureLogoLoaded()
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

    this.compositorCanvas = compositor
    this.ctx = ctx
    this.chunks = []
    this.isPaused = false
    this.capturedThumbUrl = ''

    this.drawFrame(getWebGLCanvas(), state)

    const videoStream = compositor.captureStream(state.settings.fps)
    const audioStream = audioEngine.getRecordingAudioStream(state.settings)
    const audioTracks = audioStream ? audioStream.getAudioTracks() : []
    const combinedTracks: MediaStreamTrack[] = [...videoStream.getVideoTracks(), ...audioTracks]
    const combinedStream = new MediaStream(combinedTracks)
    this.activeStream = combinedStream
    this.mimeInfo = detectBestMimeType(audioTracks.length > 0)

    try {
      let recorder: MediaRecorder
      try {
        const options: MediaRecorderOptions = {
          videoBitsPerSecond: preset.bitrate,
        }
        if (this.mimeInfo.mimeType) {
          options.mimeType = this.mimeInfo.mimeType
        }
        recorder = new MediaRecorder(combinedStream, options)
      } catch {
        // Fallback cleanly to browser default muxer if strict MIME option fails
        recorder = new MediaRecorder(combinedStream)
      }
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
        const latestState = getState()

        if (!this.capturedThumbUrl && this.compositorCanvas) {
          try {
            this.capturedThumbUrl = this.compositorCanvas.toDataURL('image/jpeg', 0.6)
          } catch {
            // Ignore tainted canvas errors
          }
        }

        const thumb = this.capturedThumbUrl
        this.chunks = []
        this.cleanupTracks()
        this.isActive = false
        this.isPaused = false
        this.compositorCanvas = null

        if (blob.size === 0) {
          onError('Recorded video was empty (0 bytes). Please try again or switch quality to 720p.')
          return
        }

        const objectUrl = URL.createObjectURL(blob)
        onStopComplete({
          id: `clip-${Date.now()}`,
          gameId: latestState.game.id,
          gameTitle: latestState.settings.overlays.customTitle.trim() || latestState.game.title,
          resultLabel: latestState.config.revealAnswer ? latestState.resultLabel : 'Challenge (Mystery)',
          thumbnailDataUrl: thumb || undefined,
          configSnapshot: structuredClone(latestState.config),
          overlaysSnapshot: structuredClone(latestState.settings.overlays),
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

      recorder.start(250)
      this.isActive = true
      this.lastDrawAt = 0

      const tick = (now: number) => {
        if (!this.isActive) return
        if (!this.isPaused && now - this.lastDrawAt >= 31) {
          this.lastDrawAt = now
          const curState = getState()
          this.drawFrame(getWebGLCanvas(), curState)
          if (!this.capturedThumbUrl && curState.progress >= 0.2 && this.compositorCanvas) {
            try {
              this.capturedThumbUrl = this.compositorCanvas.toDataURL('image/jpeg', 0.55)
            } catch {
              // Ignore thumbnail capture failures
            }
          }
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
        // Ignore
      }
    }
  }

  public resume(): void {
    this.isPaused = false
    if (this.recorder && this.recorder.state === 'paused' && typeof this.recorder.resume === 'function') {
      try {
        this.recorder.resume()
      } catch {
        // Ignore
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
        if (typeof this.recorder.requestData === 'function') {
          this.recorder.requestData()
        }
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

    ctx.fillStyle = '#110d0a'
    ctx.fillRect(0, 0, W, H)

    if (webglCanvas && webglCanvas.width > 0 && webglCanvas.height > 0) {
      const srcRatio = webglCanvas.width / webglCanvas.height
      const dstRatio = W / H
      let dw = W
      let dh = H
      let dx = 0
      let dy = 0

      if (srcRatio > dstRatio) {
        dh = H
        dw = dh * srcRatio
        dx = (W - dw) / 2
      } else {
        dw = W
        dh = dw / srcRatio
        dy = (H - dh) / 2
      }
      try {
        ctx.drawImage(webglCanvas, dx, dy, dw, dh)
      } catch {
        // Ignore transient WebGL frame errors
      }
    }

    const topVig = ctx.createLinearGradient(0, 0, 0, 520 * s)
    topVig.addColorStop(0, 'rgba(0, 0, 0, 0.78)')
    topVig.addColorStop(1, 'rgba(0, 0, 0, 0)')
    ctx.fillStyle = topVig
    ctx.fillRect(0, 0, W, 520 * s)

    const botVig = ctx.createLinearGradient(0, H - 380 * s, 0, H)
    botVig.addColorStop(0, 'rgba(0, 0, 0, 0)')
    botVig.addColorStop(1, 'rgba(0, 0, 0, 0.78)')
    ctx.fillStyle = botVig
    ctx.fillRect(0, H - 380 * s, W, 380 * s)

    if (this.logoReady && this.logoImage && this.logoImage.naturalWidth > 0) {
      const logoCx = W / 2
      const logoCy = 235 * s
      const logoRadius = 56 * s
      ctx.save()
      ctx.shadowColor = 'rgba(0, 0, 0, 0.75)'
      ctx.shadowBlur = 18 * s
      ctx.beginPath()
      ctx.arc(logoCx, logoCy, logoRadius, 0, Math.PI * 2)
      ctx.clip()
      ctx.drawImage(
        this.logoImage,
        logoCx - logoRadius,
        logoCy - logoRadius,
        logoRadius * 2,
        logoRadius * 2,
      )
      ctx.restore()

      ctx.save()
      ctx.beginPath()
      ctx.arc(logoCx, logoCy, logoRadius, 0, Math.PI * 2)
      ctx.strokeStyle = 'rgba(253, 230, 138, 0.85)'
      ctx.lineWidth = 2.5 * s
      ctx.stroke()
      ctx.restore()
    }

    const displayTitle = (state.settings.overlays.customTitle.trim() || state.game.title).toUpperCase()
    ctx.save()
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillStyle = '#fde68a'
    ctx.font = `800 ${46 * s}px "Cinzel", serif`
    ctx.shadowColor = 'rgba(0, 0, 0, 0.7)'
    ctx.shadowBlur = 16 * s
    ctx.fillText(displayTitle, W / 2, 325 * s, W - 120 * s)
    ctx.restore()

    const ov = state.settings.overlays
    const centerY = H / 2

    if (state.phase === 'intro' && ov.openingText.trim()) {
      ctx.save()
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      ctx.shadowColor = 'rgba(0, 0, 0, 0.85)'
      ctx.shadowBlur = 22 * s
      ctx.fillStyle = '#ffffff'
      ctx.font = `900 ${50 * s}px "Plus Jakarta Sans", sans-serif`
      drawWrappedText(ctx, ov.openingText.toUpperCase(), W / 2, 425 * s, W - 140 * s, 60 * s, 2)
      ctx.restore()
    } else if (state.phase === 'setup') {
      const span = Math.max(0.01, state.bounds.setupEnd - state.bounds.introEnd)
      const rawCd = ((state.progress - state.bounds.introEnd) / span) * 4
      const cdIdx = Math.min(3, Math.max(0, Math.floor(rawCd)))
      const cdBeat = Math.min(1, Math.max(0, rawCd - cdIdx))
      const zoomScale = 1.38 - cdBeat * 0.4

      const msg = (ov.introText.trim() || state.game.defaultIntroPrompt).toUpperCase()
      ctx.save()
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      ctx.fillStyle = '#fde68a'
      ctx.font = `800 ${36 * s}px "Plus Jakarta Sans", sans-serif`
      ctx.fillText(msg, W / 2, 425 * s, W - 140 * s)
      ctx.restore()

      if (cdIdx >= 0) {
        ctx.save()
        ctx.translate(W / 2, centerY)
        ctx.scale(zoomScale, zoomScale)
        ctx.shadowColor = 'rgba(0, 0, 0, 0.85)'
        ctx.shadowBlur = 26 * s
        ctx.fillStyle = cdIdx === 3 ? '#fbbf24' : '#ffffff'
        ctx.font = `900 ${cdIdx === 3 ? 136 * s : 196 * s}px "Cinzel", serif`
        ctx.textAlign = 'center'
        ctx.textBaseline = 'middle'
        ctx.fillText(['3', '2', '1', 'GO!'][cdIdx], 0, 0)
        ctx.restore()
      }
    } else if (state.phase === 'action' && state.progress > state.bounds.setupEnd + 0.12 && ov.challengeText.trim()) {
      ctx.save()
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      ctx.fillStyle = 'rgba(253, 230, 138, 0.92)'
      ctx.font = `800 ${30 * s}px "Plus Jakarta Sans", sans-serif`
      ctx.fillText(ov.challengeText.toUpperCase(), W / 2, 415 * s, W - 140 * s)
      ctx.restore()
    } else if (state.phase === 'thinking') {
      const tSpan = Math.max(0.01, state.bounds.thinkingEnd - state.bounds.actionEnd)
      const remRatio = 1 - Math.min(1, Math.max(0, (state.progress - state.bounds.actionEnd) / tSpan))
      const secLeft = Math.max(1, Math.ceil(remRatio * Math.max(3, Math.round(tSpan * state.totalDurationSec))))
      const prompt = (ov.questionText.trim() || state.questionLabel).toUpperCase()
      drawCenteredBanner(ctx, W / 2, 435 * s, W - 120 * s, 130 * s, s, prompt, `TIME TO GUESS: ${secLeft}S`)
    } else if (state.phase === 'reveal' && !state.config.revealAnswer) {
      const prompt = (ov.questionText.trim() || state.questionLabel).toUpperCase()
      drawCenteredBanner(ctx, W / 2, 435 * s, W - 120 * s, 120 * s, s, prompt, ov.engagementText.toUpperCase())
    }

    const capX = 110 * s
    const capY = 1345 * s
    const capW = W - 220 * s
    const capH = 155 * s

    ctx.fillStyle = 'rgba(15, 23, 42, 0.75)'
    roundRectFill(ctx, capX, capY, capW, capH, 22 * s)
    ctx.strokeStyle = 'rgba(251, 191, 36, 0.7)'
    ctx.lineWidth = 2.5 * s
    roundRectStroke(ctx, capX, capY, capW, capH, 22 * s)

    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'

    if ((state.phase === 'reveal' || state.phase === 'ending') && state.config.revealAnswer) {
      ctx.fillStyle = '#fde68a'
      ctx.font = `800 ${19 * s}px "Plus Jakarta Sans", sans-serif`
      const prefix =
        ov.answerPrefixText.trim() || (state.phase === 'ending' ? 'VERIFIED RESULT' : 'FINAL RESULT')
      ctx.fillText(prefix.toUpperCase(), W / 2, capY + 32 * s, capW - 56 * s)

      ctx.fillStyle = '#ffffff'
      ctx.font = `900 ${36 * s}px "Cinzel", serif`
      ctx.fillText(state.resultLabel.toUpperCase(), W / 2, capY + 80 * s, capW - 56 * s)

      ctx.fillStyle = '#fde68a'
      ctx.font = `700 ${18 * s}px "Plus Jakarta Sans", sans-serif`
      const subText = state.phase === 'ending' ? ov.endingText : ov.engagementText
      ctx.fillText(subText.toUpperCase(), W / 2, capY + 126 * s, capW - 56 * s)
    } else {
      const bottomTop =
        state.phase === 'ending'
          ? ov.endingText.trim() || ov.engagementText
          : ov.questionText.trim() || state.questionLabel

      ctx.fillStyle = '#fde68a'
      ctx.font = `800 ${23 * s}px "Plus Jakarta Sans", sans-serif`
      drawWrappedText(ctx, bottomTop.toUpperCase(), W / 2, capY + 52 * s, capW - 56 * s, 30 * s, 2)

      ctx.fillStyle = '#e2e8f0'
      ctx.font = `700 ${19 * s}px "Plus Jakarta Sans", sans-serif`
      ctx.fillText(ov.engagementText.toUpperCase(), W / 2, capY + 120 * s, capW - 56 * s)
    }

    const ctaX = 72 * s
    const ctaY = 1525 * s
    const ctaW = W - 144 * s
    const ctaH = 98 * s
    ctx.fillStyle = 'rgba(15, 23, 42, 0.68)'
    roundRectFill(ctx, ctaX, ctaY, ctaW, ctaH, 18 * s)
    ctx.strokeStyle = 'rgba(253, 230, 138, 0.38)'
    ctx.lineWidth = 2 * s
    roundRectStroke(ctx, ctaX, ctaY, ctaW, ctaH, 18 * s)

    ctx.save()
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillStyle = '#fef3c7'
    ctx.font = `600 ${22 * s}px "Plus Jakarta Sans", sans-serif`
    drawWrappedText(
      ctx,
      '🎁 ऐसे मजेदार गेम खेलें और शानदार Rewards जीतें! हमारे पेज के Bio में दिए गए Telegram लिंक से चैनल से जुड़ें। 🎉',
      W / 2,
      ctaY + 34 * s,
      ctaW - 44 * s,
      31 * s,
      2,
    )
    ctx.restore()

    ctx.save()
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillStyle = 'rgba(226, 232, 240, 0.85)'
    ctx.font = `500 ${17 * s}px "Plus Jakarta Sans", sans-serif`
    drawWrappedText(
      ctx,
      'Rules: All games on Youth Games are strictly for entertainment purposes only. No improper or unfair activities are conducted here. Daily Reels are for entertainment only.',
      W / 2,
      1685 * s,
      W - 120 * s,
      23 * s,
      3,
    )
    ctx.restore()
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
  ctx.font = `800 ${32 * s}px "Plus Jakarta Sans", sans-serif`
  ctx.fillText(title, cx, cy - 18 * s, w - 60 * s)
  ctx.fillStyle = '#fde68a'
  ctx.font = `700 ${24 * s}px "Plus Jakarta Sans", sans-serif`
  ctx.fillText(subtitle, cx, cy + 28 * s, w - 60 * s)
  ctx.restore()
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
