import { useFrame } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { GAMES } from '../../../data/games'
import { createWheelTexture } from '../../../utils/canvasTextures'
import type { GameSceneProps } from '../../../utils/timeline'
import { StudioLighting } from '../StudioLighting'
import { computeWheelAngle, usePegTick } from './wheelMath'

const COLOR_WHEEL_GAME = GAMES.find((g) => g.id === 'color-wheel')!

export function ColorWheel3D({
  targetResult,
  progress,
  phase,
  isPlaying,
  onWheelTick,
}: GameSceneProps) {
  const wheelRef = useRef<THREE.Group>(null)
  const pointerRef = useRef<THREE.Group>(null)
  const checkPegTick = usePegTick(onWheelTick)

  const wheelTexture = useMemo(() => createWheelTexture(COLOR_WHEEL_GAME.options, 'color'), [])
  useEffect(() => () => wheelTexture.dispose(), [wheelTexture])

  const targetIndex = Math.max(
    0,
    COLOR_WHEEL_GAME.options.findIndex((o) => o.value === targetResult),
  )

  useFrame(() => {
    const { angle, wedgeIndex } = computeWheelAngle(
      progress,
      targetIndex,
      COLOR_WHEEL_GAME.options.length,
      11,
    )
    checkPegTick(wedgeIndex, progress, isPlaying)

    if (wheelRef.current) {
      wheelRef.current.rotation.z = angle
    }
    if (pointerRef.current) {
      if (isPlaying && progress >= 0.2 && progress < 0.8) {
        pointerRef.current.rotation.z = Math.sin(progress * 150) * (progress < 0.6 ? 0.22 : 0.1)
      } else {
        pointerRef.current.rotation.z = 0
      }
    }
  })

  const pegCount = COLOR_WHEEL_GAME.options.length

  return (
    <>
      <StudioLighting phase={phase} progress={progress} baseCameraPos={[0, 1.5, 6.2]} lookAtPos={[0, 1.15, 0]} />

      {/* Pedestal Stand */}
      <group position={[0, -0.8, -0.25]}>
        <mesh position={[0, 0.15, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[1.35, 1.65, 0.3, 48]} />
          <meshStandardMaterial color="#6b2d16" metalness={0.22} roughness={0.3} />
        </mesh>
        <mesh position={[0, 1.25, 0]} castShadow>
          <cylinderGeometry args={[0.18, 0.26, 2.2, 24]} />
          <meshStandardMaterial color="#d97706" metalness={0.88} roughness={0.2} />
        </mesh>
      </group>

      {/* Upright 3D Color Wheel */}
      <group position={[0, 1.22, 0]}>
        <group ref={wheelRef}>
          {/* Heavy mahogany & brass backing */}
          <mesh rotation={[Math.PI / 2, 0, 0]} castShadow receiveShadow>
            <cylinderGeometry args={[2.12, 2.12, 0.22, 64]} />
            <meshStandardMaterial color="#78350f" metalness={0.35} roughness={0.26} />
          </mesh>

          {/* Outer gold bezel torus */}
          <mesh position={[0, 0, 0.08]} castShadow>
            <torusGeometry args={[2.06, 0.09, 20, 64]} />
            <meshStandardMaterial color="#d4af37" metalness={0.94} roughness={0.18} />
          </mesh>

          {/* Front color wheel face */}
          <mesh position={[0, 0, 0.12]}>
            <circleGeometry args={[2.02, 64]} />
            <meshStandardMaterial map={wheelTexture} metalness={0.28} roughness={0.25} />
          </mesh>

          {/* Rim pegs */}
          {Array.from({ length: pegCount }, (_, i) => {
            const a = (i / pegCount) * Math.PI * 2 + Math.PI / pegCount
            return (
              <mesh
                key={i}
                position={[Math.sin(a) * 1.94, Math.cos(a) * 1.94, 0.18]}
                rotation={[Math.PI / 2, 0, 0]}
                castShadow
              >
                <cylinderGeometry args={[0.045, 0.045, 0.14, 16]} />
                <meshStandardMaterial color="#fff3c4" metalness={0.95} roughness={0.12} />
              </mesh>
            )
          })}

          {/* Center hub */}
          <mesh position={[0, 0, 0.18]} rotation={[Math.PI / 2, 0, 0]} castShadow>
            <cylinderGeometry args={[0.38, 0.42, 0.16, 36]} />
            <meshStandardMaterial color="#d4af37" metalness={0.95} roughness={0.15} />
          </mesh>
        </group>

        {/* Fixed 12 o'clock spring pointer */}
        <group ref={pointerRef} position={[0, 2.22, 0.24]}>
          <mesh castShadow>
            <cylinderGeometry args={[0.14, 0.14, 0.12, 24]} />
            <meshStandardMaterial color="#1e293b" metalness={0.85} roughness={0.22} />
          </mesh>
          <mesh position={[0, -0.26, 0]} rotation={[0, 0, Math.PI]} castShadow>
            <coneGeometry args={[0.16, 0.48, 24]} />
            <meshStandardMaterial
              color="#ffe58f"
              metalness={0.96}
              roughness={0.12}
              emissive="#d4af37"
              emissiveIntensity={phase === 'reveal' ? 0.45 : 0.18}
            />
          </mesh>
        </group>
      </group>
    </>
  )
}
