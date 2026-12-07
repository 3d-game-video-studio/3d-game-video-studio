import { COLOR_PALETTE } from '../data/games'
import type { GameConfig, GameId } from '../types/studio'
import { seededRandom } from './timeline'

export interface SwapStep {
  slotA: number
  slotB: number
  arcSign: number
}

/**
 * Generates deterministic non-trivial adjacent/cross swap plan.
 * If desiredFinalSlot (0-based) is provided, appends one final clean swap when needed
 * so the tracked ball starting at startSlot lands in desiredFinalSlot naturally.
 */
export function buildSwapPlan(
  count: number,
  shuffleCount: number,
  startSlot: number,
  seed: number,
  desiredFinalSlot?: number,
): { swaps: SwapStep[]; finalBallSlot: number; ballId: number } {
  const rng = seededRandom(seed)
  const slots = Array.from({ length: count }, (_, i) => i)
  const ballId = slots[Math.max(0, Math.min(count - 1, startSlot))]
  const swaps: SwapStep[] = []

  const totalSwaps = Math.max(4, shuffleCount)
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
    const tmp = slots[slotA]
    slots[slotA] = slots[slotB]
    slots[slotB] = tmp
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
    const tmp = slots[currentBallSlot]
    slots[currentBallSlot] = slots[desiredFinalSlot]
    slots[desiredFinalSlot] = tmp
    currentBallSlot = desiredFinalSlot
  }

  return { swaps, finalBallSlot: currentBallSlot, ballId }
}

export interface MemoryItem {
  slot: number
  numberLabel: number
  colorName: string
  colorHex: string
}

export interface MemoryScenario {
  items: MemoryItem[]
  questionText: string
  answerText: string
  highlightSlot: number
  missingSlot: number
}

export function buildMemoryScenario(config: GameConfig, seed: number): MemoryScenario {
  const rng = seededRandom(seed + 77)
  const count = config.memoryObjectCount
  const palettePool = [...COLOR_PALETTE]

  // Deterministic permutation based on difficulty & seed
  const numOrder = Array.from({ length: count }, (_, i) => i + 1)
  const colorOrder = Array.from({ length: count }, (_, i) => palettePool[i % palettePool.length])

  if (config.memoryDifficulty !== 'easy') {
    const passes = config.memoryDifficulty === 'hard' ? count * 2 : count
    for (let p = 0; p < passes; p++) {
      const a = Math.floor(rng() * count)
      const b = Math.floor(rng() * count)
      ;[numOrder[a], numOrder[b]] = [numOrder[b], numOrder[a]]
      const ca = Math.floor(rng() * count)
      const cb = Math.floor(rng() * count)
      ;[colorOrder[ca], colorOrder[cb]] = [colorOrder[cb], colorOrder[ca]]
    }
  }

  const items: MemoryItem[] = Array.from({ length: count }, (_, i) => ({
    slot: i,
    numberLabel: numOrder[i],
    colorName: colorOrder[i].name,
    colorHex: colorOrder[i].hex,
  }))

  const targetSlot = Math.floor(rng() * count)
  const target = items[targetSlot]

  switch (config.memoryMode) {
    case 'number-memory':
      return {
        items,
        questionText: `WHICH SLOT HELD NUMBER ${target.numberLabel}?`,
        answerText: `SLOT #${target.slot + 1} (${target.numberLabel})`,
        highlightSlot: target.slot,
        missingSlot: -1,
      }
    case 'color-memory':
      return {
        items,
        questionText: `WHICH COLOR WAS IN SLOT #${target.slot + 1}?`,
        answerText: target.colorName.toUpperCase(),
        highlightSlot: target.slot,
        missingSlot: -1,
      }
    case 'position-memory':
      return {
        items,
        questionText: `WHERE WAS ${target.colorName.toUpperCase()} #${target.numberLabel}?`,
        answerText: `POSITION #${target.slot + 1}`,
        highlightSlot: target.slot,
        missingSlot: -1,
      }
    case 'sequence-memory': {
      const seqIdx = Math.min(count - 2, Math.floor(rng() * (count - 1)))
      const curr = items[seqIdx]
      const next = items[seqIdx + 1]
      return {
        items,
        questionText: `WHAT FOLLOWED ${curr.colorName.toUpperCase()} #${curr.numberLabel}?`,
        answerText: `${next.colorName.toUpperCase()} #${next.numberLabel}`,
        highlightSlot: next.slot,
        missingSlot: next.slot,
      }
    }
    case 'missing-object':
      return {
        items,
        questionText: `WHICH OBJECT VANISHED FROM SLOT #${target.slot + 1}?`,
        answerText: `${target.colorName.toUpperCase()} #${target.numberLabel}`,
        highlightSlot: target.slot,
        missingSlot: target.slot,
      }
  }
}

export function resolveGameOutcome(
  gameId: GameId,
  config: GameConfig,
  roundSeed: number,
): { answerLabel: string; questionLabel: string } {
  switch (gameId) {
    case 'cup-ball-challenge': {
      const count = config.cupCount
      const start = Math.max(0, Math.min(count - 1, config.startingCup - 1))
      const plan = buildSwapPlan(count, config.shuffleCount, start, roundSeed + 19)
      return {
        answerLabel: `CUP #${plan.finalBallSlot + 1}`,
        questionLabel: `WHICH CUP HOLDS THE BALL? (1–${count})`,
      }
    }
    case 'lucky-number-wheel':
      return {
        answerLabel: `#${config.winningNumber}`,
        questionLabel: 'WHICH NUMBER WILL WIN?',
      }
    case 'rolling-ball-race':
      return {
        answerLabel: config.winningBallColor.toUpperCase(),
        questionLabel: 'WHICH COLORED BALL WINS?',
      }
    case 'lucky-ball-machine':
      return {
        answerLabel: `BALL #${config.winningLotteryNumber}`,
        questionLabel: 'WHICH BALL WILL EXIT?',
      }
    case 'color-selector':
      return {
        answerLabel: config.winningColor.toUpperCase(),
        questionLabel: 'WHICH COLOR WILL IT LAND ON?',
      }
    case 'follow-the-ball': {
      const count = config.followContainerCount
      const start = Math.max(0, Math.min(count - 1, config.followStartPos - 1))
      const target = Math.max(0, Math.min(count - 1, config.followFinalPos - 1))
      const plan = buildSwapPlan(count, config.followShuffleCount, start, roundSeed + 101, target)
      return {
        answerLabel: `CONTAINER #${plan.finalBallSlot + 1}`,
        questionLabel: `WHERE DID THE BALL FINISH? (1–${count})`,
      }
    }
    case 'memory-challenge': {
      const scenario = buildMemoryScenario(config, roundSeed)
      return {
        answerLabel: scenario.answerText,
        questionLabel: scenario.questionText,
      }
    }
  }
}
