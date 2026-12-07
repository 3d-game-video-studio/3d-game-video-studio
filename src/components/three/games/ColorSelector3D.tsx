import { useMemo } from 'react'
import { getColorHex } from '../../../data/games'
import type { GameSceneProps } from '../../../types/studio'
import { SpinWheelPlatter3D } from './SpinWheelPlatter3D'

export function ColorSelector3D({
  config,
  progress,
  actionProgress,
  phase,
  isPlaying,
  resolvedResultValue,
  onWheelTick,
}: GameSceneProps) {
  const options = useMemo(() => {
    const cols =
      config.selectorColors.length >= 4
        ? config.selectorColors
        : ['Crimson', 'Cobalt', 'Emerald', 'Amber', 'Violet', 'Cyan']
    return cols.map((c) => ({
      value: c,
      label: c,
      colorHex: getColorHex(c),
    }))
  }, [config.selectorColors])

  return (
    <SpinWheelPlatter3D
      options={options}
      targetValue={resolvedResultValue}
      mode="color"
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
