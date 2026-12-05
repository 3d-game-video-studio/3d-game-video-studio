import { Environment, Lightformer } from '@react-three/drei'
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
      // Close-in dramatic framing before countdown zoom-out
      const u = Math.min(1, progress / 0.1)
      const zoom = 0.68 - 0.06 * u
      tx = bx * zoom + Math.sin(u * Math.PI) * 0.35
      ty = by * zoom
      tz = bz * zoom
    } else if (phase === 'setup') {
      // 3 - 2 - 1 - GO! smooth camera zoom-out from close-in (0.62x) to wide arena (1.12x)
      const u = Math.min(1, Math.max(0, (progress - 0.1) / 0.1))
      const eased = 1 - Math.pow(1 - u, 2)
      const zoom = 0.62 + 0.5 * eased
      tx = bx * zoom
      ty = by * zoom
      tz = bz * zoom
    } else if (phase === 'action') {
      const u = (progress - 0.2) / 0.4
      const settleZoom = 1.12 - 0.12 * Math.min(1, u * 3)
      tx = bx * settleZoom + Math.sin(u * Math.PI * 2) * 0.35
      ty = by * settleZoom + Math.sin(u * Math.PI) * 0.14
      tz = bz * settleZoom
    } else if (phase === 'suspense') {
      const u = (progress - 0.6) / 0.2
      tx = bx * (1 - 0.2 * u)
      ty = by * (1 - 0.14 * u)
      tz = bz * (1 - 0.18 * u)
    } else if (phase === 'reveal' || phase === 'ending') {
      tx = bx * 0.84
      ty = by * 0.86
      tz = bz * 0.82
    }

    targetVec.current.set(tx, ty, tz)
    camera.position.lerp(targetVec.current, Math.min(1, delta * 3.5))
    lookVec.current.set(...lookAtPos)
    camera.lookAt(lookVec.current)
  })

  return (
    <>
      {/* Bright warm champagne-pearl studio backdrop */}
      <color attach="background" args={['#efe6d8']} />
      <fog attach="fog" args={['#efe6d8', 13, 28]} />

      {/* Procedural Studio IBL Environment so metallic gold, glass & glossy plastics reflect brightly */}
      <Environment resolution={256} frames={1}>
        <Lightformer
          form="rect"
          intensity={2.8}
          color="#fffaf0"
          scale={[10, 6, 1]}
          position={[0, 7, 2]}
          rotation={[Math.PI / 2, 0, 0]}
        />
        <Lightformer
          form="rect"
          intensity={2.2}
          color="#fde68a"
          scale={[8, 4, 1]}
          position={[-6, 3, 4]}
          rotation={[0, Math.PI / 3, 0]}
        />
        <Lightformer
          form="rect"
          intensity={1.9}
          color="#ffedd5"
          scale={[8, 4, 1]}
          position={[6, 3, 4]}
          rotation={[0, -Math.PI / 3, 0]}
        />
        <Lightformer
          form="ring"
          intensity={1.6}
          color="#ffffff"
          scale={5}
          position={[0, 2, -6]}
        />
      </Environment>

      <ambientLight intensity={0.78} color="#fff9ee" />
      <hemisphereLight args={['#fffdf8', '#c9b79c', 0.72]} />

      {/* Main studio key spotlight */}
      <spotLight
        position={[4.5, 9.5, 5.5]}
        angle={0.5}
        penumbra={0.65}
        intensity={105}
        color="#fffaf0"
        castShadow
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
        shadow-bias={-0.0004}
      />

      {/* Warm golden & soft fill lights */}
      <pointLight position={[-5, 4.5, 3.5]} intensity={28} color="#fbbf24" distance={18} />
      <pointLight position={[5, 3.5, 3]} intensity={24} color="#fff7ed" distance={18} />

      {/* Bright warm travertine / champagne studio floor */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.82, 0]} receiveShadow>
        <circleGeometry args={[18, 64]} />
        <meshStandardMaterial color="#dfd3c0" metalness={0.08} roughness={0.55} />
      </mesh>

      {/* Polished brass stage ring */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.81, 0]}>
        <ringGeometry args={[3.15, 3.28, 64]} />
        <meshStandardMaterial
          color="#d97706"
          metalness={0.88}
          roughness={0.2}
        />
      </mesh>
    </>
  )
}
