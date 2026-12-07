import * as THREE from 'three'
import type { ResultOption } from '../types/studio'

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
  rimGrad.addColorStop(0, '#78350f')
  rimGrad.addColorStop(0.5, '#fde68a')
  rimGrad.addColorStop(1, '#b45309')
  ctx.beginPath()
  ctx.arc(cx, cy, radius + 22, 0, Math.PI * 2)
  ctx.fillStyle = rimGrad
  ctx.fill()

  const luckyPalette = ['#b91c1c', '#1d4ed8', '#047857', '#d97706', '#6d28d9']

  options.forEach((opt, i) => {
    const startAngle = -Math.PI / 2 - arc / 2 + i * arc
    const endAngle = startAngle + arc
    const midAngle = startAngle + arc / 2

    ctx.beginPath()
    ctx.moveTo(cx, cy)
    ctx.arc(cx, cy, radius, startAngle, endAngle)
    ctx.closePath()

    ctx.fillStyle =
      mode === 'lucky'
        ? luckyPalette[i % luckyPalette.length]
        : (opt.colorHex ?? luckyPalette[i % luckyPalette.length])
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
    ctx.fillStyle = mode === 'color' && isLight ? '#0f172a' : '#ffffff'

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

  ctx.beginPath()
  ctx.arc(cx, cy, radius * 0.3, 0, Math.PI * 2)
  ctx.fillStyle = '#1e1b18'
  ctx.fill()
  ctx.lineWidth = 8
  ctx.strokeStyle = '#fde68a'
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

  ctx.fillStyle = baseColor
  ctx.fillRect(0, 0, w, h)

  // Gloss stripe
  ctx.fillStyle = 'rgba(255,255,255,0.14)'
  ctx.fillRect(0, 0, w, 24)

  ctx.beginPath()
  ctx.arc(w / 2, h / 2, 36, 0, Math.PI * 2)
  ctx.fillStyle = '#ffffff'
  ctx.fill()
  ctx.lineWidth = 4
  ctx.strokeStyle = '#f59e0b'
  ctx.stroke()

  ctx.fillStyle = '#0f172a'
  ctx.font = 'bold 36px "Plus Jakarta Sans", sans-serif'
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
  ctx.fillStyle = '#f59e0b'
  ctx.fill()

  ctx.beginPath()
  ctx.arc(cx, cy, 98, 0, Math.PI * 2)
  ctx.fillStyle = '#0f172a'
  ctx.fill()
  ctx.lineWidth = 6
  ctx.strokeStyle = '#fde68a'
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
    grad.addColorStop(0, '#1e293b')
    grad.addColorStop(1, '#0f172a')
    ctx.fillStyle = grad
    ctx.fillRect(0, 0, size, size)
    ctx.strokeStyle = '#f59e0b'
    ctx.lineWidth = 12
    ctx.strokeRect(8, 8, size - 16, size - 16)

    ctx.fillStyle = '#fde68a'
    ctx.font = '800 32px "Plus Jakarta Sans", sans-serif'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillText(`SLOT #${slotNum}`, size / 2, 74)

    ctx.fillStyle = '#94a3b8'
    ctx.font = '800 92px "Cinzel", serif'
    ctx.fillText('?', size / 2, 160)
  } else if (mode === 'question') {
    ctx.fillStyle = '#3b0764'
    ctx.fillRect(0, 0, size, size)
    ctx.strokeStyle = '#e879f9'
    ctx.lineWidth = 14
    ctx.strokeRect(8, 8, size - 16, size - 16)
    ctx.fillStyle = '#fae8ff'
    ctx.font = '800 108px "Cinzel", serif'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillText('?', size / 2, size / 2)
  } else {
    ctx.fillStyle = colorHex
    ctx.fillRect(0, 0, size, size)
    ctx.strokeStyle = '#fef3c7'
    ctx.lineWidth = 12
    ctx.strokeRect(8, 8, size - 16, size - 16)

    ctx.fillStyle = 'rgba(15,23,42,0.72)'
    ctx.fillRect(20, 18, size - 40, 38)
    ctx.fillStyle = '#fde68a'
    ctx.font = '700 22px "Plus Jakarta Sans", sans-serif'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillText(`#${slotNum} • ${colorName.toUpperCase()}`, size / 2, 37)

    if (!hideNumber) {
      ctx.beginPath()
      ctx.arc(size / 2, 146, 56, 0, Math.PI * 2)
      ctx.fillStyle = 'rgba(255,255,255,0.94)'
      ctx.fill()
      ctx.fillStyle = '#0f172a'
      ctx.font = '800 62px "Cinzel", serif'
      ctx.fillText(String(numberLabel), size / 2, 150)
    }
  }

  const tex = new THREE.CanvasTexture(canvas)
  tex.colorSpace = THREE.SRGBColorSpace
  tex.needsUpdate = true
  return tex
}
