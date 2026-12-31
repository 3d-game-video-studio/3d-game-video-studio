import type {
  DecorElement,
  ImageElement,
  SelectedElementRef,
  Slide,
  SlideAnimationType,
  TextAnimationType,
  TextElement,
  TransitionType,
} from '../types/editor'
import { renderSlideBackground } from './backgroundRenderer'
import { getCachedImageSync } from './imageCache'

export interface TimelineSlice {
  slide: Slide
  index: number
  startSec: number
  endSec: number
}

export interface TimelineFrameState {
  currentIndex: number
  currentSlide: Slide
  currentLocalTimeSec: number
  nextSlide: Slide | null
  nextLocalTimeSec: number
  transitionType: TransitionType
  transitionProgress: number // 0 means pure currentSlide, >0..1 means transitioning into nextSlide
  totalDurationSec: number
}

function clamp01(v: number): number {
  return Math.max(0, Math.min(1, v))
}

function easeOutCubic(t: number): number {
  const u = clamp01(t)
  return 1 - Math.pow(1 - u, 3)
}

function easeOutBack(t: number): number {
  const c1 = 1.70158
  const c3 = c1 + 1
  const u = clamp01(t)
  return 1 + c3 * Math.pow(u - 1, 3) + c1 * Math.pow(u - 1, 2)
}

function easeBounceOut(t: number): number {
  const x = clamp01(t)
  const n1 = 7.5625
  const d1 = 2.75
  if (x < 1 / d1) return n1 * x * x
  if (x < 2 / d1) {
    const x2 = x - 1.5 / d1
    return n1 * x2 * x2 + 0.75
  }
  if (x < 2.5 / d1) {
    const x2 = x - 2.25 / d1
    return n1 * x2 * x2 + 0.9375
  }
  const x2 = x - 2.625 / d1
  return n1 * x2 * x2 + 0.984375
}

export function buildTimelineSlices(slides: Slide[]): TimelineSlice[] {
  let cursor = 0
  return slides.map((slide, index) => {
    const dur = Math.max(1, slide.durationSec)
    const slice: TimelineSlice = {
      slide,
      index,
      startSec: cursor,
      endSec: cursor + dur,
    }
    cursor += dur
    return slice
  })
}

function getTransitionDurationForSlice(slices: TimelineSlice[], index: number): number {
  const cur = slices[index]
  const next = index + 1 < slices.length ? slices[index + 1] : null
  if (!cur || !next) return 0
  const maxAllowedTrans = Math.min(cur.slide.durationSec * 0.45, next.slide.durationSec * 0.45)
  const tDur = Math.max(0, Math.min(cur.slide.transitionDuration, maxAllowedTrans))
  return tDur > 0.02 ? tDur : 0
}

export function resolveTimelineAtTime(slides: Slide[], globalTimeSec: number): TimelineFrameState | null {
  if (slides.length === 0) return null
  const slices = buildTimelineSlices(slides)
  const totalDurationSec = slices[slices.length - 1].endSec
  const clamped = Math.max(0, Math.min(totalDurationSec, globalTimeSec))

  let currentSlice = slices[slices.length - 1]
  for (const sl of slices) {
    if (clamped < sl.endSec || sl.index === slices.length - 1) {
      currentSlice = sl
      break
    }
  }

  const nextSlice = currentSlice.index + 1 < slices.length ? slices[currentSlice.index + 1] : null
  const prevTDur = currentSlice.index > 0 ? getTransitionDurationForSlice(slices, currentSlice.index - 1) : 0
  const currentLocal = prevTDur + Math.max(0, clamped - currentSlice.startSec)

  let transitionProgress = 0
  let nextLocalTimeSec = 0
  const tDur = getTransitionDurationForSlice(slices, currentSlice.index)
  if (nextSlice && tDur > 0) {
    if (clamped >= currentSlice.endSec - tDur) {
      transitionProgress = clamp01((clamped - (currentSlice.endSec - tDur)) / tDur)
      nextLocalTimeSec = Math.max(0, clamped - (currentSlice.endSec - tDur))
    }
  }

  return {
    currentIndex: currentSlice.index,
    currentSlide: currentSlice.slide,
    currentLocalTimeSec: currentLocal,
    nextSlide: nextSlice ? nextSlice.slide : null,
    nextLocalTimeSec,
    transitionType: currentSlice.slide.transition,
    transitionProgress,
    totalDurationSec,
  }
}

function drawRoundedRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
): void {
  const rad = Math.min(r, w / 2, h / 2)
  ctx.beginPath()
  ctx.moveTo(x + rad, y)
  ctx.lineTo(x + w - rad, y)
  ctx.quadraticCurveTo(x + w, y, x + w, y + rad)
  ctx.lineTo(x + w, y + h - rad)
  ctx.quadraticCurveTo(x + w, y + h, x + w - rad, y + h)
  ctx.lineTo(x + rad, y + h)
  ctx.quadraticCurveTo(x, y + h, x, y + h - rad)
  ctx.lineTo(x, y + rad)
  ctx.quadraticCurveTo(x, y, x + rad, y)
  ctx.closePath()
}

function applySlideMotionTransform(
  ctx: CanvasRenderingContext2D,
  anim: SlideAnimationType,
  animDuration: number,
  animDelay: number,
  slideDuration: number,
  localTime: number,
  w: number,
  h: number,
): void {
  const dur = Math.max(0.15, animDuration)
  const t = clamp01((localTime - animDelay) / dur)
  const ease = easeOutCubic(t)

  if (localTime < animDelay && anim !== 'fade-out') {
    ctx.globalAlpha = 0
    return
  }

  switch (anim) {
    case 'fade-in':
      ctx.globalAlpha *= ease
      break
    case 'fade-out': {
      const fadeStart = Math.max(0, slideDuration - dur)
      if (localTime >= fadeStart) {
        const outT = clamp01((localTime - fadeStart) / dur)
        ctx.globalAlpha *= 1 - outT
      }
      break
    }
    case 'zoom-in': {
      const sc = 0.72 + 0.28 * ease
      ctx.globalAlpha *= Math.min(1, ease * 1.4)
      ctx.translate(w / 2, h / 2)
      ctx.scale(sc, sc)
      ctx.translate(-w / 2, -h / 2)
      break
    }
    case 'zoom-out': {
      const sc = 1.24 - 0.24 * ease
      ctx.globalAlpha *= Math.min(1, ease * 1.4)
      ctx.translate(w / 2, h / 2)
      ctx.scale(sc, sc)
      ctx.translate(-w / 2, -h / 2)
      break
    }
    case 'slide-left':
      ctx.globalAlpha *= Math.min(1, ease * 1.6)
      ctx.translate((1 - ease) * w * 0.45, 0)
      break
    case 'slide-right':
      ctx.globalAlpha *= Math.min(1, ease * 1.6)
      ctx.translate(-(1 - ease) * w * 0.45, 0)
      break
    case 'slide-up':
      ctx.globalAlpha *= Math.min(1, ease * 1.6)
      ctx.translate(0, (1 - ease) * h * 0.28)
      break
    case 'slide-down':
      ctx.globalAlpha *= Math.min(1, ease * 1.6)
      ctx.translate(0, -(1 - ease) * h * 0.28)
      break
    case 'scale': {
      const sc = 0.55 + 0.45 * easeOutBack(t)
      ctx.globalAlpha *= Math.min(1, ease * 1.5)
      ctx.translate(w / 2, h / 2)
      ctx.scale(sc, sc)
      ctx.translate(-w / 2, -h / 2)
      break
    }
    case 'rotate': {
      const ang = (1 - ease) * -0.18
      const sc = 0.85 + 0.15 * ease
      ctx.globalAlpha *= Math.min(1, ease * 1.4)
      ctx.translate(w / 2, h / 2)
      ctx.rotate(ang)
      ctx.scale(sc, sc)
      ctx.translate(-w / 2, -h / 2)
      break
    }
    case 'bounce': {
      const b = easeBounceOut(t)
      const offsetY = -(1 - b) * h * 0.18
      ctx.globalAlpha *= Math.min(1, t * 3)
      ctx.translate(0, offsetY)
      break
    }
  }
}

