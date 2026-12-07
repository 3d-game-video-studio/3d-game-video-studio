import { Camera, Check, Eye, EyeOff, Shuffle } from 'lucide-react'
import {
  CAMERA_MODE_OPTIONS,
  COLOR_PALETTE,
  CUP_COUNT_OPTIONS,
  DIFFICULTY_META,
  MEMORY_MODE_META,
  RACE_TRACK_META,
  SPEED_PRESET_MAP,
  getColorHex,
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

      {/* Camera View Switcher across all 7 games */}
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

      {/* Game 3: Rolling Ball Race */}
      {gameId === 'rolling-ball-race' && (
        <div className="space-y-3">
          <div className="grid grid-cols-3 gap-2">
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
                    ? 'border-violet-600 bg-violet-600 text-white'
                    : 'border-violet-200 bg-white text-slate-700'
                }`}
              >
                {cnt} Balls
              </button>
            ))}
            <button
              type="button"
              disabled={isLocked}
              onClick={() => onUpdateConfig({ obstaclesEnabled: !config.obstaclesEnabled })}
              className={`rounded-xl border py-2 text-xs font-bold transition ${
                config.obstaclesEnabled
                  ? 'border-violet-600 bg-violet-100 text-violet-900'
                  : 'border-slate-200 bg-white text-slate-600'
              }`}
            >
              Obstacles: {config.obstaclesEnabled ? 'ON' : 'OFF'}
            </button>
          </div>

          <div>
            <p className="mb-1.5 text-[11px] font-semibold tracking-wider text-slate-500 uppercase">
              Select Track Design
            </p>
            <div className="grid grid-cols-2 gap-1.5">
              {RACE_TRACK_META.map((tr) => (
                <button
                  key={tr.id}
                  type="button"
                  disabled={isLocked}
                  onClick={() => onUpdateConfig({ raceTrack: tr.id })}
                  className={`rounded-xl border px-3 py-2 text-left transition ${
                    config.raceTrack === tr.id
                      ? 'border-violet-500 bg-violet-50 text-violet-900'
                      : 'border-slate-200 bg-white text-slate-700'
                  }`}
                >
                  <p className="text-xs font-bold">{tr.label}</p>
                </button>
              ))}
            </div>
          </div>

          <div>
            <p className="mb-1.5 text-[11px] font-semibold tracking-wider text-slate-500 uppercase">
              Active Colors {config.resultMode === 'manual' ? '& Set Race Winner' : ''}
            </p>
            <div className="flex flex-wrap gap-1.5">
              {COLOR_PALETTE.slice(0, 8).map((c) => {
                const active = config.raceColors.includes(c.name)
                const isWinner = config.resultMode === 'manual' && config.winningBallColor === c.name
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
                        ? 'border-violet-600 bg-violet-600 text-white'
                        : active
                          ? 'border-violet-300 bg-violet-50 text-slate-900'
                          : 'border-slate-200 bg-slate-50 text-slate-400'
                    }`}
                  >
                    <span className="h-2.5 w-2.5 rounded-full border border-black/15" style={{ backgroundColor: c.hex }} />
                    {c.name}
                    {isWinner && <Check className="h-3 w-3 text-white" />}
                  </button>
                )
              })}
            </div>
          </div>
        </div>
      )}

      {/* Game 4: Lucky Ball Machine */}
      {gameId === 'lucky-ball-machine' && (
        <div className="space-y-3">
          <div>
            <p className="mb-1.5 text-[11px] font-bold tracking-wider text-violet-700 uppercase">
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
                    onUpdateConfig({
                      lotteryTotalBalls: preset.max,
                      lotteryNumbers: next,
                      winningLotteryNumber: nextWin,
                    })
                  }}
                  className={`rounded-xl border py-2 text-xs font-extrabold transition ${
                    config.lotteryNumbers.length === preset.max
                      ? 'border-violet-600 bg-violet-600 text-white'
                      : 'border-violet-200 bg-white text-slate-700'
                  }`}
                >
                  {preset.label}
                </button>
              ))}
            </div>
            <div className="mt-2.5 flex items-center gap-3">
              <span className="text-[11px] font-semibold text-slate-600">Chamber Range (10–50):</span>
              <input
                type="range"
                min={10}
                max={50}
                step={5}
                disabled={isLocked}
                value={config.lotteryNumbers.length}
                onChange={(e) => {
                  const cnt = Number(e.target.value)
                  const next = Array.from({ length: cnt }, (_, i) => i + 1)
                  onUpdateConfig({
                    lotteryTotalBalls: cnt,
                    lotteryNumbers: next,
                    winningLotteryNumber: Math.min(cnt, config.winningLotteryNumber),
                  })
                }}
                className="flex-1 accent-violet-600"
              />
            </div>
          </div>

          {config.resultMode === 'manual' && (
            <div>
              <p className="mb-1.5 text-[11px] font-semibold tracking-wider text-slate-500 uppercase">
                Select Final Winning Ball
              </p>
              <div className="flex max-h-28 flex-wrap gap-1 overflow-y-auto">
                {config.lotteryNumbers.map((n) => (
                  <button
                    key={n}
                    type="button"
                    disabled={isLocked}
                    onClick={() => onUpdateConfig({ winningLotteryNumber: n })}
                    className={`h-8 w-9 rounded-lg border text-xs font-bold transition ${
                      config.winningLotteryNumber === n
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

          <div className="grid grid-cols-2 gap-2">
            {(['wide', 'closeup'] as const).map((style) => (
              <button
                key={style}
                type="button"
                onClick={() => onUpdateConfig({ lotteryCameraStyle: style })}
                className={`rounded-xl border py-2 text-xs font-bold capitalize ${
                  config.lotteryCameraStyle === style
                    ? 'border-violet-600 bg-violet-100 text-violet-900'
                    : 'border-slate-200 bg-white text-slate-700'
                }`}
              >
                {style === 'wide' ? 'Chamber Wide View' : 'Exit Close-up View'}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Game 5: Color Selector */}
      {gameId === 'color-selector' && (
        <div className="space-y-3">
          <div>
            <p className="mb-1.5 text-[11px] font-bold tracking-wider text-violet-700 uppercase">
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
                      ? 'border-violet-600 bg-violet-600 text-white'
                      : 'border-violet-200 bg-white text-slate-700'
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
                        ? 'border-violet-300 bg-violet-50 text-slate-900'
                        : 'border-slate-200 bg-slate-50 text-slate-400'
                    }`}
                  >
                    <span className="h-2.5 w-2.5 rounded-full border border-black/15" style={{ backgroundColor: c.hex }} />
                    {c.name}
                  </button>
                )
              })}
            </div>
          </div>

          {config.resultMode === 'manual' && (
            <div>
              <p className="mb-1.5 text-[11px] font-semibold tracking-wider text-slate-500 uppercase">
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
                        ? 'border-violet-600 bg-violet-600 text-white'
                        : 'border-slate-200 bg-white text-slate-700'
                    }`}
                  >
                    <span
                      className="h-2.5 w-2.5 rounded-full border border-black/15"
                      style={{ backgroundColor: getColorHex(c) }}
                    />
                    {c}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Game 6: Follow The Ball */}
      {gameId === 'follow-the-ball' && (
        <div className="space-y-3">
          <div>
            <p className="mb-1.5 text-[11px] font-bold tracking-wider text-violet-700 uppercase">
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
                      ? 'border-violet-600 bg-violet-600 text-white'
                      : 'border-violet-200 bg-white text-slate-700'
                  }`}
                >
                  {cnt}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <p className="mb-1 text-[10px] font-semibold text-slate-500 uppercase">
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
                        ? 'border-violet-600 bg-violet-100 text-violet-800'
                        : 'border-slate-200 bg-white text-slate-700'
                    }`}
                  >
                    #{pos}
                  </button>
                ))}
              </div>
            </div>
            {config.resultMode === 'manual' && (
              <div>
                <p className="mb-1 text-[10px] font-semibold text-slate-500 uppercase">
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
                          ? 'border-violet-600 bg-violet-600 text-white'
                          : 'border-slate-200 bg-white text-slate-700'
                      }`}
                    >
                      #{pos}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <p className="mb-1 text-[10px] font-semibold text-slate-500 uppercase">
                Complexity
              </p>
              <div className="grid grid-cols-3 gap-1">
                {DIFFICULTY_META.map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    disabled={isLocked}
                    onClick={() => onUpdateConfig({ followComplexity: m.id })}
                    className={`rounded-lg border px-2 py-1.5 text-[11px] font-semibold ${
                      config.followComplexity === m.id
                        ? 'border-violet-600 bg-violet-600 text-white'
                        : 'border-slate-200 bg-white text-slate-700'
                    }`}
                  >
                    {m.label}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <div className="flex items-center justify-between text-[11px] font-semibold text-slate-700">
                <span>Shuffle Count</span>
                <span className="text-violet-700">{config.followShuffleCount} moves</span>
              </div>
              <input
                type="range"
                min={5}
                max={25}
                step={1}
                disabled={isLocked}
                value={config.followShuffleCount}
                onChange={(e) => onUpdateConfig({ followShuffleCount: Number(e.target.value) })}
                className="mt-2 w-full accent-violet-600"
              />
            </div>
          </div>
        </div>
      )}

      {/* Game 7: Memory Challenge (All 5 Modes + Shuffle ON/OFF) */}
      {gameId === 'memory-challenge' && (
        <div className="space-y-3">
          <div>
            <p className="mb-1.5 text-[11px] font-bold tracking-wider text-violet-700 uppercase">
              Count: Objects ({config.memoryObjectCount}) &amp; 5 Challenge Modes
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
                      ? 'border-violet-600 bg-violet-600 text-white'
                      : 'border-violet-200 bg-white text-slate-700'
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
                      ? 'border-violet-600 bg-violet-100 text-violet-900'
                      : 'border-slate-200 bg-white text-slate-700'
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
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
                    onClick={() => onUpdateConfig({ memoryDifficulty: d.id })}
                    className={`rounded-lg border py-1.5 text-[10px] font-bold ${
                      config.memoryDifficulty === d.id
                        ? 'border-violet-600 bg-violet-600 text-white'
                        : 'border-slate-200 bg-white text-slate-700'
                    }`}
                  >
                    {d.id.toUpperCase()}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <div className="flex items-center justify-between text-[11px] font-semibold text-slate-700">
                <span>Memory Display</span>
                <span className="text-violet-700">{config.memoryDisplaySec}s</span>
              </div>
              <input
                type="range"
                min={3}
                max={10}
                step={1}
                disabled={isLocked}
                value={config.memoryDisplaySec}
                onChange={(e) => onUpdateConfig({ memoryDisplaySec: Number(e.target.value) })}
                className="mt-2 w-full accent-violet-600"
              />
            </div>
            <button
              type="button"
              disabled={isLocked}
              onClick={() => onUpdateConfig({ memoryShuffleEnabled: !config.memoryShuffleEnabled })}
              className={`rounded-xl border px-3 py-2 text-xs font-bold ${
                config.memoryShuffleEnabled
                  ? 'border-violet-600 bg-violet-100 text-violet-900'
                  : 'border-slate-200 bg-white text-slate-600'
              }`}
            >
              Shuffle: {config.memoryShuffleEnabled ? 'ON' : 'OFF'}
            </button>
          </div>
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
