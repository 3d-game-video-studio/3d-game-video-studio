import * as THREE from 'three'
import type { ResultOption } from '../types/studio'

export function createWoodGrainTexture(tone: 'walnut' | 'birch' | 'mahogany' = 'walnut'): THREE.CanvasTexture {
  const size = 512
  const canvas = document.createElement('canvas')
  canvas.width = size
  canvas.height = size
  const ctx = canvas.getContext('2d')!

  const palettes = {
    walnut: { base: '#3d2416', dark: '#24130a', streak: '#543422' },
    birch: { base: '#b88b58', dark: '#936738', streak: '#d1a877' },
    mahogany: { base: '#4a1d14', dark: '#2d0f09', streak: '#662b1f' },
  }
  const p = palettes[tone]

  ctx.fillStyle = p.base
  ctx.fillRect(0, 0, size, size)

  // Organic wood fiber waves
  for (let y = 0; y < size; y += 2) {
    const wave = Math.sin(y * 0.045) * 14 + Math.cos(y * 0.13) * 5
    ctx.strokeStyle = y % 6 === 0 ? p.dark : p.streak
    ctx.globalAlpha = y % 6 === 0 ? 0.24 : 0.16
    ctx.lineWidth = 1.5 + (y % 3) * 0.6
    ctx.beginPath()
    ctx.moveTo(0, y)
    ctx.bezierCurveTo(size * 0.33, y + wave, size * 0.66, y - wave, size, y)
    ctx.stroke()
  }

  // Subtle plank seams & organic micro-grain noise
  ctx.globalAlpha = 0.08
  for (let i = 0; i < 600; i++) {
    const rx = (i * 97) % size
    const ry = (i * 53) % size
    ctx.fillStyle = i % 2 === 0 ? '#000000' : '#ffffff'
    ctx.fillRect(rx, ry, 18, 1)
  }
  ctx.globalAlpha = 1

  const tex = new THREE.CanvasTexture(canvas)
  tex.colorSpace = THREE.SRGBColorSpace
  tex.wrapS = THREE.RepeatWrapping
  tex.wrapT = THREE.RepeatWrapping
  tex.anisotropy = 8
  tex.needsUpdate = true
  return tex
}

export function createFeltTableTexture(tone: 'emerald' | 'navy' | 'charcoal' = 'emerald'): THREE.CanvasTexture {
  const size = 512
  const canvas = document.createElement('canvas')
  canvas.width = size
  canvas.height = size
  const ctx = canvas.getContext('2d')!

  const colors = {
    emerald: ['#0c4a34', '#083625', '#136045'],
    navy: ['#0d2842', '#081b2e', '#16395c'],
    charcoal: ['#1b2029', '#11151c', '#262d3a'],
  }[tone]

  const grad = ctx.createRadialGradient(size / 2, size / 2, 20, size / 2, size / 2, size * 0.72)
  grad.addColorStop(0, colors[2])
  grad.addColorStop(0.55, colors[0])
  grad.addColorStop(1, colors[1])
  ctx.fillStyle = grad
  ctx.fillRect(0, 0, size, size)

  // Woven baize micro-texture fibers
  ctx.globalAlpha = 0.08
  for (let i = 0; i < 2400; i++) {
    const x = (i * 131) % size
    const y = (i * 257) % size
    ctx.fillStyle = i % 3 === 0 ? '#ffffff' : '#000000'
    ctx.fillRect(x, y, 2, 1)
  }
  ctx.globalAlpha = 1

  const tex = new THREE.CanvasTexture(canvas)
  tex.colorSpace = THREE.SRGBColorSpace
  tex.wrapS = THREE.RepeatWrapping
  tex.wrapT = THREE.RepeatWrapping
  tex.repeat.set(3, 3)
  tex.anisotropy = 8
  tex.needsUpdate = true
  return tex
}

export function createMarbleSwirlTexture(baseHex: string): THREE.CanvasTexture {
  const size = 256
  const canvas = document.createElement('canvas')
  canvas.width = size
  canvas.height = size
  const ctx = canvas.getContext('2d')!

  const grad = ctx.createRadialGradient(size * 0.35, size * 0.35, 10, size / 2, size / 2, size * 0.7)
  grad.addColorStop(0, '#ffffff')
  grad.addColorStop(0.28, baseHex)
  grad.addColorStop(1, '#090d16')
  ctx.fillStyle = grad
  ctx.fillRect(0, 0, size, size)

  // Glass internal ribbon veins
  ctx.globalAlpha = 0.45
  for (let i = 0; i < 5; i++) {
    ctx.strokeStyle = i % 2 === 0 ? '#ffffff' : baseHex
    ctx.lineWidth = 6 + i * 2
    ctx.beginPath()
    ctx.moveTo(0, size * (0.2 + i * 0.14))
    ctx.bezierCurveTo(size * 0.35, size * 0.1, size * 0.65, size * 0.9, size, size * (0.8 - i * 0.12))
    ctx.stroke()
  }
  ctx.globalAlpha = 1

  const tex = new THREE.CanvasTexture(canvas)
  tex.colorSpace = THREE.SRGBColorSpace
  tex.needsUpdate = true
  return tex
}

