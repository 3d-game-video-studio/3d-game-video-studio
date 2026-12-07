import { useFrame } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import type { ResultOption, TimelinePhase } from '../../../types/studio'
import { createWheelTexture } from '../../../utils/canvasTextures'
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
  useEffect(() => () => wheelTexture.dispose(), [wheelTexture])

  const safeTargetIndex = Math.max(
    0,
    options.findIndex((o) => o.value === targetValue),
  )
  const rotations = Math.max(6, Math.round(12 * speedMultiplier))

  useFrame(() => {
    const { angle, wedgeIndex } = computeWheelAngle(
      progress,
      safeTargetIndex,
      options.length,
      rotations,
      0.14,
      0.72,
    )
    checkPegTick(wedgeIndex, progress, isPlaying)

    if (wheelRef.current) {
      wheelRef.current.rotation.z = angle
    }
    if (pointerRef.current) {
      if (isPlaying && progress >= 0.14 && progress < 0.72) {
        const intensity = progress < 0.52 ? 0.22 : 0.11
        pointerRef.current.rotation.z = Math.sin(progress * 210) * intensity
      } else {
        pointerRef.current.rotation.z = 0
      }
    }

    // Subtle cinematic camera push-in onto the 12 o'clock pointer winner section
    if (progress >= 0.74 && revealAnswer) {
      const z = THREE.MathUtils.lerp(6.4, 4.9, Math.min(1, (progress - 0.74) / 0.18))
      const y = THREE.MathUtils.lerp(1.4, 2.2, Math.min(1, (progress - 0.74) / 0.18))
      cameraOverrideRef.current = { pos: [0, y, z], lookAt: [0, 1.55, 0] }
    } else {
      cameraOverrideRef.current = { pos: [0, 1.4, 6.4], lookAt: [0, 1.15, 0] }
    }
  })

  const pegCount = Math.max(1, options.length)

  return (
    <>
      <StudioLighting
        phase={phase}
        progress={progress}
        baseCameraPos={[0, 1.4, 6.4]}
        lookAtPos={[0, 1.15, 0]}
        cameraOverrideRef={cameraOverrideRef}
      />

      {/* Pedestal Studio Stand */}
      <group position={[0, -0.82, -0.25]}>
        <mesh position={[0, 0.16, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[1.45, 1.75, 0.32, 48]} />
          <meshStandardMaterial color="#1f2937" metalness={0.45} roughness={0.28} />
        </mesh>
        <mesh position={[0, 1.25, 0]} castShadow>
          <cylinderGeometry args={[0.18, 0.26, 2.2, 24]} />
          <meshStandardMaterial color="#d4af37" metalness={0.92} roughness={0.18} />
        </mesh>
      </group>

      {/* Upright PBR Wheel */}
      <group position={[0, 1.22, 0]}>
        <group ref={wheelRef}>
          <mesh rotation={[Math.PI / 2, 0, 0]} castShadow receiveShadow>
            <cylinderGeometry args={[2.12, 2.12, 0.22, 64]} />
            <meshStandardMaterial color="#3b1d0e" metalness={0.34} roughness={0.28} />
          </mesh>
          <mesh position={[0, 0, 0.08]} castShadow>
            <torusGeometry args={[2.06, 0.09, 20, 64]} />
            <meshStandardMaterial color="#d4af37" metalness={0.95} roughness={0.16} />
          </mesh>
          <mesh position={[0, 0, 0.12]}>
            <circleGeometry args={[2.02, 64]} />
            <meshStandardMaterial map={wheelTexture} metalness={0.28} roughness={0.26} />
          </mesh>

          {Array.from({ length: pegCount }, (_, i) => {
            const a = (i / pegCount) * Math.PI * 2 + Math.PI / pegCount
            return (
              <mesh
                key={i}
                position={[Math.sin(a) * 1.94, Math.cos(a) * 1.94, 0.18]}
                rotation={[Math.PI / 2, 0, 0]}
                castShadow
              >
                <cylinderGeometry args={[0.04, 0.04, 0.14, 14]} />
                <meshStandardMaterial color="#fff3c4" metalness={0.96} roughness={0.12} />
              </mesh>
            )
          })}

          <mesh position={[0, 0, 0.18]} rotation={[Math.PI / 2, 0, 0]} castShadow>
            <cylinderGeometry args={[0.38, 0.44, 0.18, 36]} />
            <meshStandardMaterial color="#f5d77a" metalness={0.95} roughness={0.15} />
          </mesh>
        </group>

        {/* Winner 12 o'clock glow highlight ring */}
        {revealAnswer && progress >= 0.72 && (
          <mesh position={[0, 1.48, 0.16]}>
            <ringGeometry args={[0.26, 0.34, 32]} />
            <meshBasicMaterial color="#fde68a" transparent opacity={0.85} />
          </mesh>
        )}

        {/* Fixed 12 o'clock Metallic Spring Pointer */}
        <group ref={pointerRef} position={[0, 2.24, 0.24]}>
          <mesh castShadow>
            <cylinderGeometry args={[0.14, 0.14, 0.12, 24]} />
            <meshStandardMaterial color="#0f172a" metalness={0.85} roughness={0.2} />
          </mesh>
          <mesh position={[0, -0.26, 0]} rotation={[0, 0, Math.PI]} castShadow>
            <coneGeometry args={[0.16, 0.48, 24]} />
            <meshStandardMaterial
              color="#ffe58f"
              metalness={0.96}
              roughness={0.12}
              emissive="#f59e0b"
              emissiveIntensity={phase === 'reveal' || phase === 'ending' ? 0.55 : 0.2}
            />
          </mesh>
        </group>
      </group>
    </>
  )
}
