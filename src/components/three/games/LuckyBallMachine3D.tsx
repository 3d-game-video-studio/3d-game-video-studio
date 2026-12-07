import { useFrame } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { getColorHex } from '../../../data/games'
import type { GameSceneProps } from '../../../types/studio'
import { createLotteryBallTexture, createWoodGrainTexture } from '../../../utils/canvasTextures'
import {
  easeInOutCubic,
  easeOutCubic,
  getSpinMotionCurve,
  getSpinMotionSpeed,
  seededRandom,
} from '../../../utils/timeline'
import { StudioLighting, type CameraTargetOverride } from '../StudioLighting'

export function LuckyBallMachine3D({
  config,
  progress,
  actionProgress,
  phase,
  isPlaying,
  roundSeed,
  resolvedResultValue,
  onCue,
}: GameSceneProps) {
  const ballRefs = useRef<Array<THREE.Mesh | null>>([])
  const paddleRef = useRef<THREE.Group>(null)
  const cameraOverrideRef = useRef<CameraTargetOverride | null>(null)
  const lastRattleRef = useRef(0)
  const poppedRef = useRef(false)

  const numbers = config.lotteryNumbers.length >= 4 ? config.lotteryNumbers : [1, 2, 3, 4, 5, 6]
  const palette = config.lotteryColors.length >= 2 ? config.lotteryColors : ['Crimson', 'Cobalt', 'Emerald', 'Amber']
  const winningNum = Number(resolvedResultValue) || numbers[0]
  const targetIdx = Math.max(0, numbers.indexOf(winningNum))

  const woodTex = useMemo(() => createWoodGrainTexture('mahogany'), [])
  const ballTextures = useMemo(
    () =>
      numbers.map((num, i) =>
        createLotteryBallTexture(num, getColorHex(palette[i % palette.length])),
      ),
    [numbers, palette],
  )
  useEffect(() => {
    return () => {
      woodTex.dispose()
      ballTextures.forEach((t) => t.dispose())
    }
  }, [woodTex, ballTextures])

  const ballRadius = numbers.length >= 30 ? 0.16 : 0.21

  const ballSeeds = useMemo(() => {
    const rng = seededRandom(roundSeed + 409)
    return numbers.map((_, i) => ({
      phaseX: rng() * Math.PI * 2,
      phaseY: rng() * Math.PI * 2,
      phaseZ: rng() * Math.PI * 2,
      speed: (3.2 + rng() * 2.6) * config.speedMultiplier,
      restAngle: (i / numbers.length) * Math.PI * 2,
      restRing: 0.35 + (i % 4) * 0.2,
    }))
  }, [numbers, roundSeed, config.speedMultiplier])

  const scratchPos = useMemo(() => numbers.map(() => new THREE.Vector3()), [numbers])

  useFrame((_, delta) => {
    const chamberCenterY = 1.45
    const chamberRadius = 1.32

    if (phase === 'idle' || phase === 'intro' || phase === 'setup') {
      poppedRef.current = false
    }

    if (paddleRef.current) {
      const spinRate =
        phase === 'action' ? 2 + getSpinMotionSpeed(actionProgress, 0, 1) * 14 : 0
      paddleRef.current.rotation.y += delta * spinRate
    }

    if (isPlaying && phase === 'action' && actionProgress < 0.85) {
      const now = performance.now()
      if (now - lastRattleRef.current > (actionProgress > 0.7 ? 200 : 115)) {
        lastRattleRef.current = now
        onCue?.('rattle')
      }
    }
    if (isPlaying && phase === 'action' && actionProgress >= 0.85 && !poppedRef.current) {
      poppedRef.current = true
      onCue?.('pop')
    }

    const activeIndices: number[] = []

    ballSeeds.forEach((seed, i) => {
      const isTarget = i === targetIdx
      if (phase === 'idle' || phase === 'intro' || phase === 'setup') {
        const bx = Math.cos(seed.restAngle) * seed.restRing * 0.86
        const bz = Math.sin(seed.restAngle) * seed.restRing * 0.86
        const by = 0.44 + Math.floor(i / 8) * 0.18
        scratchPos[i].set(bx, by, bz)
        return
      }

      if (
        isTarget &&
        ((phase === 'action' && actionProgress >= 0.82) ||
          phase === 'thinking' ||
          phase === 'reveal' ||
          phase === 'ending')
      ) {
        const u =
          phase === 'action' ? Math.min(1, (actionProgress - 0.82) / 0.18) : 1
        if (u < 0.5) {
          const t = easeInOutCubic(u / 0.5)
          scratchPos[i].set(0, THREE.MathUtils.lerp(1.4, 3.05, t), 0)
        } else {
          const t = easeOutCubic((u - 0.5) / 0.5)
          scratchPos[i].set(
            0,
            THREE.MathUtils.lerp(3.05, 0.32, t),
            THREE.MathUtils.lerp(0, 2.42, t),
          )
        }
        return
      }

      const speed = phase === 'action' ? getSpinMotionSpeed(actionProgress, 0, 1) : 0
      const swirl = phase === 'action' ? 0.24 + speed * 0.96 : 0.08
      const t = getSpinMotionCurve(actionProgress, 0, 1) * 18 * seed.speed

      if (phase !== 'action') {
        const bx = Math.cos(seed.restAngle) * seed.restRing * 0.86
        const bz = Math.sin(seed.restAngle) * seed.restRing * 0.86
        const by = 0.4 + Math.floor(i / 8) * 0.16
        scratchPos[i].lerp(new THREE.Vector3(bx, by, bz), 0.12)
      } else {
        activeIndices.push(i)
        const rx = Math.sin(t + seed.phaseX) * chamberRadius * 0.76 * swirl
        const ry =
          chamberCenterY +
          Math.cos(t * 1.17 + seed.phaseY) * chamberRadius * 0.72 * swirl -
          (1 - swirl) * 0.52
        const rz = Math.cos(t * 0.93 + seed.phaseZ) * chamberRadius * 0.76 * swirl
        scratchPos[i].set(rx, Math.max(0.4, ry), rz)
      }
    })

    const minDist = ballRadius * 2.02
    for (let a = 0; a < activeIndices.length; a++) {
      for (let b = a + 1; b < activeIndices.length; b++) {
        const pa = scratchPos[activeIndices[a]]
        const pb = scratchPos[activeIndices[b]]
        const dx = pb.x - pa.x
        const dy = pb.y - pa.y
        const dz = pb.z - pa.z
        const dist = Math.hypot(dx, dy, dz) || 0.001
        if (dist < minDist) {
          const push = (minDist - dist) * 0.5
          const nx = dx / dist
          const ny = dy / dist
          const nz = dz / dist
          pa.x -= nx * push
          pa.y -= ny * push
          pa.z -= nz * push
          pb.x += nx * push
          pb.y += ny * push
          pb.z += nz * push
        }
      }
    }

    ballSeeds.forEach((_, i) => {
      const mesh = ballRefs.current[i]
      if (!mesh) return
      mesh.position.copy(scratchPos[i])

      if (
        i === targetIdx &&
        ((phase === 'action' && actionProgress >= 0.82) ||
          phase === 'thinking' ||
          phase === 'reveal' ||
          phase === 'ending')
      ) {
        const u = phase === 'action' ? Math.min(1, (actionProgress - 0.82) / 0.18) : 1
        mesh.rotation.set(0, -Math.PI / 2, 0)
        mesh.scale.setScalar(THREE.MathUtils.lerp(1, 1.55, u))
      } else if (phase !== 'action') {
        mesh.rotation.set(0, -Math.PI / 2, 0)
        mesh.scale.setScalar(1)
      } else {
        mesh.rotation.x += 0.09
        mesh.rotation.y += 0.12
        mesh.scale.setScalar(1)
      }
    })

    const isExtracted =
      phase === 'reveal' || phase === 'ending' || (phase === 'thinking' && config.lotteryCameraStyle === 'closeup')
    if (isExtracted && config.revealAnswer) {
      cameraOverrideRef.current = {
        pos: [0, 2.05, 4.75],
        lookAt: [0, 0.48, 2.25],
      }
    } else if (config.lotteryCameraStyle === 'wide') {
      cameraOverrideRef.current = { pos: [0, 3.6, 7.6], lookAt: [0, 1.3, 0.35] }
    } else {
      cameraOverrideRef.current = { pos: [0, 3.1, 6.7], lookAt: [0, 1.35, 0.4] }
    }
  })

  return (
    <>
      <StudioLighting
        phase={phase}
        progress={progress}
        cameraMode={config.cameraMode}
        baseCameraPos={[0, 3.2, 6.9]}
        lookAtPos={[0, 1.35, 0.4]}
        cameraOverrideRef={cameraOverrideRef}
        tableY={-0.58}
      />

      {/* Mahogany & Brass Motor Blower Base */}
      <group position={[0, -0.58, 0]}>
        <mesh position={[0, 0.18, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[1.68, 1.98, 0.36, 48]} />
          <meshStandardMaterial map={woodTex} metalness={0.22} roughness={0.34} />
        </mesh>
        <mesh position={[0, 0.38, 0]}>
          <torusGeometry args={[1.68, 0.06, 16, 48]} />
          <meshStandardMaterial color="#d4af37" metalness={0.94} roughness={0.16} />
        </mesh>

        <group ref={paddleRef} position={[0, 0.45, 0]}>
          <mesh rotation={[0, 0, Math.PI / 2]}>
            <boxGeometry args={[0.08, 2.2, 0.14]} />
            <meshStandardMaterial color="#d4af37" metalness={0.92} roughness={0.2} />
          </mesh>
          <mesh rotation={[0, Math.PI / 2, Math.PI / 2]}>
            <boxGeometry args={[0.08, 2.2, 0.14]} />
            <meshStandardMaterial color="#d4af37" metalness={0.92} roughness={0.2} />
          </mesh>
        </group>
      </group>

      {/* Crystal Acrylic Mixing Globe */}
      <mesh position={[0, 1.45, 0]}>
        <sphereGeometry args={[1.65, 48, 48]} />
        <meshPhysicalMaterial
          color="#f0f9ff"
          transparent
          opacity={0.26}
          roughness={0.04}
          metalness={0.04}
          reflectivity={0.96}
          clearcoat={1}
          clearcoatRoughness={0.03}
        />
      </mesh>

      <mesh position={[0, 1.45, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[1.67, 0.045, 16, 64]} />
        <meshStandardMaterial color="#d4af37" metalness={0.95} roughness={0.16} />
      </mesh>
      <mesh position={[0, 2.2, 0]} castShadow>
        <cylinderGeometry args={[0.3, 0.34, 1.8, 24]} />
        <meshStandardMaterial color="#b98a1c" metalness={0.92} roughness={0.2} />
      </mesh>

      {/* Clear Extraction Chute + Brass Ball Collection Tray */}
      <mesh position={[0, 1.75, 1.25]} rotation={[-0.78, 0, 0]}>
        <cylinderGeometry args={[0.25, 0.25, 2.7, 20, 1, true]} />
        <meshPhysicalMaterial
          color="#e2e8f0"
          transparent
          opacity={0.32}
          roughness={0.05}
          side={THREE.DoubleSide}
        />
      </mesh>

      <group position={[0, -0.58, 2.42]}>
        <mesh position={[0, 0.24, 0]} castShadow receiveShadow>
          <boxGeometry args={[1.25, 0.42, 0.95]} />
          <meshStandardMaterial map={woodTex} metalness={0.24} roughness={0.32} />
        </mesh>
        <mesh position={[0, 0.48, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.42, 0.055, 14, 32]} />
          <meshStandardMaterial color="#d4af37" metalness={0.96} roughness={0.14} />
        </mesh>
      </group>

      {numbers.map((num, idx) => (
        <mesh
          key={`${num}-${idx}`}
          ref={(el) => {
            ballRefs.current[idx] = el
          }}
          castShadow
        >
          <sphereGeometry args={[ballRadius, 24, 24]} />
          <meshPhysicalMaterial
            map={ballTextures[idx]}
            metalness={0.08}
            roughness={0.09}
            clearcoat={1}
            clearcoatRoughness={0.06}
          />
        </mesh>
      ))}
    </>
  )
}
