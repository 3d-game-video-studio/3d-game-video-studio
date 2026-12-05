import { Canvas } from '@react-three/fiber'
import { Component, Suspense, type ReactNode } from 'react'
import type { GameId, TimelinePhase } from '../../types/studio'
import { BallLotteryMachine3D } from './games/BallLotteryMachine3D'
import { StageBgContext } from './stageContext'
import { ColorDice3D } from './games/ColorDice3D'
import { ColorWheel3D } from './games/ColorWheel3D'
import {
  EightCupChallenge3D,
  FifteenCupChallenge3D,
  SixCupChallenge3D,
  TenCupChallenge3D,
  TwoCupBall3D,
} from './games/CupVariants3D'
import { DiceRoll3D } from './games/DiceRoll3D'
import { FourCupChallenge3D } from './games/FourCupChallenge3D'
import { LuckyNumberWheel3D } from './games/LuckyNumberWheel3D'
import { MysteryWheel3D } from './games/MysteryWheel3D'
import { NumberPointer3D } from './games/NumberPointer3D'
import { NumberRoulette3D } from './games/NumberRoulette3D'
import { ThreeCupBall3D } from './games/ThreeCupBall3D'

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
        <div className="flex h-full w-full flex-col items-center justify-center bg-[#120b07] p-6 text-center">
          <p className="font-display text-lg font-bold text-amber-300">3D Renderer Unavailable</p>
          <p className="mt-2 max-w-md text-xs text-stone-400">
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
  targetResult: string
  progress: number
  phase: TimelinePhase
  isPlaying: boolean
  roundSeed: number
  onCanvasReady: (canvas: HTMLCanvasElement | null) => void
  onWheelTick: (pitchFactor?: number) => void
  onCue: (cue: 'shuffle' | 'bounce' | 'rattle' | 'pop') => void
}

export function GameSceneCanvas({
  gameId,
  stageBgCenter,
  targetResult,
  progress,
  phase,
  isPlaying,
  roundSeed,
  onCanvasReady,
  onWheelTick,
  onCue,
}: GameSceneCanvasProps) {
  const sceneProps = {
    targetResult,
    progress,
    phase,
    isPlaying,
    roundSeed,
    onWheelTick,
    onCue,
  }

  const renderGameScene = () => {
    switch (gameId) {
      case 'number-roulette':
        return <NumberRoulette3D {...sceneProps} />
      case 'color-wheel':
        return <ColorWheel3D {...sceneProps} />
      case 'two-cup-ball':
        return <TwoCupBall3D {...sceneProps} />
      case 'three-cup-ball':
        return <ThreeCupBall3D {...sceneProps} />
      case 'four-cup-challenge':
        return <FourCupChallenge3D {...sceneProps} />
      case 'six-cup-challenge':
        return <SixCupChallenge3D {...sceneProps} />
      case 'eight-cup-challenge':
        return <EightCupChallenge3D {...sceneProps} />
      case 'ten-cup-challenge':
        return <TenCupChallenge3D {...sceneProps} />
      case 'fifteen-cup-challenge':
        return <FifteenCupChallenge3D {...sceneProps} />
      case 'dice-roll':
        return <DiceRoll3D {...sceneProps} />
      case 'lucky-number-wheel':
        return <LuckyNumberWheel3D {...sceneProps} />
      case 'ball-lottery-machine':
        return <BallLotteryMachine3D {...sceneProps} />
      case 'number-pointer':
        return <NumberPointer3D {...sceneProps} />
      case 'color-dice':
        return <ColorDice3D {...sceneProps} />
      case 'mystery-wheel':
        return <MysteryWheel3D {...sceneProps} />
    }
  }

  return (
    <WebGLErrorBoundary>
      <div
        className="relative h-full w-full overflow-hidden rounded-2xl"
        style={{ backgroundColor: stageBgCenter }}
      >
        <Canvas
          shadows
          dpr={[1, 2]}
          camera={{ position: [0, 4.2, 6.4], fov: 42, near: 0.1, far: 60 }}
          gl={{
            preserveDrawingBuffer: true,
            antialias: true,
            powerPreference: 'high-performance',
          }}
          onCreated={({ gl }) => {
            onCanvasReady(gl.domElement)
          }}
        >
          <Suspense fallback={null}>
            <StageBgContext.Provider value={stageBgCenter}>
              {renderGameScene()}
            </StageBgContext.Provider>
          </Suspense>
        </Canvas>
      </div>
    </WebGLErrorBoundary>
  )
}
