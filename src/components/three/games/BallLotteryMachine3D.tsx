import { useFrame } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { createLotteryBallTexture } from '../../../utils/canvasTextures'
import {
  easeInOutCubic,
  easeOutCubic,
  getSpinMotionCurve,
  getSpinMotionSpeed,
  seededRandom,
  type GameSceneProps,
} from '../../../utils/timeline'
import { StudioLighting } from '../StudioLighting'

const BALL_COUNT = 15
const BALL_COLORS = [
  '#b91c1c',
  '#1d4ed8',
  '#047857',
  '#b45309',
  '#6d28d9',
  '#0f766e',
  '#be185d',
  '#1e293b',
]

export function BallLotteryMachine3D({
  targetResult,
  progress,
  phase,
  isPlaying,
  roundSeed,
  onCue,
}: GameSceneProps) {
  const ballRefs = useRef<Array<THREE.Mesh | null>>([])
  const lastRattleRef = useRef(0)
  const poppedRef = useRef(false)

  const targetNum = Math.max(1, Math.min(BALL_COUNT, Number(targetResult) || 1))
  const targetIdx = targetNum - 1

  const ballTextures = useMemo(
    () =>
      Array.from({ length: BALL_COUNT }, (_, i) =>
        createLotteryBallTexture(i + 1, BALL_COLORS[i % BALL_COLORS.length]),
      ),
    [],
  )

  useEffect(() => () => ballTextures.forEach((t) => t.dispose()), [ballTextures])

  const ballSeeds = useMemo(() => {
    const rng = seededRandom(roundSeed + 409)
    return Array.from({ length: BALL_COUNT }, (_, i) => ({
      phaseX: rng() * Math.PI * 2,
      phaseY: rng() * Math.PI * 2,
      phaseZ: rng() * Math.PI * 2,
      speed: 3.4 + rng() * 2.8,
      restAngle: (i / BALL_COUNT) * Math.PI * 2,
      restRing: 0.45 + (i % 3) * 0.25,
    }))
  }, [roundSeed])

  useFrame(() => {
    const chamberCenterY = 1.45
    const chamberRadius = 1.32

    if (progress < 0.2) {
      poppedRef.current = false
    }

    // Sound cues during swirl & extraction
    if (isPlaying && progress >= 0.2 && progress < 0.72) {
      const now = performance.now()
      if (now - lastRattleRef.current > (progress > 0.6 ? 210 : 120)) {
        lastRattleRef.current = now
        onCue?.('rattle')
      }
    }
    if (isPlaying && progress >= 0.72 && !poppedRef.current) {
      poppedRef.current = true
      onCue?.('pop')
    }

    ballSeeds.forEach((seed, i) => {
      const mesh = ballRefs.current[i]
      if (!mesh) return

      const isTarget = i === targetIdx

      if (progress < 0.2) {
        // Resting neatly in bottom bowl of glass drum
        const bx = Math.cos(seed.restAngle) * seed.restRing * 0.85
        const bz = Math.sin(seed.restAngle) * seed.restRing * 0.85
        const by = 0.45 + Math.floor(i / 6) * 0.24
        mesh.position.set(bx, by, bz)
        mesh.rotation.set(0, -Math.PI / 2, 0)
        mesh.scale.setScalar(1)
        return
      }

      // Target ball exits machine during 0.70..0.82 onto front showcase pedestal!
      if (isTarget && progress >= 0.7) {
        const u = Math.min(1, (progress - 0.7) / 0.12)
        if (u < 0.5) {
          // Rise up central tube
          const t = easeInOutCubic(u / 0.5)
          mesh.position.set(0, THREE.MathUtils.lerp(1.4, 3.05, t), 0)
        } else {
          // Roll forward & down chute to showcase pedestal [0, 0.42, 2.35]
          const t = easeOutCubic((u - 0.5) / 0.5)
          mesh.position.set(
            0,
            THREE.MathUtils.lerp(3.05, 0.35, t),
            THREE.MathUtils.lerp(0, 2.35, t),
          )
        }
        // Face number straight toward camera (+Z)
        mesh.rotation.set(0, -Math.PI / 2, 0)
        mesh.scale.setScalar(THREE.MathUtils.lerp(1, 1.55, u))
        return
      }

      // Swirl balls inside glass sphere: start -> fast mid-game boost -> slow down -> stop
      const speed = getSpinMotionSpeed(progress)
      const swirlIntensity = progress < 0.8 ? 0.2 + speed * 0.95 : 0.08
      const t = getSpinMotionCurve(progress) * 18 * seed.speed

      if (progress >= 0.8) {
        // Settled back down inside drum
        const bx = Math.cos(seed.restAngle) * seed.restRing * 0.85
        const bz = Math.sin(seed.restAngle) * seed.restRing * 0.85
        const by = 0.42 + Math.floor(i / 6) * 0.22
        mesh.position.lerp(new THREE.Vector3(bx, by, bz), 0.1)
      } else {
        const rx = Math.sin(t + seed.phaseX) * chamberRadius * 0.76 * swirlIntensity
        const ry =
          chamberCenterY +
          Math.cos(t * 1.17 + seed.phaseY) * chamberRadius * 0.72 * swirlIntensity -
          (1 - swirlIntensity) * 0.55
        const rz = Math.cos(t * 0.93 + seed.phaseZ) * chamberRadius * 0.76 * swirlIntensity
        mesh.position.set(rx, Math.max(0.42, ry), rz)
      }
      mesh.rotation.x += 0.09 * swirlIntensity
      mesh.rotation.y += 0.12 * swirlIntensity
      mesh.scale.setScalar(1)
    })
  })

  return (
    <>
      <StudioLighting phase={phase} progress={progress} baseCameraPos={[0, 2.5, 6.8]} lookAtPos={[0, 1.3, 0.4]} />

      {/* Metallic Gold & Mahogany Pedestal Base */}
      <group position={[0, -0.52, 0]}>
        <mesh position={[0, 0.25, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[1.45, 1.75, 0.5, 48]} />
          <meshStandardMaterial color="#6b2d16" metalness={0.22} roughness={0.28} />
        </mesh>
        <mesh position={[0, 0.54, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[1.38, 0.07, 16, 48]} />
          <meshStandardMaterial color="#f59e0b" metalness={0.92} roughness={0.16} />
        </mesh>
      </group>

      {/* Transparent Glass Lottery Chamber */}
      <group position={[0, 1.45, 0]}>
        <mesh>
          <sphereGeometry args={[1.68, 48, 48]} />
          <meshPhysicalMaterial
            color="#e2e8f0"
            transparent
            opacity={0.22}
            roughness={0.08}
            metalness={0.05}
            reflectivity={0.9}
            depthWrite={false}
          />
        </mesh>
        {/* Gold Equatorial & Meridian Rings */}
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[1.69, 0.045, 16, 64]} />
          <meshStandardMaterial color="#d4af37" metalness={0.95} roughness={0.16} />
        </mesh>
        <mesh>
          <torusGeometry args={[1.69, 0.03, 14, 64]} />
          <meshStandardMaterial color="#b98a1c" metalness={0.92} roughness={0.2} />
        </mesh>

        {/* Top Extraction Tube */}
        <mesh position={[0, 1.65, 0]}>
          <cylinderGeometry args={[0.28, 0.28, 0.65, 24]} />
          <meshPhysicalMaterial
            color="#f8fafc"
            transparent
            opacity={0.28}
            roughness={0.1}
            depthWrite={false}
          />
        </mesh>
        <mesh position={[0, 1.98, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.29, 0.04, 12, 32]} />
          <meshStandardMaterial color="#d4af37" metalness={0.95} roughness={0.15} />
        </mesh>
      </group>

      {/* Front Golden Extraction Chute & Showcase Cup */}
      <group position={[0, 0, 2.35]}>
        <mesh position={[0, -0.34, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[0.52, 0.68, 0.9, 32]} />
          <meshStandardMaterial color="#0f6b47" metalness={0.15} roughness={0.55} />
        </mesh>
        <mesh position={[0, 0.14, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.45, 0.06, 16, 36]} />
          <meshStandardMaterial color="#d4af37" metalness={0.95} roughness={0.15} />
        </mesh>
      </group>

      {/* 15 Numbered 3D Spheres */}
      {ballSeeds.map((_, idx) => (
        <mesh
          key={idx}
          ref={(el) => {
            ballRefs.current[idx] = el
          }}
          castShadow
        >
          <sphereGeometry args={[0.21, 24, 24]} />
          <meshStandardMaterial map={ballTextures[idx]} metalness={0.22} roughness={0.18} />
        </mesh>
      ))}
    </>
  )
}
