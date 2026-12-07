import { Camera, Eye, EyeOff, Shuffle } from 'lucide-react'
import {
  CAMERA_MODE_OPTIONS,
  CUP_COUNT_OPTIONS,
  DIFFICULTY_META,
  SPEED_PRESET_MAP,
} from '../data/games'
import type { CupCountOption, GameConfig, GameId, ResultMode, SpeedPreset } from '../types/studio'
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
      {/* Central Result Control Mode: Manual | Random | Custom Pool */}
      <div className="rounded-2xl border border-violet-200 bg-violet-50/70 p-3.5">
        <p className="mb-2 flex items-center gap-1.5 text-[11px] font-bold tracking-wider text-violet-800 uppercase">
          <Shuffle className="h-3.5 w-3.5 text-violet-600" />
          Result Control Mode (Locked Before Start)
        </p>
        <div className="grid grid-cols-3 gap-2">
          {(
            [
              { id: 'manual', label: 'Manual Pick' },
              { id: 'random', label: 'Random Mode' },
              { id: 'custom-pool', label: 'Custom Pool' },
            ] as Array<{ id: ResultMode; label: string }>
          ).map((m) => (
            <button
              key={m.id}
              type="button"
              disabled={isLocked}
              onClick={() => onUpdateConfig({ resultMode: m.id })}
              className={`rounded-xl border py-2 text-xs font-extrabold transition ${
                config.resultMode === m.id
                  ? 'border-violet-600 bg-violet-600 text-white shadow-xs'
                  : 'border-violet-200 bg-white text-slate-700 hover:bg-violet-50'
              }`}
            >
              {m.label}
            </button>
          ))}
        </div>

        {config.resultMode === 'custom-pool' && (
          <div className="mt-3">
            <p className="mb-1.5 text-[10px] font-semibold text-slate-600">
              Select Allowed Pool Subset (system randomly picks one at Start):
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
                        customPool: toggleItemInList(config.customPool, opt, 0, activePoolOptions.length),
                      })
                    }
                    className={`rounded-lg border px-2 py-1 text-[11px] font-bold ${
                      inPool
                        ? 'border-violet-600 bg-violet-600 text-white'
                        : 'border-violet-200 bg-white text-slate-700'
                    }`}
                  >
                    {opt}
                  </button>
                )
              })}
            </div>
          </div>
        )}
      </div>

      {/* Camera View Switcher across both games */}
      <div>
        <p className="mb-1.5 flex items-center gap-1.5 text-[11px] font-bold tracking-wider text-slate-600 uppercase">
          <Camera className="h-3.5 w-3.5 text-violet-600" />
          Camera Angle Control
        </p>
        <div className="grid grid-cols-3 gap-1.5 sm:grid-cols-5">
          {CAMERA_MODE_OPTIONS.map((cam) => (
            <button
              key={cam.id}
              type="button"
              onClick={() => onUpdateConfig({ cameraMode: cam.id })}
              className={`rounded-xl border px-2 py-1.5 text-[11px] font-bold transition ${
                config.cameraMode === cam.id
                  ? 'border-violet-600 bg-violet-600 text-white'
                  : 'border-violet-200 bg-white text-slate-700 hover:bg-violet-50'
              }`}
            >
              {cam.label}
            </button>
          ))}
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

          {config.resultMode === 'manual' && (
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
          )}

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <p className="mb-1 text-[10px] font-semibold text-slate-500 uppercase">
                Difficulty
              </p>
              <div className="grid grid-cols-3 gap-1">
                {DIFFICULTY_META.map((d) => (
                  <button
                    key={d.id}
                    type="button"
                    disabled={isLocked}
                    onClick={() => onUpdateConfig({ cupDifficulty: d.id })}
                    className={`rounded-lg border py-1.5 text-[11px] font-bold ${
                      config.cupDifficulty === d.id
                        ? 'border-violet-600 bg-violet-600 text-white'
                        : 'border-slate-200 bg-white text-slate-700'
                    }`}
                  >
                    {d.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between text-[11px] font-semibold text-slate-700">
                <span>Shuffle Count</span>
                <span className="text-violet-700">{config.shuffleCount} swaps</span>
              </div>
              <input
                type="range"
                min={5}
                max={24}
                step={1}
                disabled={isLocked}
                value={config.shuffleCount}
                onChange={(e) => onUpdateConfig({ shuffleCount: Number(e.target.value) })}
                className="mt-2 w-full accent-violet-600"
              />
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
                      onUpdateConfig({ availableNumbers: next, winningNumber: nextWin })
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
                      onUpdateConfig({ availableNumbers: next, winningNumber: nextWin })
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

          {config.resultMode === 'manual' && (
            <div>
              <label className="mb-1.5 block text-[11px] font-semibold tracking-wider text-slate-500 uppercase">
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
                        ? 'border-violet-600 bg-violet-600 text-white'
                        : 'border-slate-200 bg-white text-slate-700'
                    }`}
                  >
                    #{n}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Common Speed Presets (Slow / Medium / Fast) & Reveal Toggle */}
      <div className="grid grid-cols-1 gap-3 border-t border-violet-100 pt-3 sm:grid-cols-2">
        <div className="rounded-xl border border-violet-100 bg-violet-50/50 p-3">
          <div className="flex items-center justify-between text-[11px] font-semibold text-slate-700">
            <span>Speed: {config.speedPreset.toUpperCase()}</span>
            <span className="text-violet-700">{config.speedMultiplier.toFixed(1)}×</span>
          </div>
          <div className="mt-1.5 grid grid-cols-3 gap-1">
            {(['slow', 'medium', 'fast'] as SpeedPreset[]).map((sp) => (
              <button
                key={sp}
                type="button"
                disabled={isLocked}
                onClick={() =>
                  onUpdateConfig({ speedPreset: sp, speedMultiplier: SPEED_PRESET_MAP[sp] })
                }
                className={`rounded-lg border py-1 text-[10px] font-bold uppercase ${
                  config.speedPreset === sp
                    ? 'border-violet-600 bg-violet-600 text-white'
                    : 'border-violet-200 bg-white text-slate-700'
                }`}
              >
                {sp}
              </button>
            ))}
          </div>
        </div>

        <button
          type="button"
          disabled={isLocked}
          onClick={() => onUpdateConfig({ revealAnswer: !config.revealAnswer })}
          className={`flex items-center justify-between rounded-xl border px-3.5 py-2.5 text-left text-xs font-semibold transition ${
            config.revealAnswer
              ? 'border-violet-400 bg-violet-50 text-violet-900'
              : 'border-slate-200 bg-white text-slate-600'
          }`}
        >
          <span>
            <span className="block">Final Answer Reveal</span>
            <span className="text-[10px] font-normal opacity-80">
              {config.revealAnswer ? 'Reveal ON (shows answer)' : 'Reveal OFF (mystery)'}
            </span>
          </span>
          {config.revealAnswer ? <Eye className="h-4 w-4 text-violet-600" /> : <EyeOff className="h-4 w-4" />}
        </button>
      </div>
    </div>
  )
}
