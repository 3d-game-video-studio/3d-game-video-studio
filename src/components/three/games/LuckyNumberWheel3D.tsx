import { useMemo } from 'react'
import type { GameSceneProps } from '../../../types/studio'
import { SpinWheelPlatter3D } from './SpinWheelPlatter3D'

export function LuckyNumberWheel3D({
  config,
  progress,
  actionProgress,
  phase,
  isPlaying,
  resolvedResultValue,
  onWheelTick,
}: GameSceneProps) {
  const options = useMemo(() => {
    const nums = config.availableNumbers.length >= 2 ? config.availableNumbers : [1, 2, 3, 4, 5, 6]
    return nums.map((n) => ({ value: String(n), label: String(n) }))
  }, [config.availableNumbers])

  return (
    <SpinWheelPlatter3D
      options={options}
      targetValue={resolvedResultValue}
      mode="lucky"
      speedMultiplier={config.speedMultiplier}
      revealAnswer={config.revealAnswer}
      cameraMode={config.cameraMode}
      progress={progress}
      actionProgress={actionProgress}
      phase={phase}
      isPlaying={isPlaying}
      onWheelTick={onWheelTick}
    />
  )
}