function drawDecorVector(
  ctx: CanvasRenderingContext2D,
  dec: DecorElement,
  w: number,
  h: number,
  timeSec: number,
  isSelected: boolean,
): void {
  const s = w / 1080
  const cx = (dec.x / 100) * w
  const cy = (dec.y / 100) * h
  const sz = dec.size * s

  ctx.save()
  ctx.translate(cx, cy)
  ctx.rotate((dec.rotation * Math.PI) / 180)
  ctx.globalAlpha *= dec.opacity

  const pulse = 1 + Math.sin(timeSec * 3.2 + dec.x) * 0.03
  ctx.scale(pulse, pulse)

  ctx.shadowColor = dec.color
  ctx.shadowBlur = 18 * s
  ctx.fillStyle = dec.color
  ctx.strokeStyle = dec.color

  switch (dec.kind) {
    case 'trophy': {
      // Cup body
      ctx.beginPath()
      ctx.moveTo(-sz * 0.28, -sz * 0.34)
      ctx.lineTo(sz * 0.28, -sz * 0.34)
      ctx.quadraticCurveTo(sz * 0.24, sz * 0.08, 0, sz * 0.12)
      ctx.quadraticCurveTo(-sz * 0.24, sz * 0.08, -sz * 0.28, -sz * 0.34)
      ctx.closePath()
      ctx.fill()
      // Handles
      ctx.lineWidth = Math.max(4, sz * 0.07)
      ctx.beginPath()
      ctx.arc(-sz * 0.28, -sz * 0.18, sz * 0.12, Math.PI * 0.5, Math.PI * 1.5)
      ctx.stroke()
      ctx.beginPath()
      ctx.arc(sz * 0.28, -sz * 0.18, sz * 0.12, -Math.PI * 0.5, Math.PI * 0.5)
      ctx.stroke()
      // Stem & base
      ctx.fillRect(-sz * 0.06, sz * 0.1, sz * 0.12, sz * 0.2)
      ctx.fillRect(-sz * 0.22, sz * 0.28, sz * 0.44, sz * 0.1)
      break
    }
    case 'crown': {
      ctx.beginPath()
      ctx.moveTo(-sz * 0.38, sz * 0.22)
      ctx.lineTo(-sz * 0.42, -sz * 0.18)
      ctx.lineTo(-sz * 0.18, sz * 0.02)
      ctx.lineTo(0, -sz * 0.3)
      ctx.lineTo(sz * 0.18, sz * 0.02)
      ctx.lineTo(sz * 0.42, -sz * 0.18)
      ctx.lineTo(sz * 0.38, sz * 0.22)
      ctx.closePath()
      ctx.fill()
      ctx.fillRect(-sz * 0.38, sz * 0.24, sz * 0.76, sz * 0.09)
      break
    }
    case 'star': {
      ctx.beginPath()
      for (let i = 0; i < 10; i++) {
        const rad = i % 2 === 0 ? sz * 0.44 : sz * 0.2
        const ang = (i * Math.PI) / 5 - Math.PI / 2
        const px = Math.cos(ang) * rad
        const py = Math.sin(ang) * rad
        if (i === 0) ctx.moveTo(px, py)
        else ctx.lineTo(px, py)
      }
      ctx.closePath()
      ctx.fill()
      break
    }
    case 'sparkle': {
      for (const [ox, oy, sc] of [
        [0, 0, 1],
        [-sz * 0.28, -sz * 0.22, 0.45],
        [sz * 0.28, sz * 0.22, 0.4],
      ]) {
        ctx.save()
        ctx.translate(ox, oy)
        ctx.scale(sc, sc)
        ctx.beginPath()
        ctx.moveTo(0, -sz * 0.4)
        ctx.quadraticCurveTo(sz * 0.05, -sz * 0.05, sz * 0.4, 0)
        ctx.quadraticCurveTo(sz * 0.05, sz * 0.05, 0, sz * 0.4)
        ctx.quadraticCurveTo(-sz * 0.05, sz * 0.05, -sz * 0.4, 0)
        ctx.quadraticCurveTo(-sz * 0.05, -sz * 0.05, 0, -sz * 0.4)
        ctx.fill()
        ctx.restore()
      }
      break
    }
    case 'verified': {
      ctx.beginPath()
      ctx.arc(0, 0, sz * 0.36, 0, Math.PI * 2)
      ctx.fill()
      ctx.strokeStyle = '#ffffff'
      ctx.shadowBlur = 0
      ctx.lineWidth = Math.max(4, sz * 0.09)
      ctx.lineCap = 'round'
      ctx.lineJoin = 'round'
      ctx.beginPath()
      ctx.moveTo(-sz * 0.16, 0)
      ctx.lineTo(-sz * 0.04, sz * 0.12)
      ctx.lineTo(sz * 0.18, -sz * 0.12)
      ctx.stroke()
      break
    }
    case 'cash': {
      drawRoundedRectPath(ctx, -sz * 0.42, -sz * 0.24, sz * 0.84, sz * 0.48, sz * 0.08)
      ctx.fill()
      ctx.strokeStyle = '#064e3b'
      ctx.lineWidth = Math.max(3, sz * 0.05)
      ctx.stroke()
      ctx.fillStyle = '#064e3b'
      ctx.shadowBlur = 0
      ctx.font = `900 ${Math.round(sz * 0.28)}px Orbitron, sans-serif`
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      ctx.fillText('₹', 0, sz * 0.02)
      break
    }
    case 'ribbon': {
      drawRoundedRectPath(ctx, -sz * 0.55, -sz * 0.15, sz * 1.1, sz * 0.3, sz * 0.14)
      ctx.fill()
      ctx.fillStyle = '#ffffff'
      ctx.shadowBlur = 0
      ctx.font = `900 ${Math.round(sz * 0.17)}px "Yatra One", "Noto Sans Devanagari", sans-serif`
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      ctx.fillText('विजेता टीम', 0, 0)
      break
    }
    case 'flame': {
      ctx.beginPath()
      ctx.moveTo(0, -sz * 0.42)
      ctx.bezierCurveTo(sz * 0.35, -sz * 0.12, sz * 0.32, sz * 0.34, 0, sz * 0.4)
      ctx.bezierCurveTo(-sz * 0.32, sz * 0.34, -sz * 0.35, -sz * 0.12, 0, -sz * 0.42)
      ctx.fill()
      ctx.fillStyle = '#fde68a'
      ctx.beginPath()
      ctx.arc(0, sz * 0.12, sz * 0.14, 0, Math.PI * 2)
      ctx.fill()
      break
    }
  }

  if (isSelected) {
    ctx.shadowBlur = 0
    ctx.strokeStyle = '#22d3ee'
    ctx.lineWidth = 3 * s
    ctx.setLineDash([8 * s, 6 * s])
    ctx.strokeRect(-sz * 0.52, -sz * 0.52, sz * 1.04, sz * 1.04)
  }

  ctx.restore()
}

