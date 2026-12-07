import type { GameSceneProps } from '../../../types/studio'
import { CupShuffleArena3D } from './CupShuffleArena3D'

export function CupBallChallenge3D({
  config,
  progress,
  actionProgress,
  phase,
  isPlaying,
  roundSeed,
  resolvedResultValue,
  onCue,
}: GameSceneProps) {
  const startSlot = Math.max(0, Math.min(config.cupCount - 1, config.startingCup - 1))
  const finalSlot = Math.max(0, Math.min(config.cupCount - 1, Number(resolvedResultValue) - 1))

  return (
    <CupShuffleArena3D
      cupCount={config.cupCount}
      startSlot={startSlot}
      desiredFinalSlot={finalSlot}
      shuffleCount={config.shuffleCount}
      difficulty={config.cupDifficulty}
      speedMultiplier={config.speedMultiplier}
      revealAnswer={config.revealAnswer}
      translucent={false}
      cameraMode={config.cameraMode}
      progress={progress}
      actionProgress={actionProgress}
      phase={phase}
      isPlaying={isPlaying}
      roundSeed={roundSeed}
      onCue={onCue}
    />
  )
}
