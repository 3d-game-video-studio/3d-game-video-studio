import { Canvas } from '@react-three/fiber'
import { Component, Suspense, type ReactNode } from 'react'
import type { GameConfig, GameId, TimelinePhase } from '../../types/studio'
import { ColorSelector3D } from './games/ColorSelector3D'
import { CupBallChallenge3D } from './games/CupBallChallenge3D'
import { FollowTheBall3D } from './games/FollowTheBall3D'
import { LuckyBallMachine3D } from './games/LuckyBallMachine3D'
import { LuckyNumberWheel3D } from './games/LuckyNumberWheel3D'
import { MemoryChallenge3D } from './games/MemoryChallenge3D'
import { RollingBallRace3D } from './games/RollingBallRace3D'
import { StageBgContext } from './stageContext'

interface ErrorBoundaryState {
  hasError: boolean
  message: string
}

class WebGLErrorBoundary extends Component<{ children: ReactNode }, ErrorBoundaryState> {
  public state: ErrorBoundaryState = { hasError: false, message: '' }

  public static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, message: error.message }
  }

  public render() {
    if (this.state.hasError) {
      return (
        <div className="flex h-full w-full flex-col items-center justify-center bg-[#090b10] p-6 text-center">
          <p className="font-display text-lg font-bold text-amber-300">3D Renderer Unavailable</p>
          <p className="mt-2 max-w-md text-xs text-slate-400">
            WebGL could not be initialized on this device ({this.state.message || 'context error'}).
          </p>
        </div>
      )
    }
    return this.props.children
  }
}

interface GameSceneCanvasProps {
  gameId: GameId
  stageBgCenter: string
  config: GameConfig
  progress: number
  phase: TimelinePhase
  actionProgress: number
  isPlaying: boolean
  totalDurationSec: number
  roundSeed: number
  resolvedResultValue: string
  resolvedAnswerLabel: string
  resolvedQuestionLabel: string
  onCanvasReady: (canvas: HTMLCanvasElement | null) => void
  onWheelTick: (pitchFactor?: number) => void
  onCue: (cue: 'shuffle' | 'bounce' | 'rattle' | 'pop' | 'flip' | 'finish' | 'countdown') => void
}

export function GameSceneCanvas({
  gameId,
  stageBgCenter,
  config,
  progress,
  phase,
  actionProgress,
  isPlaying,
  totalDurationSec,
  roundSeed,
  resolvedResultValue,
  resolvedAnswerLabel,
  resolvedQuestionLabel,
  onCanvasReady,
  onWheelTick,
  onCue,
}: GameSceneCanvasProps) {
  const sceneProps = {
    gameId,
    config,
    progress,
    phase,
    actionProgress,
    isPlaying,
    totalDurationSec,
    roundSeed,
    resolvedResultValue,
    resolvedAnswerLabel,
    resolvedQuestionLabel,
    onWheelTick,
    onCue,
  }

  const renderGameScene = () => {
    switch (gameId) {
      case 'cup-ball-challenge':
        return <CupBallChallenge3D {...sceneProps} />
      case 'lucky-number-wheel':
        return <LuckyNumberWheel3D {...sceneProps} />
      case 'rolling-ball-race':
        return <RollingBallRace3D {...sceneProps} />
      case 'lucky-ball-machine':
        return <LuckyBallMachine3D {...sceneProps} />
      case 'color-selector':
        return <ColorSelector3D {...sceneProps} />
      case 'follow-the-ball':
        return <FollowTheBall3D {...sceneProps} />
      case 'memory-challenge':
        return <MemoryChallenge3D {...sceneProps} />
    }
  }

  return (
    <WebGLErrorBoundary>
      <StageBgContext.Provider value={stageBgCenter}>
        <Canvas
          shadows="percentage"
          dpr={[1, 2]}
          camera={{ position: [0, 4.2, 6.4], fov: 40, near: 0.1, far: 120 }}
          gl={{
            preserveDrawingBuffer: true,
            antialias: true,
            powerPreference: 'high-performance',
            toneMappingExposure: 1.08,
          }}
          onCreated={({ gl }) => {
            onCanvasReady(gl.domElement)
          }}
          className="h-full w-full"
        >
          <Suspense fallback={null}>{renderGameScene()}</Suspense>
        </Canvas>
      </StageBgContext.Provider>
    </WebGLErrorBoundary>
  )
}
