import { Check, Eye, EyeOff } from 'lucide-react'
import {
  COLOR_PALETTE,
  CUP_COUNT_OPTIONS,
  FOLLOW_COMPLEXITY_META,
  MEMORY_DIFFICULTY_META,
  MEMORY_MODE_META,
  RACE_TRACK_META,
  getColorHex,
} from '../data/games'
import type { CupCountOption, GameConfig, GameId } from '../types/studio'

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

  return (
    <div className="space-y-4">
      {/* Game 1: Cup & Ball Challenge — Count 3, 4, 6, 8, 10, 15, 20 */}
      {gameId === 'cup-ball-challenge' && (
        <div className="space-y-3">
          <div>
            <p className="mb-1.5 text-[11px] font-bold tracking-wider text-amber-300 uppercase">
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
                    })
                  }
                  className={`rounded-xl border py-2 text-xs font-extrabold transition ${
                    config.cupCount === cnt
                      ? 'border-amber-400 bg-amber-400/22 text-amber-200'
                      : 'border-slate-800 bg-slate-900 text-slate-300 hover:border-slate-700'
                  }`}
                >
                  {cnt}
                </button>
              ))}
            </div>
          </div>

          <div>
            <p className="mb-1.5 text-[11px] font-semibold tracking-wider text-slate-400 uppercase">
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
                      ? 'border-emerald-400 bg-emerald-500/20 text-emerald-200'
                      : 'border-slate-800 bg-slate-900 text-slate-300'
                  }`}
                >
                  #{cup}
                </button>
              ))}
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between text-[11px] font-semibold text-slate-300">
              <span>Number of Shuffles</span>
              <span className="text-amber-300">{config.shuffleCount} swaps</span>
            </div>
            <input
              type="range"
              min={6}
              max={24}
              step={2}
              disabled={isLocked}
              value={config.shuffleCount}
              onChange={(e) => onUpdateConfig({ shuffleCount: Number(e.target.value) })}
              className="mt-1.5 w-full accent-amber-400"
            />
          </div>
        </div>
      )}

      {/* Game 2: Lucky Number Wheel — 1 to 5, 1 to 10, 1 to 20 presets + winning number */}
      {gameId === 'lucky-number-wheel' && (
        <div className="space-y-3">
          <div>
            <p className="mb-1.5 text-[11px] font-bold tracking-wider text-amber-300 uppercase">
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
                      onUpdateConfig({ availableNumbers: next, winningNumber: nextWin })
                    }}
                    className={`rounded-xl border py-2 text-xs font-extrabold transition ${
                      isExact
                        ? 'border-amber-400 bg-amber-400/22 text-amber-200'
                        : 'border-slate-800 bg-slate-900 text-slate-300 hover:border-slate-700'
                    }`}
                  >
                    {preset.label}
                  </button>
                )
              })}
            </div>
          </div>

          <div>
            <p className="mb-1.5 text-[11px] font-semibold tracking-wider text-slate-400 uppercase">
              Customize Individual Numbers (Optional)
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
                      onUpdateConfig({ availableNumbers: next, winningNumber: nextWin })
                    }}
                    className={`h-8 w-8 rounded-lg border text-xs font-bold transition ${
                      active
                        ? 'border-amber-400/60 bg-amber-400/18 text-amber-200'
                        : 'border-slate-800 bg-slate-950 text-slate-500'
                    }`}
                  >
                    {n}
                  </button>
                )
              })}
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-[11px] font-semibold tracking-wider text-slate-400 uppercase">
              Set Winning Number Before Start
            </label>
            <div className="flex flex-wrap gap-1.5">
              {config.availableNumbers.map((n) => (
                <button
                  key={n}
                  type="button"
                  disabled={isLocked}
                  onClick={() => onUpdateConfig({ winningNumber: n })}
                  className={`rounded-lg border px-2.5 py-1 text-xs font-bold transition ${
                    config.winningNumber === n
                      ? 'border-emerald-400 bg-emerald-500/25 text-emerald-200'
                      : 'border-slate-800 bg-slate-900 text-slate-300'
                  }`}
                >
                  #{n}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Game 3: Rolling Ball Race */}
      {gameId === 'rolling-ball-race' && (
        <div className="space-y-3">
          <div>
            <p className="mb-1.5 text-[11px] font-bold tracking-wider text-amber-300 uppercase">
              Count: Racing Balls
            </p>
            <div className="grid grid-cols-2 gap-2">
              {([4, 6] as const).map((cnt) => (
                <button
                  key={cnt}
                  type="button"
                  disabled={isLocked}
                  onClick={() => {
                    const colors = COLOR_PALETTE.slice(0, cnt).map((c) => c.name)
                    onUpdateConfig({
                      raceBallCount: cnt,
                      raceColors: colors,
                      winningBallColor: colors.includes(config.winningBallColor)
                        ? config.winningBallColor
                        : colors[0],
                    })
                  }}
                  className={`rounded-xl border py-2 text-xs font-bold transition ${
                    config.raceBallCount === cnt
                      ? 'border-amber-400 bg-amber-400/20 text-amber-200'
                      : 'border-slate-800 bg-slate-900 text-slate-300'
                  }`}
                >
                  {cnt} Balls
                </button>
              ))}
            </div>
          </div>

          <div>
            <p className="mb-1.5 text-[11px] font-semibold tracking-wider text-slate-400 uppercase">
              Select Track Design
            </p>
            <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-3">
              {RACE_TRACK_META.map((tr) => (
                <button
                  key={tr.id}
                  type="button"
                  disabled={isLocked}
                  onClick={() => onUpdateConfig({ raceTrack: tr.id })}
                  className={`rounded-xl border px-3 py-2 text-left transition ${
                    config.raceTrack === tr.id
                      ? 'border-amber-400/60 bg-amber-400/15 text-amber-200'
                      : 'border-slate-800 bg-slate-900 text-slate-300'
                  }`}
                >
                  <p className="text-xs font-bold">{tr.label}</p>
                </button>
              ))}
            </div>
          </div>

          <div>
            <p className="mb-1.5 text-[11px] font-semibold tracking-wider text-slate-400 uppercase">
              Active Colors &amp; Set Race Winner
            </p>
            <div className="flex flex-wrap gap-1.5">
              {COLOR_PALETTE.slice(0, 8).map((c) => {
                const active = config.raceColors.includes(c.name)
                const isWinner = config.winningBallColor === c.name
                return (
                  <button
                    key={c.name}
                    type="button"
                    disabled={isLocked}
                    onClick={() => {
                      if (!active && config.raceColors.length < config.raceBallCount) {
                        onUpdateConfig({ raceColors: [...config.raceColors, c.name] })
                      } else if (active) {
                        onUpdateConfig({ winningBallColor: c.name })
                      } else {
                        const replaced = [
                          ...config.raceColors.slice(0, config.raceBallCount - 1),
                          c.name,
                        ]
                        onUpdateConfig({ raceColors: replaced, winningBallColor: c.name })
                      }
                    }}
                    className={`flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition ${
                      isWinner
                        ? 'border-emerald-400 bg-emerald-500/20 text-emerald-200'
                        : active
                          ? 'border-amber-400/50 bg-slate-800 text-white'
                          : 'border-slate-800 bg-slate-950 text-slate-500'
                    }`}
                  >
                    <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: c.hex }} />
                    {c.name}
                    {isWinner && <Check className="h-3 w-3 text-emerald-300" />}
                  </button>
                )
              })}
            </div>
          </div>
        </div>
      )}

      {/* Game 4: Lucky Ball Machine — 1 to 5, 1 to 10, 1 to 20 presets + ball colors */}
      {gameId === 'lucky-ball-machine' && (
        <div className="space-y-3">
          <div>
            <p className="mb-1.5 text-[11px] font-bold tracking-wider text-amber-300 uppercase">
              Count: Balls in Chamber ({config.lotteryNumbers.length} Balls)
            </p>
            <div className="grid grid-cols-3 gap-2">
              {[
                { label: '1 to 5', max: 5 },
                { label: '1 to 10', max: 10 },
                { label: '1 to 20', max: 20 },
              ].map((preset) => (
                <button
                  key={preset.max}
                  type="button"
                  disabled={isLocked}
                  onClick={() => {
                    const next = Array.from({ length: preset.max }, (_, i) => i + 1)
                    const nextWin = next.includes(config.winningLotteryNumber)
                      ? config.winningLotteryNumber
                      : next[0]
                    onUpdateConfig({ lotteryNumbers: next, winningLotteryNumber: nextWin })
                  }}
                  className={`rounded-xl border py-2 text-xs font-extrabold transition ${
                    config.lotteryNumbers.length === preset.max
                      ? 'border-amber-400 bg-amber-400/22 text-amber-200'
                      : 'border-slate-800 bg-slate-900 text-slate-300'
                  }`}
                >
                  {preset.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <p className="mb-1.5 text-[11px] font-semibold tracking-wider text-slate-400 uppercase">
              Select Final Winning Ball
            </p>
            <div className="flex flex-wrap gap-1.5">
              {config.lotteryNumbers.map((n) => (
                <button
                  key={n}
                  type="button"
                  disabled={isLocked}
                  onClick={() => onUpdateConfig({ winningLotteryNumber: n })}
                  className={`h-8 w-9 rounded-lg border text-xs font-bold transition ${
                    config.winningLotteryNumber === n
                      ? 'border-emerald-400 bg-emerald-500/25 text-emerald-200'
                      : 'border-slate-800 bg-slate-900 text-slate-300'
                  }`}
                >
                  #{n}
                </button>
              ))}
            </div>
          </div>

          <div>
            <p className="mb-1.5 text-[11px] font-semibold tracking-wider text-slate-400 uppercase">
              Ball Colors in Chamber
            </p>
            <div className="flex flex-wrap gap-1.5">
              {COLOR_PALETTE.slice(0, 8).map((c) => {
                const active = config.lotteryColors.includes(c.name)
                return (
                  <button
                    key={c.name}
                    type="button"
                    disabled={isLocked}
                    onClick={() =>
                      onUpdateConfig({
                        lotteryColors: toggleItemInList(config.lotteryColors, c.name, 2, 8),
                      })
                    }
                    className={`flex items-center gap-1.5 rounded-lg border px-2 py-1 text-[11px] font-semibold ${
                      active
                        ? 'border-amber-400/50 bg-slate-800 text-white'
                        : 'border-slate-800 bg-slate-950 text-slate-500'
                    }`}
                  >
                    <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: c.hex }} />
                    {c.name}
                  </button>
                )
              })}
            </div>
          </div>
        </div>
      )}

      {/* Game 5: Color Selector */}
      {gameId === 'color-selector' && (
        <div className="space-y-3">
          <div>
            <p className="mb-1.5 text-[11px] font-bold tracking-wider text-amber-300 uppercase">
              Count: Color Sections ({config.selectorColors.length} Colors, 6–10)
            </p>
            <div className="mb-2 grid grid-cols-3 gap-2">
              {[6, 8, 10].map((cnt) => (
                <button
                  key={cnt}
                  type="button"
                  disabled={isLocked}
                  onClick={() => {
                    const next = COLOR_PALETTE.slice(0, cnt).map((c) => c.name)
                    const nextWin = next.includes(config.winningColor) ? config.winningColor : next[0]
                    onUpdateConfig({ selectorColors: next, winningColor: nextWin })
                  }}
                  className={`rounded-xl border py-2 text-xs font-bold ${
                    config.selectorColors.length === cnt
                      ? 'border-amber-400 bg-amber-400/20 text-amber-200'
                      : 'border-slate-800 bg-slate-900 text-slate-300'
                  }`}
                >
                  {cnt} Colors
                </button>
              ))}
            </div>
            <div className="flex flex-wrap gap-1.5">
              {COLOR_PALETTE.map((c) => {
                const active = config.selectorColors.includes(c.name)
                return (
                  <button
                    key={c.name}
                    type="button"
                    disabled={isLocked}
                    onClick={() => {
                      const next = toggleItemInList(config.selectorColors, c.name, 6, 10)
                      const nextWin = next.includes(config.winningColor)
                        ? config.winningColor
                        : next[0]
                      onUpdateConfig({ selectorColors: next, winningColor: nextWin })
                    }}
                    className={`flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-semibold ${
                      active
                        ? 'border-amber-400/50 bg-slate-800 text-white'
                        : 'border-slate-800 bg-slate-950 text-slate-500'
                    }`}
                  >
                    <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: c.hex }} />
                    {c.name}
                  </button>
                )
              })}
            </div>
          </div>

          <div>
            <p className="mb-1.5 text-[11px] font-semibold tracking-wider text-slate-400 uppercase">
              Select Final Winning Color
            </p>
            <div className="flex flex-wrap gap-1.5">
              {config.selectorColors.map((c) => (
                <button
                  key={c}
                  type="button"
                  disabled={isLocked}
                  onClick={() => onUpdateConfig({ winningColor: c })}
                  className={`flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-bold ${
                    config.winningColor === c
                      ? 'border-emerald-400 bg-emerald-500/20 text-emerald-200'
                      : 'border-slate-800 bg-slate-900 text-slate-300'
                  }`}
                >
                  <span
                    className="h-2.5 w-2.5 rounded-full"
                    style={{ backgroundColor: getColorHex(c) }}
                  />
                  {c}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Game 6: Follow The Ball — 3, 4, 6, 8, 10, 15, 20 Crystal Containers */}
      {gameId === 'follow-the-ball' && (
        <div className="space-y-3">
          <div>
            <p className="mb-1.5 text-[11px] font-bold tracking-wider text-amber-300 uppercase">
              Count: Select Containers ({config.followContainerCount} Crystal Cups)
            </p>
            <div className="grid grid-cols-7 gap-1.5">
              {CUP_COUNT_OPTIONS.map((cnt) => (
                <button
                  key={cnt}
                  type="button"
                  disabled={isLocked}
                  onClick={() =>
                    onUpdateConfig({
                      followContainerCount: cnt as CupCountOption,
                      followStartPos: Math.min(cnt, config.followStartPos),
                      followFinalPos: Math.min(cnt, config.followFinalPos),
                    })
                  }
                  className={`rounded-xl border py-2 text-xs font-extrabold ${
                    config.followContainerCount === cnt
                      ? 'border-amber-400 bg-amber-400/20 text-amber-200'
                      : 'border-slate-800 bg-slate-900 text-slate-300'
                  }`}
                >
                  {cnt}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <p className="mb-1 text-[10px] font-semibold text-slate-400 uppercase">
                Start Position
              </p>
              <div className="flex flex-wrap gap-1">
                {Array.from({ length: config.followContainerCount }, (_, i) => i + 1).map((pos) => (
                  <button
                    key={pos}
                    type="button"
                    disabled={isLocked}
                    onClick={() => onUpdateConfig({ followStartPos: pos })}
                    className={`min-w-[36px] rounded-lg border px-2 py-1 text-xs font-bold ${
                      config.followStartPos === pos
                        ? 'border-amber-400 bg-amber-400/20 text-amber-200'
                        : 'border-slate-800 bg-slate-900 text-slate-300'
                    }`}
                  >
                    #{pos}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <p className="mb-1 text-[10px] font-semibold text-slate-400 uppercase">
                Final Ball Position
              </p>
              <div className="flex flex-wrap gap-1">
                {Array.from({ length: config.followContainerCount }, (_, i) => i + 1).map((pos) => (
                  <button
                    key={pos}
                    type="button"
                    disabled={isLocked}
                    onClick={() => onUpdateConfig({ followFinalPos: pos })}
                    className={`min-w-[36px] rounded-lg border px-2 py-1 text-xs font-bold ${
                      config.followFinalPos === pos
                        ? 'border-emerald-400 bg-emerald-500/20 text-emerald-200'
                        : 'border-slate-800 bg-slate-900 text-slate-300'
                    }`}
                  >
                    #{pos}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div>
            <p className="mb-1 text-[10px] font-semibold text-slate-400 uppercase">
              Movement Complexity
            </p>
            <div className="grid grid-cols-3 gap-1.5">
              {FOLLOW_COMPLEXITY_META.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  disabled={isLocked}
                  onClick={() => onUpdateConfig({ followComplexity: m.id })}
                  className={`rounded-lg border px-2 py-1.5 text-[11px] font-semibold ${
                    config.followComplexity === m.id
                      ? 'border-amber-400 bg-amber-400/20 text-amber-200'
                      : 'border-slate-800 bg-slate-900 text-slate-300'
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Game 7: Memory Challenge */}
      {gameId === 'memory-challenge' && (
        <div className="space-y-3">
          <div>
            <p className="mb-1.5 text-[11px] font-bold tracking-wider text-amber-300 uppercase">
              Count: Objects ({config.memoryObjectCount} Tiles) &amp; Challenge Mode
            </p>
            <div className="mb-2 grid grid-cols-4 gap-1.5">
              {([6, 8, 10, 12] as const).map((cnt) => (
                <button
                  key={cnt}
                  type="button"
                  disabled={isLocked}
                  onClick={() => onUpdateConfig({ memoryObjectCount: cnt })}
                  className={`rounded-xl border py-2 text-xs font-bold ${
                    config.memoryObjectCount === cnt
                      ? 'border-amber-400 bg-amber-400/20 text-amber-200'
                      : 'border-slate-800 bg-slate-900 text-slate-300'
                  }`}
                >
                  {cnt} Objects
                </button>
              ))}
            </div>
            <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-3">
              {MEMORY_MODE_META.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  disabled={isLocked}
                  onClick={() => onUpdateConfig({ memoryMode: m.id })}
                  className={`rounded-lg border px-2 py-1.5 text-[11px] font-semibold ${
                    config.memoryMode === m.id
                      ? 'border-amber-400 bg-amber-400/20 text-amber-200'
                      : 'border-slate-800 bg-slate-900 text-slate-300'
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <p className="mb-1 text-[10px] font-semibold text-slate-400 uppercase">
                Difficulty
              </p>
              <div className="grid grid-cols-3 gap-1">
                {MEMORY_DIFFICULTY_META.map((d) => (
                  <button
                    key={d.id}
                    type="button"
                    disabled={isLocked}
                    onClick={() => onUpdateConfig({ memoryDifficulty: d.id })}
                    className={`rounded-lg border py-1.5 text-[10px] font-bold ${
                      config.memoryDifficulty === d.id
                        ? 'border-amber-400 bg-amber-400/20 text-amber-200'
                        : 'border-slate-800 bg-slate-900 text-slate-300'
                    }`}
                  >
                    {d.id.toUpperCase()}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <div className="flex items-center justify-between text-[11px] font-semibold text-slate-300">
                <span>Memory Display</span>
                <span className="text-amber-300">{config.memoryDisplaySec}s</span>
              </div>
              <input
                type="range"
                min={3}
                max={10}
                step={1}
                disabled={isLocked}
                value={config.memoryDisplaySec}
                onChange={(e) => onUpdateConfig({ memoryDisplaySec: Number(e.target.value) })}
                className="mt-2 w-full accent-amber-400"
              />
            </div>
          </div>
        </div>
      )}

      {/* Common Speed & Final Reveal Toggle */}
      <div className="grid grid-cols-1 gap-3 border-t border-slate-800/80 pt-3 sm:grid-cols-2">
        <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-3">
          <div className="flex items-center justify-between text-[11px] font-semibold text-slate-300">
            <span>Animation Speed</span>
            <span className="text-amber-300">{config.speedMultiplier.toFixed(1)}×</span>
          </div>
          <input
            type="range"
            min={0.6}
            max={2.0}
            step={0.1}
            disabled={isLocked}
            value={config.speedMultiplier}
            onChange={(e) => onUpdateConfig({ speedMultiplier: Number(e.target.value) })}
            className="mt-2 w-full accent-amber-400"
          />
        </div>

        <button
          type="button"
          disabled={isLocked}
          onClick={() => onUpdateConfig({ revealAnswer: !config.revealAnswer })}
          className={`flex items-center justify-between rounded-xl border px-3.5 py-2.5 text-left text-xs font-semibold transition ${
            config.revealAnswer
              ? 'border-emerald-500/50 bg-emerald-500/12 text-emerald-200'
              : 'border-slate-700 bg-slate-900/70 text-slate-300'
          }`}
        >
          <span>
            <span className="block">Final Answer Reveal</span>
            <span className="text-[10px] font-normal opacity-80">
              {config.revealAnswer ? 'Shows actual final result' : 'Ends on viewer question only'}
            </span>
          </span>
          {config.revealAnswer ? <Eye className="h-4 w-4 text-emerald-300" /> : <EyeOff className="h-4 w-4" />}
        </button>
      </div>
    </div>
  )
}
