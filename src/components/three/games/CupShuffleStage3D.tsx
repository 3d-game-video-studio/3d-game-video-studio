import { useFrame } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { createCupNumberBadgeTexture } from '../../../utils/canvasTextures'
import {
  easeInOutCubic,
  easeOutCubic,
  getSpinMotionCurve,
  seededRandom,
  type GameSceneProps,
} from '../../../utils/timeline'
import { StudioLighting } from '../StudioLighting'

export type SupportedCupCount = 2 | 3 | 4 | 6 | 8 | 10 | 15

interface CupShuffleStage3DProps extends GameSceneProps {
  cupCount: SupportedCupCount
}

interface SwapStep {
  slotA: number
  slotB: number
}

interface LayoutConfig {
  slots: Array<[number, number]>
  cupScale: number
  tableW: number
  tableD: number
  cameraPos: [number, number, number]
}

function getLayoutConfig(cupCount: SupportedCupCount): LayoutConfig {
  const makeGrid = (
    rows: number,
    cols: number,
    dx: number,
    dz: number,
  ): Array<[number, number]> => {
    const out: Array<[number, number]> = []
    for (let r = 0; r < rows; r++) {
      const z = (r - (rows - 1) / 2) * dz
      for (let c = 0; c < cols; c++) {
        const x = (c - (cols - 1) / 2) * dx
        out.push([x, z])
      }
    }
    return out
  }

  switch (cupCount) {
    case 2:
      return {
        slots: makeGrid(1, 2, 2.0, 0),
        cupScale: 1.04,
        tableW: 5.6,
        tableD: 3.3,
        cameraPos: [0, 3.2, 5.8],
      }
    case 3:
      return {
        slots: makeGrid(1, 3, 1.65, 0),
        cupScale: 0.96,
        tableW: 6.2,
        tableD: 3.4,
        cameraPos: [0, 3.3, 6.2],
      }
    case 4:
      return {
        slots: makeGrid(1, 4, 1.38, 0),
        cupScale: 0.88,
        tableW: 6.8,
        tableD: 3.5,
        cameraPos: [0, 3.5, 6.5],
      }
    case 6:
      return {
        slots: makeGrid(2, 3, 1.55, 1.45),
        cupScale: 0.78,
        tableW: 6.2,
        tableD: 4.2,
        cameraPos: [0, 4.3, 6.7],
      }
    case 8:
      return {
        slots: makeGrid(2, 4, 1.32, 1.45),
        cupScale: 0.72,
        tableW: 6.6,
        tableD: 4.2,
        cameraPos: [0, 4.6, 7.1],
      }
    case 10:
      return {
        slots: makeGrid(2, 5, 1.18, 1.45),
        cupScale: 0.65,
        tableW: 7.1,
        tableD: 4.2,
        cameraPos: [0, 4.9, 7.5],
      }
    case 15:
      return {
        slots: makeGrid(3, 5, 1.15, 1.25),
        cupScale: 0.58,
        tableW: 7.1,
        tableD: 4.9,
        cameraPos: [0, 5.5, 8.2],
      }
  }
}

function buildShufflePlan(cupCount: number, targetIndex: number, roundSeed: number) {
  const rng = seededRandom(roundSeed + cupCount * 97 + targetIndex * 31)
  const startBallSlot = Math.floor(cupCount / 2)
  const ballCupId = startBallSlot

  const cupAtSlot = Array.from({ length: cupCount }, (_, i) => i)
  const swaps: SwapStep[] = []
  const totalBaseSwaps = Math.min(24, Math.max(10, cupCount * 2 + 5))

  for (let s = 0; s < totalBaseSwaps; s++) {
    const a = Math.floor(rng() * cupCount)
    let b = Math.floor(rng() * cupCount)
    if (b === a) b = (a + 1) % cupCount
    swaps.push({ slotA: a, slotB: b })
    const tmp = cupAtSlot[a]
    cupAtSlot[a] = cupAtSlot[b]
    cupAtSlot[b] = tmp
  }

  // Guarantee ballCupId lands cleanly in targetIndex slot
  const currentBallSlot = cupAtSlot.indexOf(ballCupId)
  if (currentBallSlot !== targetIndex) {
    swaps.push({ slotA: currentBallSlot, slotB: targetIndex })
    const tmp = cupAtSlot[currentBallSlot]
    cupAtSlot[currentBallSlot] = cupAtSlot[targetIndex]
    cupAtSlot[targetIndex] = tmp
  } else {
    const nonBallSlots = Array.from({ length: cupCount }, (_, i) => i).filter(
      (i) => i !== targetIndex,
    )
    if (nonBallSlots.length >= 2) {
      swaps.push({ slotA: nonBallSlots[0], slotB: nonBallSlots[1] })
      const tmp = cupAtSlot[nonBallSlots[0]]
      cupAtSlot[nonBallSlots[0]] = cupAtSlot[nonBallSlots[1]]
      cupAtSlot[nonBallSlots[1]] = tmp
    }
  }

  // Map each cup ID to its final physical slot (0..cupCount-1) for post-shuffle numbering
  const finalSlotOfCup = new Array<number>(cupCount)
  cupAtSlot.forEach((cid, slotIdx) => {
    finalSlotOfCup[cid] = slotIdx
  })

  return { ballCupId, startBallSlot, swaps, finalSlotOfCup }
}

