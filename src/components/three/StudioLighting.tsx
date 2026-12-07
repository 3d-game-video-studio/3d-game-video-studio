import { Environment, Lightformer } from '@react-three/drei'
import { useFrame, useThree } from '@react-three/fiber'
import { useEffect, useMemo, useRef, type MutableRefObject } from 'react'
import * as THREE from 'three'
import type { CameraMode, TimelinePhase } from '../../types/studio'
import { createWoodGrainTexture } from '../../utils/canvasTextures'

export interface CameraTargetOverride {
  pos: [number, number, number]
  lookAt: [number, number, number]
}

interface StudioLightingProps {
  phase: TimelinePhase
  progress: number
  cameraMode?: CameraMode
  baseCameraPos?: [number, number, number]
  lookAtPos?: [number, number, number]
  cameraOverrideRef?: MutableRefObject<CameraTargetOverride | null>
  tableY?: number
  showWoodTable?: boolean
}

export function StudioLighting({
  phase,
  progress: _progress,
  cameraMode = 'cinematic',
  baseCameraPos = [0, 4.2, 6.4],
  lookAtPos = [0, 0.35, 0],
  cameraOverrideRef,
  tableY = -0.82,
  showWoodTable = true,
}: StudioLightingProps) {
  const { camera, size } = useThree()
  const targetVec = useRef(new THREE.Vector3(...baseCameraPos))
  const lookVec = useRef(new THREE.Vector3(...lookAtPos))

  const woodTex = useMemo(() => {
    const t = createWoodGrainTexture('walnut')
    t.repeat.set(5, 4)
    return t
  }, [])
  useEffect(() => () => woodTex.dispose(), [woodTex])

  useFrame((_, delta) => {
    const ov = cameraOverrideRef?.current
    let [bx, by, bz] = ov ? ov.pos : baseCameraPos
    let [lx, ly, lz] = ov ? ov.lookAt : lookAtPos

    if (cameraMode === 'top') {
      bx = lx
      by = Math.max(7.6, by * 1.5)
      bz = lz + 1.15
    } else if (cameraMode === 'front') {
      by = Math.max(1.8, by * 0.58)
      bz = Math.max(5.8, bz * 1.05)
    } else if (cameraMode === 'side') {
      bx = Math.max(5.2, Math.abs(bz) * 0.72)
      by = Math.max(2.9, by * 0.78)
      bz = Math.max(3.6, bz * 0.65)
    } else if (cameraMode === 'closeup') {
      bx *= 0.72
      by *= 0.76
      bz *= 0.72
    }

    const aspect = size.width / Math.max(1, size.height)
    const portraitScale =
      aspect >= 1 ? 1 : Math.min(1.82, 1.06 / Math.max(0.54, aspect))
    const fullViewScale = ov && cameraMode === 'cinematic' ? portraitScale * 1.08 : 1.12 * portraitScale

    const now = performance.now() * 0.001
    const breathX =
      Math.sin(now * 0.85) * 0.032 +
      (phase === 'idle' && !ov && cameraMode === 'cinematic' ? Math.sin(now * 0.35) * 0.14 : 0)
    const breathY = Math.cos(now * 0.65) * 0.02

    const tx = bx * fullViewScale + breathX
    const ty = by * fullViewScale + breathY
    const tz = bz * fullViewScale

    targetVec.current.set(tx, ty, tz)
    camera.position.lerp(targetVec.current, Math.min(1, delta * 4.8))
    lookVec.current.lerp(new THREE.Vector3(lx, ly, lz), Math.min(1, delta * 5.2))
    camera.lookAt(lookVec.current)
  })

  return (
    <>
      <color attach="background" args={['#110d0a']} />
      <fog attach="fog" args={['#110d0a', 16, 40]} />

      <Environment resolution={256} frames={1}>
        <Lightformer
          form="rect"
          intensity={3.0}
          color="#fff4e6"
          scale={[10, 6, 1]}
          position={[0, 8, 2]}
          rotation={[Math.PI / 2, 0, 0]}
        />
        <Lightformer
          form="rect"
          intensity={2.2}
          color="#fed7aa"
          scale={[8, 4, 1]}
          position={[-6, 3.5, 4]}
          rotation={[0, Math.PI / 3, 0]}
        />
        <Lightformer
          form="rect"
          intensity={1.9}
          color="#e0f2fe"
          scale={[8, 4, 1]}
          position={[6, 3.5, 4]}
          rotation={[0, -Math.PI / 3, 0]}
        />
        <Lightformer
          form="ring"
          intensity={1.5}
          color="#fde68a"
          scale={5}
          position={[0, 2.5, -6]}
        />
      </Environment>

      <ambientLight intensity={0.54} color="#fff7ed" />
      <hemisphereLight args={['#ffedd5', '#1c140e', 0.65]} />

      <spotLight
        position={[4.2, 9.8, 5.5]}
        angle={0.55}
        penumbra={0.75}
        intensity={145}
        color="#fff6eb"
        castShadow
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
        shadow-bias={-0.0003}
      />

      <pointLight position={[-5.2, 4.2, 3.5]} intensity={26} color="#fbbf24" distance={22} />
      <pointLight position={[5.2, 3.6, 3]} intensity={18} color="#dbeafe" distance={22} />

      {showWoodTable && (
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, tableY, 0]} receiveShadow>
          <planeGeometry args={[36, 32]} />
          <meshStandardMaterial map={woodTex} metalness={0.08} roughness={0.44} />
        </mesh>
      )}
    </>
  )
}
