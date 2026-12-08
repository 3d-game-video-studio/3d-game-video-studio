import { useFrame } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import type { CameraMode, CupCountOption, DifficultyLevel, TimelinePhase } from '../../../types/studio'
import {
  createCupNumberBadgeTexture,
  createFeltTableTexture,
  createWoodGrainTexture,
} from '../../../utils/canvasTextures'
import { buildSwapPlan } from '../../../utils/gameLogic'
import { easeInOutCubic, easeOutCubic, getSpinMotionCurve } from '../../../utils/timeline'
import { StudioLighting, type CameraTargetOverride } from '../StudioLighting'

interface CupShuffleArena3DProps {
  cupCount: CupCountOption
  startSlot: number
  desiredFinalSlot?: number
  shuffleCount: number
  difficulty: DifficultyLevel
  speedMultiplier: number
  revealAnswer: boolean
  cameraMode: CameraMode
  progress: number
  actionProgress: number
  phase: TimelinePhase
  isPlaying: boolean
  roundSeed: number
  onCue?: (cue: 'shuffle' | 'pop') => void
}

function getCupGridLayout(count: CupCountOption) {
  switch (count) {
    case 3:
      return { cols: 3, rows: 1, spacingX: 1.48, spacingZ: 0, cupScale: 0.96, camY: 4.3, camZ: 6.6 }
    case 4:
      return { cols: 4, rows: 1, spacingX: 1.18, spacingZ: 0, cupScale: 0.88, camY: 4.4, camZ: 6.8 }
    case 6:
      return { cols: 3, rows: 2, spacingX: 1.24, spacingZ: 1.28, cupScale: 0.78, camY: 4.7, camZ: 6.9 }
    case 8:
      return { cols: 4, rows: 2, spacingX: 0.98, spacingZ: 1.26, cupScale: 0.68, camY: 4.9, camZ: 7.0 }
    case 10:
      return { cols: 5, rows: 2, spacingX: 0.82, spacingZ: 1.18, cupScale: 0.58, camY: 5.1, camZ: 7.1 }
    case 15:
      return { cols: 5, rows: 3, spacingX: 0.8, spacingZ: 1.04, cupScale: 0.54, camY: 5.4, camZ: 7.4 }
    case 20:
      return { cols: 5, rows: 4, spacingX: 0.76, spacingZ: 0.96, cupScale: 0.5, camY: 5.8, camZ: 7.6 }
  }
}

