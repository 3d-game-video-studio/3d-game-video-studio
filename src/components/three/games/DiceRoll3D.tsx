import { useEffect, useMemo } from 'react'
import { GAMES } from '../../../data/games'
import { createDiceFaceTexture } from '../../../utils/canvasTextures'
import type { GameSceneProps } from '../../../utils/timeline'
import { DiceStage3D } from './DiceStage3D'

const DICE_GAME = GAMES.find((g) => g.id === 'dice-roll')!

export function DiceRoll3D(props: GameSceneProps) {
  const textures = useMemo(() => [1, 2, 3, 4, 5, 6].map((n) => createDiceFaceTexture(n)), [])
  useEffect(() => () => textures.forEach((t) => t.dispose()), [textures])

  return (
    <DiceStage3D
      {...props}
      textures={textures}
      optionValues={DICE_GAME.options.map((o) => o.value)}
      trimColor="#d4af37"
    />
  )
}
