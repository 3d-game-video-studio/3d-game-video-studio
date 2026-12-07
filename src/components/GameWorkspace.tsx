import {
  ArrowLeft,
  Clock,
  Download,
  Lock,
  Music,
  Pause,
  Play,
  PlaySquare,
  RotateCcw,
  Share2,
  Sliders,
  Sparkles,
  Type,
  Video,
  Volume2,
  VolumeX,
} from 'lucide-react'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { GAMES } from '../data/games'
import type {
  AudioMode,
  GameConfig,
  GameDefinition,
  GameId,
  RecordedVideoAsset,
  StudioSettings,
  TimelinePhase,
} from '../types/studio'
import { audioEngine } from '../utils/audioEngine'
import { resolveGameOutcome } from '../utils/gameLogic'
import { downloadRecordedClip } from '../utils/shareVideo'
import { getPhaseFromProgress, getSpinMotionSpeed } from '../utils/timeline'
import { studioVideoRecorder, type RecorderFrameState } from '../utils/videoRecorder'
import { GameAdminControls } from './GameAdminControls'
import { ShareInstagramModal } from './ShareInstagramModal'
import { GameSceneCanvas } from './three/GameSceneCanvas'

interface GameWorkspaceProps {
  game: GameDefinition
  config: GameConfig
  settings: StudioSettings
  latestClip: RecordedVideoAsset | null
  onBack: () => void
  onSwitchGame: (gameId: GameId) => void
  onUpdateConfig: (patch: Partial<GameConfig>) => void
  onUpdateSettings: (patch: Partial<StudioSettings>) => void
  onClipCreated: (clip: RecordedVideoAsset) => void
  onOpenPreview: () => void
}

const DURATION_PRESETS = [45, 50, 55, 60]

function getPhaseLabel(phase: TimelinePhase): string {
  switch (phase) {
    case 'idle':
      return 'Ready • Configure & Start'
    case 'intro':
      return 'Intro Hook'
    case 'setup':
      return 'Challenge Countdown'
    case 'action':
      return '3D Physics Action'
    case 'thinking':
      return 'Viewer Thinking Time'
    case 'reveal':
      return 'Answer Reveal'
    case 'ending':
      return 'Outro CTA'
  }
}

