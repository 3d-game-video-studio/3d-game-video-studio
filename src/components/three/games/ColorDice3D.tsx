import { useEffect, useMemo } from 'react'
import { GAMES } from '../../../data/games'
import { createColorDiceFaceTexture } from '../../../utils/canvasTextures'
import type { GameSceneProps } from '../../../utils/timeline'
import { DiceStage3D } from './DiceStage3D'

const COLOR_DICE_GAME = GAMES.find((g) => g.id === 'color-dice')!

export function ColorDice3D(props: GameSceneProps) {
  const textures = useMemo(
    () =>
      COLOR_DICE_GAME.options.map((opt) =>
        createColorDiceFaceTexture(opt.value, opt.colorHex ?? '#d4af37'),
      ),
    [],
  )
  useEffect(() => () => textures.forEach((t) => t.dispose()), [textures])

  return (
    <DiceStage3D
      {...props}
      textures={textures}
      optionValues={COLOR_DICE_GAME.options.map((o) => o.value)}
      trimColor="#f5d77a"
    />
  )
}
