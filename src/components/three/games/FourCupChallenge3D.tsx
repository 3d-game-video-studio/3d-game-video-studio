import type { GameSceneProps } from '../../../utils/timeline'
import { CupShuffleStage3D } from './CupShuffleStage3D'

export function FourCupChallenge3D(props: GameSceneProps) {
  return <CupShuffleStage3D {...props} cupCount={4} />
}
