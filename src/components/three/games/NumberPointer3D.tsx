import { useFrame } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { GAMES } from '../../../data/games'
import { createNumberBoardTexture } from '../../../utils/canvasTextures'
import type { GameSceneProps } from '../../../utils/timeline'
import { StudioLighting } from '../StudioLighting'
import { computeWheelAngle, usePegTick } from './wheelMath'

const POINTER_GAME = GAMES.find((g) => g.id === 'number-pointer')!

export function NumberPointer3D({
  targetResult,
  progress,
  phase,
  isPlaying,
  onWheelTick,
}: GameSceneProps) {
  const pointerGroupRef = useRef<THREE.Group>(null)
  const checkPegTick = usePegTick(onWheelTick)

  const boardTexture = useMemo(
    () => createNumberBoardTexture(POINTER_GAME.options.length),
    [],
  )
  useEffect(() => () => boardTexture.dispose(), [boardTexture])

  const targetIndex = Math.max(
    0,
    POINTER_GAME.options.findIndex((o) => o.value === targetResult),
  )

  useFrame(() => {
    const { angle, wedgeIndex } = computeWheelAngle(
      progress,
      targetIndex,
      POINTER_GAME.options.length,
      11,
    )
    checkPegTick(wedgeIndex, progress, isPlaying)

    // Pointer starts pointing to -Z (number 1) and sweeps clockwise (-Y) to targetIndex
    if (pointerGroupRef.current) {
      pointerGroupRef.current.rotation.y = -angle
    }
  })

  return (
    <>
      <StudioLighting phase={phase} progress={progress} baseCameraPos={[0, 4.9, 4.9]} lookAtPos={[0, 0.1, 0]} />

      {/* Circular Number Board */}
      <group position={[0, 0, 0]}>
        <mesh position={[0, -0.22, 0]} receiveShadow castShadow>
          <cylinderGeometry args={[2.9, 3.1, 0.4, 64]} />
          <meshStandardMaterial color="#10131b" metalness={0.75} roughness={0.25} />
        </mesh>
        <mesh position={[0, 0.02, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[2.76, 0.1, 18, 64]} />
          <meshStandardMaterial color="#d4af37" metalness={0.95} roughness={0.16} />
        </mesh>

        {/* Top Dial Face (1 at -Z, clockwise) */}
        <mesh position={[0, 0.01, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <circleGeometry args={[2.7, 64]} />
          <meshStandardMaterial map={boardTexture} metalness={0.35} roughness={0.32} />
        </mesh>

        {/* Central Rotating Sculpted Metallic Pointer */}
        <group ref={pointerGroupRef} position={[0, 0.22, 0]}>
          {/* Hub */}
          <mesh castShadow>
            <cylinderGeometry args={[0.38, 0.45, 0.24, 32]} />
            <meshStandardMaterial color="#d4af37" metalness={0.95} roughness={0.15} />
          </mesh>
          <mesh position={[0, 0.18, 0]} castShadow>
            <sphereGeometry args={[0.16, 20, 20]} />
            <meshStandardMaterial color="#fff3c4" metalness={0.96} roughness={0.12} />
          </mesh>

          {/* Pointer shaft toward -Z */}
          <mesh position={[0, 0.02, -0.95]} castShadow>
            <boxGeometry args={[0.14, 0.08, 1.55]} />
            <meshStandardMaterial color="#f5d77a" metalness={0.95} roughness={0.16} />
          </mesh>

          {/* Sharp Arrowhead pointing at -Z */}
          <mesh position={[0, 0.02, -1.85]} rotation={[-Math.PI / 2, 0, 0]} castShadow>
            <coneGeometry args={[0.24, 0.56, 20]} />
            <meshStandardMaterial
              color="#ffe58f"
              metalness={0.96}
              roughness={0.12}
              emissive="#d4af37"
              emissiveIntensity={phase === 'reveal' ? 0.5 : 0.2}
            />
          </mesh>

          {/* Counterweight tail toward +Z */}
          <mesh position={[0, 0.02, 0.65]} castShadow>
            <cylinderGeometry args={[0.16, 0.16, 0.1, 20]} />
            <meshStandardMaterial color="#9f1239" metalness={0.78} roughness={0.22} />
          </mesh>
        </group>
      </group>
    </>
  )
}
