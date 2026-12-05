import {
  ArrowLeft,
  CheckCircle2,
  Clapperboard,
  Film,
  ImagePlus,
  Lock,
  Music,
  Play,
  Radio,
  RotateCcw,
  Share2,
  ShieldAlert,
  Sparkles,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react'
import { useCallback, useEffect, useRef, useState, type ChangeEvent } from 'react'
import { GAMES } from '../data/games'
import type {
  GameDefinition,
  GameId,
  RecordedVideoAsset,
  StudioSettings,
  TimelinePhase,
} from '../types/studio'
import { audioEngine } from '../utils/audioEngine'
import { shareClipDirectlyToApp } from '../utils/shareVideo'
import { getPhaseFromProgress, getSpinMotionSpeed } from '../utils/timeline'
import { studioVideoRecorder, type RecorderFrameState } from '../utils/videoRecorder'
import { GameSceneCanvas } from './three/GameSceneCanvas'

interface GameWorkspaceProps {
  game: GameDefinition
  settings: StudioSettings
  latestClip: RecordedVideoAsset | null
  onSwitchGame: (gameId: GameId) => void
  onBack: () => void
  onUpdateSettings: (patch: Partial<StudioSettings>) => void
  onClipCreated: (clip: RecordedVideoAsset) => void
  onOpenVideoStudio: () => void
}

function getPhaseLabel(phase: TimelinePhase, totalSec: number): string {
  const t1 = Math.round(totalSec * 0.1)
  const t2 = Math.round(totalSec * 0.2)
  const t3 = Math.round(totalSec * 0.6)
  const t4 = Math.round(totalSec * 0.8)
  const t5 = Math.round(totalSec * 0.9)

  switch (phase) {
    case 'idle':
      return 'Ready • Select Result'
    case 'intro':
      return `0–${t1}s • Title Intro`
    case 'setup':
      return `${t1}–${t2}s • Challenge Setup`
    case 'action':
      return `${t2}–${t3}s • 3D Animation`
    case 'suspense':
      return `${t3}–${t4}s • Suspense Slow-Mo`
    case 'reveal':
      return `${t4}–${t5}s • Result Reveal`
    case 'ending':
      return `${t5}–${totalSec}s • Ending CTA`
  }
}

export function GameWorkspace({
  game,
  settings,
  latestClip,
  onSwitchGame,
  onBack,
  onUpdateSettings,
  onClipCreated,
  onOpenVideoStudio,
}: GameWorkspaceProps) {
  const [selectedResult, setSelectedResult] = useState<string>(game.defaultResult)
  const [isPlaying, setIsPlaying] = useState(false)
  const [isRecording, setIsRecording] = useState(false)
  const [isLocked, setIsLocked] = useState(false)
  const [progress, setProgress] = useState(0)
  const [elapsedSec, setElapsedSec] = useState(0)
  const [phase, setPhase] = useState<TimelinePhase>('idle')
  const [roundSeed, setRoundSeed] = useState(() => Date.now() % 100000)
  const [recordError, setRecordError] = useState('')
  const [recordingStatus, setRecordingStatus] = useState('Standby — Ready to Record 9:16 Reel')
  const [showInlinePreview, setShowInlinePreview] = useState(false)
  const [shareFeedback, setShareFeedback] = useState('')

  const webglCanvasRef = useRef<HTMLCanvasElement | null>(null)
  const rafRef = useRef<number | null>(null)
  const startTimeRef = useRef<number>(0)
  const lastSuspensePulseRef = useRef<number>(0)
  const lastCountdownStepRef = useRef<number>(-1)
  const revealPlayedRef = useRef<boolean>(false)
  const frameStateRef = useRef<RecorderFrameState>({
    game,
    resultLabel: game.defaultResult,
    phase: 'idle',
    progress: 0,
    elapsedSec: 0,
    totalDurationSec: settings.videoDurationSec,
    settings,
  })

  const selectedOption =
    game.options.find((o) => o.value === selectedResult) ?? game.options[0]

  useEffect(() => {
    frameStateRef.current = {
      game,
      resultLabel: selectedOption.label,
      phase,
      progress,
      elapsedSec,
      totalDurationSec: settings.videoDurationSec,
      settings,
    }
  }, [game, selectedOption.label, phase, progress, elapsedSec, settings])

  useEffect(() => {
    audioEngine.syncSettings(settings)
  }, [settings])

  useEffect(() => {
    if (!showInlinePreview) return
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setShowInlinePreview(false)
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [showInlinePreview])

  useEffect(() => {
    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current)
      studioVideoRecorder.abort()
      audioEngine.stopSpinSound()
      audioEngine.stopMusic()
    }
  }, [])

  const triggerPhaseAudio = useCallback((nextPhase: TimelinePhase, prevPhase: TimelinePhase) => {
    if (nextPhase === prevPhase) return

    if (nextPhase === 'action') {
      audioEngine.startSpinSound()
    }

    if (nextPhase === 'reveal' && !revealPlayedRef.current) {
      revealPlayedRef.current = true
      audioEngine.stopSpinSound()
      audioEngine.playRevealFanfare()
    }
  }, [])

  const handleReset = useCallback(() => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current)
      rafRef.current = null
    }
    studioVideoRecorder.abort()
    audioEngine.stopSpinSound()
    audioEngine.stopMusic()
    setIsPlaying(false)
    setIsRecording(false)
    setIsLocked(false)
    setProgress(0)
    setElapsedSec(0)
    setPhase('idle')
    setRecordError('')
    setShareFeedback('')
    setShowInlinePreview(false)
    setRecordingStatus('Reset complete — Select a result and start a new round')
  }, [])

  const startRound = (recordVideo: boolean) => {
    if (isPlaying) return
    setRecordError('')
    setShareFeedback('')
    setShowInlinePreview(false)
    lastSuspensePulseRef.current = 0
    lastCountdownStepRef.current = -1
    revealPlayedRef.current = false
    const nextSeed = (Date.now() % 100000) + Math.floor(Math.random() * 500)
    setRoundSeed(nextSeed)

    const durationSec = recordVideo
      ? settings.videoDurationSec
      : Math.max(10, Math.round(settings.videoDurationSec / settings.animationSpeed))

    setIsPlaying(true)
    setIsLocked(true)
    setProgress(0)
    setElapsedSec(0)
    setPhase('intro')

    audioEngine.startMusic(settings)

    if (recordVideo) {
      const started = studioVideoRecorder.start(
        () => webglCanvasRef.current,
        () => frameStateRef.current,
        (asset) => {
          setIsRecording(false)
          setRecordingStatus(
            `Recorded ${asset.durationSec}s (${asset.fileExtension.toUpperCase()}) • Ready in Video Studio`,
          )
          onClipCreated(asset)
        },
        (errMsg) => {
          setIsRecording(false)
          setRecordError(errMsg)
          setRecordingStatus('Recording failed — game preview continued')
        },
      )
      setIsRecording(started)
      if (started) {
        setRecordingStatus(
          `Recording 9:16 ${settings.videoQuality} Reel (${durationSec}s)...`,
        )
      }
    } else {
      setRecordingStatus(`Preview Mode (${settings.animationSpeed.toFixed(1)}× speed, not recording)`)
    }

    startTimeRef.current = performance.now()
    let prevPhase: TimelinePhase = 'idle'
    triggerPhaseAudio('intro', prevPhase)
    prevPhase = 'intro'

    const tick = (now: number) => {
      const elapsed = (now - startTimeRef.current) / 1000
      const p = Math.min(1, elapsed / durationSec)
      const nextPhase = getPhaseFromProgress(p, true)

      setElapsedSec(elapsed)
      setProgress(p)
      setPhase(nextPhase)

      frameStateRef.current = {
        ...frameStateRef.current,
        phase: nextPhase,
        progress: p,
        elapsedSec: elapsed,
        totalDurationSec: durationSec,
      }

      if (nextPhase !== prevPhase) {
        triggerPhaseAudio(nextPhase, prevPhase)
        prevPhase = nextPhase
      }

      // 3 - 2 - 1 - GO! countdown sound cues during setup (0.10..0.20)
      if (nextPhase === 'setup') {
        const cdStep = Math.min(3, Math.max(0, Math.floor(((p - 0.1) / 0.1) * 4)))
        if (cdStep !== lastCountdownStepRef.current) {
          lastCountdownStepRef.current = cdStep
          audioEngine.playCountdownBeep(cdStep === 3)
        }
      }

      // Continuous spinning rotor sound tracking exact speed curve (boost in middle, slow down to stop)
      if (nextPhase === 'action' || nextPhase === 'suspense') {
        audioEngine.updateSpinSound(getSpinMotionSpeed(p))
      }

      if (nextPhase === 'suspense' && now - lastSuspensePulseRef.current > 850) {
        lastSuspensePulseRef.current = now
        audioEngine.playSuspensePulse()
      }

      if (p < 1) {
        rafRef.current = requestAnimationFrame(tick)
      } else {
        rafRef.current = null
        setIsPlaying(false)
        setIsLocked(false)
        audioEngine.stopSpinSound()
        audioEngine.stopMusic()
        if (recordVideo) {
          studioVideoRecorder.stop()
        } else {
          setRecordingStatus('Preview finished — Click Start Game & Record to export video')
        }
      }
    }

    rafRef.current = requestAnimationFrame(tick)
  }

  const handleWheelTick = useCallback((pitch?: number) => {
    audioEngine.playWheelTick(pitch)
  }, [])

  const handleCue = useCallback((cue: 'shuffle' | 'bounce' | 'rattle' | 'pop') => {
    if (cue === 'shuffle') audioEngine.playCupShuffle()
    else if (cue === 'bounce') audioEngine.playDiceBounce()
    else if (cue === 'rattle') audioEngine.playLotteryRattle()
    else if (cue === 'pop') audioEngine.playLotteryPop()
  }, [])

  return (
    <div className="space-y-5">
      {/* Top Bar + Quick Game Switcher */}
      <div className="glass-panel flex flex-wrap items-center justify-between gap-3 rounded-2xl px-4 py-3">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onBack}
            className="flex items-center gap-1.5 rounded-xl border border-stone-200 bg-stone-50 px-3 py-2 text-xs font-semibold text-stone-700 hover:bg-stone-100"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Dashboard
          </button>
          <div>
            <p className="text-[10px] font-bold tracking-widest text-amber-700 uppercase">
              Game #{game.number} • {game.categoryLabel}
            </p>
            <h1 className="font-display text-lg font-bold text-stone-900 sm:text-xl">
              {game.title}
            </h1>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <select
            aria-label="Switch 3D game"
            disabled={isPlaying}
            value={game.id}
            onChange={(e) => onSwitchGame(e.target.value as GameId)}
            className="rounded-xl border border-amber-300 bg-amber-50 px-3 py-2 text-xs font-semibold text-amber-900 outline-none disabled:opacity-50"
          >
            {GAMES.map((g) => (
              <option key={g.id} value={g.id}>
                #{g.number} {g.title}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Main Workspace Grid: 3D Stage + Control Panel */}
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
        {/* 3D Scene Stage */}
        <div className="glass-panel relative flex flex-col overflow-hidden rounded-3xl p-3 sm:p-4 xl:col-span-7">
          {/* Stage Top HUD */}
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2 px-1">
            <div className="flex items-center gap-2">
              {isRecording ? (
                <span className="inline-flex items-center gap-1.5 rounded-full border border-rose-300 bg-rose-50 px-3 py-1 text-[11px] font-bold text-rose-700">
                  <Radio className="h-3.5 w-3.5 animate-pulse text-rose-600" />
                  REC 9:16
                </span>
              ) : (
                <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-300 bg-amber-50 px-3 py-1 text-[11px] font-bold text-amber-800">
                  <Sparkles className="h-3.5 w-3.5 text-amber-600" />
                  LIVE 3D STAGE
                </span>
              )}
              <span className="text-xs font-semibold text-stone-700">
                {getPhaseLabel(
                  phase,
                  isRecording
                    ? settings.videoDurationSec
                    : isPlaying
                      ? Math.max(10, Math.round(settings.videoDurationSec / settings.animationSpeed))
                      : settings.videoDurationSec,
                )}
              </span>
            </div>

            <span className="font-mono text-xs font-bold text-amber-700">
              {elapsedSec.toFixed(1)}s /{' '}
              {isRecording
                ? settings.videoDurationSec
                : isPlaying
                  ? Math.max(10, Math.round(settings.videoDurationSec / settings.animationSpeed))
                  : settings.videoDurationSec}
              s
            </span>
          </div>

          {/* WebGL 3D Viewport (Bright Authentic Studio Stage) */}
          <div className="relative h-[370px] w-full overflow-hidden rounded-2xl border border-amber-300/80 bg-[#efe6d8] shadow-md sm:h-[460px] xl:h-[520px]">
            <GameSceneCanvas
              gameId={game.id}
              targetResult={selectedResult}
              progress={progress}
              phase={phase}
              isPlaying={isPlaying}
              roundSeed={roundSeed}
              onCanvasReady={(canvas) => {
                webglCanvasRef.current = canvas
              }}
              onWheelTick={handleWheelTick}
              onCue={handleCue}
            />

            {phase === 'intro' && (
              <div className="pointer-events-none absolute inset-x-4 bottom-4 flex flex-col items-center">
                <div className="rounded-2xl border border-amber-400/70 bg-[#1c0f09]/90 px-5 py-3 text-center shadow-xl backdrop-blur-md">
                  <p className="font-display text-sm font-bold text-amber-300 sm:text-base">
                    CHOOSE ONE NUMBER OR COLOR!
                  </p>
                  <p className="mt-0.5 text-xs text-amber-100">
                    Lock in your guess before the 3-2-1 countdown starts!
                  </p>
                </div>
              </div>
            )}

            {phase === 'setup' && (() => {
              const rawCd = ((progress - 0.1) / 0.1) * 4
              const cdIdx = Math.min(3, Math.max(0, Math.floor(rawCd)))
              const cdBeat = rawCd - cdIdx
              const zoomScale = 1.42 - Math.min(1, cdBeat) * 0.46
              return (
                <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
                  <div
                    style={{ transform: `scale(${zoomScale.toFixed(3)})` }}
                    className="flex h-28 w-28 items-center justify-center rounded-3xl border-2 border-amber-300 bg-[#1c0f09]/90 shadow-[0_0_50px_rgba(245,158,11,0.5)] backdrop-blur-md sm:h-36 sm:w-36"
                  >
                    <span className="font-display text-5xl font-extrabold text-amber-300 sm:text-6xl">
                      {['3', '2', '1', 'GO!'][cdIdx]}
                    </span>
                  </div>
                </div>
              )
            })()}

            {phase === 'action' && progress >= 0.32 && progress < 0.58 && (
              <div className="pointer-events-none absolute inset-x-4 bottom-4 flex flex-col items-center">
                <div className="rounded-2xl border border-amber-400/70 bg-[#1c0f09]/90 px-5 py-2.5 text-center shadow-xl backdrop-blur-md">
                  <p className="text-[10px] font-bold tracking-widest text-amber-300 uppercase">
                    Telegram Gift Channel In Bio
                  </p>
                  <p className="mt-0.5 text-xs font-semibold text-white sm:text-sm">
                    {settings.midPromoBannerText}
                  </p>
                </div>
              </div>
            )}

            {(phase === 'reveal' || phase === 'ending') && (
              <div className="pointer-events-none absolute inset-x-4 bottom-4 flex flex-col items-center">
                <div className="rounded-2xl border border-amber-400/70 bg-[#140d08]/92 px-6 py-3 text-center shadow-[0_0_40px_rgba(245,158,11,0.35)] backdrop-blur-md">
                  <p className="text-[10px] font-bold tracking-[0.25em] text-amber-300 uppercase">
                    Final Verified Result
                  </p>
                  <p className="font-display mt-0.5 text-2xl font-extrabold text-white sm:text-3xl">
                    {selectedOption.label}
                  </p>
                  {phase === 'ending' && (
                    <p className="mt-1 text-[11px] font-semibold text-amber-200">
                      {settings.endingHeadline} • {settings.endingSubheadline}
                    </p>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Timeline Progress Bar */}
          <div className="mt-3 px-1">
            <div className="h-2 w-full overflow-hidden rounded-full bg-stone-200">
              <div
                className="h-full rounded-full bg-gradient-to-r from-amber-400 via-amber-500 to-orange-500 transition-[width] duration-75"
                style={{ width: `${Math.round(progress * 100)}%` }}
              />
            </div>
            <div className="mt-1.5 flex justify-between text-[10px] font-semibold tracking-wider text-stone-500 uppercase">
              <span>Intro</span>
              <span>Setup</span>
              <span>3D Motion</span>
              <span>Suspense</span>
              <span>Reveal</span>
              <span>Ending</span>
            </div>
          </div>
        </div>

        {/* Owner Studio Control Panel */}
        <div className="space-y-4 xl:col-span-5">
          {/* Predetermined Result Selector */}
          <section className="glass-panel rounded-3xl p-5">
            <div className="flex items-start justify-between gap-2">
              <div>
                <h2 className="font-display text-base font-bold text-amber-800">
                  Result Configuration
                </h2>
                <p className="mt-0.5 text-[11px] text-stone-600">
                  Predetermined-result entertainment animation (not random).
                </p>
              </div>
              {isLocked && (
                <span className="inline-flex items-center gap-1 rounded-full border border-amber-300 bg-amber-100 px-2.5 py-1 text-[10px] font-bold text-amber-900">
                  <Lock className="h-3 w-3" />
                  LOCKED
                </span>
              )}
            </div>

            <div className="mt-3">
              <label
                htmlFor="result-select"
                className="mb-1.5 block text-xs font-semibold text-stone-700 uppercase"
              >
                Select Desired Final Result Before Start
              </label>
              <select
                id="result-select"
                disabled={isLocked}
                value={selectedResult}
                onChange={(e) => setSelectedResult(e.target.value)}
                className="w-full rounded-xl border border-stone-300 bg-stone-50 px-3.5 py-3 text-sm font-bold text-stone-900 outline-none focus:border-amber-500 focus:bg-white disabled:cursor-not-allowed disabled:opacity-50"
              >
                {game.options.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>

            {game.options.length <= 15 && (
              <div className="mt-3 flex flex-wrap gap-1.5">
                {game.options.map((opt) => {
                  const active = opt.value === selectedResult
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      disabled={isLocked}
                      onClick={() => setSelectedResult(opt.value)}
                      className={`flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition disabled:cursor-not-allowed disabled:opacity-45 ${
                        active
                          ? 'border-amber-500 bg-amber-100 text-amber-950'
                          : 'border-stone-200 bg-stone-50 text-stone-700 hover:border-amber-300'
                      }`}
                    >
                      {opt.colorHex && (
                        <span
                          className="h-2.5 w-2.5 rounded-full border border-stone-400/50"
                          style={{ backgroundColor: opt.colorHex }}
                        />
                      )}
                      {opt.value}
                    </button>
                  )
                })}
              </div>
            )}
          </section>

          {/* Primary Actions, Editable Duration & Recording Status */}
          <section className="glass-panel space-y-3 rounded-3xl p-5">
            <div>
              <div className="mb-1.5 flex items-center justify-between">
                <label
                  htmlFor="workspace-duration"
                  className="text-xs font-bold tracking-wider text-amber-800 uppercase"
                >
                  Video Reel Duration (Seconds)
                </label>
                <span className="text-[11px] font-semibold text-stone-500">10s – 120s</span>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <div className="flex flex-wrap gap-1.5">
                  {[20, 30, 40, 45, 50, 60].map((sec) => (
                    <button
                      key={sec}
                      type="button"
                      disabled={isPlaying}
                      onClick={() => onUpdateSettings({ videoDurationSec: sec })}
                      className={`rounded-lg border px-2.5 py-1.5 text-xs font-bold transition disabled:opacity-45 ${
                        settings.videoDurationSec === sec
                          ? 'border-amber-500 bg-amber-100 text-amber-950'
                          : 'border-stone-200 bg-stone-50 text-stone-700 hover:border-amber-300'
                      }`}
                    >
                      {sec}s
                    </button>
                  ))}
                </div>
                <div className="ml-auto flex items-center gap-1.5">
                  <input
                    id="workspace-duration"
                    type="number"
                    min={10}
                    max={120}
                    step={1}
                    disabled={isPlaying}
                    value={settings.videoDurationSec}
                    onChange={(e) => {
                      const val = Number(e.target.value)
                      if (!Number.isNaN(val)) {
                        onUpdateSettings({
                          videoDurationSec: Math.max(10, Math.min(120, Math.round(val))),
                        })
                      }
                    }}
                    className="w-20 rounded-xl border border-stone-300 bg-stone-50 px-2.5 py-1.5 text-center text-sm font-bold text-stone-900 outline-none focus:border-amber-500 focus:bg-white disabled:opacity-50"
                  />
                  <span className="text-xs font-semibold text-stone-600">sec</span>
                </div>
              </div>
            </div>

            <button
              type="button"
              disabled={isPlaying}
              onClick={() => startRound(true)}
              className="btn-gold flex w-full items-center justify-center gap-2.5 rounded-xl py-3.5 text-sm tracking-wider uppercase"
            >
              <Clapperboard className="h-4 w-4" />
              Start Game &amp; Record ({settings.videoDurationSec}s Reel)
            </button>

            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                disabled={isPlaying}
                onClick={() => startRound(false)}
                className="flex items-center justify-center gap-2 rounded-xl border border-amber-300 bg-amber-50 py-2.5 text-xs font-bold text-amber-900 transition hover:bg-amber-100 disabled:cursor-not-allowed disabled:opacity-45"
              >
                <Play className="h-3.5 w-3.5 fill-current" />
                Start Game
              </button>
              <button
                type="button"
                onClick={handleReset}
                className="flex items-center justify-center gap-2 rounded-xl border border-stone-200 bg-stone-50 py-2.5 text-xs font-bold text-stone-800 transition hover:bg-stone-100"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Reset
              </button>
            </div>

            <div className="rounded-xl border border-stone-200 bg-stone-50 px-3.5 py-2.5 text-xs">
              <p className="text-[10px] font-bold tracking-wider text-stone-500 uppercase">
                Video Recording Status
              </p>
              <p className="mt-0.5 font-medium text-amber-800">{recordingStatus}</p>
            </div>

            {recordError && (
              <div className="flex items-start gap-2 rounded-xl border border-rose-300 bg-rose-50 p-3 text-xs text-rose-700">
                <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0" />
                <p>{recordError}</p>
              </div>
            )}

            {latestClip && latestClip.gameId === game.id && !isRecording && (
              <div className="space-y-2.5 rounded-2xl border border-emerald-300 bg-emerald-50 p-3.5">
                <div className="flex items-center justify-between gap-2 text-xs font-semibold text-emerald-900">
                  <span className="flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
                    Video Ready ({latestClip.fileExtension.toUpperCase()} •{' '}
                    {(latestClip.sizeBytes / (1024 * 1024)).toFixed(1)} MB)
                  </span>
                  <button
                    type="button"
                    onClick={onOpenVideoStudio}
                    className="text-[11px] font-bold text-emerald-700 underline hover:text-emerald-900"
                  >
                    Full Studio
                  </button>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setShowInlinePreview(true)}
                    className="flex items-center justify-center gap-1.5 rounded-xl border border-emerald-400 bg-white py-2.5 text-xs font-bold text-emerald-900 transition hover:bg-emerald-100"
                  >
                    <Film className="h-3.5 w-3.5" />
                    Preview
                  </button>
                  <button
                    type="button"
                    onClick={async () => {
                      const res = await shareClipDirectlyToApp(latestClip, settings)
                      setShareFeedback(res.message)
                    }}
                    className="btn-gold flex items-center justify-center gap-1.5 rounded-xl py-2.5 text-xs uppercase"
                  >
                    <Share2 className="h-3.5 w-3.5" />
                    Share to Apps
                  </button>
                </div>

                {shareFeedback && (
                  <p className="rounded-lg border border-amber-200 bg-white/90 px-2.5 py-2 text-[11px] text-stone-700">
                    {shareFeedback}
                  </p>
                )}
              </div>
            )}
          </section>

          {/* Sound & Speed Controls */}
          <section className="glass-panel space-y-3 rounded-3xl p-5">
            <h3 className="text-xs font-bold tracking-wider text-amber-800 uppercase">
              Spin Sound, Music &amp; Speed Controls
            </h3>

            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => onUpdateSettings({ sfxEnabled: !settings.sfxEnabled })}
                className={`flex items-center justify-center gap-1.5 rounded-xl border py-2.5 text-xs font-semibold transition ${
                  settings.sfxEnabled
                    ? 'border-amber-400 bg-amber-100 text-amber-900'
                    : 'border-stone-200 bg-stone-50 text-stone-500'
                }`}
              >
                {settings.sfxEnabled ? <Volume2 className="h-3.5 w-3.5" /> : <VolumeX className="h-3.5 w-3.5" />}
                Spin &amp; SFX {settings.sfxEnabled ? 'ON' : 'OFF'}
              </button>

              <button
                type="button"
                onClick={() => onUpdateSettings({ musicEnabled: !settings.musicEnabled })}
                className={`flex items-center justify-center gap-1.5 rounded-xl border py-2.5 text-xs font-semibold transition ${
                  settings.musicEnabled
                    ? 'border-amber-400 bg-amber-100 text-amber-900'
                    : 'border-stone-200 bg-stone-50 text-stone-500'
                }`}
              >
                <Music className="h-3.5 w-3.5" />
                Music {settings.musicEnabled ? 'ON' : 'OFF'}
              </button>
            </div>

            <div>
              <label className="mb-1 block text-[10px] font-semibold text-stone-600 uppercase">
                Preview Speed ({settings.animationSpeed.toFixed(1)}×)
              </label>
              <input
                type="range"
                min={0.5}
                max={3}
                step={0.25}
                disabled={isPlaying}
                value={settings.animationSpeed}
                onChange={(e) =>
                  onUpdateSettings({ animationSpeed: Number(e.target.value) })
                }
                className="w-full accent-amber-600 disabled:opacity-50"
              />
            </div>

            {/* Quick Video Top Logo & Bottom Caption */}
            <div className="space-y-2 border-t border-stone-200 pt-3">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[10px] font-bold tracking-wider text-stone-600 uppercase">
                  Video Top Logo
                </span>
                <div className="flex items-center gap-1.5">
                  <label className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-amber-300 bg-amber-50 px-2.5 py-1 text-[11px] font-bold text-amber-900 hover:bg-amber-100">
                    <ImagePlus className="h-3 w-3" />
                    {settings.logoDataUrl ? 'Change Logo' : 'Upload Logo'}
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e: ChangeEvent<HTMLInputElement>) => {
                        const file = e.target.files?.[0]
                        if (!file) return
                        const reader = new FileReader()
                        reader.onload = () => {
                          const img = new Image()
                          img.onload = () => {
                            const maxDim = 540
                            const ratio = Math.min(1, maxDim / Math.max(img.width, img.height))
                            const c = document.createElement('canvas')
                            c.width = Math.max(1, Math.round(img.width * ratio))
                            c.height = Math.max(1, Math.round(img.height * ratio))
                            const ctx = c.getContext('2d')
                            if (ctx) {
                              ctx.drawImage(img, 0, 0, c.width, c.height)
                              onUpdateSettings({ logoDataUrl: c.toDataURL('image/png') })
                            }
                          }
                          if (typeof reader.result === 'string') img.src = reader.result
                        }
                        reader.readAsDataURL(file)
                      }}
                    />
                  </label>
                  {settings.logoDataUrl && (
                    <button
                      type="button"
                      onClick={() => onUpdateSettings({ logoDataUrl: '' })}
                      className="rounded-lg border border-rose-200 bg-rose-50 px-2 py-1 text-[11px] font-semibold text-rose-700"
                    >
                      Clear
                    </button>
                  )}
                </div>
              </div>

              <div>
                <label
                  htmlFor="workspace-bottom-caption"
                  className="mb-1 block text-[10px] font-bold tracking-wider text-stone-600 uppercase"
                >
                  Bottom Video Caption
                </label>
                <input
                  id="workspace-bottom-caption"
                  type="text"
                  disabled={isPlaying}
                  value={settings.videoBottomCaption}
                  onChange={(e) => onUpdateSettings({ videoBottomCaption: e.target.value })}
                  className="w-full rounded-xl border border-stone-300 bg-stone-50 px-3 py-2 text-xs text-stone-900 outline-none focus:border-amber-500 focus:bg-white disabled:opacity-50"
                />
              </div>
            </div>
          </section>
        </div>
      </div>

      {/* Inline 9:16 Video Preview & Direct App Share Modal */}
      {showInlinePreview && latestClip && (
        <div
          onClick={() => setShowInlinePreview(false)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-stone-950/70 p-4 backdrop-blur-sm"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="glass-panel relative max-h-[92vh] w-full max-w-sm overflow-y-auto rounded-3xl p-4 sm:p-5"
          >
            <div className="mb-3 flex items-center justify-between">
              <div>
                <p className="text-[10px] font-bold tracking-widest text-amber-700 uppercase">
                  9:16 Reel Preview
                </p>
                <h3 className="font-display text-base font-bold text-stone-900">
                  {latestClip.gameTitle}
                </h3>
              </div>
              <button
                type="button"
                aria-label="Close preview"
                onClick={() => setShowInlinePreview(false)}
                className="rounded-xl border border-stone-200 bg-stone-50 p-2 text-stone-600 hover:bg-stone-100"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mx-auto aspect-[9/16] max-h-[54vh] w-auto max-w-[260px] overflow-hidden rounded-2xl border border-amber-300 bg-[#0b0705] shadow-lg">
              <video
                src={latestClip.objectUrl}
                controls
                autoPlay
                playsInline
                className="h-full w-full object-contain"
              />
            </div>

            <div className="mt-4 grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => {
                  setShowInlinePreview(false)
                  onOpenVideoStudio()
                }}
                className="flex items-center justify-center gap-1.5 rounded-xl border border-stone-200 bg-stone-50 py-2.5 text-xs font-bold text-stone-800 hover:bg-stone-100"
              >
                <Film className="h-3.5 w-3.5" />
                Video Studio
              </button>
              <button
                type="button"
                onClick={async () => {
                  const res = await shareClipDirectlyToApp(latestClip, settings)
                  setShareFeedback(res.message)
                }}
                className="btn-gold flex items-center justify-center gap-1.5 rounded-xl py-2.5 text-xs uppercase"
              >
                <Share2 className="h-3.5 w-3.5" />
                Share to Apps
              </button>
            </div>

            {shareFeedback && (
              <p className="mt-2.5 rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-[11px] text-amber-900">
                {shareFeedback}
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
