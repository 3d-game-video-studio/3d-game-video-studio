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

  // Outer polished gold rim backing
  ctx.beginPath()
  ctx.arc(cx, cy, radius + 22, 0, Math.PI * 2)
  const rimGrad = ctx.createRadialGradient(cx, cy, radius - 30, cx, cy, radius + 22)
  rimGrad.addColorStop(0, '#92400e')
  rimGrad.addColorStop(0.5, '#fde68a')
  rimGrad.addColorStop(1, '#b45309')
  ctx.fillStyle = rimGrad
  ctx.fill()

  options.forEach((opt, i) => {
    const startAngle = -Math.PI / 2 - arc / 2 + i * arc
    const endAngle = startAngle + arc
    const midAngle = startAngle + arc / 2

    ctx.beginPath()
    ctx.moveTo(cx, cy)
    ctx.arc(cx, cy, radius, startAngle, endAngle)
    ctx.closePath()

    if (mode === 'roulette') {
      // Classic authentic roulette pockets: Crimson Red, Rich Obsidian & Emerald on #20
      if (i === count - 1) ctx.fillStyle = '#059669'
      else ctx.fillStyle = i % 2 === 0 ? '#c81e32' : '#1e293b'
    } else if (mode === 'lucky') {
      const palette = ['#dc2626', '#0284c7', '#059669', '#d97706', '#7c3aed']
      ctx.fillStyle = palette[i % palette.length]
    } else {
      ctx.fillStyle = opt.colorHex ?? (i % 2 === 0 ? '#b91c1c' : '#d97706')
    }
    ctx.fill()

    // Polished gold wedge divider
    ctx.lineWidth = 4
    ctx.strokeStyle = '#fde68a'
    ctx.stroke()

    ctx.save()
    ctx.translate(cx, cy)
    ctx.rotate(midAngle + Math.PI / 2)
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'

    const isLight =
      opt.value === 'Pearl' ||
      opt.value === 'Gold' ||
      opt.colorHex === '#CBD5E1' ||
      opt.colorHex === '#D4AF37'
    ctx.fillStyle = mode === 'color' && isLight ? '#1c1917' : '#ffffff'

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

  // Inner concentric warm mahogany & gold ring
  ctx.beginPath()
  ctx.arc(cx, cy, radius * 0.34, 0, Math.PI * 2)
  ctx.fillStyle = '#451a03'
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

  // Warm cream & ivory luxury board
  const bgGrad = ctx.createRadialGradient(cx, cy, 40, cx, cy, radius + 30)
  bgGrad.addColorStop(0, '#fffdf7')
  bgGrad.addColorStop(0.75, '#f5ebd6')
  bgGrad.addColorStop(1, '#e6d5b8')
  ctx.fillStyle = bgGrad
  ctx.fillRect(0, 0, size, size)

  ctx.beginPath()
  ctx.arc(cx, cy, radius, 0, Math.PI * 2)
  ctx.lineWidth = 12
  ctx.strokeStyle = '#b45309'
  ctx.stroke()

  const medallionColors = ['#991b1b', '#065f46', '#1e40af', '#92400e']

  for (let i = 0; i < count; i++) {
    const angle = -Math.PI / 2 + i * arc
    const x = cx + Math.cos(angle) * (radius * 0.77)
    const y = cy + Math.sin(angle) * (radius * 0.77)

    ctx.beginPath()
    ctx.moveTo(
      cx + Math.cos(angle + arc / 2) * (radius * 0.32),
      cy + Math.sin(angle + arc / 2) * (radius * 0.32),
    )
    ctx.lineTo(
      cx + Math.cos(angle + arc / 2) * radius,
      cy + Math.sin(angle + arc / 2) * radius,
    )
    ctx.strokeStyle = 'rgba(180, 83, 9, 0.35)'
    ctx.lineWidth = 3
    ctx.stroke()

    ctx.beginPath()
    ctx.arc(x, y, 56, 0, Math.PI * 2)
    ctx.fillStyle = medallionColors[i % medallionColors.length]
    ctx.fill()
    ctx.lineWidth = 4
    ctx.strokeStyle = '#f59e0b'
    ctx.stroke()

    ctx.fillStyle = '#ffffff'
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

  // Classic authentic ivory-cream die face
  const faceGrad = ctx.createRadialGradient(size / 2, size / 2, 16, size / 2, size / 2, size * 0.72)
  faceGrad.addColorStop(0, '#fffefb')
  faceGrad.addColorStop(1, '#ede3ce')
  ctx.fillStyle = faceGrad
  ctx.fillRect(0, 0, size, size)

  ctx.strokeStyle = '#d6c4a3'
  ctx.lineWidth = 10
  ctx.strokeRect(6, 6, size - 12, size - 12)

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
  const pipRadius = pips === 1 ? 30 : 22

  pts.forEach(([nx, ny]) => {
    const cx = nx * size
    const cy = ny * size
    const grad = ctx.createRadialGradient(cx - 4, cy - 4, 2, cx, cy, pipRadius)
    if (pips === 1) {
      // Classic red center pip
      grad.addColorStop(0, '#ef4444')
      grad.addColorStop(1, '#991b1b')
    } else {
      grad.addColorStop(0, '#292524')
      grad.addColorStop(1, '#09090b')
    }
    ctx.beginPath()
    ctx.arc(cx, cy, pipRadius, 0, Math.PI * 2)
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

  ctx.strokeStyle = 'rgba(255,255,255,0.65)'
  ctx.lineWidth = 14
  ctx.strokeRect(10, 10, size - 20, size - 20)

  const isLight = label === 'Pearl' || label === 'Gold'
  ctx.fillStyle = isLight ? '#1c1917' : '#ffffff'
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

  ctx.beginPath()
  ctx.arc(w / 2, h / 2, 36, 0, Math.PI * 2)
  ctx.fillStyle = '#ffffff'
  ctx.fill()
  ctx.lineWidth = 4
  ctx.strokeStyle = '#f59e0b'
  ctx.stroke()

  ctx.fillStyle = '#111827'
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

  // Outer gold medal rim
  ctx.beginPath()
  ctx.arc(cx, cy, 114, 0, Math.PI * 2)
  ctx.fillStyle = '#f59e0b'
  ctx.fill()

  // Warm ivory center disc
  ctx.beginPath()
  ctx.arc(cx, cy, 98, 0, Math.PI * 2)
  ctx.fillStyle = '#fffbeb'
  ctx.fill()
  ctx.lineWidth = 6
  ctx.strokeStyle = '#92400e'
  ctx.stroke()

  ctx.fillStyle = '#1c1917'
  ctx.font = '800 112px "Cinzel", serif'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillText(String(num), cx, cy + 6)

  const tex = new THREE.CanvasTexture(canvas)
  tex.colorSpace = THREE.SRGBColorSpace
  tex.needsUpdate = true
  return tex
}
