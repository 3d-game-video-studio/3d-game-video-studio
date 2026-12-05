import { useFrame } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { easeOutCubic, type GameSceneProps } from '../../../utils/timeline'
import { StudioLighting } from '../StudioLighting'

interface DiceStage3DProps extends GameSceneProps {
  textures: THREE.CanvasTexture[]
  optionValues: string[]
  trimColor?: string
}

// Target Euler rotations so boxGeometry material face [2, 0, 4, 5, 1, 3] sits on +Y (top)
const FACE_TARGETS: Array<{ matIdx: number; euler: [number, number, number] }> = [
  { matIdx: 2, euler: [0, 0, 0] },                   // option 0 -> +Y
  { matIdx: 0, euler: [0, 0, Math.PI / 2] },         // option 1 -> +X
  { matIdx: 4, euler: [-Math.PI / 2, 0, 0] },        // option 2 -> +Z
  { matIdx: 5, euler: [Math.PI / 2, 0, 0] },         // option 3 -> -Z
  { matIdx: 1, euler: [0, 0, -Math.PI / 2] },        // option 4 -> -X
  { matIdx: 3, euler: [Math.PI, 0, 0] },             // option 5 -> -Y
]

export function DiceStage3D({
  textures,
  optionValues,
  trimColor = '#d4af37',
  targetResult,
  progress,
  phase,
  isPlaying,
  roundSeed,
  onCue,
}: DiceStage3DProps) {
  const dieGroupRef = useRef<THREE.Group>(null)
  const lastBounceBucketRef = useRef(-1)

  const targetIdx = Math.max(0, Math.min(5, optionValues.indexOf(targetResult)))

  // Build materials ordered for BoxGeometry: [+X, -X, +Y, -Y, +Z, -Z]
  const materials = useMemo(() => {
    const ordered: THREE.MeshStandardMaterial[] = new Array(6)
    FACE_TARGETS.forEach((cfg, optIdx) => {
      ordered[cfg.matIdx] = new THREE.MeshStandardMaterial({
        map: textures[optIdx],
        metalness: 0.35,
        roughness: 0.25,
      })
    })
    return ordered
  }, [textures])

  useEffect(() => {
    return () => {
      materials.forEach((m) => m.dispose())
    }
  }, [materials])

  const targetQuat = useMemo(() => {
    const [rx, ry, rz] = FACE_TARGETS[targetIdx].euler
    return new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz))
  }, [targetIdx])

  const spinQuat = useMemo(() => new THREE.Quaternion(), [])
  const spinEuler = useMemo(() => new THREE.Euler(), [])

  useFrame(() => {
    const die = dieGroupRef.current
    if (!die) return

    if (progress < 0.2) {
      // Gentle idle / showcase hover
      const hover = Math.sin(performance.now() * 0.002) * 0.06
      die.position.set(0, 0.36 + hover, 0)
      die.quaternion.slerp(targetQuat, 0.15)
      lastBounceBucketRef.current = -1
      return
    }

    if (progress >= 0.8) {
      die.position.set(0, 0.2, 0)
      die.quaternion.copy(targetQuat)
      return
    }

    // Active tumble 0.20..0.60 + Slow-motion settle 0.60..0.80
    const u = (progress - 0.2) / 0.6 // 0..1 across roll+suspense
    const slowPhase = progress >= 0.6

    // Multi-arc bounce height
    let bounceY = 0
    if (u < 0.72) {
      const b = u / 0.72
      const wave = Math.abs(Math.sin(b * Math.PI * 5))
      bounceY = wave * (1 - b * 0.65) * 1.85
      const bucket = Math.floor(b * 5)
      if (isPlaying && bucket !== lastBounceBucketRef.current && wave < 0.18) {
        lastBounceBucketRef.current = bucket
        onCue?.('bounce')
      }
    } else {
      const settle = (u - 0.72) / 0.28
      bounceY = Math.abs(Math.sin(settle * Math.PI * 2)) * (1 - settle) * 0.22
    }

    // Lateral roll across velvet arena returning to center (0, 0)
    const dir = roundSeed % 2 === 0 ? 1 : -1
    const envelope = Math.sin(u * Math.PI) * (1 - u)
    const px = Math.sin(u * Math.PI * 3) * 1.45 * envelope * dir
    const pz = Math.cos(u * Math.PI * 2.5) * 0.85 * envelope

    die.position.set(px, 0.2 + bounceY, pz)

    // Multi-axis rotation converging smoothly to exact targetQuat
    const totalSpins = 6 * Math.PI * 2
    const spinCurve = slowPhase
      ? 0.85 + 0.15 * easeOutCubic((progress - 0.6) / 0.2)
      : (u / 0.67) * 0.85

    const rem = Math.max(0, 1 - spinCurve)
    spinEuler.set(
      rem * totalSpins * 1.25,
      rem * totalSpins * 0.9,
      rem * totalSpins * 1.1,
    )
    spinQuat.setFromEuler(spinEuler)
    die.quaternion.copy(targetQuat).multiply(spinQuat)
  })

  return (
    <>
      <StudioLighting phase={phase} progress={progress} baseCameraPos={[0, 4.4, 5.2]} lookAtPos={[0, 0.2, 0]} />

      {/* Classic Emerald Baize & Mahogany Octagonal Dice Tray */}
      <group position={[0, -0.55, 0]}>
        <mesh receiveShadow>
          <cylinderGeometry args={[3.15, 3.35, 0.28, 8]} />
          <meshStandardMaterial color="#0f6b47" metalness={0.08} roughness={0.78} />
        </mesh>
        <mesh position={[0, 0.16, 0]} rotation={[Math.PI / 2, 0, Math.PI / 8]}>
          <torusGeometry args={[3.05, 0.17, 16, 8]} />
          <meshStandardMaterial color="#6b2d16" metalness={0.18} roughness={0.28} />
        </mesh>
        <mesh position={[0, 0.18, 0]} rotation={[Math.PI / 2, 0, Math.PI / 8]}>
          <torusGeometry args={[2.92, 0.045, 12, 8]} />
          <meshStandardMaterial color={trimColor} metalness={0.9} roughness={0.2} />
        </mesh>
      </group>

      {/* The 3D Die */}
      <group ref={dieGroupRef} position={[0, 0.36, 0]}>
        <mesh material={materials} castShadow receiveShadow>
          <boxGeometry args={[1.38, 1.38, 1.38]} />
        </mesh>
        {/* Subtle metallic corner frame */}
        <mesh>
          <boxGeometry args={[1.4, 1.4, 1.4]} />
          <meshStandardMaterial
            color={trimColor}
            wireframe
            metalness={0.95}
            roughness={0.15}
            transparent
            opacity={0.35}
          />
        </mesh>
      </group>
    </>
  )
}
