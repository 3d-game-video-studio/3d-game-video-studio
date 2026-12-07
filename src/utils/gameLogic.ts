import { COLOR_PALETTE } from '../data/games'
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

export type GeometricRelicKind = 'sphere' | 'cube' | 'cone' | 'torus' | 'octahedron' | 'cylinder'

export const RELIC_KINDS: GeometricRelicKind[] = [
  'sphere',
  'cube',
  'cone',
  'torus',
  'octahedron',
  'cylinder',
]

export interface MemoryItem {
  slot: number
  numberLabel: number
  colorName: string
  colorHex: string
  relicKind: GeometricRelicKind
}

export interface MemoryScenario {
  items: MemoryItem[]
  questionText: string
  answerText: string
  highlightSlot: number
  missingSlot: number
  sequenceOrder: number[]
}

export function buildMemoryScenario(config: GameConfig, seed: number): MemoryScenario {
  const rng = seededRandom(seed + 77)
  const count = config.memoryObjectCount
  const palettePool = [...COLOR_PALETTE]

  const numOrder = Array.from({ length: count }, (_, i) => i + 1)
  const colorOrder = Array.from({ length: count }, (_, i) => palettePool[i % palettePool.length])
  const relicOrder = Array.from({ length: count }, (_, i) => RELIC_KINDS[i % RELIC_KINDS.length])

  if (config.memoryDifficulty !== 'easy' || config.memoryShuffleEnabled) {
    const passes = config.memoryDifficulty === 'hard' ? count * 2 : count
    for (let p = 0; p < passes; p++) {
      const a = Math.floor(rng() * count)
      const b = Math.floor(rng() * count)
      ;[numOrder[a], numOrder[b]] = [numOrder[b], numOrder[a]]
      const ca = Math.floor(rng() * count)
      const cb = Math.floor(rng() * count)
      ;[colorOrder[ca], colorOrder[cb]] = [colorOrder[cb], colorOrder[ca]]
      ;[relicOrder[ca], relicOrder[cb]] = [relicOrder[cb], relicOrder[ca]]
    }
  }

  const items: MemoryItem[] = Array.from({ length: count }, (_, i) => ({
    slot: i,
    numberLabel: numOrder[i],
    colorName: colorOrder[i].name,
    colorHex: colorOrder[i].hex,
    relicKind: relicOrder[i],
  }))

  let targetSlot = Math.floor(rng() * count)
  if (config.resultMode === 'custom-pool' && config.customPool.length > 0) {
    const validSlots = config.customPool.map((v) => Number(v) - 1).filter((s) => s >= 0 && s < count)
    if (validSlots.length > 0) {
      targetSlot = validSlots[Math.floor(rng() * validSlots.length)]
    }
  }
  const target = items[targetSlot]
  const seqLen = Math.min(4, count)
  const sequenceOrder = Array.from({ length: seqLen }, (_, i) => (targetSlot + i) % count)

  switch (config.memoryMode) {
    case 'number-memory':
      return {
        items,
        questionText: `WHERE WAS NUMBER ${target.numberLabel}?`,
        answerText: `SLOT #${target.slot + 1} (NUMBER ${target.numberLabel})`,
        highlightSlot: target.slot,
        missingSlot: -1,
        sequenceOrder,
      }
    case 'color-memory':
      return {
        items,
        questionText: `WHERE WAS THE ${target.colorName.toUpperCase()} BALL?`,
        answerText: `SLOT #${target.slot + 1} (${target.colorName.toUpperCase()})`,
        highlightSlot: target.slot,
        missingSlot: -1,
        sequenceOrder,
      }
    case 'position-memory':
      return {
        items,
        questionText: `WHERE WAS ${target.colorName.toUpperCase()} ${target.relicKind.toUpperCase()}?`,
        answerText: `ORIGINAL POSITION #${target.slot + 1}`,
        highlightSlot: target.slot,
        missingSlot: -1,
        sequenceOrder,
      }
    case 'sequence-memory': {
      const seqNames = sequenceOrder.map((idx) => items[idx].colorName.toUpperCase()).join(' → ')
      const lastSlot = sequenceOrder[sequenceOrder.length - 1]
      return {
        items,
        questionText: `IDENTIFY THE NEXT COLOR AFTER ${items[sequenceOrder[sequenceOrder.length - 2]].colorName.toUpperCase()}!`,
        answerText: `${seqNames}`,
        highlightSlot: lastSlot,
        missingSlot: lastSlot,
        sequenceOrder,
      }
    }
    case 'missing-object':
      return {
        items,
        questionText: 'WHICH OBJECT IS MISSING?',
        answerText: `${target.colorName.toUpperCase()} #${target.numberLabel} (SLOT #${target.slot + 1})`,
        highlightSlot: target.slot,
        missingSlot: target.slot,
        sequenceOrder,
      }
  }
}

