import { useFrame } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { getColorHex } from '../../../data/games'
import type { GameSceneProps, RaceTrackId } from '../../../types/studio'
import { createCheckeredFinishTexture } from '../../../utils/canvasTextures'
import { easeOutCubic, seededRandom } from '../../../utils/timeline'
import { StudioLighting, type CameraTargetOverride } from '../StudioLighting'

const BALL_RADIUS = 0.28

function evalTrackCenter(u: number, trackId: RaceTrackId): { x: number; y: number; z: number } {
  const z = THREE.MathUtils.lerp(-12, 12, u)
  const slopeY = THREE.MathUtils.lerp(4.4, -0.4, u)
  if (trackId === 'canyon-slalom') {
    const x = Math.sin(u * Math.PI * 2.5) * 1.45 * Math.sin(u * Math.PI)
    return { x, y: slopeY - Math.sin(u * Math.PI * 2) * 0.25, z }
  }
  if (trackId === 'spiral-ramp') {
    const x = Math.cos(u * Math.PI * 1.5 - Math.PI / 2) * 1.65 * (1 - u * 0.35)
    const waveY = Math.sin(u * Math.PI * 4) * 0.22 * (1 - u)
    return { x, y: slopeY + waveY, z }
  }
  // Default: serpentine-chute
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
  const rotAccumRef = useRef<number[]>(new Array(6).fill(0))
  const prevSRef = useRef<number[]>(new Array(6).fill(0))
  const cameraOverrideRef = useRef<CameraTargetOverride | null>(null)
  const finishFiredRef = useRef(false)
  const bumpTickRef = useRef(0)

  const finishTex = useMemo(() => createCheckeredFinishTexture(), [])
  useEffect(() => () => finishTex.dispose(), [finishTex])

  const count = config.raceBallCount
  const activeColors = useMemo(() => {
    const list = config.raceColors.slice(0, count)
    if (!list.includes(config.winningBallColor)) {
      list[0] = config.winningBallColor
    }
    return list
  }, [config.raceColors, config.winningBallColor, count])

  const winnerIndex = Math.max(0, activeColors.indexOf(config.winningBallColor))

  // Build static track ribbon segments + bumpers cleanly per track type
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
        // Late stretch guarantees chosen winner crosses finish line cleanly first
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
      const wy = pt.y + BALL_RADIUS + 0.05
      const wz = pt.z

      mesh.position.set(wx, wy, wz)

      const ds = Math.max(0, u - prevSRef.current[i])
      prevSRef.current[i] = u
      rotAccumRef.current[i] += ds * (24 / BALL_RADIUS) + (isPlaying && progress >= raceStart && progress < raceEnd ? delta * 0.8 : 0)
      mesh.rotation.x = rotAccumRef.current[i]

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
        pos: [leadPos.x * 0.65, leadPos.y + 3.4, leadPos.z + 5.2],
        lookAt: [leadPos.x * 0.8, leadPos.y - 0.1, leadPos.z - 1.2],
      }
    } else {
      const winX = winPt.x + (winnerIndex - halfLane) * laneSpacing
      cameraOverrideRef.current = {
        pos: [winX * 0.7, winPt.y + 2.35, winPt.z + 4.4],
        lookAt: [winX, winPt.y + 0.35, winPt.z],
      }
    }
  })

  const trackWidth = count === 6 ? 3.8 : 3.4
  const finishCenter = evalTrackCenter(0.92, config.raceTrack)

  return (
    <>
      <StudioLighting
        phase={phase}
        progress={progress}
        baseCameraPos={[0, 7.6, -6.2]}
        lookAtPos={[0, 3.6, -10]}
        cameraOverrideRef={cameraOverrideRef}
      />

      {/* Sloped Track Segments + Guardrails */}
      {trackSegments.map((seg, idx) => (
        <group
          key={idx}
          position={[seg.cx, seg.cy, seg.cz]}
          rotation={[seg.pitch, seg.yaw, 0]}
        >
          <mesh receiveShadow>
            <boxGeometry args={[trackWidth, 0.16, seg.len]} />
            <meshStandardMaterial color="#1e293b" metalness={0.38} roughness={0.34} />
          </mesh>
          {/* Side Gold Rails */}
          {[-trackWidth / 2 - 0.05, trackWidth / 2 + 0.05].map((rx, rIdx) => (
            <mesh key={rIdx} position={[rx, 0.2, 0]} castShadow>
              <boxGeometry args={[0.12, 0.36, seg.len]} />
              <meshStandardMaterial color="#d4af37" metalness={0.9} roughness={0.2} />
            </mesh>
          ))}
        </group>
      ))}

      {/* Obstacles / Brass Bumpers */}
      {obstacles.map((ob, idx) => (
        <mesh key={idx} position={[ob.x, ob.y, ob.z]} castShadow>
          <cylinderGeometry args={[0.2, 0.26, 0.45, 24]} />
          <meshStandardMaterial color="#f59e0b" metalness={0.92} roughness={0.18} />
        </mesh>
      ))}

      {/* Checkered Finish Line Arch */}
      <group position={[finishCenter.x, finishCenter.y, finishCenter.z]}>
        {[-trackWidth / 2 - 0.1, trackWidth / 2 + 0.1].map((px, i) => (
          <mesh key={i} position={[px, 1.15, 0]} castShadow>
            <cylinderGeometry args={[0.09, 0.11, 2.3, 18]} />
            <meshStandardMaterial color="#e2e8f0" metalness={0.85} roughness={0.2} />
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

      {/* Racing Spheres */}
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
            <meshStandardMaterial
              color={getColorHex(colName)}
              metalness={0.42}
              roughness={0.16}
              emissive={isWin ? getColorHex(colName) : '#000000'}
              emissiveIntensity={isWin ? 0.45 : 0}
            />
          </mesh>
        )
      })}
    </>
  )
}
