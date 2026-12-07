import { useFrame } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { getColorHex } from '../../../data/games'
import type { GameSceneProps, RaceTrackId } from '../../../types/studio'
import {
  createCheckeredFinishTexture,
  createMarbleSwirlTexture,
  createWoodGrainTexture,
} from '../../../utils/canvasTextures'
import { easeOutCubic, seededRandom } from '../../../utils/timeline'
import { StudioLighting, type CameraTargetOverride } from '../StudioLighting'

const BALL_RADIUS = 0.27

function evalTrackCenter(u: number, trackId: RaceTrackId): { x: number; y: number; z: number } {
  const z = THREE.MathUtils.lerp(-12, 12, u)
  const slopeY = THREE.MathUtils.lerp(4.4, -0.35, u)
  if (trackId === 'canyon-slalom') {
    const x = Math.sin(u * Math.PI * 2.5) * 1.45 * Math.sin(u * Math.PI)
    return { x, y: slopeY - Math.sin(u * Math.PI * 2) * 0.25, z }
  }
  if (trackId === 'spiral-ramp') {
    const x = Math.cos(u * Math.PI * 1.5 - Math.PI / 2) * 1.65 * (1 - u * 0.35)
    const waveY = Math.sin(u * Math.PI * 4) * 0.22 * (1 - u)
    return { x, y: slopeY + waveY, z }
  }
  const x = Math.sin(u * Math.PI * 2) * 1.15 * Math.sin(u * Math.PI)
  return { x, y: slopeY, z }
}