function drawImageLayer(
  ctx: CanvasRenderingContext2D,
  el: ImageElement,
  w: number,
  h: number,
  localTime: number,
  isSelected: boolean,
): void {
  const s = w / 1080
  const dur = el.kind === 'payment' ? 0.48 : 0.5
  if (localTime < el.animDelay) return
  if (el.hideAtSec !== undefined && localTime >= el.hideAtSec) return
  const t = clamp01((localTime - el.animDelay) / dur)
  const easeDrop = easeOutCubic(t)
  const scaleFactor =
    el.kind === 'payment' ? 1.46 - 0.46 * easeDrop : 0.65 + 0.35 * easeOutBack(t)
  const dropOffsetY = el.kind === 'payment' ? -(1 - easeDrop) * 95 * s : 0

  const cx = (el.x / 100) * w
  const cy = (el.y / 100) * h + dropOffsetY
  const boxW = (el.width / 100) * w
  const boxH = (el.height / 100) * h

  ctx.save()
  ctx.translate(cx, cy)
  if (el.rotationDeg) {
    ctx.rotate((el.rotationDeg * Math.PI) / 180)
  }
  ctx.scale(scaleFactor, scaleFactor)
  ctx.globalAlpha *= Math.min(1, t * 2.8)

  const img = getCachedImageSync(el.src)
  const left = -boxW / 2
  const top = -boxH / 2
  const radius =
    el.borderRadius === 'circle'
      ? Math.min(boxW, boxH) / 2
      : el.borderRadius === 'rounded'
        ? 26 * s
        : 4 * s

  // Glow backdrop
  ctx.save()
  ctx.shadowColor = el.borderColor || '#f59e0b'
  ctx.shadowBlur = 22 * s
  if (el.borderRadius === 'circle') {
    const rad = Math.min(boxW, boxH) / 2
    ctx.beginPath()
    ctx.arc(0, 0, rad, 0, Math.PI * 2)
    ctx.fillStyle = '#ffffff'
    ctx.fill()
  } else {
    drawRoundedRectPath(ctx, left, top, boxW, boxH, radius)
    ctx.fillStyle = '#ffffff'
    ctx.fill()
  }
  ctx.restore()

  // Clip and draw image
  ctx.save()
  if (el.borderRadius === 'circle') {
    const rad = Math.min(boxW, boxH) / 2
    ctx.beginPath()
    ctx.arc(0, 0, rad, 0, Math.PI * 2)
    ctx.clip()
    if (img) {
      const iw = img.naturalWidth || img.width
      const ih = img.naturalHeight || img.height
      if (el.kind === 'custom') {
        ctx.fillStyle = '#ffffff'
        ctx.fillRect(-rad, -rad, rad * 2, rad * 2)
        const sc = Math.min((rad * 1.96) / iw, (rad * 1.96) / ih)
        ctx.drawImage(img, (-iw * sc) / 2, (-ih * sc) / 2, iw * sc, ih * sc)
      } else {
        const sc = Math.max((rad * 2) / iw, (rad * 2) / ih)
        ctx.drawImage(img, (-iw * sc) / 2, (-ih * sc) / 2, iw * sc, ih * sc)
      }
    }
  } else {
    drawRoundedRectPath(ctx, left, top, boxW, boxH, radius)
    ctx.clip()
    if (img) {
      const iw = img.naturalWidth || img.width
      const ih = img.naturalHeight || img.height
      const sc = Math.max(boxW / iw, boxH / ih)
      ctx.drawImage(img, (-iw * sc) / 2, (-ih * sc) / 2, iw * sc, ih * sc)
    }
    if (el.kind === 'payment') {
      drawCircularWatermark(ctx, 0, 0, Math.min(boxW, boxH) * 0.46, 0.05)
    }
  }
  ctx.restore()

  // Border ring
  ctx.strokeStyle = el.borderColor || '#f5c542'
  ctx.lineWidth = 5 * s
  if (el.borderRadius === 'circle') {
    ctx.beginPath()
    ctx.arc(0, 0, Math.min(boxW, boxH) / 2, 0, Math.PI * 2)
    ctx.stroke()
  } else {
    drawRoundedRectPath(ctx, left, top, boxW, boxH, radius)
    ctx.stroke()
  }

  // Optional label ribbon for Winner / Payment cards
  if (el.label || el.subLabel) {
    const pillW = Math.max(boxW * 0.94, 210 * s)
    const pillH = (el.subLabel ? 78 : 46) * s
    const pillY = el.borderRadius === 'circle' ? Math.min(boxW, boxH) / 2 - 4 * s : boxH / 2 + 4 * s
    drawRoundedRectPath(ctx, -pillW / 2, pillY, pillW, pillH, 16 * s)
    ctx.fillStyle = 'rgba(255, 255, 255, 0.98)'
    ctx.fill()
    ctx.strokeStyle = el.borderColor || '#f59e0b'
    ctx.lineWidth = 2.5 * s
    ctx.stroke()

    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    if (el.label) {
      ctx.fillStyle = '#0f172a'
      ctx.font = `800 ${Math.round(23 * s)}px "Poppins", "Noto Sans Devanagari", sans-serif`
      ctx.fillText(el.label, 0, pillY + (el.subLabel ? 26 * s : pillH / 2))
    }
    if (el.subLabel) {
      ctx.fillStyle = el.kind === 'payment' ? '#059669' : '#7c3aed'
      ctx.font = `800 ${Math.round(20 * s)}px "Poppins", "Noto Sans Devanagari", sans-serif`
      ctx.fillText(el.subLabel, 0, pillY + 54 * s)
    }
  }

  if (isSelected) {
    ctx.strokeStyle = '#22d3ee'
    ctx.lineWidth = 3 * s
    ctx.setLineDash([8 * s, 6 * s])
    ctx.strokeRect(left - 8 * s, top - 8 * s, boxW + 16 * s, boxH + 16 * s)
  }

  ctx.restore()
}

