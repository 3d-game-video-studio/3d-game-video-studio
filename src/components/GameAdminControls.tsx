import { Shuffle } from 'lucide-react'
import { CUP_COUNT_OPTIONS } from '../data/games'
import type { CupCountOption, GameConfig, GameId } from '../types/studio'
import { getActiveOptionsForGame } from '../utils/gameLogic'

interface GameAdminControlsProps {
  gameId: GameId
  config: GameConfig
  isLocked: boolean
  onUpdateConfig: (patch: Partial<GameConfig>) => void
}

export function GameAdminControls({
  gameId,
  config,
  isLocked,
  onUpdateConfig,
}: GameAdminControlsProps) {
  const toggleItemInList = <T,>(list: T[], item: T, minCount: number, maxCount: number): T[] => {
    if (list.includes(item)) {
      if (list.length <= minCount) return list
      return list.filter((x) => x !== item)
    }
    if (list.length >= maxCount) return list
    return [...list, item]
  }

  const activePoolOptions = getActiveOptionsForGame(gameId, config)

  return (
    <div className="space-y-4">
      {/* Custom Pool Result Selection */}
      <div className="rounded-2xl border border-violet-200 bg-violet-50/70 p-3.5">
        <div className="mb-2 flex items-center justify-between gap-2">
          <p className="flex items-center gap-1.5 text-[11px] font-bold tracking-wider text-violet-800 uppercase">
            <Shuffle className="h-3.5 w-3.5 text-violet-600" />
            Custom Pool (Winning Target)
          </p>
          <span className="rounded-lg bg-violet-600 px-2.5 py-1 text-[10px] font-extrabold text-white uppercase">
            Custom Pool
          </span>
        </div>

        <p className="mb-1.5 text-[10px] font-semibold text-slate-600">
          {gameId === 'cup-ball-challenge'
            ? 'Select winning cup number (pick 1 exact winner or multiple for random pick):'
            : 'Select winning number(s) in pool (pick 1 exact winner or multiple):'}
        </p>
        <div className="flex flex-wrap gap-1.5">
          {activePoolOptions.map((opt) => {
            const inPool = config.customPool.includes(opt)
            return (
              <button
                key={opt}
                type="button"
                disabled={isLocked}
                onClick={() =>
                  onUpdateConfig({
                    resultMode: 'custom-pool',
                    customPool: toggleItemInList(config.customPool, opt, 0, activePoolOptions.length),
                  })
                }
                className={`min-w-[36px] rounded-lg border px-2 py-1 text-[11px] font-bold ${
                  inPool
                    ? 'border-violet-600 bg-violet-600 text-white'
                    : 'border-violet-200 bg-white text-slate-700 hover:bg-violet-50'
                }`}
              >
                {opt}
              </button>
            )
          })}
        </div>
      </div>

      {/* Game 1: Cup & Ball Challenge */}
      {gameId === 'cup-ball-challenge' && (
        <div className="space-y-3">
          <div>
            <p className="mb-1.5 text-[11px] font-bold tracking-wider text-violet-700 uppercase">
              Count: Select Number of Cups ({config.cupCount} Cups)
            </p>
            <div className="grid grid-cols-7 gap-1.5">
              {CUP_COUNT_OPTIONS.map((cnt) => (
                <button
                  key={cnt}
                  type="button"
                  disabled={isLocked}
                  onClick={() =>
                    onUpdateConfig({
                      cupCount: cnt as CupCountOption,
                      startingCup: Math.min(cnt, config.startingCup),
                      customPool: config.customPool.filter((v) => Number(v) <= cnt),
                    })
                  }
                  className={`rounded-xl border py-2 text-xs font-extrabold transition ${
                    config.cupCount === cnt
                      ? 'border-violet-600 bg-violet-600 text-white shadow-sm'
                      : 'border-violet-200 bg-white text-slate-700 hover:border-violet-400 hover:bg-violet-50'
                  }`}
                >
                  {cnt}
                </button>
              ))}
            </div>
          </div>

          <div>
            <p className="mb-1.5 text-[11px] font-semibold tracking-wider text-slate-500 uppercase">
              Starting Cup Position (Before Shuffle)
            </p>
            <div className="flex flex-wrap gap-1.5">
              {Array.from({ length: config.cupCount }, (_, i) => i + 1).map((cup) => (
                <button
                  key={cup}
                  type="button"
                  disabled={isLocked}
                  onClick={() => onUpdateConfig({ startingCup: cup })}
                  className={`min-w-[44px] rounded-lg border px-2.5 py-1.5 text-xs font-bold transition ${
                    config.startingCup === cup
                      ? 'border-violet-600 bg-violet-100 text-violet-800'
                      : 'border-slate-200 bg-white text-slate-700 hover:border-violet-300'
                  }`}
                >
                  #{cup}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Game 2: Lucky Number Wheel */}
      {gameId === 'lucky-number-wheel' && (
        <div className="space-y-3">
          <div>
            <p className="mb-1.5 text-[11px] font-bold tracking-wider text-violet-700 uppercase">
              Count: Wheel Number Range ({config.availableNumbers.length} Numbers)
            </p>
            <div className="grid grid-cols-3 gap-2">
              {[
                { label: '1 to 5', max: 5 },
                { label: '1 to 10', max: 10 },
                { label: '1 to 20', max: 20 },
              ].map((preset) => {
                const isExact =
                  config.availableNumbers.length === preset.max &&
                  config.availableNumbers[preset.max - 1] === preset.max
                return (
                  <button
                    key={preset.max}
                    type="button"
                    disabled={isLocked}
                    onClick={() => {
                      const next = Array.from({ length: preset.max }, (_, i) => i + 1)
                      const nextWin = next.includes(config.winningNumber)
                        ? config.winningNumber
                        : next[0]
                      onUpdateConfig({
                        availableNumbers: next,
                        winningNumber: nextWin,
                        customPool: config.customPool.filter((v) => next.includes(Number(v))),
                      })
                    }}
                    className={`rounded-xl border py-2 text-xs font-extrabold transition ${
                      isExact
                        ? 'border-violet-600 bg-violet-600 text-white shadow-sm'
                        : 'border-violet-200 bg-white text-slate-700 hover:border-violet-400 hover:bg-violet-50'
                    }`}
                  >
                    {preset.label}
                  </button>
                )
              })}
            </div>
          </div>

          <div>
            <p className="mb-1.5 text-[11px] font-semibold tracking-wider text-slate-500 uppercase">
              Customize Individual Numbers
            </p>
            <div className="flex flex-wrap gap-1.5">
              {Array.from({ length: 20 }, (_, i) => i + 1).map((n) => {
                const active = config.availableNumbers.includes(n)
                return (
                  <button
                    key={n}
                    type="button"
                    disabled={isLocked}
                    onClick={() => {
                      const next = toggleItemInList(config.availableNumbers, n, 2, 20).sort(
                        (a, b) => a - b,
                      )
                      const nextWin = next.includes(config.winningNumber)
                        ? config.winningNumber
                        : next[0]
                      onUpdateConfig({
                        availableNumbers: next,
                        winningNumber: nextWin,
                        customPool: config.customPool.filter((v) => next.includes(Number(v))),
                      })
                    }}
                    className={`h-8 w-8 rounded-lg border text-xs font-bold transition ${
                      active
                        ? 'border-violet-300 bg-violet-100 text-violet-800'
                        : 'border-slate-200 bg-slate-50 text-slate-400'
                    }`}
                  >
                    {n}
                  </button>
                )
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
