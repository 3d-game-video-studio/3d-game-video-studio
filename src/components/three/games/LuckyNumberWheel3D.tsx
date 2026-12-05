import { useFrame } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { GAMES } from '../../../data/games'
import { createWheelTexture } from '../../../utils/canvasTextures'
import type { GameSceneProps } from '../../../utils/timeline'
import { StudioLighting } from '../StudioLighting'
import { computeWheelAngle, usePegTick } from './wheelMath'

const LUCKY_GAME = GAMES.find((g) => g.id === 'lucky-number-wheel')!

export function LuckyNumberWheel3D({
  targetResult,
  progress,
  phase,
  isPlaying,
  onWheelTick,
}: GameSceneProps) {
  const wheelRef = useRef<THREE.Group>(null)
  const pointerRef = useRef<THREE.Group>(null)
  const checkPegTick = usePegTick(onWheelTick)

  const wheelTexture = useMemo(() => createWheelTexture(LUCKY_GAME.options, 'lucky'), [])
  useEffect(() => () => wheelTexture.dispose(), [wheelTexture])

  const targetIndex = Math.max(
    0,
    LUCKY_GAME.options.findIndex((o) => o.value === targetResult),
  )

  useFrame(() => {
    const { angle, wedgeIndex } = computeWheelAngle(
      progress,
      targetIndex,
      LUCKY_GAME.options.length,
      10,
    )
    checkPegTick(wedgeIndex, progress, isPlaying)

    if (wheelRef.current) {
      wheelRef.current.rotation.z = angle
    }
    if (pointerRef.current) {
      pointerRef.current.rotation.z =
        isPlaying && progress >= 0.2 && progress < 0.8
          ? Math.sin(progress * 170) * (progress < 0.6 ? 0.2 : 0.08)
          : 0
    }
  })

  return (
    <>
      <StudioLighting phase={phase} progress={progress} baseCameraPos={[0, 1.4, 6.2]} lookAtPos={[0, 1.2, 0]} />

      {/* Twin golden arch stand */}
      <group position={[0, -0.8, -0.25]}>
        <mesh position={[0, 0.14, 0]} castShadow receiveShadow>
          <boxGeometry args={[2.9, 0.28, 1.3]} />
          <meshStandardMaterial color="#121620" metalness={0.75} roughness={0.25} />
        </mesh>
        {[-1.15, 1.15].map((x, idx) => (
          <mesh key={idx} position={[x, 1.2, 0]} castShadow>
            <cylinderGeometry args={[0.1, 0.13, 2.25, 20]} />
            <meshStandardMaterial color="#c89a24" metalness={0.94} roughness={0.18} />
          </mesh>
        ))}
      </group>

      {/* Wheel */}
      <group position={[0, 1.22, 0]}>
        <group ref={wheelRef}>
          <mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
            <cylinderGeometry args={[2.1, 2.1, 0.2, 64]} />
            <meshStandardMaterial color="#18120c" metalness={0.6} roughness={0.28} />
          </mesh>
          <mesh position={[0, 0, 0.08]}>
            <torusGeometry args={[2.04, 0.09, 18, 64]} />
            <meshStandardMaterial color="#d4af37" metalness={0.95} roughness={0.16} />
          </mesh>
          <mesh position={[0, 0, 0.12]}>
            <circleGeometry args={[1.98, 64]} />
            <meshStandardMaterial map={wheelTexture} metalness={0.32} roughness={0.28} />
          </mesh>
          {/* 10 Spokes & Rim Pegs */}
          {LUCKY_GAME.options.map((_, i) => {
            const a = (i / LUCKY_GAME.options.length) * Math.PI * 2 + Math.PI / LUCKY_GAME.options.length
            return (
              <mesh
                key={i}
                position={[Math.sin(a) * 1.92, Math.cos(a) * 1.92, 0.18]}
                rotation={[Math.PI / 2, 0, 0]}
              >
                <cylinderGeometry args={[0.04, 0.04, 0.12, 14]} />
                <meshStandardMaterial color="#fff3c4" metalness={0.95} roughness={0.12} />
              </mesh>
            )
          })}
          <mesh position={[0, 0, 0.18]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.42, 0.48, 0.18, 36]} />
            <meshStandardMaterial color="#f5d77a" metalness={0.95} roughness={0.14} />
          </mesh>
        </group>

        {/* Pointer */}
        <group ref={pointerRef} position={[0, 2.22, 0.24]}>
          <mesh position={[0, -0.22, 0]} rotation={[0, 0, Math.PI]} castShadow>
            <coneGeometry args={[0.16, 0.45, 24]} />
            <meshStandardMaterial
              color="#ffe58f"
              metalness={0.96}
              roughness={0.14}
              emissive="#d4af37"
              emissiveIntensity={phase === 'reveal' ? 0.5 : 0.2}
            />
          </mesh>
        </group>
      </group>
    </>
  )
}