function getFontFamilyCss(family: TextElement['fontFamily']): string {
  switch (family) {
    case 'gaming':
      return '"Orbitron", "Arya", "Yatra One", "Noto Sans Devanagari", sans-serif'
    case 'royal':
      return '"Cinzel", "Amita", "Rozha One", "Noto Sans Devanagari", Georgia, serif'
    case 'hindi-yatra':
      return '"Yatra One", "Noto Sans Devanagari", sans-serif'
    case 'hindi-modak':
      return '"Modak", "Yatra One", "Noto Sans Devanagari", sans-serif'
    case 'hindi-amita':
      return '"Amita", "Noto Sans Devanagari", cursive, serif'
    case 'hindi-laila':
      return '"Laila", "Noto Sans Devanagari", sans-serif'
    case 'hindi-arya':
      return '"Arya", "Noto Sans Devanagari", sans-serif'
    case 'hindi-ranga':
      return '"Ranga", "Noto Sans Devanagari", sans-serif'
    case 'hindi-tillana':
      return '"Tillana", "Noto Sans Devanagari", cursive, sans-serif'
    case 'hindi-gotu':
      return '"Gotu", "Noto Sans Devanagari", sans-serif'
    case 'hindi-eczar':
      return '"Eczar", "Noto Sans Devanagari", serif'
    case 'hindi-teko':
      return '"Teko", "Noto Sans Devanagari", sans-serif'
    case 'hindi-rozha':
      return '"Rozha One", "Noto Sans Devanagari", serif'
    case 'hindi-kalam':
      return '"Kalam", "Noto Sans Devanagari", cursive, sans-serif'
    case 'hindi-poppins':
    case 'sans':
    default:
      return '"Poppins", "Noto Sans Devanagari", system-ui, sans-serif'
  }
}

