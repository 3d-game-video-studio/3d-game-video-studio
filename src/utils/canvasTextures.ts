import * as THREE from 'three'
import type { ResultOption } from '../types/studio'

export function createWheelTexture(
  options: ResultOption[],
  mode: 'roulette' | 'color' | 'lucky' | 'mystery',
): THREE.CanvasTexture {
  const size = 1024
  const canvas = document.createElement('canvas')
  canvas.width = size
  canvas.height = size
  const ctx = canvas.getContext('2d')!
  const cx = size / 2
  const cy = size / 2
  const radius = size * 0.47
  const count = options.length
  const arc = (Math.PI * 2) / count

  ctx.clearRect(0, 0, size, size)

  // Outer metallic backing
  ctx.beginPath()
  ctx.arc(cx, cy, radius + 22, 0, Math.PI * 2)
  const rimGrad = ctx.createRadialGradient(cx, cy, radius - 30, cx, cy, radius + 22)
  rimGrad.addColorStop(0, '#4f3a0b')
  rimGrad.addColorStop(0.5, '#f4d675')
  rimGrad.addColorStop(1, '#7c580f')
  ctx.fillStyle = rimGrad
  ctx.fill()

  options.forEach((opt, i) => {
    // Center slice i at angle = -PI/2 + i*arc (top 12 o'clock when rotation=0 is index 0)
    const startAngle = -Math.PI / 2 - arc / 2 + i * arc
    const endAngle = startAngle + arc
    const midAngle = startAngle + arc / 2

    ctx.beginPath()
    ctx.moveTo(cx, cy)
    ctx.arc(cx, cy, radius, startAngle, endAngle)
    ctx.closePath()

    if (mode === 'roulette') {
      ctx.fillStyle = i % 2 === 0 ? '#0d1016' : '#8b1628'
    } else if (mode === 'lucky') {
      const palette = ['#111827', '#9f1239', '#065f46', '#1e3a8a', '#78350f']
      ctx.fillStyle = palette[i % palette.length]
    } else {
      ctx.fillStyle = opt.colorHex ?? (i % 2 === 0 ? '#111827' : '#b45309')
    }
    ctx.fill()

    // Gold wedge border
    ctx.lineWidth = 4
    ctx.strokeStyle = '#d4af37'
    ctx.stroke()

    // Text label
    ctx.save()
    ctx.translate(cx, cy)
    ctx.rotate(midAngle + Math.PI / 2)
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'

    const isLight =
      opt.value === 'Pearl' || opt.value === 'Gold' || opt.colorHex === '#CBD5E1' || opt.colorHex === '#D4AF37'
    ctx.fillStyle = mode === 'color' && isLight ? '#0b0d12' : '#f8fafc'

    if (mode === 'roulette') {
      ctx.font = 'bold 40px "Plus Jakarta Sans", sans-serif'
      ctx.fillText(opt.value, 0, -radius * 0.77)
    } else if (mode === 'lucky') {
      ctx.font = 'bold 58px "Cinzel", serif'
      ctx.fillText(opt.value, 0, -radius * 0.72)
    } else if (mode === 'color') {
      ctx.font = 'bold 34px "Plus Jakarta Sans", sans-serif'
      ctx.fillText(opt.value.toUpperCase(), 0, -radius * 0.68)
    } else {
      ctx.font = 'bold 28px "Cinzel", serif'
      ctx.fillText(opt.value, 0, -radius * 0.68)
    }
    ctx.restore()
  })

  // Inner concentric gold ring
  ctx.beginPath()
  ctx.arc(cx, cy, radius * 0.34, 0, Math.PI * 2)
  ctx.fillStyle = '#0c0e14'
  ctx.fill()
  ctx.lineWidth = 8
  ctx.strokeStyle = '#d4af37'
  ctx.stroke()

  const tex = new THREE.CanvasTexture(canvas)
  tex.colorSpace = THREE.SRGBColorSpace
  tex.anisotropy = 8
  tex.needsUpdate = true
  return tex
}

