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
  progress: _progress,
  baseCameraPos = [0, 4.2, 6.4],
  lookAtPos = [0, 0.35, 0],
}: StudioLightingProps) {
  const { camera, size } = useThree()
  const targetVec = useRef(new THREE.Vector3(...baseCameraPos))
  const lookVec = useRef(new THREE.Vector3(...lookAtPos))

  useFrame((_, delta) => {
    const [bx, by, bz] = baseCameraPos
    // Automatically pull back on narrow/portrait screens so the entire game stays 100% visible
    const aspect = size.width / Math.max(1, size.height)
    const portraitScale = aspect < 1 ? Math.min(1.55, 1.05 / Math.max(0.65, aspect)) : 1
    const fullViewScale = 1.16 * portraitScale

    let tx = bx * fullViewScale
    let ty = by * fullViewScale
    let tz = bz * fullViewScale

    if (phase === 'idle') {
      const t = performance.now() * 0.00035
      tx = bx * fullViewScale + Math.sin(t) * 0.25
      ty = by * fullViewScale + Math.cos(t * 0.7) * 0.08
    }

    targetVec.current.set(tx, ty, tz)
    camera.position.lerp(targetVec.current, Math.min(1, delta * 3.5))
    lookVec.current.set(...lookAtPos)
    camera.lookAt(lookVec.current)
  })

  return (
    <>
      {/* Sleek dark plum-charcoal seamless backdrop matching viral 9:16 studio */}
      <color attach="background" args={['#180f14']} />
      <fog attach="fog" args={['#180f14', 15, 32]} />

      {/* Bright procedural Studio IBL so cups, metallic gold, glass & dice stay vivid */}
      <Environment resolution={256} frames={1}>
        <Lightformer
          form="rect"
          intensity={3.0}
          color="#fffaf5"
          scale={[10, 6, 1]}
          position={[0, 7, 2]}
          rotation={[Math.PI / 2, 0, 0]}
        />
        <Lightformer
          form="rect"
          intensity={2.3}
          color="#fde68a"
          scale={[8, 4, 1]}
          position={[-6, 3, 4]}
          rotation={[0, Math.PI / 3, 0]}
        />
        <Lightformer
          form="rect"
          intensity={2.1}
          color="#fff1f2"
          scale={[8, 4, 1]}
          position={[6, 3, 4]}
          rotation={[0, -Math.PI / 3, 0]}
        />
        <Lightformer
          form="ring"
          intensity={1.7}
          color="#ffffff"
          scale={5}
          position={[0, 2, -6]}
        />
      </Environment>

      <ambientLight intensity={0.75} color="#fff7f9" />
      <hemisphereLight args={['#fff5f7', '#1a0e14', 0.65]} />

      {/* Main studio key spotlight */}
      <spotLight
        position={[4.5, 9.5, 5.5]}
        angle={0.5}
        penumbra={0.65}
        intensity={110}
        color="#fffaf5"
        castShadow
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
        shadow-bias={-0.0004}
      />

      {/* Soft rim highlights */}
      <pointLight position={[-5, 4.5, 3.5]} intensity={28} color="#fbbf24" distance={18} />
      <pointLight position={[5, 3.5, 3]} intensity={24} color="#ffe4e6" distance={18} />

      {/* Seamless shadow-only floor (no horizon seam or box edge) */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.82, 0]} receiveShadow>
        <circleGeometry args={[20, 64]} />
        <shadowMaterial transparent opacity={0.55} />
      </mesh>
    </>
  )
}