export function getActiveOptionsForGame(gameId: GameId, config: GameConfig): string[] {
  switch (gameId) {
    case 'cup-ball-challenge':
      return Array.from({ length: config.cupCount }, (_, i) => String(i + 1))
    case 'lucky-number-wheel':
      return config.availableNumbers.map(String)
    case 'rolling-ball-race':
      return config.raceColors.slice(0, config.raceBallCount)
    case 'lucky-ball-machine':
      return config.lotteryNumbers.map(String)
    case 'color-selector':
      return config.selectorColors
    case 'follow-the-ball':
      return Array.from({ length: config.followContainerCount }, (_, i) => String(i + 1))
    case 'memory-challenge':
      return Array.from({ length: config.memoryObjectCount }, (_, i) => String(i + 1))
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
    case 'rolling-ball-race': {
      const activeList = config.raceColors.slice(0, config.raceBallCount)
      const chosen = pickFromCentralControl(options, config.winningBallColor, config, roundSeed)
      const ballNumber = Math.max(1, activeList.indexOf(chosen) + 1)
      return {
        resolvedResultValue: chosen,
        answerLabel: `${chosen.toUpperCase()} BALL (#${ballNumber}) WINS!`,
        questionLabel: 'WHICH BALL CROSSES FIRST?',
      }
    }
    case 'lucky-ball-machine': {
      const chosen = pickFromCentralControl(options, String(config.winningLotteryNumber), config, roundSeed)
      return {
        resolvedResultValue: chosen,
        answerLabel: `SELECTED BALL: ${chosen}`,
        questionLabel: 'WHICH BALL EXITS?',
      }
    }
    case 'color-selector': {
      const chosen = pickFromCentralControl(options, config.winningColor, config, roundSeed)
      return {
        resolvedResultValue: chosen,
        answerLabel: `WINNING COLOR: ${chosen.toUpperCase()}`,
        questionLabel: 'WHICH COLOR WILL WIN?',
      }
    }
    case 'follow-the-ball': {
      const count = config.followContainerCount
      const start = Math.max(0, Math.min(count - 1, config.followStartPos - 1))
      const targetStr = pickFromCentralControl(options, String(config.followFinalPos), config, roundSeed)
      const desiredTarget = Math.max(0, Math.min(count - 1, Number(targetStr) - 1))
      const plan = buildSwapPlan(
        count,
        config.followShuffleCount,
        start,
        roundSeed + 101,
        desiredTarget,
        config.followComplexity,
      )
      const finalCup = plan.finalBallSlot + 1
      return {
        resolvedResultValue: String(finalCup),
        answerLabel: `CORRECT CUP: #${finalCup}`,
        questionLabel: `CAN YOU FOLLOW THE BALL? (1–${count})`,
      }
    }
    case 'memory-challenge': {
      const scenario = buildMemoryScenario(config, roundSeed)
      return {
        resolvedResultValue: String(scenario.highlightSlot + 1),
        answerLabel: scenario.answerText,
        questionLabel: scenario.questionText,
      }
    }
  }
}
