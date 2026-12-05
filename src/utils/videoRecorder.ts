import type {
  RecordedVideoAsset,
  StudioSettings,
  TimelinePhase,
  VideoQuality,
  GameDefinition,
} from '../types/studio'
import { audioEngine } from './audioEngine'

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

    // Studio warm royal burgundy-amber backdrop
    const bg = ctx.createLinearGradient(0, 0, 0, H)
    bg.addColorStop(0, '#2c110a')
    bg.addColorStop(0.5, '#471c10')
    bg.addColorStop(1, '#240d07')
    ctx.fillStyle = bg
    ctx.fillRect(0, 0, W, H)

    // Subtle radial warm amber glow
    const glow = ctx.createRadialGradient(W / 2, H * 0.48, 30 * s, W / 2, H * 0.48, W * 0.65)
    glow.addColorStop(0, 'rgba(251, 191, 36, 0.28)')
    glow.addColorStop(1, 'rgba(0, 0, 0, 0)')
    ctx.fillStyle = glow
    ctx.fillRect(0, 0, W, H)

    // Draw 3D WebGL scene centered inside the 9:16 stage
    const stageTop = 250 * s
    const stageH = 1220 * s
    const stageX = 36 * s
    const stageW = W - 72 * s

    ctx.save()
    roundRect(ctx, stageX, stageTop, stageW, stageH, 38 * s)
    ctx.clip()

    ctx.fillStyle = '#efe6d8'
    ctx.fillRect(stageX, stageTop, stageW, stageH)

    if (webglCanvas && webglCanvas.width > 0 && webglCanvas.height > 0) {
      const srcRatio = webglCanvas.width / webglCanvas.height
      const dstRatio = stageW / stageH
      let dw = stageW
      let dh = stageH
      let dx = stageX
      let dy = stageTop

      if (srcRatio > dstRatio) {
        dh = stageH
        dw = dh * srcRatio
        dx = stageX - (dw - stageW) / 2
      } else {
        dw = stageW
        dh = dw / srcRatio
        dy = stageTop - (dh - stageH) / 2
      }
      try {
        ctx.drawImage(webglCanvas, dx, dy, dw, dh)
      } catch {
        // Ignore transient WebGL frame errors
      }
    }

    // Suspense slow-motion vignette
    if (state.phase === 'suspense') {
      const pulse = 0.28 + 0.14 * Math.sin(state.elapsedSec * 7)
      const vig = ctx.createRadialGradient(W / 2, stageTop + stageH / 2, stageW * 0.22, W / 2, stageTop + stageH / 2, stageH * 0.65)
      vig.addColorStop(0, 'rgba(0,0,0,0)')
      vig.addColorStop(1, `rgba(180, 30, 50, ${pulse})`)
      ctx.fillStyle = vig
      ctx.fillRect(stageX, stageTop, stageW, stageH)
    }
    ctx.restore()

    // Gold border around 3D stage
    ctx.save()
    roundRect(ctx, stageX, stageTop, stageW, stageH, 38 * s)
    ctx.lineWidth = 3 * s
    ctx.strokeStyle = 'rgba(212, 175, 55, 0.55)'
    ctx.stroke()
    ctx.restore()

    // Top Header Bar
    ctx.fillStyle = 'rgba(212, 175, 55, 0.16)'
    roundRectFill(ctx, W / 2 - 220 * s, 56 * s, 440 * s, 48 * s, 24 * s)
    ctx.strokeStyle = 'rgba(212, 175, 55, 0.6)'
    ctx.lineWidth = 2 * s
    roundRectStroke(ctx, W / 2 - 220 * s, 56 * s, 440 * s, 48 * s, 24 * s)

    ctx.fillStyle = '#f6dc88'
    ctx.font = `700 ${22 * s}px "Plus Jakarta Sans", sans-serif`
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillText('3D GAME & VIDEO STUDIO', W / 2, 81 * s)

    // Game Title
    ctx.fillStyle = '#ffffff'
    ctx.font = `800 ${52 * s}px "Cinzel", serif`
    ctx.fillText(state.game.title.toUpperCase(), W / 2, 165 * s)

    // Phase pill & Progress Bar
    const phaseMap: Record<TimelinePhase, string> = {
      idle: 'READY',
      intro: 'CHOOSE ONE NUMBER OR COLOR!',
      setup: 'GET READY • 3 - 2 - 1 - GO!',
      action: 'GAME IN MOTION',
      suspense: 'SUSPENSE SLOW-MOTION',
      reveal: 'FINAL RESULT REVEALED',
      ending: 'COMMENT YOUR ANSWER!',
    }
    ctx.fillStyle = state.phase === 'suspense' ? '#fb7185' : '#fde68a'
    ctx.font = `700 ${24 * s}px "Plus Jakarta Sans", sans-serif`
    ctx.fillText(phaseMap[state.phase], W / 2, 218 * s)

    // Phase-specific Overlays
    if (state.phase === 'intro') {
      drawBannerCard(
        ctx,
        W / 2,
        stageTop + stageH - 180 * s,
        900 * s,
        155 * s,
        s,
        'CHOOSE ONE NUMBER OR COLOR!',
        'Lock in your guess right now before the countdown!',
      )
    } else if (state.phase === 'setup') {
      const rawCd = ((state.progress - 0.1) / 0.1) * 4
      const cdIdx = Math.min(3, Math.max(0, Math.floor(rawCd)))
      const cdBeat = Math.min(1, Math.max(0, rawCd - cdIdx))
      const zoomScale = 1.42 - cdBeat * 0.46
      const cdLabel = ['3', '2', '1', 'GO!'][cdIdx]

      // Big centered golden countdown badge with smooth zoom-out per beat
      ctx.save()
      ctx.translate(W / 2, stageTop + stageH / 2)
      ctx.scale(zoomScale, zoomScale)
      ctx.fillStyle = 'rgba(28, 14, 8, 0.88)'
      roundRectFill(ctx, -170 * s, -170 * s, 340 * s, 340 * s, 60 * s)
      ctx.strokeStyle = cdIdx === 3 ? '#fbbf24' : '#fde68a'
      ctx.lineWidth = 6 * s
      roundRectStroke(ctx, -170 * s, -170 * s, 340 * s, 340 * s, 60 * s)

      ctx.fillStyle = cdIdx === 3 ? '#fbbf24' : '#ffffff'
      ctx.font = `800 ${cdIdx === 3 ? 115 * s : 165 * s}px "Cinzel", serif`
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      ctx.fillText(cdLabel, 0, 8 * s)
      ctx.restore()
    } else if (state.phase === 'action' && state.progress >= 0.32 && state.progress < 0.58) {
      drawBannerCard(
        ctx,
        W / 2,
        stageTop + stageH - 175 * s,
        920 * s,
        155 * s,
        s,
        'JOIN TELEGRAM IN BIO FOR GIFT GAMES!',
        truncateText(state.settings.midPromoBannerText, 76),
      )
    } else if (state.phase === 'suspense') {
      drawBannerCard(
        ctx,
        W / 2,
        stageTop + stageH - 170 * s,
        840 * s,
        130 * s,
        s,
        'SLOW MOTION SUSPENSE...',
        'Drop your guess in the comments right now!',
      )
    } else if (state.phase === 'reveal' || state.phase === 'ending') {
      // Bold Actual Result Badge (always visible in reveal & ending)
      drawResultBadge(ctx, W / 2, stageTop + stageH - 175 * s, 780 * s, 185 * s, s, state.resultLabel)
    }

    // Bottom Ending CTA & Disclaimer Area
    if (state.phase === 'ending') {
      ctx.fillStyle = 'rgba(10, 12, 16, 0.94)'
      roundRectFill(ctx, 48 * s, 1500 * s, W - 96 * s, 320 * s, 30 * s)
      ctx.strokeStyle = '#d4af37'
      ctx.lineWidth = 3 * s
      roundRectStroke(ctx, 48 * s, 1500 * s, W - 96 * s, 320 * s, 30 * s)

      ctx.fillStyle = '#f6dc88'
      ctx.font = `800 ${42 * s}px "Cinzel", serif`
      ctx.fillText(state.settings.endingHeadline, W / 2, 1572 * s)

      ctx.fillStyle = '#ffffff'
      ctx.font = `700 ${34 * s}px "Plus Jakarta Sans", sans-serif`
      ctx.fillText(state.settings.endingSubheadline, W / 2, 1638 * s)

      ctx.fillStyle = '#d4af37'
      ctx.font = `700 ${26 * s}px "Plus Jakarta Sans", sans-serif`
      ctx.fillText(state.settings.endingCta, W / 2, 1702 * s)

      ctx.fillStyle = '#94a3b8'
      ctx.font = `500 ${19 * s}px "Plus Jakarta Sans", sans-serif`
      ctx.fillText(truncateText(state.settings.disclaimerText, 92), W / 2, 1775 * s)
    } else {
      // Live timeline progress bar + disclaimer footer
      const barW = W - 140 * s
      const barX = 70 * s
      const barY = 1545 * s
      ctx.fillStyle = 'rgba(255,255,255,0.12)'
      roundRectFill(ctx, barX, barY, barW, 14 * s, 7 * s)

      const grad = ctx.createLinearGradient(barX, 0, barX + barW, 0)
      grad.addColorStop(0, '#f6dc88')
      grad.addColorStop(1, '#d4af37')
      ctx.fillStyle = grad
      roundRectFill(ctx, barX, barY, Math.max(14 * s, barW * state.progress), 14 * s, 7 * s)

      ctx.fillStyle = '#cbd5e1'
      ctx.font = `600 ${24 * s}px "Plus Jakarta Sans", sans-serif`
      ctx.fillText(
        `${Math.min(state.totalDurationSec, Math.floor(state.elapsedSec))}s / ${state.totalDurationSec}s  •  ENTERTAINMENT REEL`,
        W / 2,
        1608 * s,
      )

      ctx.fillStyle = '#64748b'
      ctx.font = `500 ${19 * s}px "Plus Jakarta Sans", sans-serif`
      ctx.fillText(truncateText(state.settings.disclaimerText, 92), W / 2, 1795 * s)
    }
  }
}

