import { useRef } from 'react'
import { getSpinMotionCurve, getSpinMotionSpeed } from '../../../utils/timeline'

export function computeWheelAngle(
  actionProgress: number,
  targetIndex: number,
  totalSlices: number,
  fullRotations = 12,
): { angle: number; wedgeIndex: number } {
  const count = Math.max(1, totalSlices)
  const arc = (Math.PI * 2) / count
  const targetAngle = fullRotations * Math.PI * 2 + targetIndex * arc
  const curve = getSpinMotionCurve(actionProgress, 0, 1)
  const angle = targetAngle * curve
  const wedgeIndex = Math.floor((((angle + arc / 2) % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2) / arc)
  return { angle, wedgeIndex }
}

export function usePegTick(onWheelTick?: (pitchFactor?: number) => void) {
  const lastWedgeRef = useRef(-1)

  return (wedgeIndex: number, actionProgress: number, isPlaying: boolean) => {
    if (!isPlaying || actionProgress <= 0 || actionProgress >= 1) {
      lastWedgeRef.current = wedgeIndex
      return
    }
    if (wedgeIndex !== lastWedgeRef.current) {
      lastWedgeRef.current = wedgeIndex
      const spd = getSpinMotionSpeed(actionProgress, 0, 1)
      const pitch = 0.78 + spd * 0.42
      onWheelTick?.(pitch)
    }
  }
}
