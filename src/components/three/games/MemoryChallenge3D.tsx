import { useFrame } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import type { GameSceneProps } from '../../../types/studio'
import {
  createFeltTableTexture,
  createMemoryTileTexture,
  createWoodGrainTexture,
} from '../../../utils/canvasTextures'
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

  const feltTex = useMemo(() => createFeltTableTexture('emerald'), [])
  const walnutTex = useMemo(() => createWoodGrainTexture('walnut'), [])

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
      feltTex.dispose()
      walnutTex.dispose()
      textures.forEach((t) => {
        t.front.dispose()
        t.back.dispose()
        t.question.dispose()
      })
    }
  }, [feltTex, walnutTex, textures])

  // Lay cards in portrait-optimized symmetrical grids (2x3, 2x4, 2x5, 3x4) on the felt table
  const gridMeta = useMemo(() => {
    const cols = count === 12 ? 3 : 2
    const rows = Math.ceil(count / cols)
    const spacingX = cols === 3 ? 1.22 : 1.38
    const spacingZ = rows >= 5 ? 1.15 : 1.24
    const boardW = (cols - 1) * spacingX + 1.65
    const boardD = (rows - 1) * spacingZ + 1.65
    return { cols, rows, spacingX, spacingZ, boardW, boardD }
  }, [count])

  const positions = useMemo<[number, number, number][]>(() => {
    const { cols, rows, spacingX, spacingZ } = gridMeta
    return scenario.items.map((_, idx) => {
      const r = Math.floor(idx / cols)
      const c = idx % cols
      const x = (c - (cols - 1) / 2) * spacingX
      const z = (r - (rows - 1) / 2) * spacingZ
      return [x, 0.14, z]
    })
  }, [gridMeta, scenario.items])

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

      // Realistic physical tile lift while flipping over on the felt tabletop
      let rotZ = flipT * Math.PI
      let liftY = progress >= studyEnd && progress < studyEnd + flipWindow ? Math.sin(flipT * Math.PI) * 0.55 : 0
      let scale = 1

      if (isMissingVanished && progress >= studyEnd && !isRevealing) {
        scale = Math.max(0.04, 1 - flipT)
      }

      if (isRevealing && isHighlight) {
        rotZ = (1 - revealT) * Math.PI
        liftY = Math.sin(revealT * Math.PI) * 0.45 + revealT * 0.25
        scale = 1 + revealT * 0.18
      }

      grp.position.set(bx, by + liftY, bz)
      grp.rotation.set(0, 0, rotZ)
      grp.scale.setScalar(scale)
    })

    if (isRevealing) {
      const [hx, , hz] = positions[scenario.highlightSlot]
      cameraOverrideRef.current = {
        pos: [hx * 0.55, 3.6, hz + 3.4],
        lookAt: [hx * 0.8, 0.2, hz],
      }
    } else {
      const drift = Math.sin(progress * Math.PI * 2) * 0.18
      const baseH = gridMeta.rows >= 5 ? 5.8 : gridMeta.rows === 4 ? 5.2 : 4.7
      const baseD = gridMeta.rows >= 5 ? 5.2 : gridMeta.rows === 4 ? 4.8 : 4.3
      cameraOverrideRef.current = {
        pos: [drift, baseH, baseD],
        lookAt: [0, 0.1, 0.12],
      }
    }
  })

  return (
    <>
      <StudioLighting
        phase={phase}
        progress={progress}
        baseCameraPos={[0, 5.1, 4.7]}
        lookAtPos={[0, 0.1, 0.12]}
        cameraOverrideRef={cameraOverrideRef}
        tableY={-0.12}
      />

      {/* Felt & Walnut Game Board Grounded on Studio Desk */}
      <group position={[0, -0.04, 0]}>
        <mesh position={[0, 0.04, 0]} receiveShadow>
          <boxGeometry args={[gridMeta.boardW, 0.08, gridMeta.boardD]} />
          <meshStandardMaterial map={feltTex} metalness={0.04} roughness={0.92} />
        </mesh>
        <mesh position={[0, -0.01, 0]} castShadow receiveShadow>
          <boxGeometry args={[gridMeta.boardW + 0.36, 0.1, gridMeta.boardD + 0.36]} />
          <meshStandardMaterial map={walnutTex} metalness={0.14} roughness={0.36} />
        </mesh>
      </group>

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
            {/* Weighted Mahogany Playing Tile */}
            <mesh castShadow receiveShadow>
              <boxGeometry args={[1.05, 0.12, 1.05]} />
              <meshStandardMaterial map={walnutTex} metalness={0.2} roughness={0.32} />
            </mesh>

            {/* Top Enamel Front Face (visible initially & at reveal) */}
            <mesh position={[0, 0.065, 0]} rotation={[-Math.PI / 2, 0, 0]}>
              <planeGeometry args={[0.96, 0.96]} />
              <meshPhysicalMaterial
                map={textures[idx].front}
                roughness={0.22}
                metalness={0.1}
                clearcoat={0.5}
              />
            </mesh>

            {/* Underside Back Face (rotates up when flipped to Challenge) */}
            <mesh position={[0, -0.065, 0]} rotation={[Math.PI / 2, 0, Math.PI]}>
              <planeGeometry args={[0.96, 0.96]} />
              <meshStandardMaterial map={backTex} roughness={0.28} metalness={0.2} />
            </mesh>
          </group>
        )
      })}
    </>
  )
}
