import { useFrame } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { GAMES } from '../../../data/games'
import { createWheelTexture } from '../../../utils/canvasTextures'
import { getSpinMotionCurve, type GameSceneProps } from '../../../utils/timeline'
import { StudioLighting } from '../StudioLighting'
import { computeWheelAngle, usePegTick } from './wheelMath'

const ROULETTE_GAME = GAMES.find((g) => g.id === 'number-roulette')!

export function NumberRoulette3D({
  targetResult,
  progress,
  phase,
  isPlaying,
  onWheelTick,
}: GameSceneProps) {
  const wheelGroupRef = useRef<THREE.Group>(null)
  const ballOrbitRef = useRef<THREE.Group>(null)
  const ballMeshRef = useRef<THREE.Mesh>(null)
  const pointerRef = useRef<THREE.Group>(null)

  const checkPegTick = usePegTick(onWheelTick)

  const wheelTexture = useMemo(() => createWheelTexture(ROULETTE_GAME.options, 'roulette'), [])
  useEffect(() => () => wheelTexture.dispose(), [wheelTexture])

  const targetIndex = Math.max(
    0,
    ROULETTE_GAME.options.findIndex((o) => o.value === targetResult),
  )

  useFrame(() => {
    const { angle, wedgeIndex } = computeWheelAngle(
      progress,
      targetIndex,
      ROULETTE_GAME.options.length,
      9,
    )
    checkPegTick(wedgeIndex, progress, isPlaying)

    if (wheelGroupRef.current) {
      wheelGroupRef.current.rotation.z = angle
    }

    // Orbiting ball starts spinning in the TRUE OPPOSITE direction (clockwise: negative Y)
    // and drops off the outer track onto the target pocket at -Z (12 o'clock)
    if (ballOrbitRef.current && ballMeshRef.current) {
      const motion = getSpinMotionCurve(progress)
      const dropT = progress < 0.54 ? 0 : Math.min(1, (progress - 0.54) / 0.26)
      const rattle =
        progress >= 0.54 && progress < 0.8
          ? Math.sin((progress - 0.54) * 52) * (1 - dropT) * 0.06
          : 0
      const ballRot = progress < 0.2 ? 0 : -motion * Math.PI * 2 * 11 + rattle
      ballOrbitRef.current.rotation.y = ballRot

      const radius = THREE.MathUtils.lerp(2.48, 1.88, dropT)
      const bounce =
        progress >= 0.54 && progress < 0.8
          ? Math.abs(Math.sin((progress - 0.54) * 38)) * (1 - dropT) * 0.16
          : 0
      ballMeshRef.current.position.set(0, 0.22 + bounce, -radius)
    }

    // Subtle pointer vibration while wheel spins
    if (pointerRef.current) {
      if (isPlaying && progress >= 0.2 && progress < 0.8) {
        const speedFactor = progress < 0.6 ? 1 : 0.35
        pointerRef.current.rotation.x = Math.sin(progress * 180) * 0.14 * speedFactor
      } else {
        pointerRef.current.rotation.x = 0
      }
    }
  })

  return (
    <>
      <StudioLighting phase={phase} progress={progress} baseCameraPos={[0, 4.7, 5.7]} lookAtPos={[0, 0.15, 0]} />

      {/* Emerald Felt Table Base */}
      <mesh position={[0, -0.58, 0]} receiveShadow>
        <cylinderGeometry args={[3.9, 4.1, 0.25, 64]} />
        <meshStandardMaterial color="#0f6b47" metalness={0.08} roughness={0.78} />
      </mesh>

      {/* Outer heavy mahogany & gold roulette bowl */}
      <group position={[0, 0, 0]}>
        <mesh position={[0, -0.25, 0]} receiveShadow castShadow>
          <cylinderGeometry args={[3.05, 3.25, 0.55, 64]} />
          <meshStandardMaterial color="#6b2d16" metalness={0.18} roughness={0.28} />
        </mesh>

        {/* Outer metallic gold bevel ring */}
        <mesh position={[0, 0.08, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow>
          <torusGeometry args={[2.86, 0.13, 24, 72]} />
          <meshStandardMaterial color="#d4af37" metalness={0.94} roughness={0.18} />
        </mesh>

        {/* Inner gold rim */}
        <mesh position={[0, 0.06, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[2.32, 0.04, 16, 64]} />
          <meshStandardMaterial color="#f5d77a" metalness={0.92} roughness={0.2} />
        </mesh>

        {/* Rotating wheel disc (flat in XZ, slice 0 at -Z) */}
        <group rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.04, 0]}>
          <group ref={wheelGroupRef}>
            <mesh receiveShadow>
              <circleGeometry args={[2.35, 64]} />
              <meshStandardMaterial map={wheelTexture} metalness={0.38} roughness={0.32} />
            </mesh>

            {/* 20 Gold Fret Dividers */}
            {ROULETTE_GAME.options.map((_, i) => {
              const a = (i / ROULETTE_GAME.options.length) * Math.PI * 2 + Math.PI / ROULETTE_GAME.options.length
              return (
                <mesh
                  key={i}
                  position={[Math.sin(a) * 1.55, Math.cos(a) * 1.55, 0.03]}
                  rotation={[0, 0, -a]}
                >
                  <boxGeometry args={[0.025, 1.45, 0.04]} />
                  <meshStandardMaterial color="#e5be53" metalness={0.95} roughness={0.18} />
                </mesh>
              )
            })}
          </group>
        </group>

        {/* Ornate central gold turret */}
        <group position={[0, 0.1, 0]}>
          <mesh castShadow>
            <cylinderGeometry args={[0.72, 0.85, 0.22, 48]} />
            <meshStandardMaterial color="#5c2410" metalness={0.32} roughness={0.24} />
          </mesh>
          <mesh position={[0, 0.25, 0]} castShadow>
            <coneGeometry args={[0.35, 0.42, 32]} />
            <meshStandardMaterial color="#d4af37" metalness={0.95} roughness={0.15} />
          </mesh>
          <mesh position={[0, 0.5, 0]} castShadow>
            <sphereGeometry args={[0.14, 24, 24]} />
            <meshStandardMaterial color="#fff3c4" metalness={0.96} roughness={0.12} />
          </mesh>
          {/* 4 Turret arms */}
          {[0, Math.PI / 2, Math.PI, (Math.PI * 3) / 2].map((ang, idx) => (
            <mesh key={idx} position={[Math.cos(ang) * 0.42, 0.22, Math.sin(ang) * 0.42]} rotation={[0, -ang, Math.PI / 2]}>
              <cylinderGeometry args={[0.025, 0.025, 0.72, 12]} />
              <meshStandardMaterial color="#f6dc88" metalness={0.95} roughness={0.16} />
            </mesh>
          ))}
        </group>

        {/* Orbiting steel/ivory ball */}
        <group ref={ballOrbitRef}>
          <mesh ref={ballMeshRef} position={[0, 0.22, -2.42]} castShadow>
            <sphereGeometry args={[0.11, 28, 28]} />
            <meshStandardMaterial color="#f8fafc" metalness={0.85} roughness={0.1} />
          </mesh>
        </group>

        {/* Fixed 12 o'clock golden pointer at -Z */}
        <group ref={pointerRef} position={[0, 0.42, -2.86]}>
          <mesh position={[0, 0.06, -0.08]} castShadow>
            <boxGeometry args={[0.26, 0.16, 0.28]} />
            <meshStandardMaterial color="#b48619" metalness={0.94} roughness={0.18} />
          </mesh>
          <mesh position={[0, -0.05, 0.18]} rotation={[Math.PI / 2, 0, 0]} castShadow>
            <coneGeometry args={[0.13, 0.42, 24]} />
            <meshStandardMaterial
              color="#ffe58f"
              metalness={0.96}
              roughness={0.14}
              emissive="#d4af37"
              emissiveIntensity={phase === 'reveal' ? 0.45 : 0.15}
            />
          </mesh>
        </group>
      </group>
    </>
  )
}