export function createNumberBoardTexture(count = 12): THREE.CanvasTexture {
  const size = 1024
  const canvas = document.createElement('canvas')
  canvas.width = size
  canvas.height = size
  const ctx = canvas.getContext('2d')!
  const cx = size / 2
  const cy = size / 2
  const radius = size * 0.46
  const arc = (Math.PI * 2) / count

  const bgGrad = ctx.createRadialGradient(cx, cy, 40, cx, cy, radius + 30)
  bgGrad.addColorStop(0, '#181c26')
  bgGrad.addColorStop(0.75, '#0b0d12')
  bgGrad.addColorStop(1, '#060709')
  ctx.fillStyle = bgGrad
  ctx.fillRect(0, 0, size, size)

  // Outer gold rings
  ctx.beginPath()
  ctx.arc(cx, cy, radius, 0, Math.PI * 2)
  ctx.lineWidth = 10
  ctx.strokeStyle = '#d4af37'
  ctx.stroke()

  for (let i = 0; i < count; i++) {
    const angle = -Math.PI / 2 + i * arc
    const x = cx + Math.cos(angle) * (radius * 0.77)
    const y = cy + Math.sin(angle) * (radius * 0.77)

    // Divider line
    ctx.beginPath()
    ctx.moveTo(cx + Math.cos(angle + arc / 2) * (radius * 0.32), cy + Math.sin(angle + arc / 2) * (radius * 0.32))
    ctx.lineTo(cx + Math.cos(angle + arc / 2) * radius, cy + Math.sin(angle + arc / 2) * radius)
    ctx.strokeStyle = 'rgba(212, 175, 55, 0.35)'
    ctx.lineWidth = 3
    ctx.stroke()

    // Medallion
    ctx.beginPath()
    ctx.arc(x, y, 56, 0, Math.PI * 2)
    ctx.fillStyle = i % 2 === 0 ? '#161b26' : '#261d0b'
    ctx.fill()
    ctx.lineWidth = 4
    ctx.strokeStyle = '#d4af37'
    ctx.stroke()

    ctx.fillStyle = '#f8fafc'
    ctx.font = 'bold 46px "Cinzel", serif'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillText(String(i + 1), x, y + 2)
  }

  const tex = new THREE.CanvasTexture(canvas)
  tex.colorSpace = THREE.SRGBColorSpace
  tex.anisotropy = 8
  tex.needsUpdate = true
  return tex
}

export function createDiceFaceTexture(pips: number): THREE.CanvasTexture {
  const size = 256
  const canvas = document.createElement('canvas')
  canvas.width = size
  canvas.height = size
  const ctx = canvas.getContext('2d')!

  // Dark obsidian face with gold border
  ctx.fillStyle = '#11141c'
  ctx.fillRect(0, 0, size, size)
  ctx.strokeStyle = '#d4af37'
  ctx.lineWidth = 14
  ctx.strokeRect(10, 10, size - 20, size - 20)

  const coords: Record<number, Array<[number, number]>> = {
    1: [[0.5, 0.5]],
    2: [
      [0.28, 0.28],
      [0.72, 0.72],
    ],
    3: [
      [0.28, 0.28],
      [0.5, 0.5],
      [0.72, 0.72],
    ],
    4: [
      [0.28, 0.28],
      [0.72, 0.28],
      [0.28, 0.72],
      [0.72, 0.72],
    ],
    5: [
      [0.28, 0.28],
      [0.72, 0.28],
      [0.5, 0.5],
      [0.28, 0.72],
      [0.72, 0.72],
    ],
    6: [
      [0.28, 0.24],
      [0.72, 0.24],
      [0.28, 0.5],
      [0.72, 0.5],
      [0.28, 0.76],
      [0.72, 0.76],
    ],
  }

  const pts = coords[pips] ?? coords[1]
  pts.forEach(([nx, ny]) => {
    const cx = nx * size
    const cy = ny * size
    const grad = ctx.createRadialGradient(cx - 5, cy - 5, 2, cx, cy, 24)
    grad.addColorStop(0, '#fff4c4')
    grad.addColorStop(0.55, '#d4af37')
    grad.addColorStop(1, '#856010')
    ctx.beginPath()
    ctx.arc(cx, cy, 22, 0, Math.PI * 2)
    ctx.fillStyle = grad
    ctx.fill()
  })

  const tex = new THREE.CanvasTexture(canvas)
  tex.colorSpace = THREE.SRGBColorSpace
  tex.needsUpdate = true
  return tex
}

export function createColorDiceFaceTexture(label: string, colorHex: string): THREE.CanvasTexture {
  const size = 256
  const canvas = document.createElement('canvas')
  canvas.width = size
  canvas.height = size
  const ctx = canvas.getContext('2d')!

  ctx.fillStyle = colorHex
  ctx.fillRect(0, 0, size, size)

  ctx.strokeStyle = 'rgba(255,255,255,0.45)'
  ctx.lineWidth = 12
  ctx.strokeRect(12, 12, size - 24, size - 24)

  const isLight = label === 'Pearl' || label === 'Gold'
  ctx.fillStyle = isLight ? '#0b0d12' : '#ffffff'
  ctx.font = 'bold 38px "Cinzel", serif'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillText(label.toUpperCase(), size / 2, size / 2)

  const tex = new THREE.CanvasTexture(canvas)
  tex.colorSpace = THREE.SRGBColorSpace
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

  // White band + circle
  ctx.beginPath()
  ctx.arc(w / 2, h / 2, 34, 0, Math.PI * 2)
  ctx.fillStyle = '#f8fafc'
  ctx.fill()
  ctx.lineWidth = 4
  ctx.strokeStyle = '#d4af37'
  ctx.stroke()

  ctx.fillStyle = '#090b10'
  ctx.font = 'bold 34px "Plus Jakarta Sans", sans-serif'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillText(String(num), w / 2, h / 2 + 2)

  const tex = new THREE.CanvasTexture(canvas)
  tex.colorSpace = THREE.SRGBColorSpace
  tex.needsUpdate = true
  return tex
}