export function GameWorkspace({
  game,
  config,
  settings,
  latestClip,
  onBack,
  onSwitchGame,
  onUpdateConfig,
  onUpdateSettings,
  onClipCreated,
  onOpenPreview,
}: GameWorkspaceProps) {
  const [isPlaying, setIsPlaying] = useState(false)
  const [isPaused, setIsPaused] = useState(false)
  const [isRecording, setIsRecording] = useState(false)
  const [isLocked, setIsLocked] = useState(false)
  const [progress, setProgress] = useState(0)
  const [elapsedSec, setElapsedSec] = useState(0)
  const [phase, setPhase] = useState<TimelinePhase>('idle')
  const [roundSeed, setRoundSeed] = useState(1)
  const [recordError, setRecordError] = useState('')
  const [recordingStatus, setRecordingStatus] = useState('Idle • Choose Time & Count below, then press Start & Create Video')
  const [showShareModal, setShowShareModal] = useState(false)
  const [showOverlayEditor, setShowOverlayEditor] = useState(false)

  const webglCanvasRef = useRef<HTMLCanvasElement | null>(null)
  const rafRef = useRef<number | null>(null)
  const activeElapsedMsRef = useRef<number>(0)
  const lastFrameNowRef = useRef<number>(0)
  const isPausedRef = useRef<boolean>(false)
  const revealPlayedRef = useRef<boolean>(false)

  const { answerLabel: resolvedAnswerLabel, questionLabel: resolvedQuestionLabel } = useMemo(
    () => resolveGameOutcome(game.id, config, roundSeed),
    [game.id, config, roundSeed],
  )

  const frameStateRef = useRef<RecorderFrameState>({
    game,
    config,
    resultLabel: resolvedAnswerLabel,
    questionLabel: resolvedQuestionLabel,
    phase: 'idle',
    progress: 0,
    elapsedSec: 0,
    totalDurationSec: settings.videoDurationSec,
    settings,
  })

  useEffect(() => {
    frameStateRef.current = {
      game,
      config,
      resultLabel: resolvedAnswerLabel,
      questionLabel: resolvedQuestionLabel,
      phase,
      progress,
      elapsedSec,
      totalDurationSec: settings.videoDurationSec,
      settings,
    }
  }, [game, config, resolvedAnswerLabel, resolvedQuestionLabel, phase, progress, elapsedSec, settings])

  useEffect(() => {
    audioEngine.syncSettings(settings)
  }, [settings])

  useEffect(() => {
    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current)
      studioVideoRecorder.abort()
      audioEngine.stopSpinSound()
      audioEngine.stopMusic()
    }
  }, [])

  const triggerPhaseAudio = useCallback(
    (nextPhase: TimelinePhase, prevPhase: TimelinePhase) => {
      if (nextPhase === prevPhase) return

      if (nextPhase === 'action') {
        if (game.sfxProfile === 'wheel') audioEngine.startSpinSound()
      }

      if (nextPhase === 'thinking') {
        audioEngine.stopSpinSound()
        audioEngine.playSuspensePulse()
      }

      if (nextPhase === 'reveal' && !revealPlayedRef.current) {
        revealPlayedRef.current = true
        if (config.revealAnswer) {
          audioEngine.playRevealFanfare()
        }
      }
    },
    [game.sfxProfile, config.revealAnswer],
  )

  const handleReset = useCallback(() => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current)
      rafRef.current = null
    }
    studioVideoRecorder.abort()
    audioEngine.stopSpinSound()
    audioEngine.stopMusic()
    isPausedRef.current = false
    setIsPlaying(false)
    setIsPaused(false)
    setIsRecording(false)
    setIsLocked(false)
    setProgress(0)
    setElapsedSec(0)
    setPhase('idle')
    setRecordError('')
    setRecordingStatus('Reset complete — Configure settings and press Start')
  }, [])

  const handleTogglePause = () => {
    if (!isPlaying) return
    const nextPaused = !isPausedRef.current
    isPausedRef.current = nextPaused
    setIsPaused(nextPaused)
    if (nextPaused) {
      audioEngine.stopSpinSound()
      audioEngine.stopMusic()
      if (isRecording) studioVideoRecorder.pause()
      setRecordingStatus('Paused — Press Resume to continue')
    } else {
      lastFrameNowRef.current = performance.now()
      if (settings.audioMode === 'music-and-sfx') audioEngine.startMusic(settings)
      if (phase === 'action' && game.sfxProfile === 'wheel') audioEngine.startSpinSound()
      if (isRecording) studioVideoRecorder.resume()
      setRecordingStatus(isRecording ? `Recording ${settings.videoQuality} Reel...` : 'Playing Preview...')
    }
  }

  const startRound = (recordVideo: boolean) => {
    if (isPlaying) return
    setRecordError('')
    revealPlayedRef.current = false
    isPausedRef.current = false
    setIsPaused(false)
    const nextSeed = (Date.now() % 100000) + Math.floor(Math.random() * 500)
    setRoundSeed(nextSeed)

    const durationSec = settings.videoDurationSec
    setIsPlaying(true)
    setIsLocked(true)
    setProgress(0)
    setElapsedSec(0)
    setPhase('intro')

    if (settings.audioMode === 'music-and-sfx') {
      audioEngine.startMusic(settings)
    } else {
      audioEngine.stopMusic()
    }

    if (recordVideo) {
      const started = studioVideoRecorder.start(
        () => webglCanvasRef.current,
        () => frameStateRef.current,
        (asset) => {
          setIsRecording(false)
          setRecordingStatus(
            `Recorded ${asset.durationSec}s ${asset.width}×${asset.height} (${asset.fileExtension.toUpperCase()}) • Saved in My Videos`,
          )
          onClipCreated(asset)
        },
        (errMsg) => {
          setIsRecording(false)
          setRecordError(errMsg)
          setRecordingStatus('Recording error — preview continued')
        },
      )
      setIsRecording(started)
      if (started) {
        setRecordingStatus(
          `Recording 9:16 ${settings.videoQuality} (${durationSec}s @ ${settings.fps} FPS)...`,
        )
      }
    } else {
      setRecordingStatus(`Live 3D Preview (${durationSec}s timeline)`)
    }

    activeElapsedMsRef.current = 0
    lastFrameNowRef.current = performance.now()
    let prevPhase: TimelinePhase = 'idle'
    triggerPhaseAudio('intro', prevPhase)
    prevPhase = 'intro'

    const tick = (now: number) => {
      if (!isPausedRef.current) {
        activeElapsedMsRef.current += now - lastFrameNowRef.current
      }
      lastFrameNowRef.current = now

      const elapsed = activeElapsedMsRef.current / 1000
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

      if (nextPhase === 'action' && game.sfxProfile === 'wheel') {
        audioEngine.updateSpinSound(getSpinMotionSpeed(p, 0.14, 0.72))
      }

      if (nextPhase !== prevPhase) {
        triggerPhaseAudio(nextPhase, prevPhase)
        prevPhase = nextPhase
      }

      if (p < 1) {
        rafRef.current = window.requestAnimationFrame(tick)
      } else {
        rafRef.current = null
        audioEngine.stopSpinSound()
        audioEngine.stopMusic()
        setIsPlaying(false)
        setIsPaused(false)
        setIsLocked(false)
        if (recordVideo) {
          studioVideoRecorder.stop()
        } else {
          setRecordingStatus('Preview finished — Press Record Reel when ready to export MP4')
        }
      }
    }

    rafRef.current = window.requestAnimationFrame(tick)
  }

  const handleCue = useCallback(
    (cue: 'shuffle' | 'bounce' | 'rattle' | 'pop' | 'flip' | 'finish') => {
      if (isPausedRef.current) return
      if (cue === 'shuffle') audioEngine.playCupShuffle()
      else if (cue === 'bounce') audioEngine.playDiceBounce(0.75)
      else if (cue === 'rattle') audioEngine.playLotteryRattle()
      else if (cue === 'pop') audioEngine.playLotteryPop()
      else if (cue === 'flip') audioEngine.playCardFlip()
      else if (cue === 'finish') audioEngine.playRevealFanfare()
    },
    [],
  )

  const handleWheelTick = useCallback((pitch?: number) => {
    if (!isPausedRef.current) audioEngine.playWheelTick(pitch)
  }, [])

  const clipMatchesCurrent = latestClip?.gameId === game.id
  const ov = settings.overlays
  const displayTitle = (ov.customTitle.trim() || game.title).toUpperCase()

  return (
    <div className="space-y-5">
      {/* Top Bar */}
      <div className="glass-panel flex flex-wrap items-center justify-between gap-3 rounded-2xl px-4 py-3">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onBack}
            className="flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs font-semibold text-slate-200 transition hover:border-amber-400/50 hover:text-amber-200"
          >
            <ArrowLeft className="h-4 w-4" />
            All Games
          </button>
          <div>
            <p className="text-[10px] font-bold tracking-widest text-amber-400 uppercase">
              Game #{game.number} • {game.badge}
            </p>
            <h1 className="font-display text-lg font-bold text-white sm:text-xl">{game.title}</h1>
          </div>
        </div>

        <select
          aria-label="Switch active 3D game"
          value={game.id}
          disabled={isPlaying}
          onChange={(e) => {
            handleReset()
            onSwitchGame(e.target.value as GameId)
          }}
          className="rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-xs font-semibold text-amber-200 outline-none focus:border-amber-400"
        >
          {GAMES.map((g) => (
            <option key={g.id} value={g.id}>
              #{g.number} {g.title}
            </option>
          ))}
        </select>
      </div>

      {/* Vertical Flow: Top 9:16 Game -> Time -> Count -> Start & Create Video -> Share */}
      <div className="mx-auto max-w-2xl space-y-5">
        {/* Step 1 Top: True 9:16 Portrait Reels Stage */}
        <div className="glass-panel rounded-3xl p-4 sm:p-5">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-400/40 bg-amber-500/12 px-2.5 py-0.5 text-[10px] font-bold tracking-wider text-amber-300 uppercase">
                <Sparkles className="h-3 w-3" />
                9:16 Stage
              </span>
              <span className="text-xs font-semibold text-slate-300">{getPhaseLabel(phase)}</span>
            </div>
            <span className="font-mono text-xs font-semibold text-amber-300">
              {elapsedSec.toFixed(1)}s / {settings.videoDurationSec}s
            </span>
          </div>

          <div className="relative mx-auto aspect-[9/16] w-full max-w-[360px] overflow-hidden rounded-3xl border border-amber-400/35 bg-[#110d0a] shadow-2xl sm:max-w-[390px]">
            {/* Full-Bleed Real-Camera 3D Studio Shot */}
            <div className="absolute inset-0">
              <GameSceneCanvas
                gameId={game.id}
                stageBgCenter={game.stageBgCenter}
                config={config}
                progress={progress}
                phase={phase}
                isPlaying={isPlaying && !isPaused}
                totalDurationSec={settings.videoDurationSec}
                roundSeed={roundSeed}
                resolvedAnswerLabel={resolvedAnswerLabel}
                resolvedQuestionLabel={resolvedQuestionLabel}
                onCanvasReady={(canvas) => {
                  webglCanvasRef.current = canvas
                }}
                onWheelTick={handleWheelTick}
                onCue={handleCue}
              />
            </div>

            {/* Subtle Top & Bottom Cinematic Vignette for Crisp Typography */}
            <div className="pointer-events-none absolute inset-x-0 top-0 z-10 h-32 bg-gradient-to-b from-black/70 via-black/25 to-transparent" />
            <div className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-32 bg-gradient-to-t from-black/75 via-black/30 to-transparent" />

            {/* Top Safe-Zone Title */}
            <div className="pointer-events-none absolute inset-x-4 top-7 z-20 text-center">
              <h2 className="font-display text-sm font-extrabold tracking-wider text-amber-200 uppercase drop-shadow-[0_2px_10px_rgba(0,0,0,0.8)] sm:text-base">
                {displayTitle}
              </h2>
            </div>

            {/* Phase Overlays */}
            {phase === 'intro' && ov.openingText.trim() && (
              <div className="pointer-events-none absolute inset-x-4 top-16 z-20 text-center">
                <p className="text-sm font-black tracking-wide text-white uppercase drop-shadow-[0_4px_14px_rgba(0,0,0,0.9)] sm:text-base">
                  {ov.openingText}
                </p>
              </div>
            )}

            {phase === 'setup' && (() => {
              const rawCd = ((progress - 0.08) / 0.06) * 4
              const cdIdx = Math.min(3, Math.max(0, Math.floor(rawCd)))
              const cdBeat = rawCd - cdIdx
              const zoomScale = 1.4 - Math.min(1, cdBeat) * 0.4
              return (
                <>
                  {ov.challengeText.trim() && (
                    <div className="pointer-events-none absolute inset-x-4 top-16 z-20 text-center">
                      <p className="text-xs font-extrabold tracking-wider text-amber-200 uppercase">
                        {ov.challengeText}
                      </p>
                    </div>
                  )}
                  <div className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center">
                    <span
                      style={{ transform: `scale(${zoomScale.toFixed(3)})` }}
                      className={`font-display text-7xl font-black drop-shadow-[0_6px_26px_rgba(0,0,0,0.9)] ${
                        cdIdx === 3 ? 'text-amber-300' : 'text-white'
                      }`}
                    >
                      {['3', '2', '1', 'GO!'][cdIdx]}
                    </span>
                  </div>
                </>
              )
            })()}

            {phase === 'thinking' && (
              <div className="pointer-events-none absolute inset-x-4 top-14 z-20 text-center">
                <div className="rounded-2xl border border-amber-400/50 bg-black/65 px-3 py-2 backdrop-blur-sm">
                  <p className="text-xs font-extrabold text-white uppercase">
                    {ov.questionText.trim() || resolvedQuestionLabel}
                  </p>
                  <p className="mt-0.5 text-[10px] font-bold text-amber-300 uppercase">
                    {ov.engagementText}
                  </p>
                </div>
              </div>
            )}

            {phase === 'reveal' && config.revealAnswer && (
              <div className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center px-4 text-center">
                <div className="rounded-3xl bg-black/45 px-5 py-3 backdrop-blur-xs">
                  <p className="text-[10px] font-bold tracking-[0.28em] text-amber-300 uppercase">
                    Final Answer
                  </p>
                  <p className="font-display mt-1 text-4xl font-black text-white uppercase drop-shadow-[0_6px_26px_rgba(0,0,0,0.95)] sm:text-5xl">
                    {resolvedAnswerLabel}
                  </p>
                </div>
              </div>
            )}

            {phase === 'ending' && config.revealAnswer && (
              <div className="pointer-events-none absolute inset-x-4 top-14 z-20 text-center">
                <p className="text-[10px] font-bold tracking-[0.24em] text-amber-300 uppercase">
                  Winner
                </p>
                <p className="font-display text-2xl font-black text-white uppercase drop-shadow-[0_4px_16px_rgba(0,0,0,0.9)]">
                  {resolvedAnswerLabel}
                </p>
              </div>
            )}

            {/* Bottom Safe-Zone Banner */}
            <div className="pointer-events-none absolute inset-x-3 bottom-3 z-20 text-center">
              <div className="rounded-2xl border border-amber-400/45 bg-slate-950/65 px-3 py-2.5 backdrop-blur-sm">
                <p className="text-[11px] font-bold text-amber-200 uppercase">
                  {phase === 'ending'
                    ? ov.endingText
                    : ov.questionText.trim() || resolvedQuestionLabel}
                </p>
                <p className="mt-0.5 text-[10px] font-semibold text-slate-200 uppercase">
                  {ov.engagementText}
                </p>
              </div>
            </div>
          </div>

          {/* Timeline Scrubber Bar */}
          <div className="mt-3 px-1">
            <div className="h-2 w-full overflow-hidden rounded-full bg-slate-800">
              <div
                className="h-full rounded-full bg-gradient-to-r from-amber-300 via-amber-500 to-orange-500 transition-[width] duration-75"
                style={{ width: `${Math.round(progress * 100)}%` }}
              />
            </div>
            <div className="mt-1.5 flex justify-between text-[9px] font-bold tracking-wider text-slate-400 uppercase">
              <span>Intro</span>
              <span>Setup</span>
              <span>Action</span>
              <span>Thinking</span>
              <span>Reveal</span>
              <span>Outro</span>
            </div>
          </div>
        </div>

        {/* Step 2 Below Game: Time Selector */}
        <section className="glass-panel rounded-3xl p-4 sm:p-5">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-display flex items-center gap-2 text-sm font-bold tracking-wider text-amber-300 uppercase">
              <Clock className="h-4 w-4" />
              1. Time (Reel Duration)
            </h2>
            <span className="rounded-full border border-amber-400/40 bg-amber-500/15 px-2.5 py-0.5 text-xs font-bold text-amber-200">
              {settings.videoDurationSec}s @ {settings.fps} FPS
            </span>
          </div>

          <div className="mt-3 grid grid-cols-4 gap-2">
            {DURATION_PRESETS.map((sec) => (
              <button
                key={sec}
                type="button"
                disabled={isPlaying}
                onClick={() => onUpdateSettings({ videoDurationSec: sec })}
                className={`rounded-xl border py-2.5 text-xs font-extrabold transition ${
                  settings.videoDurationSec === sec
                    ? 'border-amber-400 bg-amber-400/22 text-amber-200'
                    : 'border-slate-800 bg-slate-900 text-slate-300 hover:border-slate-700'
                }`}
              >
                {sec}s
              </button>
            ))}
          </div>

          <div className="mt-3 flex items-center gap-3">
            <span className="text-[11px] font-medium text-slate-400">Custom (15s–120s):</span>
            <input
              type="range"
              aria-label="Custom duration slider"
              min={15}
              max={120}
              step={5}
              disabled={isPlaying}
              value={settings.videoDurationSec}
              onChange={(e) => onUpdateSettings({ videoDurationSec: Number(e.target.value) })}
              className="flex-1 accent-amber-400"
            />
          </div>

          <div className="mt-4 grid grid-cols-3 gap-2 border-t border-slate-800/80 pt-3">
            {(
              [
                { id: 'sfx-only', label: 'Realistic SFX', icon: <Volume2 className="h-3.5 w-3.5" /> },
                { id: 'music-and-sfx', label: 'Music + SFX', icon: <Music className="h-3.5 w-3.5" /> },
                { id: 'muted', label: 'Muted', icon: <VolumeX className="h-3.5 w-3.5" /> },
              ] as Array<{ id: AudioMode; label: string; icon: React.ReactNode }>
            ).map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() =>
                  onUpdateSettings({
                    audioMode: m.id,
                    sfxEnabled: m.id !== 'muted',
                    musicEnabled: m.id === 'music-and-sfx',
                  })
                }
                className={`flex items-center justify-center gap-1.5 rounded-xl border py-2 text-[11px] font-bold ${
                  settings.audioMode === m.id
                    ? 'border-amber-400 bg-amber-400/20 text-amber-200'
                    : 'border-slate-800 bg-slate-900 text-slate-300'
                }`}
              >
                {m.icon}
                {m.label}
              </button>
            ))}
          </div>
        </section>

        {/* Step 3 Below Time: Count & Game Options */}
        <section className="glass-panel rounded-3xl p-4 sm:p-5">
          <div className="mb-3 flex items-center justify-between gap-2">
            <h2 className="font-display flex items-center gap-2 text-sm font-bold tracking-wider text-amber-300 uppercase">
              <Sliders className="h-4 w-4" />
              2. Count &amp; Game Setup
            </h2>
            <button
              type="button"
              onClick={() => setShowOverlayEditor((prev) => !prev)}
              className="flex items-center gap-1 rounded-xl border border-slate-700 bg-slate-900 px-2.5 py-1 text-[11px] font-semibold text-slate-300 hover:border-amber-400/50 hover:text-amber-200"
            >
              <Type className="h-3.5 w-3.5" />
              {showOverlayEditor ? 'Hide Text Overlays' : 'Edit Text Overlays'}
            </button>
          </div>

          <GameAdminControls
            gameId={game.id}
            config={config}
            isLocked={isLocked}
            onUpdateConfig={onUpdateConfig}
          />

          {showOverlayEditor && (
            <div className="mt-4 space-y-2.5 border-t border-slate-800 pt-4">
              {[
                { key: 'customTitle', label: 'Custom Header Title (leave blank for Game Name)', placeholder: game.title },
                { key: 'openingText', label: 'Opening Hook', placeholder: 'CAN YOU FIND THE BALL?' },
                { key: 'challengeText', label: 'Challenge Prompt', placeholder: 'FOCUS CAREFULLY!' },
                { key: 'questionText', label: 'Viewer Question', placeholder: 'WHICH NUMBER WILL WIN?' },
                { key: 'engagementText', label: 'Engagement CTA', placeholder: 'COMMENT YOUR ANSWER!' },
                { key: 'endingText', label: 'Ending Outro', placeholder: 'HOW MANY DID YOU GET RIGHT?' },
              ].map((f) => (
                <div key={f.key}>
                  <label className="mb-1 block text-[11px] font-semibold text-slate-400">
                    {f.label}
                  </label>
                  <input
                    type="text"
                    value={ov[f.key as keyof typeof ov]}
                    placeholder={f.placeholder}
                    onChange={(e) =>
                      onUpdateSettings({
                        overlays: { ...ov, [f.key]: e.target.value },
                      })
                    }
                    className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs font-medium text-white outline-none focus:border-amber-400"
                  />
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Step 4 Below Count: Start & Create Video + Share Button */}
        <section className="glass-panel rounded-3xl p-4 sm:p-5">
          <div className="mb-3 flex items-center justify-between gap-2">
            <h2 className="font-display text-sm font-bold tracking-wider text-amber-300 uppercase">
              3. Start &amp; Create Video
            </h2>
            {isLocked && (
              <span className="inline-flex items-center gap-1 rounded-full border border-amber-400/40 bg-amber-500/15 px-2.5 py-0.5 text-[10px] font-bold text-amber-200">
                <Lock className="h-3 w-3" />
                Target: {resolvedAnswerLabel}
              </span>
            )}
          </div>

          <div className="flex flex-col gap-2.5 sm:flex-row">
            <button
              type="button"
              disabled={isPlaying}
              onClick={() => startRound(true)}
              className="btn-gold flex flex-1 items-center justify-center gap-2 rounded-xl px-5 py-3.5 text-xs tracking-wider uppercase"
            >
              <Video className="h-4 w-4" />
              {isRecording
                ? 'Creating MP4 Video...'
                : `Start & Create Video (${settings.videoDurationSec}s)`}
            </button>
            {!isPlaying ? (
              <button
                type="button"
                onClick={() => startRound(false)}
                className="flex items-center justify-center gap-2 rounded-xl border border-slate-700 bg-slate-900 px-4 py-3 text-xs font-bold text-slate-100 transition hover:border-amber-400/50 hover:text-amber-200"
              >
                <Play className="h-4 w-4 text-amber-300" />
                Preview
              </button>
            ) : (
              <button
                type="button"
                onClick={handleTogglePause}
                className="flex items-center justify-center gap-2 rounded-xl border border-amber-400/50 bg-amber-500/15 px-4 py-3 text-xs font-bold text-amber-200"
              >
                {isPaused ? <Play className="h-4 w-4" /> : <Pause className="h-4 w-4" />}
                {isPaused ? 'Resume' : 'Pause'}
              </button>
            )}
            <button
              type="button"
              onClick={handleReset}
              className="flex items-center justify-center gap-1.5 rounded-xl border border-slate-700 bg-slate-900 px-4 py-3 text-xs font-bold text-slate-300 transition hover:border-rose-400/50 hover:text-rose-200"
            >
              <RotateCcw className="h-4 w-4" />
              Restart
            </button>
          </div>

          <div className="mt-3 rounded-xl border border-slate-800 bg-slate-950/75 px-3.5 py-2.5 text-xs">
            <p className="font-medium text-slate-200">{recordingStatus}</p>
            {recordError && <p className="mt-1 text-rose-400">{recordError}</p>}
          </div>

          {/* After Recording Completes -> Share Button + Preview + Export */}
          {clipMatchesCurrent && latestClip && (
            <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-3">
              <button
                type="button"
                onClick={() => setShowShareModal(true)}
                className="btn-gold flex items-center justify-center gap-2 rounded-xl px-4 py-3 text-xs tracking-wider uppercase"
              >
                <Share2 className="h-4 w-4" />
                Share to Instagram
              </button>
              <button
                type="button"
                onClick={onOpenPreview}
                className="flex items-center justify-center gap-1.5 rounded-xl border border-amber-400/50 bg-amber-500/15 px-3 py-3 text-xs font-bold text-amber-200 hover:bg-amber-500/25"
              >
                <PlaySquare className="h-4 w-4" />
                Video Preview
              </button>
              <button
                type="button"
                onClick={() => downloadRecordedClip(latestClip)}
                className="flex items-center justify-center gap-1.5 rounded-xl border border-emerald-400/50 bg-emerald-500/15 px-3 py-3 text-xs font-bold text-emerald-200 hover:bg-emerald-500/25"
              >
                <Download className="h-4 w-4" />
                Export .{latestClip.fileExtension.toUpperCase()}
              </button>
            </div>
          )}
        </section>
      </div>

      {showShareModal && latestClip && (
        <ShareInstagramModal
          clip={latestClip}
          settings={settings}
          onUpdateSettings={onUpdateSettings}
          onClose={() => setShowShareModal(false)}
        />
      )}
    </div>
  )
}
