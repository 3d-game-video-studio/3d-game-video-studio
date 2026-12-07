import { useFrame } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import type { CupCountOption, FollowComplexity, TimelinePhase } from '../../../types/studio'
import {
  createCupNumberBadgeTexture,
  createFeltTableTexture,
  createWoodGrainTexture,
} from '../../../utils/canvasTextures'
import { buildSwapPlan } from '../../../utils/gameLogic'
import { easeInOutCubic, easeOutCubic } from '../../../utils/timeline'
import { StudioLighting, type CameraTargetOverride } from '../StudioLighting'

interface CupShuffleArena3DProps {
  cupCount: CupCountOption
  startSlot: number
  desiredFinalSlot?: number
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

  const feltTex = useMemo(
    () => createFeltTableTexture(translucent ? 'navy' : 'emerald'),
    [translucent],
  )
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
        roundSeed + (translucent ? 101 : 19),
        safeFinal,
      ),
    [cupCount, shuffleCount, safeStart, roundSeed, translucent, safeFinal],
  )

  useFrame(() => {
    const cupX = slots.map((s) => s[0])
    const cupZ = slots.map((s) => s[1])
    const cupY = new Array(cupCount).fill(0)
    const cupTiltX = new Array(cupCount).fill(0)
    const cupTiltZ = new Array(cupCount).fill(0)
    const cupAtSlot = Array.from({ length: cupCount }, (_, i) => i)

    if (progress < 0.14) {
      revealCueRef.current = false
      lastSwapRef.current = -1
      const u = progress / 0.14
      const liftRatio =
        u < 0.45 ? easeOutCubic(u / 0.45) : 1 - easeInOutCubic((u - 0.45) / 0.55)
      cupY[plan.ballId] = liftRatio * 0.95 * layout.cupScale
      cupTiltX[plan.ballId] = -liftRatio * 0.36
    }

    const shuffleStart = 0.14
    const shuffleEnd = 0.72
    let camFocusX = 0
    let camFocusZ = 0

    if (progress >= shuffleStart && progress < shuffleEnd) {
      const linearT = (progress - shuffleStart) / (shuffleEnd - shuffleStart)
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
          Math.min(1.45, Math.max(0.6, dist * 0.5)) *
          (complexity === 'extreme' ? 1.15 : 1) *
          active.arcSign
        const arcOffset = Math.sin(frac * Math.PI) * arcAmp

        cupX[cupA] = THREE.MathUtils.lerp(xA, xB, frac) + nx * arcOffset
        cupZ[cupA] = THREE.MathUtils.lerp(zA, zB, frac) + nz * arcOffset
        cupX[cupB] = THREE.MathUtils.lerp(xB, xA, frac) - nx * arcOffset
        cupZ[cupB] = THREE.MathUtils.lerp(zB, zA, frac) - nz * arcOffset

        const lean = Math.sin(frac * Math.PI) * 0.06 * Math.sign(xB - xA || 1)
        cupTiltZ[cupA] = -lean
        cupTiltZ[cupB] = lean

        camFocusX = ((cupX[cupA] + cupX[cupB]) / 2) * 0.22
        camFocusZ = ((cupZ[cupA] + cupZ[cupB]) / 2) * 0.16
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
        cupY[plan.ballId] = revealLift * 1.15 * layout.cupScale
        cupTiltX[plan.ballId] = -revealLift * 0.42
        camFocusX = cupX[plan.ballId] * 0.28
      }
    }

    const badgeScale =
      progress >= shuffleEnd ? easeOutCubic(Math.min(1, (progress - shuffleEnd) / 0.05)) : 0

    for (let cid = 0; cid < cupCount; cid++) {
      const grp = cupRefs.current[cid]
      if (grp) {
        grp.position.set(cupX[cid], cupY[cid], cupZ[cid])
        grp.rotation.set(cupTiltX[cid], 0, cupTiltZ[cid])
        grp.scale.setScalar(layout.cupScale)
      }
      const badge = badgeRefs.current[cid]
      if (badge) {
        badge.visible = badgeScale > 0.01
        badge.scale.setScalar(badgeScale)
      }
    }

    if (ballRef.current) {
      ballRef.current.position.set(cupX[plan.ballId], 0.22 * layout.cupScale, cupZ[plan.ballId])
      ballRef.current.scale.setScalar(layout.cupScale)
      const isInitialInspect = progress < 0.14
      const isFinalReveal = revealAnswer && progress >= 0.86
      ballRef.current.visible = translucent || isInitialInspect || isFinalReveal
    }

    cameraOverrideRef.current = {
      pos: [camFocusX, progress >= 0.86 && revealAnswer ? layout.camY * 0.86 : layout.camY, layout.camZ],
      lookAt: [camFocusX, 0.35, camFocusZ],
    }
  })

  const boardW = Math.max(4.6, (layout.cols - 1) * layout.spacingX + 1.8)
  const boardD = Math.max(3.2, (layout.rows - 1) * layout.spacingZ + 1.8)

  return (
    <>
      <StudioLighting
        phase={phase}
        progress={progress}
        baseCameraPos={[0, layout.camY, layout.camZ]}
        lookAtPos={[0, 0.35, 0]}
        cameraOverrideRef={cameraOverrideRef}
        tableY={-0.18}
      />

      {/* Woven Baize Playing Mat + Carved Mahogany Border on Walnut Desk */}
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

      {/* Weighted Parlor Ball */}
      <mesh ref={ballRef} position={[slots[safeStart][0], 0.22 * layout.cupScale, slots[safeStart][1]]} castShadow>
        <sphereGeometry args={[0.23, 28, 28]} />
        <meshStandardMaterial
          color="#fbbf24"
          metalness={0.22}
          roughness={0.26}
          emissive="#b45309"
          emissiveIntensity={translucent ? 0.22 : 0.06}
        />
      </mesh>

      {/* Turned Cups / Crystal Glasses */}
      {slots.map((_, idx) => (
        <group
          key={idx}
          ref={(el) => {
            cupRefs.current[idx] = el
          }}
        >
          <mesh geometry={cupLatheGeom} castShadow={!translucent} receiveShadow>
            {translucent ? (
              <meshPhysicalMaterial
                color="#e0f2fe"
                transparent
                opacity={0.36}
                roughness={0.06}
                metalness={0.05}
                clearcoat={1}
                clearcoatRoughness={0.04}
                reflectivity={0.95}
                side={THREE.DoubleSide}
              />
            ) : (
              <meshStandardMaterial
                map={cupWoodTex}
                color="#9a3412"
                metalness={0.22}
                roughness={0.32}
              />
            )}
          </mesh>

          <mesh position={[0, 0.035, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow>
            <torusGeometry args={[0.54, 0.032, 14, 36]} />
            <meshStandardMaterial
              color={translucent ? '#cbd5e1' : '#d4af37'}
              metalness={0.94}
              roughness={0.16}
            />
          </mesh>

          <mesh position={[0, 0.65, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.455, 0.018, 12, 32]} />
            <meshStandardMaterial
              color={translucent ? '#94a3b8' : '#f5d77a'}
              metalness={0.95}
              roughness={0.15}
            />
          </mesh>

          <mesh position={[0, 1.32, 0]} castShadow>
            <sphereGeometry args={[0.1, 18, 18]} />
            <meshStandardMaterial
              color={translucent ? '#e2e8f0' : '#d4af37'}
              metalness={0.94}
              roughness={0.14}
            />
          </mesh>

          <mesh
            ref={(el) => {
              badgeRefs.current[idx] = el
            }}
            position={[0, 1.9, 0]}
            visible={false}
          >
            <planeGeometry args={[0.74, 0.74]} />
            <meshBasicMaterial map={badgeTextures[idx]} transparent />
          </mesh>
        </group>
      ))}
    </>
  )
}