export function RollingBallRace3D({
  config,
  progress,
  phase,
  isPlaying,
  roundSeed,
  onCue,
}: GameSceneProps) {
  const ballRefs = useRef<Array<THREE.Mesh | null>>([])
  const gateBarRef = useRef<THREE.Group>(null)
  const rotAccumRef = useRef<number[]>(new Array(6).fill(0))
  const prevSRef = useRef<number[]>(new Array(6).fill(0))
  const cameraOverrideRef = useRef<CameraTargetOverride | null>(null)
  const finishFiredRef = useRef(false)
  const bumpTickRef = useRef(0)

  const finishTex = useMemo(() => createCheckeredFinishTexture(), [])
  const birchWoodTex = useMemo(() => createWoodGrainTexture('birch'), [])
  const mahoganyTex = useMemo(() => createWoodGrainTexture('mahogany'), [])

  const count = config.raceBallCount
  const activeColors = useMemo(() => {
    const list = config.raceColors.slice(0, count)
    if (!list.includes(config.winningBallColor)) list[0] = config.winningBallColor
    return list
  }, [config.raceColors, config.winningBallColor, count])

  const marbleTextures = useMemo(
    () => activeColors.map((c) => createMarbleSwirlTexture(getColorHex(c))),
    [activeColors],
  )

  useEffect(() => {
    return () => {
      finishTex.dispose()
      birchWoodTex.dispose()
      mahoganyTex.dispose()
      marbleTextures.forEach((t) => t.dispose())
    }
  }, [finishTex, birchWoodTex, mahoganyTex, marbleTextures])

  const winnerIndex = Math.max(0, activeColors.indexOf(config.winningBallColor))

  const trackSegments = useMemo(() => {
    const steps = 36
    return Array.from({ length: steps }, (_, i) => {
      const u0 = i / steps
      const u1 = (i + 1) / steps
      const p0 = evalTrackCenter(u0, config.raceTrack)
      const p1 = evalTrackCenter(u1, config.raceTrack)
      const cx = (p0.x + p1.x) / 2
      const cy = (p0.y + p1.y) / 2
      const cz = (p0.z + p1.z) / 2
      const dx = p1.x - p0.x
      const dy = p1.y - p0.y
      const dz = p1.z - p0.z
      const len = Math.hypot(dx, dy, dz) + 0.08
      const yaw = Math.atan2(dx, dz)
      const pitch = -Math.atan2(dy, Math.hypot(dx, dz))
      return { cx, cy, cz, len, yaw, pitch }
    })
  }, [config.raceTrack])

  const trestleSupports = useMemo(() => {
    return [0.1, 0.35, 0.65].map((u) => {
      const c = evalTrackCenter(u, config.raceTrack)
      return { x: c.x, topY: c.y, z: c.z }
    })
  }, [config.raceTrack])

  const obstacles = useMemo(() => {
    const posUs =
      config.raceTrack === 'canyon-slalom' ? [0.22, 0.42, 0.62, 0.78] : [0.28, 0.54, 0.74]
    return posUs.map((u, idx) => {
      const c = evalTrackCenter(u, config.raceTrack)
      const lateral = (idx % 2 === 0 ? 1 : -1) * 0.72
      return { x: c.x + lateral, y: c.y + 0.24, z: c.z }
    })
  }, [config.raceTrack])

  const ballCurves = useMemo(() => {
    const rng = seededRandom(roundSeed + 311)
    return Array.from({ length: count }, (_, i) => {
      const isWin = i === winnerIndex
      return {
        surgePhase: rng() * Math.PI * 2,
        surgeFreq: 2.3 + rng() * 1.4,
        surgeAmp: 0.032 + rng() * 0.02,
        finishGap: isWin ? 0 : 0.035 + rng() * 0.06,
        weaveAmp: 0.14 + rng() * 0.08,
      }
    })
  }, [count, roundSeed, winnerIndex])

  useFrame((_, delta) => {
    const raceStart = 0.14
    const raceEnd = 0.72
    const laneSpacing = count === 6 ? 0.56 : 0.78
    const halfLane = (count - 1) / 2

    if (progress < raceStart) {
      finishFiredRef.current = false
      rotAccumRef.current.fill(0)
      prevSRef.current.fill(0)
    }

    // Physical Drop Gate lifts cleanly right as GO! fires
    if (gateBarRef.current) {
      const gateLift = progress < 0.12 ? 0 : Math.min(1, (progress - 0.12) / 0.04)
      gateBarRef.current.position.y = easeOutCubic(gateLift) * 0.9
    }

    let leadU = 0
    let leadPos = evalTrackCenter(0.04, config.raceTrack)

    for (let i = 0; i < count; i++) {
      const mesh = ballRefs.current[i]
      if (!mesh) continue
      const curve = ballCurves[i]
      const laneOffset = (i - halfLane) * laneSpacing

      let u = 0.03
      if (progress >= raceStart && progress < raceEnd) {
        const rawT = (progress - raceStart) / (raceEnd - raceStart)
        const baseMove = Math.pow(rawT, 1.05) * 0.87
        const midSurge =
          Math.sin(rawT * Math.PI * curve.surgeFreq + curve.surgePhase) *
          curve.surgeAmp *
          Math.sin(rawT * Math.PI)
        const finishFactor = Math.max(0, (rawT - 0.52) / 0.48)
        const winnerLead = i === winnerIndex ? finishFactor * 0.055 : -finishFactor * curve.finishGap
        u = Math.min(0.95, Math.max(0.03, 0.03 + baseMove + midSurge + winnerLead))

        if (isPlaying && Math.sin(rawT * Math.PI * 6 + i) > 0.985) {
          const now = performance.now()
          if (now - bumpTickRef.current > 360) {
            bumpTickRef.current = now
            onCue?.('bounce')
          }
        }
      } else if (progress >= raceEnd) {
        if (isPlaying && !finishFiredRef.current) {
          finishFiredRef.current = true
          onCue?.('finish')
        }
        const settleT = easeOutCubic(Math.min(1, (progress - raceEnd) / 0.08))
        u = (i === winnerIndex ? 0.955 : 0.88 - curve.finishGap * 0.55) + settleT * 0.025
      }

      const pt = evalTrackCenter(u, config.raceTrack)
      const sway =
        progress >= raceStart && progress < raceEnd
          ? Math.sin(u * Math.PI * 5 + curve.surgePhase) * curve.weaveAmp * (1 - u * 0.4)
          : 0
      const wx = pt.x + laneOffset + sway
      const wy = pt.y + BALL_RADIUS + 0.06
      const wz = pt.z

      mesh.position.set(wx, wy, wz)

      const ds = Math.max(0, u - prevSRef.current[i])
      prevSRef.current[i] = u
      rotAccumRef.current[i] +=
        ds * (24 / BALL_RADIUS) + (isPlaying && progress >= raceStart && progress < raceEnd ? delta * 0.8 : 0)
      mesh.rotation.x = rotAccumRef.current[i]
      mesh.rotation.z = -sway * 0.7

      if (u > leadU) {
        leadU = u
        leadPos = { x: wx, y: wy, z: wz }
      }
    }

    const winPt = evalTrackCenter(0.96, config.raceTrack)
    if (progress < raceStart) {
      const startPt = evalTrackCenter(0.05, config.raceTrack)
      cameraOverrideRef.current = {
        pos: [startPt.x, startPt.y + 3.2, startPt.z + 5.8],
        lookAt: [startPt.x, startPt.y, startPt.z + 1.5],
      }
    } else if (progress < raceEnd) {
      cameraOverrideRef.current = {
        pos: [leadPos.x * 0.65, leadPos.y + 3.3, leadPos.z + 5.1],
        lookAt: [leadPos.x * 0.8, leadPos.y - 0.1, leadPos.z - 1.2],
      }
    } else {
      const winX = winPt.x + (winnerIndex - halfLane) * laneSpacing
      cameraOverrideRef.current = {
        pos: [winX * 0.7, winPt.y + 2.25, winPt.z + 4.35],
        lookAt: [winX, winPt.y + 0.35, winPt.z],
      }
    }
  })

  const trackWidth = count === 6 ? 3.8 : 3.4
  const startCenter = evalTrackCenter(0.06, config.raceTrack)
  const finishCenter = evalTrackCenter(0.92, config.raceTrack)

  return (
    <>
      <StudioLighting
        phase={phase}
        progress={progress}
        baseCameraPos={[0, 7.6, -6.2]}
        lookAtPos={[0, 3.6, -10]}
        cameraOverrideRef={cameraOverrideRef}
        tableY={-1.05}
      />

      {/* Birch Wood Chute & Mahogany Guardrails */}
      {trackSegments.map((seg, idx) => (
        <group
          key={idx}
          position={[seg.cx, seg.cy, seg.cz]}
          rotation={[seg.pitch, seg.yaw, 0]}
        >
          <mesh receiveShadow>
            <boxGeometry args={[trackWidth, 0.16, seg.len]} />
            <meshStandardMaterial map={birchWoodTex} metalness={0.08} roughness={0.42} />
          </mesh>
          {[-trackWidth / 2 - 0.06, trackWidth / 2 + 0.06].map((rx, rIdx) => (
            <mesh key={rIdx} position={[rx, 0.22, 0]} castShadow>
              <boxGeometry args={[0.14, 0.4, seg.len]} />
              <meshStandardMaterial map={mahoganyTex} metalness={0.14} roughness={0.36} />
            </mesh>
          ))}
        </group>
      ))}

      {/* Wooden Support Trestles Grounded onto Studio Floor */}
      {trestleSupports.map((sup, idx) => {
        const legHeight = Math.max(0.5, sup.topY + 1.05)
        return (
          <group key={idx} position={[sup.x, -1.05 + legHeight / 2, sup.z]}>
            {[-trackWidth / 2 + 0.2, trackWidth / 2 - 0.2].map((lx, i) => (
              <mesh key={i} position={[lx, 0, 0]} castShadow receiveShadow>
                <boxGeometry args={[0.18, legHeight, 0.22]} />
                <meshStandardMaterial map={mahoganyTex} roughness={0.44} />
              </mesh>
            ))}
          </group>
        )
      })}

      {/* Physical Drop Starting Gate */}
      <group position={[startCenter.x, startCenter.y + 0.35, startCenter.z]}>
        <group ref={gateBarRef}>
          <mesh castShadow>
            <cylinderGeometry args={[0.055, 0.055, trackWidth + 0.2, 16]} />
            <meshStandardMaterial color="#d4af37" metalness={0.94} roughness={0.16} />
          </mesh>
        </group>
      </group>

      {/* Turned Brass Bumper Pegs */}
      {obstacles.map((ob, idx) => (
        <mesh key={idx} position={[ob.x, ob.y, ob.z]} castShadow>
          <cylinderGeometry args={[0.2, 0.24, 0.46, 24]} />
          <meshStandardMaterial color="#d4af37" metalness={0.93} roughness={0.18} />
        </mesh>
      ))}

      {/* Finish Line Bridge */}
      <group position={[finishCenter.x, finishCenter.y, finishCenter.z]}>
        {[-trackWidth / 2 - 0.1, trackWidth / 2 + 0.1].map((px, i) => (
          <mesh key={i} position={[px, 1.15, 0]} castShadow>
            <cylinderGeometry args={[0.09, 0.11, 2.3, 18]} />
            <meshStandardMaterial color="#d4af37" metalness={0.9} roughness={0.18} />
          </mesh>
        ))}
        <mesh position={[0, 2.1, 0]} castShadow>
          <boxGeometry args={[trackWidth + 0.4, 0.52, 0.14]} />
          <meshBasicMaterial map={finishTex} />
        </mesh>
        <mesh position={[0, 0.09, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[trackWidth, 0.55]} />
          <meshBasicMaterial map={finishTex} />
        </mesh>
      </group>

      {/* Glossy Glass/Agate Swirl Marbles */}
      {activeColors.map((colName, idx) => {
        const isWin = idx === winnerIndex && progress >= 0.86 && config.revealAnswer
        return (
          <mesh
            key={`${colName}-${idx}`}
            ref={(el) => {
              ballRefs.current[idx] = el
            }}
            castShadow
          >
            <sphereGeometry args={[BALL_RADIUS, 32, 32]} />
            <meshPhysicalMaterial
              map={marbleTextures[idx]}
              metalness={0.08}
              roughness={0.08}
              clearcoat={1}
              clearcoatRoughness={0.05}
              emissive={isWin ? getColorHex(colName) : '#000000'}
              emissiveIntensity={isWin ? 0.35 : 0}
            />
          </mesh>
        )
      })}
    </>
  )
}