function splitGraphemes(text: string): string[] {
  const IntlAny = Intl as unknown as {
    Segmenter?: new (
      locale?: string,
      opts?: { granularity: 'grapheme' },
    ) => { segment: (input: string) => Iterable<{ segment: string }> }
  }
  if (typeof IntlAny.Segmenter === 'function') {
    const seg = new IntlAny.Segmenter('hi', { granularity: 'grapheme' })
    return Array.from(seg.segment(text), (s) => s.segment)
  }
  return Array.from(text)
}

function drawTextLayer(
  ctx: CanvasRenderingContext2D,
  el: TextElement,
  w: number,
  h: number,
  localTime: number,
  isSelected: boolean,
): void {
  const dur = Math.max(0.15, el.animDuration)
  if (localTime < el.animDelay) return
  const t = clamp01((localTime - el.animDelay) / dur)
  const s = w / 1080
  const cx = (el.x / 100) * w
  const cy = (el.y / 100) * h

  let displayText = el.text
  let alpha = 1
  let scale = 1
  let offsetY = 0

  const anim: TextAnimationType = el.animation
  if (anim === 'typewriter') {
    const units = splitGraphemes(el.text)
    const count = Math.max(1, Math.floor(units.length * clamp01(t)))
    displayText = units.slice(0, count).join('')
  } else if (anim === 'fade') {
    alpha = easeOutCubic(t)
  } else if (anim === 'zoom') {
    scale = 0.55 + 0.45 * easeOutCubic(t)
    alpha = Math.min(1, t * 2.2)
  } else if (anim === 'slide') {
    offsetY = (1 - easeOutCubic(t)) * 55 * s
    alpha = Math.min(1, t * 2.2)
  } else if (anim === 'pop-up') {
    scale = 0.4 + 0.6 * easeOutBack(t)
    alpha = Math.min(1, t * 2.5)
  }

  const lines = displayText.split('\n')
  const fontPx = Math.round(el.fontSize * s)
  const lineH = fontPx * 1.24

  ctx.save()
  ctx.translate(cx, cy + offsetY)
  ctx.scale(scale, scale)
  ctx.globalAlpha *= alpha

  const isCircle = el.shape === 'circle'
  ctx.font = `${el.fontWeight} ${fontPx}px ${getFontFamilyCss(el.fontFamily)}`
  ctx.textAlign = isCircle ? 'center' : el.align
  ctx.textBaseline = 'middle'

  // Measure lines for pill or circle badge background & selection box
  const maxWidth = lines.reduce((m, ln) => Math.max(m, ctx.measureText(ln || ' ').width), 0)
  const padX = 40 * s
  const padY = 24 * s
  const circleR = Math.min(w * 0.24, Math.max(maxWidth / 2, (lines.length * lineH) / 2) + 28 * s)
  const boxW = isCircle ? circleR * 2 : Math.min(w * 0.94, maxWidth + padX * 2)
  const boxH = isCircle ? circleR * 2 : lines.length * lineH + padY * 2
  const boxX = isCircle
    ? -circleR
    : el.align === 'left'
      ? -padX
      : el.align === 'right'
        ? -boxW + padX
        : -boxW / 2
  const boxY = -boxH / 2

  if (el.bgColor && el.bgColor !== 'transparent') {
    if (isCircle) {
      ctx.save()
      ctx.shadowColor = el.borderColor && el.borderColor !== 'transparent' ? el.borderColor : el.bgColor
      ctx.shadowBlur = 18 * s
      ctx.beginPath()
      ctx.arc(0, 0, circleR, 0, Math.PI * 2)
      ctx.fillStyle = el.bgColor
      ctx.fill()
      ctx.restore()

      if (el.borderColor && el.borderColor !== 'transparent') {
        ctx.strokeStyle = el.borderColor
        ctx.lineWidth = 4.5 * s
        ctx.beginPath()
        ctx.arc(0, 0, circleR, 0, Math.PI * 2)
        ctx.stroke()

        // Inner thin accent ring for circular stamp polish
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.45)'
        ctx.lineWidth = 2 * s
        ctx.beginPath()
        ctx.arc(0, 0, Math.max(4, circleR - 8 * s), 0, Math.PI * 2)
        ctx.stroke()
      }
    } else {
      ctx.save()
      ctx.shadowColor = 'rgba(15, 23, 42, 0.16)'
      ctx.shadowBlur = 18 * s
      ctx.shadowOffsetY = 6 * s
      drawRoundedRectPath(ctx, boxX, boxY, boxW, boxH, 26 * s)
      ctx.fillStyle = el.bgColor
      ctx.fill()
      ctx.restore()
      if (el.borderColor && el.borderColor !== 'transparent') {
        drawRoundedRectPath(ctx, boxX, boxY, boxW, boxH, 26 * s)
        ctx.strokeStyle = el.borderColor
        ctx.lineWidth = 4.5 * s
        ctx.stroke()
      }
    }
  }

  if (el.glow) {
    ctx.shadowColor = el.borderColor && el.borderColor !== 'transparent' ? el.borderColor : el.color
    ctx.shadowBlur = 22 * s
  }

  ctx.fillStyle = el.color
  const startY = -((lines.length - 1) * lineH) / 2
  lines.forEach((ln, idx) => {
    ctx.fillText(ln, 0, startY + idx * lineH, w * 0.88)
  })

  if (isSelected) {
    ctx.shadowBlur = 0
    ctx.strokeStyle = '#22d3ee'
    ctx.lineWidth = 3 * s
    ctx.setLineDash([8 * s, 6 * s])
    ctx.strokeRect(boxX - 8 * s, boxY - 8 * s, boxW + 16 * s, boxH + 16 * s)
  }

  ctx.restore()
}

