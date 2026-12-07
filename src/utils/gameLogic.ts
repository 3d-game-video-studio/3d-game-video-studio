import type { DifficultyLevel, GameConfig, GameId } from '../types/studio'
import { seededRandom } from './timeline'

export interface SwapStep {
  slotA: number
  slotB: number
  arcSign: number
}

export function buildSwapPlan(
  count: number,
  shuffleCount: number,
  startSlot: number,
  seed: number,
  desiredFinalSlot?: number,
  difficulty: DifficultyLevel = 'medium',
): { swaps: SwapStep[]; finalBallSlot: number; ballId: number } {
  const rng = seededRandom(seed)
  const slots = Array.from({ length: count }, (_, i) => i)
  const ballId = slots[Math.max(0, Math.min(count - 1, startSlot))]
  const swaps: SwapStep[] = []

  const bonusSwaps = difficulty === 'hard' ? 4 : difficulty === 'easy' ? -2 : 0
  const totalSwaps = Math.max(4, shuffleCount + bonusSwaps)
  let prevA = -1
  let prevB = -1

  for (let i = 0; i < totalSwaps; i++) {
    let slotA = Math.floor(rng() * count)
    let slotB = (slotA + 1 + Math.floor(rng() * (count - 1))) % count
    if ((slotA === prevA && slotB === prevB) || (slotA === prevB && slotB === prevA)) {
      slotB = (slotB + 1) % count
      if (slotB === slotA) slotB = (slotA + 1) % count
    }
    prevA = slotA
    prevB = slotB
    swaps.push({
      slotA,
      slotB,
      arcSign: i % 2 === 0 ? 1 : -1,
    })
    ;[slots[slotA], slots[slotB]] = [slots[slotB], slots[slotA]]
  }

  let currentBallSlot = slots.indexOf(ballId)
  if (
    desiredFinalSlot !== undefined &&
    desiredFinalSlot >= 0 &&
    desiredFinalSlot < count &&
    currentBallSlot !== desiredFinalSlot
  ) {
    swaps.push({
      slotA: currentBallSlot,
      slotB: desiredFinalSlot,
      arcSign: swaps.length % 2 === 0 ? 1 : -1,
    })
    ;[slots[currentBallSlot], slots[desiredFinalSlot]] = [
      slots[desiredFinalSlot],
      slots[currentBallSlot],
    ]
    currentBallSlot = desiredFinalSlot
  }

  return { swaps, finalBallSlot: currentBallSlot, ballId }
}

export function getActiveOptionsForGame(gameId: GameId, config: GameConfig): string[] {
  switch (gameId) {
    case 'cup-ball-challenge':
      return Array.from({ length: config.cupCount }, (_, i) => String(i + 1))
    case 'lucky-number-wheel':
      return config.availableNumbers.map(String)
  }
}

function pickFromCentralControl(
  allOptions: string[],
  manualValue: string,
  config: GameConfig,
  seed: number,
): string {
  const safeAll = allOptions.length > 0 ? allOptions : ['1']
  if (config.resultMode === 'manual') {
    return safeAll.includes(manualValue) ? manualValue : safeAll[0]
  }
  const rng = seededRandom(seed + 503)
  if (config.resultMode === 'custom-pool') {
    const validPool = config.customPool.filter((v) => safeAll.includes(v))
    const pool = validPool.length > 0 ? validPool : safeAll
    return pool[Math.floor(rng() * pool.length)]
  }
  // random
  return safeAll[Math.floor(rng() * safeAll.length)]
}

export function resolveGameOutcome(
  gameId: GameId,
  config: GameConfig,
  roundSeed: number,
): {
  resolvedResultValue: string
  answerLabel: string
  questionLabel: string
} {
  const options = getActiveOptionsForGame(gameId, config)

  switch (gameId) {
    case 'cup-ball-challenge': {
      const count = config.cupCount
      const startSlot = Math.max(0, Math.min(count - 1, config.startingCup - 1))
      const desiredFinal =
        config.resultMode === 'manual'
          ? undefined
          : Math.max(
              0,
              Math.min(
                count - 1,
                Number(pickFromCentralControl(options, String(config.startingCup), config, roundSeed)) - 1,
              ),
            )
      const plan = buildSwapPlan(
        count,
        config.shuffleCount,
        startSlot,
        roundSeed + 19,
        desiredFinal,
        config.cupDifficulty,
      )
      const finalCup = plan.finalBallSlot + 1
      return {
        resolvedResultValue: String(finalCup),
        answerLabel: `CORRECT ANSWER: CUP ${finalCup}`,
        questionLabel: `WHICH CUP HOLDS THE BALL? (1–${count})`,
      }
    }
    case 'lucky-number-wheel': {
      const chosen = pickFromCentralControl(options, String(config.winningNumber), config, roundSeed)
      return {
        resolvedResultValue: chosen,
        answerLabel: `WINNING NUMBER: ${chosen}`,
        questionLabel: 'WHICH NUMBER WILL WIN?',
      }
    }
  }
}