export function createWheelTexture(
  options: ResultOption[],
  mode: 'lucky' | 'color',
): THREE.CanvasTexture {
  const size = 1024
  const canvas = document.createElement('canvas')
  canvas.width = size
  canvas.height = size
  const ctx = canvas.getContext('2d')!
  const cx = size / 2
  const cy = size / 2
  const radius = size * 0.47
  const count = Math.max(1, options.length)
  const arc = (Math.PI * 2) / count

  ctx.clearRect(0, 0, size, size)

  const rimGrad = ctx.createRadialGradient(cx, cy, radius - 26, cx, cy, radius + 24)
  rimGrad.addColorStop(0, '#5c2b12')
  rimGrad.addColorStop(0.45, '#fde68a')
  rimGrad.addColorStop(1, '#92400e')
  ctx.beginPath()
  ctx.arc(cx, cy, radius + 22, 0, Math.PI * 2)
  ctx.fillStyle = rimGrad
  ctx.fill()

  const luckyPalette = ['#991b1b', '#1e3a8a', '#065f46', '#b45309', '#4c1d95']

  options.forEach((opt, i) => {
    const startAngle = -Math.PI / 2 - arc / 2 + i * arc
    const endAngle = startAngle + arc
    const midAngle = startAngle + arc / 2

    ctx.beginPath()
    ctx.moveTo(cx, cy)
    ctx.arc(cx, cy, radius, startAngle, endAngle)
    ctx.closePath()

    const baseColor =
      mode === 'lucky'
        ? luckyPalette[i % luckyPalette.length]
        : (opt.colorHex ?? luckyPalette[i % luckyPalette.length])

    const wedgeGrad = ctx.createRadialGradient(cx, cy, radius * 0.25, cx, cy, radius)
    wedgeGrad.addColorStop(0, baseColor)
    wedgeGrad.addColorStop(1, baseColor)
    ctx.fillStyle = wedgeGrad
    ctx.fill()

    ctx.lineWidth = 4
    ctx.strokeStyle = '#fde68a'
    ctx.stroke()

    ctx.save()
    ctx.translate(cx, cy)
    ctx.rotate(midAngle + Math.PI / 2)
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'

    const isLight = opt.value === 'Gold' || opt.colorHex === '#eab308'
    ctx.fillStyle = mode === 'color' && isLight ? '#0f172a' : '#fffdf7'
    ctx.shadowColor = 'rgba(0,0,0,0.45)'
    ctx.shadowBlur = 4

    if (mode === 'lucky') {
      const fontSize = count > 14 ? 42 : 54
      ctx.font = `800 ${fontSize}px "Cinzel", serif`
      ctx.fillText(opt.label, 0, -radius * 0.74)
    } else {
      const fontSize = count >= 9 ? 28 : 34
      ctx.font = `800 ${fontSize}px "Plus Jakarta Sans", sans-serif`
      ctx.fillText(opt.label.toUpperCase(), 0, -radius * 0.68)
    }
    ctx.restore()
  })

  // Mahogany center medallion backing
  ctx.beginPath()
  ctx.arc(cx, cy, radius * 0.3, 0, Math.PI * 2)
  ctx.fillStyle = '#29150b'
  ctx.fill()
  ctx.lineWidth = 8
  ctx.strokeStyle = '#f5d77a'
  ctx.stroke()

  const tex = new THREE.CanvasTexture(canvas)
  tex.colorSpace = THREE.SRGBColorSpace
  tex.anisotropy = 8
  tex.needsUpdate = true
  return tex
}

export function createLotteryBallTexture(num: number, baseColor: string): THREE.CanvasTexture {
  const w = 256
  const h = 128
  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  const ctx = canvas.getContext('2d')!

  const grad = ctx.createLinearGradient(0, 0, 0, h)
  grad.addColorStop(0, baseColor)
  grad.addColorStop(1, '#090d16')
  ctx.fillStyle = grad
  ctx.fillRect(0, 0, w, h)

  ctx.fillStyle = baseColor
  ctx.fillRect(0, 14, w, h - 28)

  ctx.beginPath()
  ctx.arc(w / 2, h / 2, 36, 0, Math.PI * 2)
  ctx.fillStyle = '#fffdf7'
  ctx.fill()
  ctx.lineWidth = 4
  ctx.strokeStyle = '#d4af37'
  ctx.stroke()

  ctx.fillStyle = '#0f172a'
  ctx.font = '800 36px "Plus Jakarta Sans", sans-serif'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillText(String(num), w / 2, h / 2 + 2)

  const tex = new THREE.CanvasTexture(canvas)
  tex.colorSpace = THREE.SRGBColorSpace
  tex.needsUpdate = true
  return tex
}

