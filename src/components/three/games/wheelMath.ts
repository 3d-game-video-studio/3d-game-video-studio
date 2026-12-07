import { useRef } from 'react'
import { getSpinMotionCurve } from '../../../utils/timeline'

export function computeWheelAngle(
  progress: number,
  targetIndex: number,
  totalSlices: number,
  fullRotations = 12,
  start = 0.14,
  end = 0.72,
): { angle: number; wedgeIndex: number } {
  const count = Math.max(1, totalSlices)
  const arc = (Math.PI * 2) / count
  const targetAngle = fullRotations * Math.PI * 2 + targetIndex * arc
  const curve = getSpinMotionCurve(progress, start, end)
  const angle = targetAngle * curve
  const wedgeIndex = Math.floor((((angle + arc / 2) % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2) / arc)
  return { angle, wedgeIndex }
}

export function usePegTick(onWheelTick?: (pitchFactor?: number) => void) {
  const lastWedgeRef = useRef(-1)

  return (wedgeIndex: number, progress: number, isPlaying: boolean) => {
    if (!isPlaying || progress < 0.14 || progress >= 0.72) {
      lastWedgeRef.current = wedgeIndex
      return
    }
    if (wedgeIndex !== lastWedgeRef.current) {
      lastWedgeRef.current = wedgeIndex
      const pitch = progress > 0.52 ? 0.82 : 1.1
      onWheelTick?.(pitch)
    }
  }
}
