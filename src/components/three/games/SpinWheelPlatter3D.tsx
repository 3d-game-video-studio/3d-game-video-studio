import { useFrame } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import type { ResultOption, TimelinePhase } from '../../../types/studio'
import { createWheelTexture, createWoodGrainTexture } from '../../../utils/canvasTextures'
import { StudioLighting, type CameraTargetOverride } from '../StudioLighting'
import { computeWheelAngle, usePegTick } from './wheelMath'

interface SpinWheelPlatter3DProps {
  options: ResultOption[]
  targetValue: string
  mode: 'lucky' | 'color'
  speedMultiplier: number
  revealAnswer: boolean
  progress: number
  phase: TimelinePhase
  isPlaying: boolean
  onWheelTick?: (pitchFactor?: number) => void
}

export function SpinWheelPlatter3D({
  options,
  targetValue,
  mode,
  speedMultiplier,
  revealAnswer,
  progress,
  phase,
  isPlaying,
  onWheelTick,
}: SpinWheelPlatter3DProps) {
  const wheelRef = useRef<THREE.Group>(null)
  const pointerRef = useRef<THREE.Group>(null)
  const cameraOverrideRef = useRef<CameraTargetOverride | null>(null)
  const checkPegTick = usePegTick(onWheelTick)

  const wheelTexture = useMemo(() => createWheelTexture(options, mode), [options, mode])
  const woodTex = useMemo(() => createWoodGrainTexture('mahogany'), [])
  useEffect(() => {
    return () => {
      wheelTexture.dispose()
      woodTex.dispose()
    }
  }, [wheelTexture, woodTex])

  const safeTargetIndex = Math.max(
    0,
    options.findIndex((o) => o.value === targetValue),
  )
  const rotations = Math.max(6, Math.round(12 * speedMultiplier))
  const pegCount = Math.max(1, options.length)
  const arc = (Math.PI * 2) / pegCount

  useFrame(() => {
    const { angle, wedgeIndex } = computeWheelAngle(
      progress,
      safeTargetIndex,
      pegCount,
      rotations,
      0.14,
      0.72,
    )
    checkPegTick(wedgeIndex, progress, isPlaying)

    if (wheelRef.current) {
      wheelRef.current.rotation.z = angle
    }

    // Physical peg-by-peg leather/brass flapper deflection:
    // Each passing brass rim pin pushes the flapper right/back before it snaps cleanly
    if (pointerRef.current) {
      if (isPlaying && progress >= 0.14 && progress < 0.72) {
        const pegPhase = ((((angle + arc / 2) % arc) + arc) % arc) / arc
        const bend = pegPhase < 0.35 ? -Math.sin((pegPhase / 0.35) * Math.PI) * 0.34 : 0
        const settleVibration = pegPhase >= 0.35 ? Math.exp(-(pegPhase - 0.35) * 7) * Math.sin(pegPhase * 28) * 0.16 : 0
        pointerRef.current.rotation.z = bend + settleVibration
      } else {
        pointerRef.current.rotation.z = THREE.MathUtils.lerp(pointerRef.current.rotation.z, 0, 0.2)
      }
    }

    if (progress >= 0.74 && revealAnswer) {
      const u = Math.min(1, (progress - 0.74) / 0.18)
      cameraOverrideRef.current = {
        pos: [0, THREE.MathUtils.lerp(1.3, 2.25, u), THREE.MathUtils.lerp(6.4, 4.75, u)],
        lookAt: [0, 1.55, 0],
      }
    } else {
      cameraOverrideRef.current = { pos: [0, 1.35, 6.4], lookAt: [0, 1.15, 0] }
    }
  })

  return (
    <>
      <StudioLighting
        phase={phase}
        progress={progress}
        baseCameraPos={[0, 1.35, 6.4]}
        lookAtPos={[0, 1.15, 0]}
        cameraOverrideRef={cameraOverrideRef}
        tableY={-0.82}
      />

      {/* Heavy Handcrafted Wood & Cast-Iron Tabletop Frame */}
      <group position={[0, -0.82, -0.26]}>
        <mesh position={[0, 0.14, 0]} castShadow receiveShadow>
          <boxGeometry args={[2.9, 0.26, 1.45]} />
          <meshStandardMaterial map={woodTex} metalness={0.14} roughness={0.38} />
        </mesh>
        {/* Angled Wooden A-Frame Rear Supports */}
        {[-0.85, 0.85].map((lx, idx) => (
          <mesh key={idx} position={[lx, 1.15, -0.18]} rotation={[0.14, 0, 0]} castShadow>
            <boxGeometry args={[0.2, 2.15, 0.22]} />
            <meshStandardMaterial map={woodTex} metalness={0.12} roughness={0.42} />
          </mesh>
        ))}
        {/* Brass Axle Hub */}
        <mesh position={[0, 2.04, 0.08]} rotation={[Math.PI / 2, 0, 0]} castShadow>
          <cylinderGeometry args={[0.22, 0.26, 0.5, 24]} />
          <meshStandardMaterial color="#b48619" metalness={0.92} roughness={0.2} />
        </mesh>
      </group>

      {/* Heavy Rotating Wooden Prize Wheel */}
      <group position={[0, 1.22, 0]}>
        <group ref={wheelRef}>
          <mesh rotation={[Math.PI / 2, 0, 0]} castShadow receiveShadow>
            <cylinderGeometry args={[2.14, 2.14, 0.24, 64]} />
            <meshStandardMaterial map={woodTex} metalness={0.18} roughness={0.34} />
          </mesh>
          <mesh position={[0, 0, 0.09]} castShadow>
            <torusGeometry args={[2.08, 0.09, 20, 64]} />
            <meshStandardMaterial color="#d4af37" metalness={0.94} roughness={0.18} />
          </mesh>
          <mesh position={[0, 0, 0.13]}>
            <circleGeometry args={[2.02, 64]} />
            <meshPhysicalMaterial
              map={wheelTexture}
              metalness={0.14}
              roughness={0.22}
              clearcoat={0.7}
              clearcoatRoughness={0.12}
            />
          </mesh>

          {/* Steel/Brass Pegs */}
          {Array.from({ length: pegCount }, (_, i) => {
            const a = (i / pegCount) * Math.PI * 2 + Math.PI / pegCount
            return (
              <mesh
                key={i}
                position={[Math.sin(a) * 1.94, Math.cos(a) * 1.94, 0.2]}
                rotation={[Math.PI / 2, 0, 0]}
                castShadow
              >
                <cylinderGeometry args={[0.04, 0.04, 0.16, 16]} />
                <meshStandardMaterial color="#e2e8f0" metalness={0.95} roughness={0.14} />
              </mesh>
            )
          })}

          {/* Riveted Brass Center Medallion */}
          <mesh position={[0, 0, 0.19]} rotation={[Math.PI / 2, 0, 0]} castShadow>
            <cylinderGeometry args={[0.4, 0.46, 0.18, 36]} />
            <meshStandardMaterial color="#d4af37" metalness={0.94} roughness={0.16} />
          </mesh>
        </group>

        {revealAnswer && progress >= 0.72 && (
          <mesh position={[0, 1.48, 0.17]}>
            <ringGeometry args={[0.25, 0.34, 32]} />
            <meshBasicMaterial color="#fde68a" transparent opacity={0.85} />
          </mesh>
        )}

        {/* Top Mount Spring-Steel Clapper Flapper */}
        <group ref={pointerRef} position={[0, 2.26, 0.25]}>
          <mesh castShadow>
            <cylinderGeometry args={[0.14, 0.14, 0.14, 24]} />
            <meshStandardMaterial color="#1e293b" metalness={0.85} roughness={0.22} />
          </mesh>
          <mesh position={[0, -0.27, 0]} rotation={[0, 0, Math.PI]} castShadow>
            <coneGeometry args={[0.14, 0.5, 24]} />
            <meshStandardMaterial
              color="#ffe58f"
              metalness={0.95}
              roughness={0.14}
              emissive="#f59e0b"
              emissiveIntensity={phase === 'reveal' || phase === 'ending' ? 0.45 : 0.12}
            />
          </mesh>
        </group>
      </group>
    </>
  )
}