function truncateText(text: string, max: number): string {
  return text.length > max ? `${text.slice(0, max - 1)}…` : text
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

function drawBannerCard(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  w: number,
  h: number,
  s: number,
  title: string,
  subtitle: string,
) {
  ctx.fillStyle = 'rgba(8, 10, 14, 0.86)'
  roundRectFill(ctx, cx - w / 2, cy - h / 2, w, h, 24 * s)
  ctx.strokeStyle = 'rgba(212, 175, 55, 0.7)'
  ctx.lineWidth = 2.5 * s
  roundRectStroke(ctx, cx - w / 2, cy - h / 2, w, h, 24 * s)

  ctx.fillStyle = '#f6dc88'
  ctx.font = `800 ${32 * s}px "Cinzel", serif`
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillText(title, cx, cy - 22 * s)

  ctx.fillStyle = '#e2e8f0'
  ctx.font = `500 ${24 * s}px "Plus Jakarta Sans", sans-serif`
  ctx.fillText(subtitle, cx, cy + 28 * s)
}

function drawResultBadge(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  w: number,
  h: number,
  s: number,
  resultLabel: string,
) {
  ctx.fillStyle = 'rgba(12, 14, 20, 0.92)'
  roundRectFill(ctx, cx - w / 2, cy - h / 2, w, h, 28 * s)
  ctx.strokeStyle = '#f6dc88'
  ctx.lineWidth = 4 * s
  roundRectStroke(ctx, cx - w / 2, cy - h / 2, w, h, 28 * s)

  ctx.fillStyle = '#d4af37'
  ctx.font = `700 ${26 * s}px "Plus Jakarta Sans", sans-serif`
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillText('FINAL VERIFIED RESULT', cx, cy - 42 * s)

  ctx.fillStyle = '#ffffff'
  ctx.font = `800 ${62 * s}px "Cinzel", serif`
  ctx.fillText(resultLabel.toUpperCase(), cx, cy + 24 * s)
}

export const studioVideoRecorder = new StudioVideoRecorder()
