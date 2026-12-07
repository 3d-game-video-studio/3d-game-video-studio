import type { GameSceneProps } from '../../../types/studio'
import { CupShuffleArena3D } from './CupShuffleArena3D'

export function FollowTheBall3D({
  config,
  progress,
  phase,
  isPlaying,
  roundSeed,
  onCue,
}: GameSceneProps) {
  const count = config.followContainerCount
  const startSlot = Math.max(0, Math.min(count - 1, config.followStartPos - 1))
  const finalSlot = Math.max(0, Math.min(count - 1, config.followFinalPos - 1))

  return (
    <CupShuffleArena3D
      cupCount={count}
      startSlot={startSlot}
      desiredFinalSlot={finalSlot}
      shuffleCount={config.followShuffleCount}
      complexity={config.followComplexity}
      speedMultiplier={config.speedMultiplier}
      revealAnswer={config.revealAnswer}
      translucent={true}
      progress={progress}
      phase={phase}
      isPlaying={isPlaying}
      roundSeed={roundSeed}
      onCue={onCue}
    />
  )
}
