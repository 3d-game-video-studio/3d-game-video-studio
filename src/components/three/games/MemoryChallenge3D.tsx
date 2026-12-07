import { useFrame } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import type { GameSceneProps } from '../../../types/studio'
import { createMemoryTileTexture } from '../../../utils/canvasTextures'
import { buildMemoryScenario } from '../../../utils/gameLogic'
import { easeInOutCubic, easeOutCubic } from '../../../utils/timeline'
import { StudioLighting, type CameraTargetOverride } from '../StudioLighting'

export function MemoryChallenge3D({
  config,
  progress,
  phase,
  isPlaying,
  totalDurationSec,
  roundSeed,
  onCue,
}: GameSceneProps) {
  const tileRefs = useRef<Array<THREE.Group | null>>([])
  const cameraOverrideRef = useRef<CameraTargetOverride | null>(null)
  const flippedRef = useRef(false)
  const revealCueRef = useRef(false)

  const scenario = useMemo(() => buildMemoryScenario(config, roundSeed), [config, roundSeed])
  const count = scenario.items.length

  const textures = useMemo(() => {
    const hideNum = config.memoryMode === 'color-memory'
    return scenario.items.map((item) => ({
      front: createMemoryTileTexture(
        item.slot + 1,
        item.numberLabel,
        item.colorName,
        item.colorHex,
        'front',
        hideNum,
      ),
      back: createMemoryTileTexture(
        item.slot + 1,
        item.numberLabel,
        item.colorName,
        item.colorHex,
        'back',
      ),
      question: createMemoryTileTexture(
        item.slot + 1,
        item.numberLabel,
        item.colorName,
        item.colorHex,
        'question',
      ),
    }))
  }, [scenario.items, config.memoryMode])

  useEffect(() => {
    return () => {
      textures.forEach((t) => {
        t.front.dispose()
        t.back.dispose()
        t.question.dispose()
      })
    }
  }, [textures])

  // Compute grid positions dynamically for 6, 8, 10, or 12 cards
  const positions = useMemo<[number, number, number][]>(() => {
    const cols = count === 6 ? 3 : count === 12 ? 4 : count / 2
    const rows = Math.ceil(count / cols)
    const spacingX = count >= 10 ? 1.25 : 1.45
    const spacingY = rows >= 3 ? 1.25 : 1.5
    return scenario.items.map((_, idx) => {
      const r = Math.floor(idx / cols)
      const c = idx % cols
      const x = (c - (cols - 1) / 2) * spacingX
      const y = 1.65 - (r - (rows - 1) / 2) * spacingY
      return [x, y, 0]
    })
  }, [count, scenario.items])

  const studyEnd = useMemo(() => {
    const ratio = config.memoryDisplaySec / Math.max(15, totalDurationSec)
    return Math.min(0.56, Math.max(0.28, 0.14 + ratio))
  }, [config.memoryDisplaySec, totalDurationSec])

  useFrame(() => {
    if (progress < 0.14) {
      flippedRef.current = false
      revealCueRef.current = false
    }

    const isChallengeTime = progress >= studyEnd && progress < 0.86
    const flipWindow = 0.08
    const flipT =
      progress < studyEnd
        ? 0
        : progress < studyEnd + flipWindow
          ? easeInOutCubic((progress - studyEnd) / flipWindow)
          : 1

    if (isPlaying && isChallengeTime && !flippedRef.current) {
      flippedRef.current = true
      onCue?.('flip')
    }

    const isRevealing = config.revealAnswer && progress >= 0.86
    if (isPlaying && isRevealing && !revealCueRef.current) {
      revealCueRef.current = true
      onCue?.('pop')
    }

    const revealT = isRevealing ? easeOutCubic(Math.min(1, (progress - 0.86) / 0.06)) : 0

    scenario.items.forEach((_, idx) => {
      const grp = tileRefs.current[idx]
      if (!grp) return
      const [bx, by, bz] = positions[idx]
      const isHighlight = idx === scenario.highlightSlot
      const isMissingVanished =
        (config.memoryMode === 'missing-object' || config.memoryMode === 'sequence-memory') &&
        idx === scenario.missingSlot

      let rotY = flipT * Math.PI
      let scale = 1
      let posZ = bz

      if (isMissingVanished && progress >= studyEnd && !isRevealing) {
        scale = Math.max(0.05, 1 - flipT)
      }

      if (isRevealing && isHighlight) {
        rotY = (1 - revealT) * Math.PI
        scale = 1 + revealT * 0.22
        posZ = bz + revealT * 0.55
      }

      grp.position.set(bx, by, posZ)
      grp.rotation.y = rotY
      grp.scale.setScalar(scale)
    })

    // Sweeping camera across memory board -> close-up on answer card
    if (isRevealing) {
      const [hx, hy] = positions[scenario.highlightSlot]
      cameraOverrideRef.current = {
        pos: [hx * 0.65, hy + 0.15, 5.2],
        lookAt: [hx * 0.85, hy, 0],
      }
    } else {
      const drift = Math.sin(progress * Math.PI * 2) * 0.35
      cameraOverrideRef.current = {
        pos: [drift, 1.75, count >= 10 ? 7.4 : 6.6],
        lookAt: [0, 1.55, 0],
      }
    }
  })

  return (
    <>
      <StudioLighting
        phase={phase}
        progress={progress}
        baseCameraPos={[0, 1.75, 6.8]}
        lookAtPos={[0, 1.55, 0]}
        cameraOverrideRef={cameraOverrideRef}
      />

      {/* Sleek Studio Display Backplate */}
      <mesh position={[0, 1.65, -0.45]} receiveShadow>
        <boxGeometry args={[7.4, 4.9, 0.24]} />
        <meshStandardMaterial color="#0f172a" metalness={0.45} roughness={0.38} />
      </mesh>

      {scenario.items.map((item, idx) => {
        const isVanished =
          (config.memoryMode === 'missing-object' || config.memoryMode === 'sequence-memory') &&
          idx === scenario.missingSlot
        const backTex = isVanished ? textures[idx].question : textures[idx].back

        return (
          <group
            key={`${item.slot}-${item.numberLabel}`}
            ref={(el) => {
              tileRefs.current[idx] = el
            }}
            position={positions[idx]}
          >
            {/* Metallic Tile Chassis */}
            <mesh castShadow receiveShadow>
              <boxGeometry args={[1.05, 1.05, 0.14]} />
              <meshStandardMaterial color="#334155" metalness={0.8} roughness={0.22} />
            </mesh>

            {/* Front Face (visible during memory window & reveal) */}
            <mesh position={[0, 0, 0.075]}>
              <planeGeometry args={[0.96, 0.96]} />
              <meshStandardMaterial map={textures[idx].front} roughness={0.28} metalness={0.12} />
            </mesh>

            {/* Back Face (mystery ? or missing marker during challenge window) */}
            <mesh position={[0, 0, -0.075]} rotation={[0, Math.PI, 0]}>
              <planeGeometry args={[0.96, 0.96]} />
              <meshStandardMaterial map={backTex} roughness={0.3} metalness={0.2} />
            </mesh>
          </group>
        )
      })}
    </>
  )
}
