import { useFrame } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { GAMES } from '../../../data/games'
import { createWheelTexture } from '../../../utils/canvasTextures'
import type { GameSceneProps } from '../../../utils/timeline'
import { StudioLighting } from '../StudioLighting'
import { computeWheelAngle, usePegTick } from './wheelMath'

const MYSTERY_GAME = GAMES.find((g) => g.id === 'mystery-wheel')!

export function MysteryWheel3D({
  targetResult,
  progress,
  phase,
  isPlaying,
  onWheelTick,
}: GameSceneProps) {
  const wheelRef = useRef<THREE.Group>(null)
  const haloRef = useRef<THREE.Mesh>(null)
  const pointerRef = useRef<THREE.Group>(null)
  const checkPegTick = usePegTick(onWheelTick)

  const wheelTexture = useMemo(() => createWheelTexture(MYSTERY_GAME.options, 'mystery'), [])
  useEffect(() => () => wheelTexture.dispose(), [wheelTexture])

  const targetIndex = Math.max(
    0,
    MYSTERY_GAME.options.findIndex((o) => o.value === targetResult),
  )

  useFrame((_, delta) => {
    const { angle, wedgeIndex } = computeWheelAngle(
      progress,
      targetIndex,
      MYSTERY_GAME.options.length,
      12,
    )
    checkPegTick(wedgeIndex, progress, isPlaying)

    if (wheelRef.current) {
      wheelRef.current.rotation.z = angle
    }
    if (haloRef.current) {
      haloRef.current.rotation.z -= delta * 0.45
    }
    if (pointerRef.current) {
      pointerRef.current.rotation.z =
        isPlaying && progress >= 0.2 && progress < 0.8
          ? Math.sin(progress * 165) * (progress < 0.6 ? 0.22 : 0.09)
          : 0
    }
  })

  return (
    <>
      <StudioLighting phase={phase} progress={progress} baseCameraPos={[0, 1.4, 6.3]} lookAtPos={[0, 1.22, 0]} />

      {/* Pedestal */}
      <group position={[0, -0.8, -0.25]}>
        <mesh position={[0, 0.14, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[1.4, 1.7, 0.28, 48]} />
          <meshStandardMaterial color="#6b2d16" metalness={0.2} roughness={0.28} />
        </mesh>
        <mesh position={[0, 1.2, 0]} castShadow>
          <cylinderGeometry args={[0.2, 0.3, 2.2, 24]} />
          <meshStandardMaterial color="#d97706" metalness={0.9} roughness={0.18} />
        </mesh>
      </group>

      {/* Wheel & Halo */}
      <group position={[0, 1.22, 0]}>
        <mesh ref={haloRef} position={[0, 0, -0.15]}>
          <torusGeometry args={[2.38, 0.04, 16, 48]} />
          <meshStandardMaterial
            color="#f6dc88"
            metalness={0.95}
            roughness={0.14}
            emissive="#d4af37"
            emissiveIntensity={phase === 'suspense' || phase === 'reveal' ? 0.65 : 0.25}
          />
        </mesh>

        <group ref={wheelRef}>
          <mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
            <cylinderGeometry args={[2.12, 2.12, 0.24, 64]} />
            <meshStandardMaterial color="#581c87" metalness={0.45} roughness={0.22} />
          </mesh>
          <mesh position={[0, 0, 0.09]}>
            <torusGeometry args={[2.06, 0.095, 20, 64]} />
            <meshStandardMaterial color="#d4af37" metalness={0.95} roughness={0.15} />
          </mesh>
          <mesh position={[0, 0, 0.13]}>
            <circleGeometry args={[2.0, 64]} />
            <meshStandardMaterial map={wheelTexture} metalness={0.34} roughness={0.28} />
          </mesh>
          {MYSTERY_GAME.options.map((_, i) => {
            const a = (i / MYSTERY_GAME.options.length) * Math.PI * 2 + Math.PI / MYSTERY_GAME.options.length
            return (
              <mesh
                key={i}
                position={[Math.sin(a) * 1.94, Math.cos(a) * 1.94, 0.18]}
                rotation={[Math.PI / 2, 0, 0]}
              >
                <cylinderGeometry args={[0.045, 0.045, 0.13, 14]} />
                <meshStandardMaterial color="#fff3c4" metalness={0.95} roughness={0.12} />
              </mesh>
            )
          })}
          {/* Center diamond hub */}
          <mesh position={[0, 0, 0.2]} rotation={[0, 0, Math.PI / 4]}>
            <octahedronGeometry args={[0.38, 0]} />
            <meshStandardMaterial color="#f6dc88" metalness={0.96} roughness={0.12} />
          </mesh>
        </group>

        {/* Pointer */}
        <group ref={pointerRef} position={[0, 2.24, 0.25]}>
          <mesh position={[0, -0.24, 0]} rotation={[0, 0, Math.PI]} castShadow>
            <coneGeometry args={[0.17, 0.48, 24]} />
            <meshStandardMaterial
              color="#ffe58f"
              metalness={0.96}
              roughness={0.12}
              emissive="#d4af37"
              emissiveIntensity={phase === 'reveal' ? 0.5 : 0.22}
            />
          </mesh>
        </group>
      </group>
    </>
  )
}
