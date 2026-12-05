import type { GameSceneProps } from '../../../utils/timeline'
import { CupShuffleStage3D } from './CupShuffleStage3D'

export function TwoCupBall3D(props: GameSceneProps) {
  return <CupShuffleStage3D {...props} cupCount={2} />
}

export function SixCupChallenge3D(props: GameSceneProps) {
  return <CupShuffleStage3D {...props} cupCount={6} />
}

export function EightCupChallenge3D(props: GameSceneProps) {
  return <CupShuffleStage3D {...props} cupCount={8} />
}

export function TenCupChallenge3D(props: GameSceneProps) {
  return <CupShuffleStage3D {...props} cupCount={10} />
}

export function FifteenCupChallenge3D(props: GameSceneProps) {
  return <CupShuffleStage3D {...props} cupCount={15} />
}
