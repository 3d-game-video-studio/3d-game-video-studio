import { useFrame } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import type { GameSceneProps } from '../../../types/studio'
import {
  createFeltTableTexture,
  createMemoryTileTexture,
  createWoodGrainTexture,
} from '../../../utils/canvasTextures'
import { buildMemoryScenario, type GeometricRelicKind } from '../../../utils/gameLogic'
import { easeInOutCubic, easeOutCubic } from '../../../utils/timeline'
import { StudioLighting, type CameraTargetOverride } from '../StudioLighting'

function RelicMesh({ kind, colorHex }: { kind: GeometricRelicKind; colorHex: string }) {
  const mat = (
    <meshPhysicalMaterial
      color={colorHex}
      metalness={0.22}
      roughness={0.14}
      clearcoat={0.9}
      clearcoatRoughness={0.08}
    />
  )
  switch (kind) {
    case 'sphere':
      return (
        <mesh position={[0, 0.34, 0]} castShadow>
          <sphereGeometry args={[0.28, 28, 28]} />
          {mat}
        </mesh>
      )
    case 'cube':
      return (
        <mesh position={[0, 0.32, 0]} rotation={[0, 0.4, 0]} castShadow>
          <boxGeometry args={[0.44, 0.44, 0.44]} />
          {mat}
        </mesh>
      )
    case 'cone':
      return (
        <mesh position={[0, 0.36, 0]} castShadow>
          <coneGeometry args={[0.28, 0.54, 28]} />
          {mat}
        </mesh>
      )
    case 'torus':
      return (
        <mesh position={[0, 0.35, 0]} rotation={[0.4, 0, 0]} castShadow>
          <torusGeometry args={[0.22, 0.09, 18, 32]} />
          {mat}
        </mesh>
      )
    case 'octahedron':
      return (
        <mesh position={[0, 0.35, 0]} castShadow>
          <octahedronGeometry args={[0.3]} />
          {mat}
        </mesh>
      )
    case 'cylinder':
      return (
        <mesh position={[0, 0.34, 0]} castShadow>
          <cylinderGeometry args={[0.23, 0.23, 0.5, 24]} />
          {mat}
        </mesh>
      )
  }
}