export function CupShuffleArena3D({
  cupCount,
  startSlot,
  desiredFinalSlot,
  shuffleCount,
  difficulty,
  speedMultiplier: _speedMultiplier,
  revealAnswer: _revealAnswer,
  cameraMode,
  progress,
  actionProgress,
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
  const setupTimerRef = useRef(0)

  const feltTex = useMemo(() => createFeltTableTexture('emerald'), [])
  const woodRailTex = useMemo(() => createWoodGrainTexture('mahogany'), [])
  const cupWoodTex = useMemo(() => createWoodGrainTexture('mahogany'), [])
  const badgeTextures = useMemo(
    () => Array.from({ length: cupCount }, (_, i) => createCupNumberBadgeTexture(i + 1)),
    [cupCount],
  )

  const cupLatheGeom = useMemo(() => {
    const pts = [
      new THREE.Vector2(0.54, 0.0),
      new THREE.Vector2(0.56, 0.05),
      new THREE.Vector2(0.51, 0.14),
      new THREE.Vector2(0.45, 0.65),
      new THREE.Vector2(0.39, 1.08),
      new THREE.Vector2(0.35, 1.24),
      new THREE.Vector2(0.0, 1.25),
    ]
    return new THREE.LatheGeometry(pts, 36)
  }, [])

  useEffect(() => {
    feltTex.needsUpdate = true
    woodRailTex.needsUpdate = true
    cupWoodTex.needsUpdate = true
    badgeTextures.forEach((t) => {
      t.needsUpdate = true
    })
    return () => {
      feltTex.dispose()
      woodRailTex.dispose()
      cupWoodTex.dispose()
      cupLatheGeom.dispose()
      badgeTextures.forEach((t) => t.dispose())
    }
  }, [feltTex, woodRailTex, cupWoodTex, cupLatheGeom, badgeTextures])

  const layout = useMemo(() => getCupGridLayout(cupCount), [cupCount])

  const slots = useMemo<[number, number][]>(() => {
    const { cols, rows, spacingX, spacingZ } = layout
    return Array.from({ length: cupCount }, (_, i) => {
      const r = Math.floor(i / cols)
      const c = i % cols
      const x = (c - (cols - 1) / 2) * spacingX
      const z = (r - (rows - 1) / 2) * spacingZ
      return [x, z]
    })
  }, [cupCount, layout])

  const safeStart = Math.max(0, Math.min(cupCount - 1, startSlot))
  const safeFinal =
    desiredFinalSlot !== undefined
      ? Math.max(0, Math.min(cupCount - 1, desiredFinalSlot))
      : undefined

  const plan = useMemo(
    () =>
      buildSwapPlan(
        cupCount,
        shuffleCount,
        safeStart,
        roundSeed + 19,
        safeFinal,
        difficulty,
      ),
    [cupCount, shuffleCount, safeStart, roundSeed, safeFinal, difficulty],
  )

  useFrame((_, delta) => {
    const cupX = slots.map((s) => s[0])
    const cupZ = slots.map((s) => s[1])
    const cupY = new Array(cupCount).fill(0)
    const cupTiltX = new Array(cupCount).fill(0)
    const cupTiltZ = new Array(cupCount).fill(0)
    const cupAtSlot = Array.from({ length: cupCount }, (_, i) => i)

    // Starting sequence: single smooth lift -> display ball -> set down cleanly before shuffle
    if (phase === 'idle' || phase === 'intro') {
      revealCueRef.current = false
      lastSwapRef.current = -1
      setupTimerRef.current = 0
    } else if (phase === 'setup') {
      revealCueRef.current = false
      lastSwapRef.current = -1
      setupTimerRef.current = Math.min(1, setupTimerRef.current + (isPlaying ? delta / 3.2 : delta * 0.35))
      const liftAmt = Math.sin(setupTimerRef.current * Math.PI) * 0.96
      cupY[plan.ballId] = liftAmt * layout.cupScale
      cupTiltX[plan.ballId] = -liftAmt * 0.36
    }

    if (phase === 'action') {
      // Starts slowly -> speeds up smoothly in the middle -> slows down gently at the end
      const warpedT = Math.min(1, getSpinMotionCurve(actionProgress, 0, 1))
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
        const arcAmp = Math.min(1.45, Math.max(0.6, dist * 0.46)) * active.arcSign
        const arcOffset = Math.sin(frac * Math.PI) * arcAmp

        cupX[cupA] = THREE.MathUtils.lerp(xA, xB, frac) + nx * arcOffset
        cupZ[cupA] = THREE.MathUtils.lerp(zA, zB, frac) + nz * arcOffset
        cupX[cupB] = THREE.MathUtils.lerp(xB, xA, frac) - nx * arcOffset
        cupZ[cupB] = THREE.MathUtils.lerp(zB, zA, frac) - nz * arcOffset

        const lean = Math.sin(frac * Math.PI) * 0.06 * Math.sign(xB - xA || 1)
        cupTiltZ[cupA] = -lean
        cupTiltZ[cupB] = lean
      }
    } else if (phase === 'thinking' || phase === 'reveal' || phase === 'ending') {
      for (const { slotA, slotB } of plan.swaps) {
        ;[cupAtSlot[slotA], cupAtSlot[slotB]] = [cupAtSlot[slotB], cupAtSlot[slotA]]
      }
      for (let slot = 0; slot < cupCount; slot++) {
        const cid = cupAtSlot[slot]
        cupX[cid] = slots[slot][0]
        cupZ[cid] = slots[slot][1]
      }

      if (phase === 'reveal' || phase === 'ending') {
        if (isPlaying && !revealCueRef.current) {
          revealCueRef.current = true
          onCue?.('pop')
        }
        cupY[plan.ballId] = 1.15 * layout.cupScale
        cupTiltX[plan.ballId] = -0.42
      }
    }

    const showBadges = phase === 'thinking' || phase === 'reveal' || phase === 'ending'
    const badgeScale = showBadges ? 1 : 0

    for (let cid = 0; cid < cupCount; cid++) {
      const grp = cupRefs.current[cid]
      if (grp) {
        grp.position.set(cupX[cid], cupY[cid], cupZ[cid])
        grp.rotation.set(cupTiltX[cid], 0, cupTiltZ[cid])
        grp.scale.setScalar(layout.cupScale)
      }
    }

    for (let slot = 0; slot < cupCount; slot++) {
      const badge = badgeRefs.current[slot]
      if (badge) {
        badge.visible = badgeScale > 0.01
        badge.scale.setScalar(easeOutCubic(badgeScale) * layout.cupScale)
        const cidAtSlot = cupAtSlot[slot]
        const extraLift =
          cidAtSlot === plan.ballId && (phase === 'reveal' || phase === 'ending')
            ? cupY[cidAtSlot]
            : 0
        badge.position.set(slots[slot][0], 1.9 * layout.cupScale + extraLift, slots[slot][1])
      }
    }

    if (ballRef.current) {
      ballRef.current.position.set(cupX[plan.ballId], 0.22 * layout.cupScale, cupZ[plan.ballId])
      ballRef.current.scale.setScalar(layout.cupScale)
      const isInitialInspect = phase === 'setup'
      const isFinalReveal = phase === 'reveal' || phase === 'ending'
      ballRef.current.visible = isInitialInspect || isFinalReveal
    }

    // Fixed steady front camera overlooking the table
    cameraOverrideRef.current = {
      pos: [0, layout.camY, layout.camZ],
      lookAt: [0, 0.3, 0],
    }
  })

  const boardW = Math.max(4.6, (layout.cols - 1) * layout.spacingX + 1.8)
  const boardD = Math.max(3.2, (layout.rows - 1) * layout.spacingZ + 1.8)

  return (
    <>
      <StudioLighting
        phase={phase}
        progress={progress}
        cameraMode={cameraMode}
        baseCameraPos={[0, layout.camY, layout.camZ]}
        lookAtPos={[0, 0.35, 0]}
        cameraOverrideRef={cameraOverrideRef}
        tableY={-0.18}
      />

      <group position={[0, -0.14, 0]}>
        <mesh position={[0, 0.01, 0]} receiveShadow>
          <boxGeometry args={[boardW, 0.06, boardD]} />
          <meshStandardMaterial map={feltTex} metalness={0.04} roughness={0.92} />
        </mesh>
        <mesh position={[0, -0.02, 0]} castShadow receiveShadow>
          <boxGeometry args={[boardW + 0.36, 0.08, boardD + 0.36]} />
          <meshStandardMaterial map={woodRailTex} metalness={0.14} roughness={0.36} />
        </mesh>
      </group>

      <mesh ref={ballRef} position={[slots[safeStart][0], 0.22 * layout.cupScale, slots[safeStart][1]]} castShadow>
        <sphereGeometry args={[0.23, 28, 28]} />
        <meshStandardMaterial
          color="#fbbf24"
          metalness={0.22}
          roughness={0.26}
          emissive="#b45309"
          emissiveIntensity={0.06}
        />
      </mesh>

      {slots.map((_, idx) => (
        <group
          key={idx}
          ref={(el) => {
            cupRefs.current[idx] = el
          }}
        >
          <mesh geometry={cupLatheGeom} castShadow receiveShadow>
            <meshStandardMaterial
              map={cupWoodTex}
              color="#9a3412"
              metalness={0.22}
              roughness={0.32}
            />
          </mesh>

          <mesh position={[0, 0.035, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow>
            <torusGeometry args={[0.54, 0.032, 14, 36]} />
            <meshStandardMaterial color="#d4af37" metalness={0.94} roughness={0.16} />
          </mesh>

          <mesh position={[0, 0.65, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.455, 0.018, 12, 32]} />
            <meshStandardMaterial color="#f5d77a" metalness={0.95} roughness={0.15} />
          </mesh>

          <mesh position={[0, 1.32, 0]} castShadow>
            <sphereGeometry args={[0.1, 18, 18]} />
            <meshStandardMaterial color="#d4af37" metalness={0.94} roughness={0.14} />
          </mesh>
        </group>
      ))}

      {slots.map(([sx, sz], slotIdx) => (
        <mesh
          key={`badge-${slotIdx}`}
          ref={(el) => {
            badgeRefs.current[slotIdx] = el
          }}
          position={[sx, 1.9 * layout.cupScale, sz]}
          visible={false}
        >
          <planeGeometry args={[0.74, 0.74]} />
          <meshBasicMaterial map={badgeTextures[slotIdx]} transparent />
        </mesh>
      ))}
    </>
  )
}
