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
    const stageTop = 230 * s
    const stageH = 1160 * s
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

    // Top Safe-Zone: Active Game Name (left-aligned) + Inward Circular YOUTH GAMES Logo (top-right)
    const headerY = 175 * s
    ctx.save()
    ctx.textAlign = 'left'
    ctx.textBaseline = 'middle'
    ctx.fillStyle = '#fde68a'
    ctx.font = `800 ${42 * s}px "Cinzel", serif`
    ctx.shadowColor = 'rgba(0, 0, 0, 0.45)'
    ctx.shadowBlur = 10 * s
    ctx.fillText(state.game.title.toUpperCase(), 72 * s, headerY, W - 330 * s)
    ctx.restore()

    const logoImg = this.getLogoImage(state.settings.logoDataUrl || './youth-games-logo.jpg')
    if (logoImg) {
      const lr = 70 * s
      const lcx = W - 155 * s
      const lcy = headerY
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

    // Phase-specific Overlays inside the middle game box
    if (state.phase === 'intro') {
      drawBannerCard(
        ctx,
        W / 2,
        stageTop + stageH - 150 * s,
        900 * s,
        145 * s,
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
        stageTop + stageH - 150 * s,
        920 * s,
        145 * s,
        s,
        'JOIN TELEGRAM IN BIO FOR GIFT GAMES!',
        truncateText(state.settings.midPromoBannerText, 76),
      )
    } else if (state.phase === 'suspense') {
      drawBannerCard(
        ctx,
        W / 2,
        stageTop + stageH - 145 * s,
        840 * s,
        125 * s,
        s,
        'SLOW MOTION SUSPENSE...',
        'Drop your guess in the comments right now!',
      )
    } else if (state.phase === 'reveal' || state.phase === 'ending') {
      // Bold Actual Result Badge (always visible in reveal & ending)
      drawResultBadge(
        ctx,
        W / 2,
        stageTop + stageH - 150 * s,
        780 * s,
        175 * s,
        s,
        state.resultLabel,
      )
    }

    // Clean Bottom Caption Area + Very Small English Notice Below
    const capX = 52 * s
    const capY = 1390 * s
    const capW = W - 104 * s
    const capH = 385 * s

    ctx.fillStyle = 'rgba(255, 255, 255, 0.14)'
    roundRectFill(ctx, capX, capY, capW, capH, 32 * s)
    ctx.strokeStyle = 'rgba(253, 230, 138, 0.7)'
    ctx.lineWidth = 3 * s
    roundRectStroke(ctx, capX, capY, capW, capH, 32 * s)

    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'

    if (state.phase === 'ending') {
      ctx.fillStyle = '#fde68a'
      ctx.font = `800 ${40 * s}px "Cinzel", serif`
      ctx.fillText(state.settings.endingHeadline, W / 2, capY + 78 * s)

      ctx.fillStyle = '#ffffff'
      ctx.font = `700 ${30 * s}px "Plus Jakarta Sans", sans-serif`
      ctx.fillText(state.settings.endingSubheadline, W / 2, capY + 142 * s)

      ctx.fillStyle = '#fbbf24'
      ctx.font = `700 ${24 * s}px "Plus Jakarta Sans", sans-serif`
      ctx.fillText(state.settings.endingCta, W / 2, capY + 204 * s)

      if (state.settings.videoBottomCaption.trim()) {
        ctx.fillStyle = '#fef3c7'
        ctx.font = `600 ${23 * s}px "Plus Jakarta Sans", sans-serif`
        drawWrappedText(ctx, state.settings.videoBottomCaption, W / 2, capY + 278 * s, capW - 90 * s, 34 * s, 2)
      }
    } else {
      ctx.fillStyle = '#fbbf24'
      ctx.font = `700 ${24 * s}px "Plus Jakarta Sans", sans-serif`
      ctx.fillText(state.settings.endingHeadline, W / 2, capY + 86 * s)

      ctx.fillStyle = '#ffffff'
      ctx.font = `700 ${32 * s}px "Plus Jakarta Sans", sans-serif`
      drawWrappedText(
        ctx,
        state.settings.videoBottomCaption || state.settings.endingCta,
        W / 2,
        capY + 168 * s,
        capW - 96 * s,
        46 * s,
        3,
      )
    }

    // Very small English disclaimer & Telegram bio notice at the very bottom
    if (state.settings.disclaimerText.trim()) {
      ctx.fillStyle = 'rgba(255, 255, 255, 0.72)'
      ctx.font = `500 ${17 * s}px "Plus Jakarta Sans", sans-serif`
      drawWrappedText(
        ctx,
        state.settings.disclaimerText,
        W / 2,
        1814 * s,
        W - 120 * s,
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

function truncateText(text: string, max: number): string {
  return text.length > max ? `${text.slice(0, max - 1)}…` : text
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