export function MemoryChallenge3D({
  config,
  progress,
  actionProgress,
  phase,
  isPlaying,
  roundSeed,
  onCue,
}: GameSceneProps) {
  const tileRefs = useRef<Array<THREE.Group | null>>([])
  const coverRefs = useRef<Array<THREE.Mesh | null>>([])
  const curtainRef = useRef<THREE.Mesh>(null)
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

  useFrame(() => {
    if (phase === 'idle' || phase === 'intro' || phase === 'setup') {
      flippedRef.current = false
      revealCueRef.current = false
    }

    // Within Main Game (actionProgress 0..1), first fraction shows items cleanly for study,
    // then transitions smoothly into challenge state before thinking pause!
    const studyFraction = Math.min(0.68, Math.max(0.32, config.memoryDisplaySec / 12))
    const inChallengeHide =
      (phase === 'action' && actionProgress >= studyFraction) || phase === 'thinking'
    const inReveal = (phase === 'reveal' || phase === 'ending') && config.revealAnswer

    const hideT =
      phase === 'action' && actionProgress >= studyFraction
        ? easeInOutCubic(Math.min(1, (actionProgress - studyFraction) / 0.16))
        : phase === 'thinking' || phase === 'reveal' || phase === 'ending'
          ? 1
          : 0

    if (isPlaying && inChallengeHide && !flippedRef.current) {
      flippedRef.current = true
      onCue?.('flip')
    }
    if (isPlaying && inReveal && !revealCueRef.current) {
      revealCueRef.current = true
      onCue?.('pop')
    }

    const revealT = inReveal ? easeOutCubic(1) : 0

    // Missing-object brief screen curtain right as object disappears
    if (curtainRef.current) {
      const curtainActive =
        config.memoryMode === 'missing-object' &&
        phase === 'action' &&
        actionProgress >= studyFraction &&
        actionProgress < studyFraction + 0.16
      curtainRef.current.visible = curtainActive
      if (curtainActive) {
        const u = (actionProgress - studyFraction) / 0.16
        curtainRef.current.position.y = THREE.MathUtils.lerp(2.4, 0.45, Math.sin(u * Math.PI))
      }
    }

    scenario.items.forEach((_, idx) => {
      const grp = tileRefs.current[idx]
      const cover = coverRefs.current[idx]
      if (!grp) return

      const [bx, by, bz] = positions[idx]
      const isHighlight = idx === scenario.highlightSlot

      if (config.memoryMode === 'color-memory' || config.memoryMode === 'position-memory') {
        // Mode B & C: Physical 3D spheres/relics; optional shuffle in position-memory, cover cups in color-memory
        let px = bx
        let pz = bz
        if (config.memoryMode === 'position-memory' && config.memoryShuffleEnabled && phase === 'action' && actionProgress >= studyFraction) {
          const swapIdx = (idx + 1) % count
          const tSwap = Math.min(1, (actionProgress - studyFraction) / 0.25)
          px = THREE.MathUtils.lerp(bx, positions[swapIdx][0], tSwap)
          pz = THREE.MathUtils.lerp(bz, positions[swapIdx][2], tSwap)
        }
        if (config.memoryMode === 'position-memory' && config.memoryShuffleEnabled && (phase === 'thinking' || phase === 'reveal' || phase === 'ending')) {
          const swapIdx = (idx + 1) % count
          px = positions[swapIdx][0]
          pz = positions[swapIdx][2]
        }
        grp.position.set(px, by, pz)
        grp.rotation.set(0, 0, 0)
        grp.scale.setScalar(inReveal && isHighlight ? 1.18 : 1)

        if (cover) {
          cover.visible = config.memoryMode === 'color-memory'
          const lift = inReveal && isHighlight ? 1.1 : (1 - hideT) * 1.1
          cover.position.set(px, 0.42 + lift, pz)
        }
        return
      }

      if (cover) cover.visible = false

      if (config.memoryMode === 'sequence-memory') {
        const seqStep = scenario.sequenceOrder.indexOf(idx)
        const pulse =
          phase === 'action' && actionProgress < studyFraction && seqStep >= 0
            ? Math.max(
                0,
                1 - Math.abs((actionProgress / studyFraction) * scenario.sequenceOrder.length - seqStep - 0.5) * 1.6,
              )
            : 0
        const rotZ = hideT * Math.PI * (inReveal && isHighlight ? 1 - revealT : 1)
        const scale =
          seqStep === scenario.sequenceOrder.length - 1 && inChallengeHide && !inReveal
            ? Math.max(0.04, 1 - hideT)
            : 1 + pulse * 0.24
        grp.position.set(bx, by + pulse * 0.35 + (inReveal && isHighlight ? 0.25 : 0), bz)
        grp.rotation.set(0, 0, rotZ)
        grp.scale.setScalar(scale)
        return
      }

      // Mode A (Number Memory) & Mode E (Missing Object)
      const isVanished = config.memoryMode === 'missing-object' && idx === scenario.missingSlot
      let rotZ = config.memoryMode === 'number-memory' ? hideT * Math.PI : 0
      let liftY =
        config.memoryMode === 'number-memory' && hideT > 0 && hideT < 1
          ? Math.sin(hideT * Math.PI) * 0.5
          : 0
      let scale = 1

      if (isVanished && inChallengeHide && !inReveal) {
        scale = Math.max(0.03, 1 - hideT)
      }
      if (inReveal && isHighlight) {
        rotZ = 0
        liftY = 0.28
        scale = 1.18
      }

      grp.position.set(bx, by + liftY, bz)
      grp.rotation.set(0, 0, rotZ)
      grp.scale.setScalar(scale)
    })

    if (inReveal) {
      const [hx, , hz] = positions[scenario.highlightSlot]
      cameraOverrideRef.current = {
        pos: [hx * 0.55, 3.6, hz + 3.4],
        lookAt: [hx * 0.8, 0.2, hz],
      }
    } else {
      const drift = Math.sin(progress * Math.PI * 2) * 0.16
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
        cameraMode={config.cameraMode}
        baseCameraPos={[0, 5.1, 4.7]}
        lookAtPos={[0, 0.1, 0.12]}
        cameraOverrideRef={cameraOverrideRef}
        tableY={-0.12}
      />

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

      {/* Brief Veil Screen for Missing Object Mode */}
      <mesh ref={curtainRef} position={[0, 2.4, 0]} visible={false}>
        <boxGeometry args={[gridMeta.boardW + 0.6, 0.15, gridMeta.boardD + 0.6]} />
        <meshStandardMaterial color="#1e1b4b" metalness={0.35} roughness={0.3} />
      </mesh>

      {scenario.items.map((item, idx) => {
        const isVanished =
          (config.memoryMode === 'missing-object' || config.memoryMode === 'sequence-memory') &&
          idx === scenario.missingSlot
        const backTex = isVanished ? textures[idx].question : textures[idx].back

        return (
          <group key={`${item.slot}-${item.numberLabel}`}>
            <group
              ref={(el) => {
                tileRefs.current[idx] = el
              }}
              position={positions[idx]}
            >
              {config.memoryMode === 'color-memory' || config.memoryMode === 'position-memory' ? (
                <>
                  <mesh castShadow receiveShadow>
                    <cylinderGeometry args={[0.42, 0.46, 0.1, 28]} />
                    <meshStandardMaterial map={walnutTex} roughness={0.34} />
                  </mesh>
                  {config.memoryMode === 'color-memory' ? (
                    <mesh position={[0, 0.32, 0]} castShadow>
                      <sphereGeometry args={[0.28, 28, 28]} />
                      <meshPhysicalMaterial
                        color={item.colorHex}
                        roughness={0.12}
                        metalness={0.12}
                        clearcoat={0.9}
                      />
                    </mesh>
                  ) : (
                    <RelicMesh kind={item.relicKind} colorHex={item.colorHex} />
                  )}
                </>
              ) : (
                <>
                  <mesh castShadow receiveShadow>
                    <boxGeometry args={[1.05, 0.12, 1.05]} />
                    <meshStandardMaterial map={walnutTex} metalness={0.2} roughness={0.32} />
                  </mesh>
                  <mesh position={[0, 0.065, 0]} rotation={[-Math.PI / 2, 0, 0]}>
                    <planeGeometry args={[0.96, 0.96]} />
                    <meshPhysicalMaterial
                      map={textures[idx].front}
                      roughness={0.22}
                      metalness={0.1}
                      clearcoat={0.5}
                    />
                  </mesh>
                  <mesh position={[0, -0.065, 0]} rotation={[Math.PI / 2, 0, Math.PI]}>
                    <planeGeometry args={[0.96, 0.96]} />
                    <meshStandardMaterial map={backTex} roughness={0.28} metalness={0.2} />
                  </mesh>
                </>
              )}
            </group>

            {/* Sliding Cover Cup for Mode B Color Memory */}
            <mesh
              ref={(el) => {
                coverRefs.current[idx] = el
              }}
              visible={false}
              castShadow
            >
              <cylinderGeometry args={[0.3, 0.42, 0.72, 24]} />
              <meshStandardMaterial color="#b48619" metalness={0.85} roughness={0.2} />
            </mesh>
          </group>
        )
      })}
    </>
  )
}
