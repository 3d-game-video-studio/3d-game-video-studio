import { Environment, Lightformer } from '@react-three/drei'
import { useFrame, useThree } from '@react-three/fiber'
import { useContext, useRef, type MutableRefObject } from 'react'
import * as THREE from 'three'
import type { TimelinePhase } from '../../types/studio'
import { StageBgContext } from './stageContext'

export interface CameraTargetOverride {
  pos: [number, number, number]
  lookAt: [number, number, number]
}

interface StudioLightingProps {
  phase: TimelinePhase
  progress: number
  baseCameraPos?: [number, number, number]
  lookAtPos?: [number, number, number]
  cameraOverrideRef?: MutableRefObject<CameraTargetOverride | null>
}

export function StudioLighting({
  phase,
  progress: _progress,
  baseCameraPos = [0, 4.2, 6.4],
  lookAtPos = [0, 0.35, 0],
  cameraOverrideRef,
}: StudioLightingProps) {
  const { camera, size } = useThree()
  const bgColor = useContext(StageBgContext)
  const targetVec = useRef(new THREE.Vector3(...baseCameraPos))
  const lookVec = useRef(new THREE.Vector3(...lookAtPos))

  useFrame((_, delta) => {
    const ov = cameraOverrideRef?.current
    const [bx, by, bz] = ov ? ov.pos : baseCameraPos
    const [lx, ly, lz] = ov ? ov.lookAt : lookAtPos
    const aspect = size.width / Math.max(1, size.height)
    const portraitScale =
      aspect >= 1 ? 1 : Math.min(1.56, 1.04 / Math.max(0.55, aspect))
    const fullViewScale = ov ? Math.min(1.36, portraitScale * 1.04) : 1.12 * portraitScale

    let tx = bx * fullViewScale
    let ty = by * fullViewScale
    let tz = bz * fullViewScale

    if (phase === 'idle' && !ov) {
      const t = performance.now() * 0.0004
      tx += Math.sin(t) * 0.25
      ty += Math.cos(t * 0.7) * 0.08
    }

    targetVec.current.set(tx, ty, tz)
    camera.position.lerp(targetVec.current, Math.min(1, delta * 4.8))
    lookVec.current.lerp(new THREE.Vector3(lx, ly, lz), Math.min(1, delta * 5.2))
    camera.lookAt(lookVec.current)
  })

  return (
    <>
      <color attach="background" args={[bgColor]} />
      <fog attach="fog" args={[bgColor, 18, 42]} />

      <Environment resolution={256} frames={1}>
        <Lightformer
          form="rect"
          intensity={3.2}
          color="#fffaf5"
          scale={[10, 6, 1]}
          position={[0, 8, 2]}
          rotation={[Math.PI / 2, 0, 0]}
        />
        <Lightformer
          form="rect"
          intensity={2.4}
          color="#fde68a"
          scale={[8, 4, 1]}
          position={[-6, 3.5, 4]}
          rotation={[0, Math.PI / 3, 0]}
        />
        <Lightformer
          form="rect"
          intensity={2.2}
          color="#ffffff"
          scale={[8, 4, 1]}
          position={[6, 3.5, 4]}
          rotation={[0, -Math.PI / 3, 0]}
        />
        <Lightformer
          form="ring"
          intensity={1.8}
          color="#38bdf8"
          scale={5}
          position={[0, 2.5, -6]}
        />
      </Environment>

      <ambientLight intensity={0.75} color="#fffaf5" />
      <hemisphereLight args={['#ffffff', bgColor, 0.75]} />

      <spotLight
        position={[4.5, 10, 6]}
        angle={0.52}
        penumbra={0.65}
        intensity={125}
        color="#fffaf5"
        castShadow
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
        shadow-bias={-0.0004}
      />

      <pointLight position={[-5, 4.5, 3.5]} intensity={28} color="#fbbf24" distance={20} />
      <pointLight position={[5, 3.5, 3]} intensity={24} color="#e2e8f0" distance={20} />

      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.82, 0]} receiveShadow>
        <circleGeometry args={[28, 64]} />
        <shadowMaterial transparent opacity={0.44} />
      </mesh>
    </>
  )
}
