import type { BackgroundPresetId } from '../types/editor'
import { getCachedImageSync } from './imageCache'

function drawCoverImage(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  w: number,
  h: number,
): void {
  const iw = img.naturalWidth || img.width
  const ih = img.naturalHeight || img.height
  if (!iw || !ih) return
  const scale = Math.max(w / iw, h / ih)
  const dw = iw * scale
  const dh = ih * scale
  const dx = (w - dw) / 2
  const dy = (h - dh) / 2
  ctx.drawImage(img, dx, dy, dw, dh)
}

function seededRand(seed: number): number {
  const x = Math.sin(seed * 91.3458) * 47453.5453
  return x - Math.floor(x)
}

export function renderSlideBackground(
  ctx: CanvasRenderingContext2D,
  preset: BackgroundPresetId,
  customUrl: string | null,
  overlayOpacity: number,
  w: number,
  h: number,
  timeSec: number,
): void {
  ctx.save()

  if (customUrl) {
    const img = getCachedImageSync(customUrl)
    ctx.fillStyle = '#ffffff'
    ctx.fillRect(0, 0, w, h)
    if (img) {
      drawCoverImage(ctx, img, w, h)
    }
    if (overlayOpacity > 0) {
      ctx.fillStyle = `rgba(255, 255, 255, ${Math.min(0.85, Math.max(0, overlayOpacity))})`
      ctx.fillRect(0, 0, w, h)
    }
    ctx.restore()
    return
  }

  const s = w / 1080

  switch (preset) {
    case 'gold-particle': {
      const g = ctx.createRadialGradient(w * 0.5, h * 0.35, 20 * s, w * 0.5, h * 0.5, h * 0.85)
      g.addColorStop(0, '#ffffff')
      g.addColorStop(0.55, '#fffbeb')
      g.addColorStop(1, '#fef3c7')
      ctx.fillStyle = g
      ctx.fillRect(0, 0, w, h)

      // Fresh sunlit golden rays
      ctx.save()
      ctx.translate(w * 0.5, h * 0.28)
      ctx.rotate(timeSec * 0.12)
      for (let i = 0; i < 12; i++) {
        ctx.rotate((Math.PI * 2) / 12)
        const rg = ctx.createLinearGradient(0, 0, h * 0.9, 0)
        rg.addColorStop(0, 'rgba(245, 158, 11, 0.14)')
        rg.addColorStop(1, 'rgba(245, 158, 11, 0)')
        ctx.fillStyle = rg
        ctx.beginPath()
        ctx.moveTo(0, 0)
        ctx.lineTo(h, -42 * s)
        ctx.lineTo(h, 42 * s)
        ctx.closePath()
        ctx.fill()
      }
      ctx.restore()

      for (let i = 0; i < 34; i++) {
        const px = seededRand(i + 1) * w
        const speed = 0.08 + seededRand(i + 41) * 0.14
        const py = ((seededRand(i + 19) - timeSec * speed) % 1 + 1) % 1 * h
        const r = (3 + seededRand(i + 73) * 6.5) * s
        const alpha = 0.32 + 0.45 * Math.abs(Math.sin(timeSec * 1.8 + i))
        ctx.fillStyle = `rgba(245, 158, 11, ${alpha})`
        ctx.beginPath()
        ctx.arc(px + Math.sin(timeSec + i) * 14 * s, py, r, 0, Math.PI * 2)
        ctx.fill()
      }
      break
    }

    case 'gaming-neon': {
      const g = ctx.createLinearGradient(0, 0, 0, h)
      g.addColorStop(0, '#ffffff')
      g.addColorStop(0.5, '#f0f9ff')
      g.addColorStop(1, '#e0f2fe')
      ctx.fillStyle = g
      ctx.fillRect(0, 0, w, h)

      // Fresh sky-cyan arena grid lines
      ctx.strokeStyle = 'rgba(14, 165, 233, 0.15)'
      ctx.lineWidth = 2 * s
      const step = 90 * s
      const offsetY = (timeSec * 55 * s) % step
      for (let x = 0; x <= w; x += step) {
        ctx.beginPath()
        ctx.moveTo(x, 0)
        ctx.lineTo(x, h)
        ctx.stroke()
      }
      for (let y = offsetY; y <= h; y += step) {
        ctx.beginPath()
        ctx.moveTo(0, y)
        ctx.lineTo(w, y)
        ctx.stroke()
      }

      const cyan = ctx.createRadialGradient(w * 0.18, h * 0.22, 10, w * 0.18, h * 0.22, w * 0.65)
      cyan.addColorStop(0, 'rgba(56, 189, 248, 0.22)')
      cyan.addColorStop(1, 'transparent')
      ctx.fillStyle = cyan
      ctx.fillRect(0, 0, w, h)

      const mint = ctx.createRadialGradient(w * 0.85, h * 0.78, 10, w * 0.85, h * 0.78, w * 0.7)
      mint.addColorStop(0, 'rgba(167, 139, 250, 0.2)')
      mint.addColorStop(1, 'transparent')
      ctx.fillStyle = mint
      ctx.fillRect(0, 0, w, h)
      break
    }

    case 'purple-cinematic': {
      const g = ctx.createLinearGradient(0, 0, w, h)
      g.addColorStop(0, '#ffffff')
      g.addColorStop(0.5, '#faf5ff')
      g.addColorStop(1, '#f3e8ff')
      ctx.fillStyle = g
      ctx.fillRect(0, 0, w, h)

      ctx.save()
      const shift = Math.sin(timeSec * 0.9) * 90 * s
      const beam = ctx.createLinearGradient(0, h * 0.1, w, h * 0.85)
      beam.addColorStop(0, 'rgba(168, 85, 247, 0)')
      beam.addColorStop(0.5, 'rgba(168, 85, 247, 0.14)')
      beam.addColorStop(1, 'rgba(14, 165, 233, 0)')
      ctx.fillStyle = beam
      ctx.beginPath()
      ctx.moveTo(-120 * s + shift, 0)
      ctx.lineTo(280 * s + shift, 0)
      ctx.lineTo(w + 140 * s + shift, h)
      ctx.lineTo(w - 280 * s + shift, h)
      ctx.closePath()
      ctx.fill()
      ctx.restore()

      for (let i = 0; i < 24; i++) {
        const px = seededRand(i + 5) * w
        const py = seededRand(i + 35) * h
        const r = (2.5 + seededRand(i + 99) * 4.5) * s
        ctx.fillStyle = `rgba(147, 51, 234, ${0.18 + 0.25 * Math.sin(timeSec * 2 + i)})`
        ctx.beginPath()
        ctx.arc(px, py, r, 0, Math.PI * 2)
        ctx.fill()
      }
      break
    }

    case 'black-luxury': {
      const g = ctx.createRadialGradient(w * 0.5, h * 0.45, 30 * s, w * 0.5, h * 0.5, h * 0.85)
      g.addColorStop(0, '#ffffff')
      g.addColorStop(0.6, '#f8fafc')
      g.addColorStop(1, '#eef2ff')
      ctx.fillStyle = g
      ctx.fillRect(0, 0, w, h)

      ctx.strokeStyle = 'rgba(245, 158, 11, 0.12)'
      ctx.lineWidth = 1.5 * s
      for (let x = -h; x < w + h; x += 64 * s) {
        ctx.beginPath()
        ctx.moveTo(x, 0)
        ctx.lineTo(x + h * 0.45, h)
        ctx.stroke()
      }

      ctx.strokeStyle = 'rgba(245, 158, 11, 0.42)'
      ctx.lineWidth = 5 * s
      ctx.strokeRect(28 * s, 28 * s, w - 56 * s, h - 56 * s)
      break
    }

    case 'cash-celebration': {
      const g = ctx.createRadialGradient(w * 0.5, h * 0.35, 30 * s, w * 0.5, h * 0.5, h * 0.85)
      g.addColorStop(0, '#ffffff')
      g.addColorStop(0.55, '#ecfdf5')
      g.addColorStop(1, '#d1fae5')
      ctx.fillStyle = g
      ctx.fillRect(0, 0, w, h)

      for (let i = 0; i < 24; i++) {
        const px = seededRand(i + 12) * w
        const speed = 0.1 + seededRand(i + 62) * 0.12
        const py = ((seededRand(i + 28) + timeSec * speed) % 1) * (h + 120 * s) - 60 * s
        ctx.save()
        ctx.translate(px + Math.sin(timeSec * 2 + i) * 18 * s, py)
        ctx.rotate(timeSec * 1.1 + i)
        if (i % 2 === 0) {
          ctx.fillStyle = 'rgba(16, 185, 129, 0.22)'
          ctx.strokeStyle = 'rgba(5, 150, 105, 0.42)'
          ctx.lineWidth = 2 * s
          ctx.fillRect(-26 * s, -14 * s, 52 * s, 28 * s)
          ctx.strokeRect(-26 * s, -14 * s, 52 * s, 28 * s)
        } else {
          ctx.fillStyle = 'rgba(245, 158, 11, 0.3)'
          ctx.beginPath()
          ctx.arc(0, 0, 14 * s, 0, Math.PI * 2)
          ctx.fill()
        }
        ctx.restore()
      }
      break
    }

    case 'trophy-background': {
      const g = ctx.createRadialGradient(w * 0.5, h * 0.38, 10, w * 0.5, h * 0.45, h * 0.85)
      g.addColorStop(0, '#ffffff')
      g.addColorStop(0.55, '#fffbeb')
      g.addColorStop(1, '#fef08a')
      ctx.fillStyle = g
      ctx.fillRect(0, 0, w, h)

      for (const cx of [0.25, 0.75]) {
        const cone = ctx.createLinearGradient(w * cx, 0, w * 0.5, h * 0.8)
        cone.addColorStop(0, 'rgba(245, 158, 11, 0.16)')
        cone.addColorStop(1, 'rgba(245, 158, 11, 0)')
        ctx.fillStyle = cone
        ctx.beginPath()
        ctx.moveTo(w * cx - 40 * s, 0)
        ctx.lineTo(w * cx + 40 * s, 0)
        ctx.lineTo(w * 0.5 + 280 * s, h)
        ctx.lineTo(w * 0.5 - 280 * s, h)
        ctx.closePath()
        ctx.fill()
      }
      break
    }

    case 'winner-celebration': {
      const g = ctx.createLinearGradient(0, 0, 0, h)
      g.addColorStop(0, '#ffffff')
      g.addColorStop(0.5, '#fdf4ff')
      g.addColorStop(1, '#f0f9ff')
      ctx.fillStyle = g
      ctx.fillRect(0, 0, w, h)

      const palette = ['#f59e0b', '#0ea5e9', '#a855f7', '#10b981']
      for (let i = 0; i < 40; i++) {
        const px = seededRand(i + 3) * w
        const py = ((seededRand(i + 51) + timeSec * (0.09 + seededRand(i + 81) * 0.1)) % 1) * h
        ctx.save()
        ctx.translate(px, py)
        ctx.rotate(timeSec * 2 + i)
        ctx.fillStyle = palette[i % palette.length]
        ctx.globalAlpha = 0.42
        ctx.fillRect(-10 * s, -4 * s, 20 * s, 8 * s)
        ctx.restore()
      }
      break
    }

    case 'abstract-motion': {
      const g = ctx.createLinearGradient(0, 0, w, h)
      g.addColorStop(0, '#ffffff')
      g.addColorStop(0.5, '#f0f9ff')
      g.addColorStop(1, '#f5f3ff')
      ctx.fillStyle = g
      ctx.fillRect(0, 0, w, h)

      for (let layer = 0; layer < 4; layer++) {
        ctx.beginPath()
        ctx.moveTo(0, h)
        for (let x = 0; x <= w; x += 40 * s) {
          const y =
            h * (0.35 + layer * 0.15) +
            Math.sin(x * 0.004 + timeSec * (1.1 + layer * 0.25) + layer) * 65 * s
          ctx.lineTo(x, y)
        }
        ctx.lineTo(w, h)
        ctx.closePath()
        ctx.fillStyle =
          layer % 2 === 0 ? 'rgba(14, 165, 233, 0.1)' : 'rgba(168, 85, 247, 0.09)'
        ctx.fill()
      }
      break
    }
  }

  if (overlayOpacity > 0) {
    ctx.fillStyle = `rgba(255, 255, 255, ${Math.min(0.85, Math.max(0, overlayOpacity))})`
    ctx.fillRect(0, 0, w, h)
  }

  ctx.restore()
}
