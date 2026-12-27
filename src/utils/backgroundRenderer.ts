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
    // Design 1: Warm Golden Sunburst + Rising Floating Gold Coins/Orbs
    case 'gold-particle': {
      const g = ctx.createRadialGradient(w * 0.5, h * 0.34, 20 * s, w * 0.5, h * 0.5, h * 0.9)
      g.addColorStop(0, '#fffbeb')
      g.addColorStop(0.5, '#fef08a')
      g.addColorStop(1, '#fcd34d')
      ctx.fillStyle = g
      ctx.fillRect(0, 0, w, h)

      ctx.save()
      ctx.translate(w * 0.5, h * 0.3)
      ctx.rotate(timeSec * 0.22)
      for (let i = 0; i < 14; i++) {
        ctx.rotate((Math.PI * 2) / 14)
        const rg = ctx.createLinearGradient(0, 0, h * 0.95, 0)
        rg.addColorStop(0, 'rgba(217, 119, 6, 0.26)')
        rg.addColorStop(1, 'rgba(245, 158, 11, 0)')
        ctx.fillStyle = rg
        ctx.beginPath()
        ctx.moveTo(0, 0)
        ctx.lineTo(h, -48 * s)
        ctx.lineTo(h, 48 * s)
        ctx.closePath()
        ctx.fill()
      }
      ctx.restore()

      for (let i = 0; i < 36; i++) {
        const px = seededRand(i + 1) * w
        const speed = 0.1 + seededRand(i + 41) * 0.16
        const py = (((seededRand(i + 19) - timeSec * speed) % 1) + 1) % 1 * h
        const r = (5 + seededRand(i + 73) * 10) * s
        const alpha = 0.36 + 0.45 * Math.abs(Math.sin(timeSec * 2.2 + i))
        ctx.fillStyle = `rgba(217, 119, 6, ${alpha})`
        ctx.beginPath()
        ctx.arc(px + Math.sin(timeSec * 1.4 + i) * 18 * s, py, r, 0, Math.PI * 2)
        ctx.fill()
      }
      break
    }

    // Design 2: Sky-Blue Cyber Grid + Expanding Neon Pulse Rings
    case 'gaming-neon': {
      const g = ctx.createLinearGradient(0, 0, w * 0.2, h)
      g.addColorStop(0, '#e0f2fe')
      g.addColorStop(0.5, '#bae6fd')
      g.addColorStop(1, '#7dd3fc')
      ctx.fillStyle = g
      ctx.fillRect(0, 0, w, h)

      ctx.strokeStyle = 'rgba(2, 132, 199, 0.24)'
      ctx.lineWidth = 2.5 * s
      const step = 88 * s
      const offsetY = (timeSec * 70 * s) % step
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

      // Expanding cyber radar rings
      for (let ring = 0; ring < 3; ring++) {
        const phase = (timeSec * 0.42 + ring / 3) % 1
        const rad = phase * w * 0.85
        ctx.strokeStyle = `rgba(3, 105, 161, ${(1 - phase) * 0.35})`
        ctx.lineWidth = 4 * s
        ctx.beginPath()
        ctx.arc(w * 0.5, h * 0.45, rad, 0, Math.PI * 2)
        ctx.stroke()
      }
      break
    }

    // Design 3: Royal Lavender-Violet Gradient + Sweeping Dual Spotlights & Sparkles
    case 'purple-cinematic': {
      const g = ctx.createLinearGradient(0, 0, w, h)
      g.addColorStop(0, '#f3e8ff')
      g.addColorStop(0.5, '#ddd6fe')
      g.addColorStop(1, '#e9d5ff')
      ctx.fillStyle = g
      ctx.fillRect(0, 0, w, h)

      ctx.save()
      const shift = Math.sin(timeSec * 1.2) * 140 * s
      const beam = ctx.createLinearGradient(0, h * 0.05, w, h * 0.9)
      beam.addColorStop(0, 'rgba(124, 58, 237, 0)')
      beam.addColorStop(0.5, 'rgba(124, 58, 237, 0.24)')
      beam.addColorStop(1, 'rgba(219, 39, 119, 0)')
      ctx.fillStyle = beam
      ctx.beginPath()
      ctx.moveTo(-140 * s + shift, 0)
      ctx.lineTo(260 * s + shift, 0)
      ctx.lineTo(w + 160 * s + shift, h)
      ctx.lineTo(w - 260 * s + shift, h)
      ctx.closePath()
      ctx.fill()
      ctx.restore()

      for (let i = 0; i < 28; i++) {
        const px = seededRand(i + 5) * w
        const py = seededRand(i + 35) * h
        const r = (4 + seededRand(i + 99) * 7) * s
        const pulse = 0.28 + 0.45 * Math.abs(Math.sin(timeSec * 2.5 + i))
        ctx.fillStyle = i % 2 === 0 ? `rgba(109, 40, 217, ${pulse})` : `rgba(219, 39, 119, ${pulse})`
        ctx.beginPath()
        ctx.arc(px, py, r, 0, Math.PI * 2)
        ctx.fill()
      }
      break
    }

    // Animated Indigo/Gold Shimmer Frame
    case 'black-luxury': {
      const g = ctx.createRadialGradient(w * 0.5, h * 0.45, 30 * s, w * 0.5, h * 0.5, h * 0.85)
      g.addColorStop(0, '#eef2ff')
      g.addColorStop(0.55, '#e0e7ff')
      g.addColorStop(1, '#c7d2fe')
      ctx.fillStyle = g
      ctx.fillRect(0, 0, w, h)

      const diagShift = (timeSec * 45 * s) % (64 * s)
      ctx.strokeStyle = 'rgba(79, 70, 229, 0.16)'
      ctx.lineWidth = 2 * s
      for (let x = -h + diagShift; x < w + h; x += 64 * s) {
        ctx.beginPath()
        ctx.moveTo(x, 0)
        ctx.lineTo(x + h * 0.45, h)
        ctx.stroke()
      }

      ctx.strokeStyle = 'rgba(124, 58, 237, 0.48)'
      ctx.lineWidth = 6 * s
      ctx.strokeRect(26 * s, 26 * s, w - 52 * s, h - 52 * s)
      break
    }

    // Design 4: Bright Mint Emerald + Falling Cash Notes & Gold Coins
    case 'cash-celebration': {
      const g = ctx.createRadialGradient(w * 0.5, h * 0.35, 30 * s, w * 0.5, h * 0.5, h * 0.9)
      g.addColorStop(0, '#ecfdf5')
      g.addColorStop(0.5, '#a7f3d0')
      g.addColorStop(1, '#6ee7b7')
      ctx.fillStyle = g
      ctx.fillRect(0, 0, w, h)

      for (let i = 0; i < 28; i++) {
        const px = seededRand(i + 12) * w
        const speed = 0.13 + seededRand(i + 62) * 0.14
        const py = ((seededRand(i + 28) + timeSec * speed) % 1) * (h + 120 * s) - 60 * s
        ctx.save()
        ctx.translate(px + Math.sin(timeSec * 2.2 + i) * 24 * s, py)
        ctx.rotate(timeSec * 1.4 + i)
        if (i % 2 === 0) {
          ctx.fillStyle = 'rgba(5, 150, 105, 0.28)'
          ctx.strokeStyle = 'rgba(4, 120, 87, 0.55)'
          ctx.lineWidth = 2.5 * s
          ctx.fillRect(-30 * s, -16 * s, 60 * s, 32 * s)
          ctx.strokeRect(-30 * s, -16 * s, 60 * s, 32 * s)
        } else {
          ctx.fillStyle = 'rgba(245, 158, 11, 0.44)'
          ctx.beginPath()
          ctx.arc(0, 0, 16 * s, 0, Math.PI * 2)
          ctx.fill()
        }
        ctx.restore()
      }
      break
    }

    // Design 5: Warm Sunset Orange-Coral + Swaying Beams & Rising Fire Sparks
    case 'trophy-background': {
      const g = ctx.createRadialGradient(w * 0.5, h * 0.35, 15, w * 0.5, h * 0.5, h * 0.9)
      g.addColorStop(0, '#fff7ed')
      g.addColorStop(0.5, '#fed7aa')
      g.addColorStop(1, '#fdba74')
      ctx.fillStyle = g
      ctx.fillRect(0, 0, w, h)

      const sway = Math.sin(timeSec * 1.1) * 90 * s
      for (const cx of [0.22, 0.78]) {
        const cone = ctx.createLinearGradient(w * cx, 0, w * 0.5 + sway, h * 0.85)
        cone.addColorStop(0, 'rgba(234, 88, 12, 0.26)')
        cone.addColorStop(1, 'rgba(234, 88, 12, 0)')
        ctx.fillStyle = cone
        ctx.beginPath()
        ctx.moveTo(w * cx - 44 * s, 0)
        ctx.lineTo(w * cx + 44 * s, 0)
        ctx.lineTo(w * 0.5 + 300 * s + sway, h)
        ctx.lineTo(w * 0.5 - 300 * s + sway, h)
        ctx.closePath()
        ctx.fill()
      }

      for (let i = 0; i < 30; i++) {
        const px = seededRand(i + 7) * w
        const speed = 0.14 + seededRand(i + 47) * 0.16
        const py = (((seededRand(i + 23) - timeSec * speed) % 1) + 1) % 1 * h
        const sz = (5 + seededRand(i + 83) * 8) * s
        ctx.fillStyle = i % 2 === 0 ? 'rgba(220, 38, 38, 0.34)' : 'rgba(234, 88, 12, 0.38)'
        ctx.beginPath()
        ctx.arc(px + Math.cos(timeSec * 2 + i) * 16 * s, py, sz, 0, Math.PI * 2)
        ctx.fill()
      }
      break
    }

    // Design 6: Rose-Magenta-Indigo + Swirling Colorful Party Confetti
    case 'winner-celebration': {
      const g = ctx.createLinearGradient(0, 0, w, h)
      g.addColorStop(0, '#fdf2f8')
      g.addColorStop(0.5, '#fae8ff')
      g.addColorStop(1, '#e0e7ff')
      ctx.fillStyle = g
      ctx.fillRect(0, 0, w, h)

      const palette = ['#db2777', '#7c3aed', '#0284c7', '#f59e0b', '#0d9488']
      for (let i = 0; i < 48; i++) {
        const px = seededRand(i + 3) * w
        const py = ((seededRand(i + 51) + timeSec * (0.11 + seededRand(i + 81) * 0.12)) % 1) * h
        ctx.save()
        ctx.translate(px + Math.sin(timeSec * 1.8 + i) * 20 * s, py)
        ctx.rotate(timeSec * 2.4 + i)
        ctx.fillStyle = palette[i % palette.length]
        ctx.globalAlpha = 0.48
        ctx.fillRect(-13 * s, -5 * s, 26 * s, 10 * s)
        ctx.restore()
      }
      break
    }

    // Flowing Teal & Indigo Waves
    case 'abstract-motion': {
      const g = ctx.createLinearGradient(0, 0, 0, h)
      g.addColorStop(0, '#ecfeff')
      g.addColorStop(0.5, '#cffafe')
      g.addColorStop(1, '#ddd6fe')
      ctx.fillStyle = g
      ctx.fillRect(0, 0, w, h)

      for (let layer = 0; layer < 4; layer++) {
        ctx.beginPath()
        ctx.moveTo(0, h)
        for (let x = 0; x <= w; x += 36 * s) {
          const y =
            h * (0.3 + layer * 0.15) +
            Math.sin(x * 0.0045 + timeSec * (1.3 + layer * 0.3) + layer) * 75 * s
          ctx.lineTo(x, y)
        }
        ctx.lineTo(w, h)
        ctx.closePath()
        ctx.fillStyle =
          layer % 2 === 0 ? 'rgba(13, 148, 136, 0.16)' : 'rgba(67, 56, 202, 0.14)'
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