function drawCircularWatermark(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  diameter: number,
  alpha: number,
): void {
  const wm = getCachedImageSync('./promo-logo.jpg')
  if (!wm) return
  const iw = wm.naturalWidth || wm.width
  const ih = wm.naturalHeight || wm.height
  if (!iw || !ih) return
  const rad = diameter / 2
  ctx.save()
  ctx.translate(cx, cy)
  ctx.beginPath()
  ctx.arc(0, 0, rad, 0, Math.PI * 2)
  ctx.clip()
  ctx.globalAlpha *= alpha
  ctx.globalCompositeOperation = 'multiply'
  const sc = Math.max(diameter / iw, diameter / ih)
  ctx.drawImage(wm, (-iw * sc) / 2, (-ih * sc) / 2, iw * sc, ih * sc)
  ctx.restore()
}

const VIDEO_BOTTOM_DISCLAIMER =
  '⚠️ DISCLAIMER: This content is created solely for entertainment, skill-based task participation, and transparency purposes. All rewards and activities are conducted transparently. No fraud, misleading claims, or gambling activity is intended. Rewards are subject to the announced task rules and eligibility.'

function wrapDisclaimerLines(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string[] {
  const words = text.split(' ')
  const lines: string[] = []
  let current = ''
  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word
    if (ctx.measureText(candidate).width <= maxWidth) {
      current = candidate
    } else {
      if (current) lines.push(current)
      current = word
    }
  }
  if (current) lines.push(current)
  return lines
}

function drawBottomDisclaimer(ctx: CanvasRenderingContext2D, w: number, h: number): void {
  const s = w / 1080
  const fontPx = Math.max(4, Math.round(16 * s))
  const lineH = fontPx * 1.32
  const marginX = 24 * s
  const boxW = w - marginX * 2
  const maxTextW = boxW - 36 * s

  ctx.save()
  ctx.font = `600 ${fontPx}px "Poppins", "Noto Sans Devanagari", system-ui, sans-serif`
  const lines = wrapDisclaimerLines(ctx, VIDEO_BOTTOM_DISCLAIMER, maxTextW)
  const padY = 10 * s
  const stripH = lines.length * lineH + padY * 2
  const bottomOffset = 68 * s
  const topY = h - stripH - bottomOffset

  drawRoundedRectPath(ctx, marginX, topY, boxW, stripH, 14 * s)
  ctx.fillStyle = 'rgba(255, 255, 255, 0.92)'
  ctx.fill()

  ctx.strokeStyle = 'rgba(15, 23, 42, 0.16)'
  ctx.lineWidth = Math.max(1, 1.5 * s)
  ctx.stroke()

  ctx.fillStyle = '#0f172a'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  lines.forEach((line, idx) => {
    const y = topY + padY + lineH * (idx + 0.5)
    ctx.fillText(line, w / 2, y, maxTextW)
  })
  ctx.restore()
}

