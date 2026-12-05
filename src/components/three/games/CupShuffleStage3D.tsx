import { useFrame } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import { easeInOutCubic, easeOutCubic, seededRandom, type GameSceneProps } from '../../../utils/timeline'
import { StudioLighting } from '../StudioLighting'

interface CupShuffleStage3DProps extends GameSceneProps {
  cupCount: 3 | 4
}

interface SwapStep {
  slotA: number
  slotB: number
}

function buildShufflePlan(cupCount: number, targetIndex: number, roundSeed: number) {
  const rng = seededRandom(roundSeed + cupCount * 97 + targetIndex * 31)
  const startBallSlot = cupCount === 3 ? 1 : 1 // starts clearly under Cup 2
  const ballCupId = startBallSlot

  const cupAtSlot = Array.from({ length: cupCount }, (_, i) => i)
  const swaps: SwapStep[] = []
  const totalBaseSwaps = cupCount === 3 ? 11 : 14

  for (let s = 0; s < totalBaseSwaps; s++) {
    const a = Math.floor(rng() * cupCount)
    let b = Math.floor(rng() * cupCount)
    if (b === a) b = (a + 1) % cupCount
    swaps.push({ slotA: a, slotB: b })
    const tmp = cupAtSlot[a]
    cupAtSlot[a] = cupAtSlot[b]
    cupAtSlot[b] = tmp
  }

  // Ensure ballCupId lands cleanly in targetIndex slot!
  const currentBallSlot = cupAtSlot.indexOf(ballCupId)
  if (currentBallSlot !== targetIndex) {
    swaps.push({ slotA: currentBallSlot, slotB: targetIndex })
  } else {
    // Do a non-ball swap so total swaps remain uniform & suspenseful
    const nonBallSlots = Array.from({ length: cupCount }, (_, i) => i).filter((i) => i !== targetIndex)
    swaps.push({ slotA: nonBallSlots[0], slotB: nonBallSlots[1] })
  }

  return { ballCupId, startBallSlot, swaps }
}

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
  const ballRef = useRef<THREE.Mesh>(null)
  const lastSwapIndexRef = useRef(-1)

  const targetIndex = Math.max(
    0,
    Math.min(cupCount - 1, Number(targetResult.replace(/\D/g, '')) - 1 || 0),
  )

  const slotXs = useMemo(() => {
    const spacing = cupCount === 3 ? 1.72 : 1.38
    return Array.from({ length: cupCount }, (_, i) => (i - (cupCount - 1) / 2) * spacing)
  }, [cupCount])

  const plan = useMemo(
    () => buildShufflePlan(cupCount, targetIndex, roundSeed),
    [cupCount, targetIndex, roundSeed],
  )

  useFrame(() => {
    // Compute position of every cup at current timeline progress
    const cupX = [...slotXs]
    const cupZ = Array.from({ length: cupCount }, () => 0)
    const cupY = Array.from({ length: cupCount }, () => 0)

    // Intro (0..0.10) & Setup (0.10..0.20): show ball under start cup, then lower cup cleanly
    if (progress < 0.2) {
      const liftHeight =
        progress < 0.13
          ? 0.95
          : 0.95 * (1 - easeInOutCubic((progress - 0.13) / 0.07))
      cupY[plan.ballCupId] = liftHeight
    }

    // Active Shuffling across 0.20..0.80
    const cupAtSlot = Array.from({ length: cupCount }, (_, i) => i)
    const numSwaps = plan.swaps.length

    if (progress >= 0.2 && progress < 0.8) {
      // First N-3 swaps in 0.20..0.60 (fast), final 3 swaps in 0.60..0.80 (suspense slow-mo)
      const slowCount = 3
      const fastCount = Math.max(1, numSwaps - slowCount)

      let floatSwap = 0
      if (progress < 0.6) {
        const u = (progress - 0.2) / 0.4
        floatSwap = u * fastCount
      } else {
        const v = (progress - 0.6) / 0.2
        floatSwap = fastCount + v * slowCount
      }

      const completed = Math.min(numSwaps, Math.floor(floatSwap))
      for (let i = 0; i < completed; i++) {
        const { slotA, slotB } = plan.swaps[i]
        const tmp = cupAtSlot[slotA]
        cupAtSlot[slotA] = cupAtSlot[slotB]
        cupAtSlot[slotB] = tmp
      }

      // Snap completed cups to their slots
      for (let slot = 0; slot < cupCount; slot++) {
        const cid = cupAtSlot[slot]
        cupX[cid] = slotXs[slot]
      }

      // Interpolate currently active swap
      if (completed < numSwaps) {
        if (isPlaying && completed !== lastSwapIndexRef.current) {
          lastSwapIndexRef.current = completed
          onCue?.('shuffle')
        }
        const frac = easeInOutCubic(floatSwap - completed)
        const { slotA, slotB } = plan.swaps[completed]
        const cupA = cupAtSlot[slotA]
        const cupB = cupAtSlot[slotB]
        const xA = slotXs[slotA]
        const xB = slotXs[slotB]
        const arcRadius = Math.abs(xB - xA) * 0.42

        cupX[cupA] = THREE.MathUtils.lerp(xA, xB, frac)
        cupZ[cupA] = Math.sin(frac * Math.PI) * arcRadius

        cupX[cupB] = THREE.MathUtils.lerp(xB, xA, frac)
        cupZ[cupB] = -Math.sin(frac * Math.PI) * arcRadius
      }
    } else if (progress >= 0.8) {
      // Apply all swaps -> ballCupId is guaranteed at targetIndex
      for (const { slotA, slotB } of plan.swaps) {
        const tmp = cupAtSlot[slotA]
        cupAtSlot[slotA] = cupAtSlot[slotB]
        cupAtSlot[slotB] = tmp
      }
      for (let slot = 0; slot < cupCount; slot++) {
        const cid = cupAtSlot[slot]
        cupX[cid] = slotXs[slot]
      }

      // Lift winning cup during Reveal / Ending!
      const revealLift = easeOutCubic(Math.min(1, (progress - 0.8) / 0.08))
      cupY[plan.ballCupId] = revealLift * 1.18
    }

    // Apply transforms to cup meshes
    for (let cid = 0; cid < cupCount; cid++) {
      const grp = cupRefs.current[cid]
      if (grp) {
        grp.position.set(cupX[cid], cupY[cid], cupZ[cid])
      }
    }

    // Ball always stays inside ballCupId
    if (ballRef.current) {
      ballRef.current.position.set(cupX[plan.ballCupId], -0.15, cupZ[plan.ballCupId])
    }
  })

  return (
    <>
      <StudioLighting phase={phase} progress={progress} baseCameraPos={[0, 3.3, 6.2]} lookAtPos={[0, 0.35, 0]} />

      {/* Classic Emerald Green Casino Baize Table with Mahogany Wood Rail */}
      <mesh position={[0, -0.5, 0]} receiveShadow>
        <boxGeometry args={[cupCount === 3 ? 6.5 : 7.1, 0.32, 3.9]} />
        <meshStandardMaterial color="#5c2814" metalness={0.14} roughness={0.34} />
      </mesh>
      <mesh position={[0, -0.32, 0]} receiveShadow>
        <boxGeometry args={[cupCount === 3 ? 6.05 : 6.65, 0.14, 3.45]} />
        <meshStandardMaterial color="#0f6b47" metalness={0.05} roughness={0.82} />
      </mesh>
      <mesh position={[0, -0.24, 0]} receiveShadow>
        <boxGeometry args={[cupCount === 3 ? 6.18 : 6.78, 0.04, 3.58]} />
        <meshStandardMaterial color="#d97706" metalness={0.88} roughness={0.22} />
      </mesh>

      {/* Bright Ruby-Gold Ball */}
      <mesh ref={ballRef} position={[slotXs[plan.startBallSlot], -0.15, 0]} castShadow>
        <sphereGeometry args={[0.21, 32, 32]} />
        <meshStandardMaterial
          color="#ef4444"
          metalness={0.25}
          roughness={0.12}
          emissive="#b91c1c"
          emissiveIntensity={0.2}
        />
      </mesh>

      {/* 3 or 4 Vibrant Glossy 3D Cups */}
      {Array.from({ length: cupCount }, (_, cid) => {
        const cupColors = ['#c81e32', '#1d4ed8', '#d97706', '#047857']
        return (
        <group
          key={cid}
          ref={(el) => {
            cupRefs.current[cid] = el
          }}
          position={[slotXs[cid], 0, 0]}
        >
          {/* Cup body */}
          <mesh position={[0, 0.34, 0]} castShadow receiveShadow>
            <cylinderGeometry args={[0.36, 0.52, 1.15, 40]} />
            <meshStandardMaterial
              color={cupColors[cid % cupColors.length]}
              metalness={0.42}
              roughness={0.18}
            />
          </mesh>
          {/* Top gold cap & ring */}
          <mesh position={[0, 0.92, 0]} castShadow>
            <cylinderGeometry args={[0.37, 0.37, 0.08, 36]} />
            <meshStandardMaterial color="#f59e0b" metalness={0.92} roughness={0.16} />
          </mesh>
          <mesh position={[0, 0.99, 0]} castShadow>
            <sphereGeometry args={[0.1, 20, 20]} />
            <meshStandardMaterial color="#fde68a" metalness={0.92} roughness={0.14} />
          </mesh>
          {/* Bottom rim gold ring */}
          <mesh position={[0, -0.22, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.51, 0.032, 14, 36]} />
            <meshStandardMaterial color="#fbbf24" metalness={0.92} roughness={0.18} />
          </mesh>
        </group>
        )
      })}
    </>
  )
}
