import { useFrame, useThree } from '@react-three/fiber'
import { useRef } from 'react'
import * as THREE from 'three'
import type { TimelinePhase } from '../../types/studio'

interface StudioLightingProps {
  phase: TimelinePhase
  progress: number
  baseCameraPos?: [number, number, number]
  lookAtPos?: [number, number, number]
}

export function StudioLighting({
  phase,
  progress,
  baseCameraPos = [0, 4.2, 6.4],
  lookAtPos = [0, 0.35, 0],
}: StudioLightingProps) {
  const { camera } = useThree()
  const targetVec = useRef(new THREE.Vector3(...baseCameraPos))
  const lookVec = useRef(new THREE.Vector3(...lookAtPos))

  useFrame((_, delta) => {
    const [bx, by, bz] = baseCameraPos
    let tx = bx
    let ty = by
    let tz = bz

    if (phase === 'idle') {
      const t = performance.now() * 0.00045
      tx = bx + Math.sin(t) * 0.45
      ty = by + Math.cos(t * 0.7) * 0.12
    } else if (phase === 'intro') {
      const u = Math.min(1, progress / 0.1)
      tx = bx + Math.sin(u * Math.PI) * 1.15
      ty = by + 0.75 * (1 - u)
      tz = bz + 0.9 * (1 - u)
    } else if (phase === 'setup') {
      tx = bx - 0.35
      ty = by + 0.25
      tz = bz - 0.2
    } else if (phase === 'action') {
      const u = (progress - 0.2) / 0.4
      tx = bx + Math.sin(u * Math.PI * 2) * 0.4
      ty = by + Math.sin(u * Math.PI) * 0.18
    } else if (phase === 'suspense') {
      const u = (progress - 0.6) / 0.2
      tx = bx * (1 - 0.22 * u)
      ty = by * (1 - 0.14 * u)
      tz = bz * (1 - 0.18 * u)
    } else if (phase === 'reveal' || phase === 'ending') {
      tx = bx * 0.85
      ty = by * 0.88
      tz = bz * 0.84
    }

    targetVec.current.set(tx, ty, tz)
    camera.position.lerp(targetVec.current, Math.min(1, delta * 3.5))
    lookVec.current.set(...lookAtPos)
    camera.lookAt(lookVec.current)
  })

  return (
    <>
      <color attach="background" args={['#0c0805']} />
      <fog attach="fog" args={['#0c0805', 10, 26]} />

      <ambientLight intensity={0.5} color="#fff2d6" />
      <hemisphereLight args={['#fde68a', '#160c07', 0.55]} />

      {/* Main studio key spotlight */}
      <spotLight
        position={[4.5, 9.5, 5.5]}
        angle={0.48}
        penumbra={0.65}
        intensity={98}
        color="#ffedd5"
        castShadow
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
        shadow-bias={-0.0004}
      />

      {/* Warm gold & copper rim lights */}
      <pointLight position={[-5, 4.5, -3.5]} intensity={34} color="#f59e0b" distance={16} />
      <pointLight position={[5, 3, -4]} intensity={28} color="#ea580c" distance={16} />

      {/* Luxury warm espresso studio floor */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.82, 0]} receiveShadow>
        <circleGeometry args={[16, 64]} />
        <meshStandardMaterial color="#140d09" metalness={0.48} roughness={0.35} />
      </mesh>

      {/* Subtle golden stage ring on floor */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.81, 0]}>
        <ringGeometry args={[3.15, 3.24, 64]} />
        <meshStandardMaterial
          color="#d4af37"
          metalness={0.92}
          roughness={0.2}
          emissive="#8a6810"
          emissiveIntensity={0.35}
        />
      </mesh>
    </>
  )
}
