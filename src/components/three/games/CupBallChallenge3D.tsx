import type { GameSceneProps } from '../../../types/studio'
import { CupShuffleArena3D } from './CupShuffleArena3D'

export function CupBallChallenge3D({
  config,
  progress,
  phase,
  isPlaying,
  roundSeed,
  onCue,
}: GameSceneProps) {
  const startSlot = Math.max(0, Math.min(config.cupCount - 1, config.startingCup - 1))

  return (
    <CupShuffleArena3D
      cupCount={config.cupCount}
      startSlot={startSlot}
      shuffleCount={config.shuffleCount}
      complexity="pro"
      speedMultiplier={config.speedMultiplier}
      revealAnswer={config.revealAnswer}
      translucent={false}
      progress={progress}
      phase={phase}
      isPlaying={isPlaying}
      roundSeed={roundSeed}
      onCue={onCue}
    />
  )
}