export function renderSingleSlide(
  ctx: CanvasRenderingContext2D,
  slide: Slide,
  w: number,
  h: number,
  localTime: number,
  selectedElement?: SelectedElementRef,
): void {
  ctx.clearRect(0, 0, w, h)

  // 1. Background
  renderSlideBackground(
    ctx,
    slide.backgroundPreset,
    slide.customBackgroundUrl,
    slide.backgroundOverlayOpacity,
    w,
    h,
    localTime,
  )

  // Subtle compact PLAY2WIN background watermark on every slide
  drawCircularWatermark(ctx, w / 2, h * 0.52, w * 0.42, 0.045)

  // 2. Slide-level animation wrapper for foreground layers
  ctx.save()
  applySlideMotionTransform(
    ctx,
    slide.slideAnimation,
    slide.slideAnimDuration,
    slide.slideAnimDelay,
    slide.durationSec,
    localTime,
    w,
    h,
  )

  // 3. Decors
  for (const dec of slide.decors) {
    drawDecorVector(
      ctx,
      dec,
      w,
      h,
      localTime,
      selectedElement?.type === 'decor' && selectedElement.id === dec.id,
    )
  }

  // 4. Images (winner photos, payment screenshots, custom uploads)
  for (const img of slide.images) {
    drawImageLayer(
      ctx,
      img,
      w,
      h,
      localTime,
      selectedElement?.type === 'image' && selectedElement.id === img.id,
    )
  }

  // 5. Text layers
  for (const txt of slide.texts) {
    drawTextLayer(
      ctx,
      txt,
      w,
      h,
      localTime,
      selectedElement?.type === 'text' && selectedElement.id === txt.id,
    )
  }

  ctx.restore()

  // Fixed bottom legal/transparency disclaimer across the entire video
  drawBottomDisclaimer(ctx, w, h)
}

// Reusable scratch offscreen canvases for slide transitions
let scratchA: HTMLCanvasElement | null = null
let scratchB: HTMLCanvasElement | null = null

function ensureScratchCanvases(w: number, h: number): [HTMLCanvasElement, HTMLCanvasElement] {
  if (typeof document === 'undefined') {
    throw new Error('Canvas unavailable outside browser')
  }
  if (!scratchA) scratchA = document.createElement('canvas')
  if (!scratchB) scratchB = document.createElement('canvas')
  if (scratchA.width !== w || scratchA.height !== h) {
    scratchA.width = w
    scratchA.height = h
  }
  if (scratchB.width !== w || scratchB.height !== h) {
    scratchB.width = w
    scratchB.height = h
  }
  return [scratchA, scratchB]
}

export function renderTimelineFrame(
  ctx: CanvasRenderingContext2D,
  slides: Slide[],
  w: number,
  h: number,
  globalTimeSec: number,
  selectedElement?: SelectedElementRef,
): TimelineFrameState | null {
  const state = resolveTimelineAtTime(slides, globalTimeSec)
  if (!state) {
    ctx.fillStyle = '#ffffff'
    ctx.fillRect(0, 0, w, h)
    return null
  }

  if (!state.nextSlide || state.transitionProgress <= 0.001) {
    renderSingleSlide(ctx, state.currentSlide, w, h, state.currentLocalTimeSec, selectedElement)
    return state
  }

  const [bufA, bufB] = ensureScratchCanvases(w, h)
  const ctxA = bufA.getContext('2d')!
  const ctxB = bufB.getContext('2d')!

  renderSingleSlide(ctxA, state.currentSlide, w, h, state.currentLocalTimeSec)
  renderSingleSlide(ctxB, state.nextSlide, w, h, state.nextLocalTimeSec)

  const p = easeOutCubic(state.transitionProgress)
  ctx.clearRect(0, 0, w, h)

  switch (state.transitionType) {
    case 'fade':
    case 'dissolve': {
      ctx.drawImage(bufA, 0, 0)
      ctx.save()
      ctx.globalAlpha = state.transitionType === 'dissolve' ? state.transitionProgress : p
      ctx.drawImage(bufB, 0, 0)
      ctx.restore()
      break
    }
    case 'zoom': {
      ctx.save()
      const scOut = 1 + 0.18 * p
      ctx.globalAlpha = 1 - p
      ctx.translate(w / 2, h / 2)
      ctx.scale(scOut, scOut)
      ctx.drawImage(bufA, -w / 2, -h / 2)
      ctx.restore()

      ctx.save()
      const scIn = 0.8 + 0.2 * p
      ctx.globalAlpha = p
      ctx.translate(w / 2, h / 2)
      ctx.scale(scIn, scIn)
      ctx.drawImage(bufB, -w / 2, -h / 2)
      ctx.restore()
      break
    }
    case 'swipe': {
      ctx.drawImage(bufA, 0, 0)
      ctx.save()
      ctx.beginPath()
      ctx.rect(w * (1 - p), 0, w * p, h)
      ctx.clip()
      ctx.drawImage(bufB, 0, 0)
      ctx.restore()
      break
    }
    case 'push':
    case 'slide-left': {
      ctx.drawImage(bufA, -p * w, 0)
      ctx.drawImage(bufB, (1 - p) * w, 0)
      break
    }
    case 'slide-right': {
      ctx.drawImage(bufA, p * w, 0)
      ctx.drawImage(bufB, -(1 - p) * w, 0)
      break
    }
  }

  return state
}