const CUP_COLORS = ['#c81e32', '#1d4ed8', '#d97706', '#047857', '#7c3aed']

export function CupShuffleStage3D({
  cupCount,
  targetResult,
  progress,
  phase,
  isPlaying,
  roundSeed,
  onCue,
}: CupShuffleStage3DProps) {
  const cupRefs = useRef<Array<THREE.Group | null>>([])
  const badgeRefs = useRef<Array<THREE.Mesh | null>>([])
  const ballRef = useRef<THREE.Mesh>(null)
  const lastSwapIndexRef = useRef(-1)

  const targetIndex = Math.max(
    0,
    Math.min(cupCount - 1, (Number(targetResult.replace(/\D/g, '')) || 1) - 1),
  )

  const layout = useMemo(() => getLayoutConfig(cupCount), [cupCount])

  const badgeTextures = useMemo(
    () => Array.from({ length: cupCount }, (_, i) => createCupNumberBadgeTexture(i + 1)),
    [cupCount],
  )
  useEffect(() => () => badgeTextures.forEach((t) => t.dispose()), [badgeTextures])

  const plan = useMemo(
    () => buildShufflePlan(cupCount, targetIndex, roundSeed),
    [cupCount, targetIndex, roundSeed],
  )

  useFrame(() => {
    const cupX = layout.slots.map(([x]) => x)
    const cupZ = layout.slots.map(([, z]) => z)
    const cupY = Array.from({ length: cupCount }, () => 0)

    // Intro (0..0.10) & Setup (0.10..0.20): show ball under starting cup, then lower cup cleanly
    if (progress < 0.2) {
      const liftHeight =
        progress < 0.13
          ? 0.95 * layout.cupScale
          : 0.95 * layout.cupScale * (1 - easeInOutCubic((progress - 0.13) / 0.07))
      cupY[plan.ballCupId] = liftHeight
    }

    const cupAtSlot = Array.from({ length: cupCount }, (_, i) => i)
    const numSwaps = plan.swaps.length
    const shuffleEnd = 0.72

    if (progress >= 0.2 && progress < shuffleEnd) {
      // Map 0.20..0.72 into 0.20..0.80 so speed curve boosts mid-shuffle & slows smoothly to a stop
      const mappedP = 0.2 + ((progress - 0.2) / (shuffleEnd - 0.2)) * 0.6
      const floatSwap = getSpinMotionCurve(mappedP) * numSwaps

      const completed = Math.min(numSwaps, Math.floor(floatSwap))
      for (let i = 0; i < completed; i++) {
        const { slotA, slotB } = plan.swaps[i]
        const tmp = cupAtSlot[slotA]
        cupAtSlot[slotA] = cupAtSlot[slotB]
        cupAtSlot[slotB] = tmp
      }

      for (let slot = 0; slot < cupCount; slot++) {
        const cid = cupAtSlot[slot]
        cupX[cid] = layout.slots[slot][0]
        cupZ[cid] = layout.slots[slot][1]
      }

      if (completed < numSwaps) {
        if (isPlaying && completed !== lastSwapIndexRef.current) {
          lastSwapIndexRef.current = completed
          onCue?.('shuffle')
        }
        const frac = easeInOutCubic(floatSwap - completed)
        const { slotA, slotB } = plan.swaps[completed]
        const cupA = cupAtSlot[slotA]
        const cupB = cupAtSlot[slotB]
        const [xA, zA] = layout.slots[slotA]
        const [xB, zB] = layout.slots[slotB]

        const dx = xB - xA
        const dz = zB - zA
        const dist = Math.hypot(dx, dz) || 1
        const nx = -dz / dist
        const nz = dx / dist
        const arcRadius = Math.min(1.1, dist * 0.36)
        const offset = Math.sin(frac * Math.PI) * arcRadius

        cupX[cupA] = THREE.MathUtils.lerp(xA, xB, frac) + nx * offset
        cupZ[cupA] = THREE.MathUtils.lerp(zA, zB, frac) + nz * offset

        cupX[cupB] = THREE.MathUtils.lerp(xB, xA, frac) - nx * offset
        cupZ[cupB] = THREE.MathUtils.lerp(zB, zA, frac) - nz * offset
      }
    } else if (progress >= shuffleEnd) {
      for (const { slotA, slotB } of plan.swaps) {
        const tmp = cupAtSlot[slotA]
        cupAtSlot[slotA] = cupAtSlot[slotB]
        cupAtSlot[slotB] = tmp
      }
      for (let slot = 0; slot < cupCount; slot++) {
        const cid = cupAtSlot[slot]
        cupX[cid] = layout.slots[slot][0]
        cupZ[cid] = layout.slots[slot][1]
      }

      // 0.72..0.82: Cups sit still with numbers visible on EVERY cup!
      // 0.82..1.00: Lift ONLY the target cup to reveal the ball!
      if (progress >= 0.82) {
        const revealLift = easeOutCubic(Math.min(1, (progress - 0.82) / 0.08))
        cupY[plan.ballCupId] = revealLift * 1.15 * layout.cupScale
      }
    }

    // Badge pop-in visibility ONLY after cups finish shuffling (progress >= 0.72)
    const badgeScale =
      progress >= shuffleEnd ? easeOutCubic(Math.min(1, (progress - shuffleEnd) / 0.05)) : 0

    for (let cid = 0; cid < cupCount; cid++) {
      const grp = cupRefs.current[cid]
      if (grp) {
        grp.position.set(cupX[cid], cupY[cid], cupZ[cid])
      }
      const badge = badgeRefs.current[cid]
      if (badge) {
        badge.visible = badgeScale > 0.01
        badge.scale.setScalar(badgeScale)
      }
    }

    if (ballRef.current) {
      ballRef.current.position.set(
        cupX[plan.ballCupId],
        -0.25 + 0.19 * layout.cupScale,
        cupZ[plan.ballCupId],
      )
    }
  })

  return (
    <>
      <StudioLighting
        phase={phase}
        progress={progress}
        baseCameraPos={layout.cameraPos}
        lookAtPos={[0, 0.28, 0.1]}
      />

      {/* Classic Emerald Green Casino Baize Table with Mahogany Wood Rail */}
      <mesh position={[0, -0.5, 0]} receiveShadow>
        <boxGeometry args={[layout.tableW + 0.45, 0.32, layout.tableD + 0.45]} />
        <meshStandardMaterial color="#5c2814" metalness={0.14} roughness={0.34} />
      </mesh>
      <mesh position={[0, -0.32, 0]} receiveShadow>
        <boxGeometry args={[layout.tableW, 0.14, layout.tableD]} />
        <meshStandardMaterial color="#0f6b47" metalness={0.05} roughness={0.82} />
      </mesh>
      <mesh position={[0, -0.24, 0]} receiveShadow>
        <boxGeometry args={[layout.tableW + 0.14, 0.04, layout.tableD + 0.14]} />
        <meshStandardMaterial color="#d97706" metalness={0.88} roughness={0.22} />
      </mesh>

      {/* Bright Ruby Ball */}
      <mesh
        ref={ballRef}
        position={[
          layout.slots[plan.startBallSlot][0],
          -0.25 + 0.19 * layout.cupScale,
          layout.slots[plan.startBallSlot][1],
        ]}
        scale={layout.cupScale}
        castShadow
      >
        <sphereGeometry args={[0.21, 32, 32]} />
        <meshStandardMaterial
          color="#ef4444"
          metalness={0.25}
          roughness={0.12}
          emissive="#b91c1c"
          emissiveIntensity={0.2}
        />
      </mesh>

      {/* 2..15 Vibrant Glossy 3D Cups with Post-Shuffle Number Medallions */}
      {Array.from({ length: cupCount }, (_, cid) => {
        const finalSlot = plan.finalSlotOfCup[cid]
        return (
          <group
            key={cid}
            ref={(el) => {
              cupRefs.current[cid] = el
            }}
            position={[layout.slots[cid][0], 0, layout.slots[cid][1]]}
            scale={layout.cupScale}
          >
            {/* Cup body */}
            <mesh position={[0, 0.34, 0]} castShadow receiveShadow>
              <cylinderGeometry args={[0.36, 0.52, 1.15, 36]} />
              <meshStandardMaterial
                color={CUP_COLORS[cid % CUP_COLORS.length]}
                metalness={0.42}
                roughness={0.18}
              />
            </mesh>
            {/* Top gold cap & ring */}
            <mesh position={[0, 0.92, 0]} castShadow>
              <cylinderGeometry args={[0.37, 0.37, 0.08, 32]} />
              <meshStandardMaterial color="#f59e0b" metalness={0.92} roughness={0.16} />
            </mesh>
            <mesh position={[0, 0.99, 0]} castShadow>
              <sphereGeometry args={[0.1, 20, 20]} />
              <meshStandardMaterial color="#fde68a" metalness={0.92} roughness={0.14} />
            </mesh>
            {/* Bottom rim gold ring */}
            <mesh position={[0, -0.22, 0]} rotation={[Math.PI / 2, 0, 0]}>
              <torusGeometry args={[0.51, 0.032, 14, 32]} />
              <meshStandardMaterial color="#fbbf24" metalness={0.92} roughness={0.18} />
            </mesh>

            {/* Number Badge on Cup (appears after shuffling completes, right before cup lift) */}
            <mesh
              ref={(el) => {
                badgeRefs.current[cid] = el
              }}
              position={[0, 0.55, 0.48]}
              rotation={[-0.38, 0, 0]}
              visible={false}
            >
              <circleGeometry args={[0.32, 32]} />
              <meshStandardMaterial
                map={badgeTextures[finalSlot]}
                transparent
                metalness={0.15}
                roughness={0.3}
              />
            </mesh>
          </group>
        )
      })}
    </>
  )
}
