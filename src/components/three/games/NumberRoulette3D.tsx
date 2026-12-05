import { useFrame } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { GAMES } from '../../../data/games'
import { createWheelTexture } from '../../../utils/canvasTextures'
import { getSpinMotionCurve, seededRandom, type GameSceneProps } from '../../../utils/timeline'
import { StudioLighting } from '../StudioLighting'
import { usePegTick } from './wheelMath'

const ROULETTE_GAME = GAMES.find((g) => g.id === 'number-roulette')!

export function NumberRoulette3D({
  targetResult,
  progress,
  phase,
  isPlaying,
  roundSeed,
  onWheelTick,
}: GameSceneProps) {
  const wheelGroupRef = useRef<THREE.Group>(null)
  const ballOrbitRef = useRef<THREE.Group>(null)
  const ballMeshRef = useRef<THREE.Mesh>(null)

  const checkPegTick = usePegTick(onWheelTick)

  const wheelTexture = useMemo(() => createWheelTexture(ROULETTE_GAME.options, 'roulette'), [])
  useEffect(() => () => wheelTexture.dispose(), [wheelTexture])

  const totalSlices = ROULETTE_GAME.options.length
  const arc = (Math.PI * 2) / totalSlices
  const targetIndex = Math.max(
    0,
    ROULETTE_GAME.options.findIndex((o) => o.value === targetResult),
  )

  // Seeded random final resting angle around the full 360° roulette circle
  // so the selected target number can land on ANY side (left, right, front, back), not stuck at center
  const stopPocketClockAngle = useMemo(() => {
    const rand = seededRandom(roundSeed + 17)
    return rand() * Math.PI * 2
  }, [roundSeed])

  useFrame(() => {
    const motion = getSpinMotionCurve(progress)
    const finalWheelRot = 9 * Math.PI * 2 + (targetIndex * arc - stopPocketClockAngle)
    const wheelRot = finalWheelRot * motion
    const wedgeIndex = Math.floor((((wheelRot + arc / 2) % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2) / arc)

    checkPegTick(wedgeIndex, progress, isPlaying)

    if (wheelGroupRef.current) {
      wheelGroupRef.current.rotation.z = wheelRot
    }

    // Ball spins inside the wheel track in the TRUE OPPOSITE direction (clockwise, -ballOrbitRef.rotation.y)
    // and drops cleanly into the exact pocket of targetIndex wherever stopPocketClockAngle rests
    if (ballOrbitRef.current && ballMeshRef.current) {
      const ballStartClock = (targetIndex * arc + Math.PI) % (Math.PI * 2)
      const ballEndClock = 10 * Math.PI * 2 + stopPocketClockAngle
      const dropT = progress < 0.54 ? 0 : Math.min(1, (progress - 0.54) / 0.24)
      const rattle =
        progress >= 0.54 && progress < 0.78
          ? Math.sin((progress - 0.54) * 52) * (1 - dropT) * 0.055
          : 0

      const ballClockAngle = ballStartClock + (ballEndClock - ballStartClock) * motion + rattle
      ballOrbitRef.current.rotation.y = -ballClockAngle

      const radius = THREE.MathUtils.lerp(2.52, 2.02, dropT)
      const rimHop = progress >= 0.54 && progress < 0.78 ? Math.sin(dropT * Math.PI) * 0.08 : 0
      const bounce =
        progress >= 0.54 && progress < 0.78
          ? Math.abs(Math.sin((progress - 0.54) * 38)) * (1 - dropT) * 0.14
          : 0
      const restY = THREE.MathUtils.lerp(0.18, 0.15, dropT)
      ballMeshRef.current.position.set(0, restY + rimHop + bounce, -radius)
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

        {/* Orbiting steel/ivory ball inside the roulette bowl */}
        <group ref={ballOrbitRef}>
          <mesh ref={ballMeshRef} position={[0, 0.18, -2.52]} castShadow>
            <sphereGeometry args={[0.11, 28, 28]} />
            <meshStandardMaterial color="#f8fafc" metalness={0.85} roughness={0.1} />
          </mesh>
        </group>
      </group>
    </>
  )
}