export function createCupNumberBadgeTexture(num: number): THREE.CanvasTexture {
  const size = 256
  const canvas = document.createElement('canvas')
  canvas.width = size
  canvas.height = size
  const ctx = canvas.getContext('2d')!
  const cx = size / 2
  const cy = size / 2

  ctx.clearRect(0, 0, size, size)

  ctx.beginPath()
  ctx.arc(cx, cy, 114, 0, Math.PI * 2)
  ctx.fillStyle = '#d4af37'
  ctx.fill()

  ctx.beginPath()
  ctx.arc(cx, cy, 98, 0, Math.PI * 2)
  ctx.fillStyle = '#18100a'
  ctx.fill()
  ctx.lineWidth = 6
  ctx.strokeStyle = '#fef3c7'
  ctx.stroke()

  ctx.fillStyle = '#fef3c7'
  ctx.font = '800 112px "Cinzel", serif'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillText(String(num), cx, cy + 6)

  const tex = new THREE.CanvasTexture(canvas)
  tex.colorSpace = THREE.SRGBColorSpace
  tex.needsUpdate = true
  return tex
}

export function createCheckeredFinishTexture(): THREE.CanvasTexture {
  const w = 512
  const h = 128
  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  const ctx = canvas.getContext('2d')!

  const cols = 16
  const rows = 4
  const cw = w / cols
  const ch = h / rows

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      ctx.fillStyle = (r + c) % 2 === 0 ? '#f8fafc' : '#0f172a'
      ctx.fillRect(c * cw, r * ch, cw, ch)
    }
  }

  const tex = new THREE.CanvasTexture(canvas)
  tex.colorSpace = THREE.SRGBColorSpace
  tex.needsUpdate = true
  return tex
}

export function createMemoryTileTexture(
  slotNum: number,
  numberLabel: number,
  colorName: string,
  colorHex: string,
  mode: 'front' | 'back' | 'question',
  hideNumber = false,
): THREE.CanvasTexture {
  const size = 256
  const canvas = document.createElement('canvas')
  canvas.width = size
  canvas.height = size
  const ctx = canvas.getContext('2d')!

  if (mode === 'back') {
    const grad = ctx.createLinearGradient(0, 0, size, size)
    grad.addColorStop(0, '#3a2214')
    grad.addColorStop(1, '#1d1008')
    ctx.fillStyle = grad
    ctx.fillRect(0, 0, size, size)
    ctx.strokeStyle = '#d4af37'
    ctx.lineWidth = 12
    ctx.strokeRect(8, 8, size - 16, size - 16)

    ctx.strokeStyle = 'rgba(212,175,55,0.35)'
    ctx.lineWidth = 3
    ctx.strokeRect(24, 24, size - 48, size - 48)

    ctx.fillStyle = '#fde68a'
    ctx.font = '800 30px "Plus Jakarta Sans", sans-serif'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillText(`TILE #${slotNum}`, size / 2, 74)

    ctx.fillStyle = '#d4af37'
    ctx.font = '800 94px "Cinzel", serif'
    ctx.fillText('?', size / 2, 160)
  } else if (mode === 'question') {
    ctx.fillStyle = '#2e1065'
    ctx.fillRect(0, 0, size, size)
    ctx.strokeStyle = '#fbbf24'
    ctx.lineWidth = 14
    ctx.strokeRect(8, 8, size - 16, size - 16)
    ctx.fillStyle = '#fde68a'
    ctx.font = '800 112px "Cinzel", serif'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillText('?', size / 2, size / 2)
  } else {
    ctx.fillStyle = colorHex
    ctx.fillRect(0, 0, size, size)
    ctx.strokeStyle = '#fef3c7'
    ctx.lineWidth = 12
    ctx.strokeRect(8, 8, size - 16, size - 16)

    ctx.fillStyle = 'rgba(15, 10, 6, 0.78)'
    ctx.fillRect(20, 18, size - 40, 38)
    ctx.fillStyle = '#fde68a'
    ctx.font = '700 21px "Plus Jakarta Sans", sans-serif'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillText(`#${slotNum} • ${colorName.toUpperCase()}`, size / 2, 37)

    if (!hideNumber) {
      ctx.beginPath()
      ctx.arc(size / 2, 146, 56, 0, Math.PI * 2)
      ctx.fillStyle = '#fffdf7'
      ctx.fill()
      ctx.lineWidth = 4
      ctx.strokeStyle = '#d4af37'
      ctx.stroke()
      ctx.fillStyle = '#1c1917'
      ctx.font = '800 62px "Cinzel", serif'
      ctx.fillText(String(numberLabel), size / 2, 150)
    }
  }

  const tex = new THREE.CanvasTexture(canvas)
  tex.colorSpace = THREE.SRGBColorSpace
  tex.needsUpdate = true
  return tex
}
