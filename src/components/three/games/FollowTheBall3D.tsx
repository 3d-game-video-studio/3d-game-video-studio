import type { GameSceneProps } from '../../../types/studio'
import { CupShuffleArena3D } from './CupShuffleArena3D'

export function FollowTheBall3D({
  config,
  progress,
  actionProgress,
  phase,
  isPlaying,
  roundSeed,
  resolvedResultValue,
  onCue,
}: GameSceneProps) {
  const count = config.followContainerCount
  const startSlot = Math.max(0, Math.min(count - 1, config.followStartPos - 1))
  const finalSlot = Math.max(0, Math.min(count - 1, Number(resolvedResultValue) - 1))

  return (
    <CupShuffleArena3D
      cupCount={count}
      startSlot={startSlot}
      desiredFinalSlot={finalSlot}
      shuffleCount={config.followShuffleCount}
      difficulty={config.followComplexity}
      speedMultiplier={config.speedMultiplier}
      revealAnswer={config.revealAnswer}
      translucent={true}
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
