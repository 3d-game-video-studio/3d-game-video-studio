import { useFrame } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import type { FollowComplexity, TimelinePhase } from '../../../types/studio'
import { createCupNumberBadgeTexture } from '../../../utils/canvasTextures'
import { buildSwapPlan } from '../../../utils/gameLogic'
import { easeInOutCubic, easeOutCubic } from '../../../utils/timeline'
import { StudioLighting, type CameraTargetOverride } from '../StudioLighting'

interface CupShuffleArena3DProps {
  cupCount: 3 | 4
  startSlot: number // 0-based
  desiredFinalSlot?: number // 0-based
  shuffleCount: number
  complexity: FollowComplexity
  speedMultiplier: number
  revealAnswer: boolean
  translucent: boolean
  progress: number
  phase: TimelinePhase
  isPlaying: boolean
  roundSeed: number
  onCue?: (cue: 'shuffle' | 'bounce' | 'rattle' | 'pop' | 'flip' | 'finish') => void
}

export function CupShuffleArena3D({
  cupCount,
  startSlot,
  desiredFinalSlot,
  shuffleCount,
  complexity,
  speedMultiplier,
  revealAnswer,
  translucent,
  progress,
  phase,
  isPlaying,
  roundSeed,
  onCue,
}: CupShuffleArena3DProps) {
  const cupRefs = useRef<Array<THREE.Group | null>>([])
  const badgeRefs = useRef<Array<THREE.Mesh | null>>([])
  const ballRef = useRef<THREE.Mesh>(null)
  const cameraOverrideRef = useRef<CameraTargetOverride | null>(null)
  const lastSwapRef = useRef(-1)
  const revealCueRef = useRef(false)

  const badgeTextures = useMemo(
    () => Array.from({ length: cupCount }, (_, i) => createCupNumberBadgeTexture(i + 1)),
    [cupCount],
  )
  useEffect(() => () => badgeTextures.forEach((t) => t.dispose()), [badgeTextures])

  const slots = useMemo<[number, number][]>(() => {
    const spacing = cupCount === 3 ? 1.8 : 1.48
    const half = (cupCount - 1) / 2
    return Array.from({ length: cupCount }, (_, i) => [(i - half) * spacing, 0])
  }, [cupCount])

  const plan = useMemo(
    () =>
      buildSwapPlan(
        cupCount,
        shuffleCount,
        startSlot,
        roundSeed + (translucent ? 101 : 19),
        desiredFinalSlot,
      ),
    [cupCount, shuffleCount, startSlot, roundSeed, translucent, desiredFinalSlot],
  )

  useFrame(() => {
    const cupX = slots.map((s) => s[0])
    const cupZ = slots.map((s) => s[1])
    const cupY = new Array(cupCount).fill(0)
    const cupAtSlot = Array.from({ length: cupCount }, (_, i) => i)

    // Initial cup lift (0.00..0.14) before shuffle starts at 0.14
    if (progress < 0.14) {
      revealCueRef.current = false
      lastSwapRef.current = -1
      const u = progress / 0.14
      const lift =
        u < 0.45
          ? easeOutCubic(u / 0.45) * 0.95
          : (1 - easeInOutCubic((u - 0.45) / 0.55)) * 0.95
      cupY[plan.ballId] = lift
    }

    const shuffleStart = 0.14
    const shuffleEnd = 0.72
    let camFocusX = 0
    let camFocusZ = 0

    if (progress >= shuffleStart && progress < shuffleEnd) {
      const linearT = (progress - shuffleStart) / (shuffleEnd - shuffleStart)
      // Gradually increase speed over shuffle duration
      const exponent = complexity === 'extreme' ? 1.52 : complexity === 'pro' ? 1.38 : 1.24
      const warpedT = Math.min(1, Math.pow(linearT, exponent) * (0.95 + speedMultiplier * 0.05))
      const totalSwaps = plan.swaps.length
      const stepFloat = Math.min(totalSwaps - 0.0001, Math.max(0, warpedT * totalSwaps))
      const stepIdx = Math.floor(stepFloat)
      const localFrac = stepFloat - stepIdx

      if (isPlaying && stepIdx !== lastSwapRef.current) {
        lastSwapRef.current = stepIdx
        onCue?.('shuffle')
      }

      for (let i = 0; i < stepIdx; i++) {
        const { slotA, slotB } = plan.swaps[i]
        ;[cupAtSlot[slotA], cupAtSlot[slotB]] = [cupAtSlot[slotB], cupAtSlot[slotA]]
      }
      for (let slot = 0; slot < cupCount; slot++) {
        const cid = cupAtSlot[slot]
        cupX[cid] = slots[slot][0]
        cupZ[cid] = slots[slot][1]
      }

      const active = plan.swaps[stepIdx]
      if (active) {
        const cupA = cupAtSlot[active.slotA]
        const cupB = cupAtSlot[active.slotB]
        const [xA, zA] = slots[active.slotA]
        const [xB, zB] = slots[active.slotB]
        const frac = easeInOutCubic(localFrac)
        const dx = xB - xA
        const dz = zB - zA
        const dist = Math.hypot(dx, dz) || 1
        const nx = -dz / dist
        const nz = dx / dist
        const arcAmp =
          Math.min(1.65, Math.max(0.85, dist * 0.56)) *
          (complexity === 'extreme' ? 1.2 : 1) *
          active.arcSign
        const arcOffset = Math.sin(frac * Math.PI) * arcAmp

        cupX[cupA] = THREE.MathUtils.lerp(xA, xB, frac) + nx * arcOffset
        cupZ[cupA] = THREE.MathUtils.lerp(zA, zB, frac) + nz * arcOffset
        cupX[cupB] = THREE.MathUtils.lerp(xB, xA, frac) - nx * arcOffset
        cupZ[cupB] = THREE.MathUtils.lerp(zB, zA, frac) - nz * arcOffset

        camFocusX = ((cupX[cupA] + cupX[cupB]) / 2) * 0.28
        camFocusZ = ((cupZ[cupA] + cupZ[cupB]) / 2) * 0.2
      }
    } else if (progress >= shuffleEnd) {
      for (const { slotA, slotB } of plan.swaps) {
        ;[cupAtSlot[slotA], cupAtSlot[slotB]] = [cupAtSlot[slotB], cupAtSlot[slotA]]
      }
      for (let slot = 0; slot < cupCount; slot++) {
        const cid = cupAtSlot[slot]
        cupX[cid] = slots[slot][0]
        cupZ[cid] = slots[slot][1]
      }

      if (revealAnswer && progress >= 0.86) {
        if (isPlaying && !revealCueRef.current) {
          revealCueRef.current = true
          onCue?.('pop')
        }
        const revealLift = easeOutCubic(Math.min(1, (progress - 0.86) / 0.06))
        cupY[plan.ballId] = revealLift * 1.15
        camFocusX = cupX[plan.ballId] * 0.35
      }
    }

    const badgeScale =
      progress >= shuffleEnd ? easeOutCubic(Math.min(1, (progress - shuffleEnd) / 0.05)) : 0

    for (let cid = 0; cid < cupCount; cid++) {
      const grp = cupRefs.current[cid]
      if (grp) grp.position.set(cupX[cid], cupY[cid], cupZ[cid])
      const badge = badgeRefs.current[cid]
      if (badge) {
        badge.visible = badgeScale > 0.01
        badge.scale.setScalar(badgeScale)
      }
    }

    if (ballRef.current) {
      const bx = cupX[plan.ballId]
      const bz = cupZ[plan.ballId]
      ballRef.current.position.set(bx, 0.22, bz)
      const isInitialInspect = progress < 0.14
      const isFinalReveal = revealAnswer && progress >= 0.86
      ballRef.current.visible = translucent || isInitialInspect || isFinalReveal
    }

    // Dynamic camera follow
    cameraOverrideRef.current = {
      pos: [camFocusX, progress >= 0.86 && revealAnswer ? 3.55 : 4.2, 6.2],
      lookAt: [camFocusX, 0.45, camFocusZ],
    }
  })

  return (
    <>
      <StudioLighting
        phase={phase}
        progress={progress}
        baseCameraPos={[0, 4.2, 6.2]}
        lookAtPos={[0, 0.45, 0]}
        cameraOverrideRef={cameraOverrideRef}
      />

      {/* Rich Felt Casino Table */}
      <group position={[0, -0.15, 0]}>
        <mesh position={[0, -0.05, 0]} receiveShadow>
          <boxGeometry args={[8.6, 0.26, 4.8]} />
          <meshStandardMaterial
            color={translucent ? '#0f2d3f' : '#0f5c41'}
            metalness={0.08}
            roughness={0.78}
          />
        </mesh>
        <mesh position={[0, -0.18, 0]} castShadow>
          <boxGeometry args={[9.0, 0.28, 5.2]} />
          <meshStandardMaterial color="#3b1a0c" metalness={0.22} roughness={0.32} />
        </mesh>
      </group>

      {/* Luminous Golden Ball */}
      <mesh ref={ballRef} position={[slots[startSlot][0], 0.22, 0]} castShadow>
        <sphereGeometry args={[0.24, 32, 32]} />
        <meshStandardMaterial
          color="#fbbf24"
          metalness={0.55}
          roughness={0.14}
          emissive="#f59e0b"
          emissiveIntensity={translucent ? 0.38 : 0.16}
        />
      </mesh>

      {/* Cups / Transparent Containers */}
      {slots.map((_, idx) => (
        <group
          key={idx}
          ref={(el) => {
            cupRefs.current[idx] = el
          }}
        >
          {/* Cup Body */}
          <mesh position={[0, 0.62, 0]} castShadow={!translucent} receiveShadow>
            <cylinderGeometry args={[0.35, 0.56, 1.24, 36, 1, translucent]} />
            {translucent ? (
              <meshPhysicalMaterial
                color="#bae6fd"
                transparent
                opacity={0.42}
                roughness={0.08}
                metalness={0.08}
                clearcoat={1}
                clearcoatRoughness={0.06}
                side={THREE.DoubleSide}
              />
            ) : (
              <meshStandardMaterial color="#b91c1c" metalness={0.28} roughness={0.26} />
            )}
          </mesh>

          {/* Bottom metallic rim */}
          <mesh position={[0, 0.03, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow>
            <torusGeometry args={[0.56, 0.036, 14, 36]} />
            <meshStandardMaterial
              color={translucent ? '#e2e8f0' : '#f5d77a'}
              metalness={0.94}
              roughness={0.16}
            />
          </mesh>

          {/* Top crown cap & finial */}
          <mesh position={[0, 1.24, 0]} castShadow>
            <cylinderGeometry args={[0.35, 0.36, 0.07, 36]} />
            <meshStandardMaterial
              color={translucent ? '#38bdf8' : '#d4af37'}
              metalness={0.9}
              roughness={0.2}
            />
          </mesh>
          <mesh position={[0, 1.32, 0]} castShadow>
            <sphereGeometry args={[0.1, 20, 20]} />
            <meshStandardMaterial color="#fde68a" metalness={0.95} roughness={0.14} />
          </mesh>

          {/* Post-Shuffle Number Medallion Badge (1..N) */}
          <mesh
            ref={(el) => {
              badgeRefs.current[idx] = el
            }}
            position={[0, 1.88, 0]}
            visible={false}
          >
            <planeGeometry args={[0.7, 0.7]} />
            <meshBasicMaterial map={badgeTextures[idx]} transparent />
          </mesh>
        </group>
      ))}
    </>
  )
}
