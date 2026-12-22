import type { MusicTrack } from '../types/editor'

let sharedAudioCtx: AudioContext | null = null

function getAudioContext(): AudioContext {
  if (!sharedAudioCtx || sharedAudioCtx.state === 'closed') {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext
    sharedAudioCtx = new AudioCtx()
  }
  if (sharedAudioCtx.state === 'suspended') {
    void sharedAudioCtx.resume()
  }
  return sharedAudioCtx
}

export async function decodeMusicFile(file: File): Promise<MusicTrack> {
  const objectUrl = URL.createObjectURL(file)
  const arrayBuf = await file.arrayBuffer()
  const ctx = getAudioContext()
  const audioBuffer = await ctx.decodeAudioData(arrayBuf.slice(0))
  const dur = Math.max(0.5, audioBuffer.duration)

  return {
    fileName: file.name,
    objectUrl,
    audioBuffer,
    durationSec: dur,
    volume: 0.85,
    fadeInSec: Math.min(1.5, dur * 0.2),
    fadeOutSec: Math.min(2.0, dur * 0.25),
    trimStartSec: 0,
    trimEndSec: dur,
  }
}

export class LiveMusicController {
  private source: AudioBufferSourceNode | null = null
  private gain: GainNode | null = null

  stop(): void {
    if (this.source) {
      try {
        this.source.stop()
      } catch {
        // Ignore already stopped source
      }
      this.source.disconnect()
      this.source = null
    }
    if (this.gain) {
      this.gain.disconnect()
      this.gain = null
    }
  }

  startFromTimeline(
    track: MusicTrack | null,
    timelineSec: number,
    videoDurationSec: number,
  ): void {
    this.stop()
    if (!track || !track.audioBuffer || videoDurationSec <= 0) return

    const ctx = getAudioContext()
    const trimStart = Math.max(0, Math.min(track.trimStartSec, track.durationSec - 0.2))
    const trimEnd = Math.max(trimStart + 0.2, Math.min(track.trimEndSec, track.durationSec))
    const clipLen = trimEnd - trimStart
    if (clipLen <= 0.1) return

    const src = ctx.createBufferSource()
    src.buffer = track.audioBuffer
    src.loop = true
    src.loopStart = trimStart
    src.loopEnd = trimEnd

    const gainNode = ctx.createGain()
    const now = ctx.currentTime
    const remainingVideo = Math.max(0.05, videoDurationSec - timelineSec)
    const maxVol = Math.max(0, Math.min(1.5, track.volume))

    // Initial gain based on current timeline position & fade-in / fade-out envelope
    let currentVol = maxVol
    if (track.fadeInSec > 0 && timelineSec < track.fadeInSec) {
      currentVol = maxVol * (timelineSec / track.fadeInSec)
    }
    const fadeOutStart = Math.max(0, videoDurationSec - track.fadeOutSec)
    if (track.fadeOutSec > 0 && timelineSec > fadeOutStart) {
      const remOut = Math.max(0, videoDurationSec - timelineSec)
      currentVol = Math.min(currentVol, maxVol * (remOut / track.fadeOutSec))
    }

    gainNode.gain.setValueAtTime(Math.max(0.0001, currentVol), now)

    if (track.fadeInSec > 0 && timelineSec < track.fadeInSec) {
      gainNode.gain.linearRampToValueAtTime(maxVol, now + (track.fadeInSec - timelineSec))
    }

    if (track.fadeOutSec > 0 && remainingVideo > 0.05) {
      const delayUntilFadeOut = Math.max(0, fadeOutStart - timelineSec)
      gainNode.gain.setValueAtTime(
        timelineSec >= fadeOutStart ? currentVol : maxVol,
        now + delayUntilFadeOut,
      )
      gainNode.gain.linearRampToValueAtTime(0.0001, now + remainingVideo)
    }

    src.connect(gainNode)
    gainNode.connect(ctx.destination)

    const offsetIntoClip = trimStart + (timelineSec % clipLen)
    src.start(now, offsetIntoClip, remainingVideo + 0.05)

    this.source = src
    this.gain = gainNode
  }

  updateLiveVolume(volume: number): void {
    if (this.gain && sharedAudioCtx) {
      this.gain.gain.setTargetAtTime(Math.max(0, volume), sharedAudioCtx.currentTime, 0.04)
    }
  }
}

export async function renderMixedAudioBuffer(
  track: MusicTrack,
  videoDurationSec: number,
  sampleRate = 48000,
): Promise<AudioBuffer | null> {
  if (!track.audioBuffer || videoDurationSec <= 0) return null

  const totalSamples = Math.max(1, Math.ceil(videoDurationSec * sampleRate))
  const offline = new OfflineAudioContext(2, totalSamples, sampleRate)

  const trimStart = Math.max(0, Math.min(track.trimStartSec, track.durationSec - 0.2))
  const trimEnd = Math.max(trimStart + 0.2, Math.min(track.trimEndSec, track.durationSec))

  const src = offline.createBufferSource()
  src.buffer = track.audioBuffer
  src.loop = true
  src.loopStart = trimStart
  src.loopEnd = trimEnd

  const gain = offline.createGain()
  const maxVol = Math.max(0, Math.min(1.5, track.volume))
  const fadeIn = Math.min(track.fadeInSec, videoDurationSec * 0.45)
  const fadeOut = Math.min(track.fadeOutSec, videoDurationSec * 0.45)

  if (fadeIn > 0.02) {
    gain.gain.setValueAtTime(0.0001, 0)
    gain.gain.linearRampToValueAtTime(maxVol, fadeIn)
  } else {
    gain.gain.setValueAtTime(maxVol, 0)
  }

  if (fadeOut > 0.02) {
    const outStart = Math.max(fadeIn, videoDurationSec - fadeOut)
    gain.gain.setValueAtTime(maxVol, outStart)
    gain.gain.linearRampToValueAtTime(0.0001, videoDurationSec)
  }

  src.connect(gain)
  gain.connect(offline.destination)
  src.start(0, trimStart, videoDurationSec)

  return offline.startRendering()
}

export function extractWaveformPeaks(buffer: AudioBuffer | null, bars = 72): number[] {
  if (!buffer) return Array.from({ length: bars }, (_, i) => 0.18 + 0.2 * Math.abs(Math.sin(i * 0.6)))
  const ch = buffer.getChannelData(0)
  const step = Math.max(1, Math.floor(ch.length / bars))
  const peaks: number[] = []
  for (let i = 0; i < bars; i++) {
    let max = 0
    const start = i * step
    const end = Math.min(ch.length, start + step)
    for (let j = start; j < end; j += Math.max(1, Math.floor(step / 32))) {
      const v = Math.abs(ch[j])
      if (v > max) max = v
    }
    peaks.push(Math.max(0.08, Math.min(1, max)))
  }
  return peaks
}
