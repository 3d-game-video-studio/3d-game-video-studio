import { useRef } from 'react'
import { getSpinMotionCurve } from '../../../utils/timeline'

export function computeWheelAngle(
  progress: number,
  targetIndex: number,
  totalSlices: number,
  fullRotations = 10,
): { angle: number; wedgeIndex: number } {
  const arc = (Math.PI * 2) / totalSlices
  const targetAngle = fullRotations * Math.PI * 2 + targetIndex * arc
  const curve = getSpinMotionCurve(progress)
  const angle = targetAngle * curve
  const wedgeIndex = Math.floor(((angle + arc / 2) % (Math.PI * 2)) / arc)
  return { angle, wedgeIndex }
}

export function usePegTick(onWheelTick?: (pitchFactor?: number) => void) {
  const lastWedgeRef = useRef(-1)

  return (wedgeIndex: number, progress: number, isPlaying: boolean) => {
    if (!isPlaying || progress < 0.2 || progress >= 0.8) {
      lastWedgeRef.current = wedgeIndex
      return
    }
    if (wedgeIndex !== lastWedgeRef.current) {
      lastWedgeRef.current = wedgeIndex
      const pitch = progress > 0.6 ? 0.82 : 1.08
      onWheelTick?.(pitch)
    }
  }
}
