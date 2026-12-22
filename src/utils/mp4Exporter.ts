import { ArrayBufferTarget, Muxer } from 'mp4-muxer'
import type { ExportResult, MusicTrack, Slide, VideoResolution } from '../types/editor'
import { LiveMusicController, renderMixedAudioBuffer } from './audioEngine'
import { preloadSlideImages } from './imageCache'
import { buildTimelineSlices, renderTimelineFrame } from './slideRenderer'

export interface ExportProgressInfo {
  percent: number
  stage: string
}

export function getResolutionDimensions(res: VideoResolution): { width: number; height: number } {
  return res === '1080x1920' ? { width: 1080, height: 1920 } : { width: 720, height: 1280 }
}

async function pickSupportedVideoCodec(
  width: number,
  height: number,
  fps: number,
  bitrate: number,
): Promise<string | null> {
  if (typeof VideoEncoder === 'undefined') return null
  const candidates = ['avc1.64002a', 'avc1.4d002a', 'avc1.42001f', 'avc1.42E01E']
  for (const codec of candidates) {
    try {
      const res = await VideoEncoder.isConfigSupported({
        codec,
        width,
        height,
        bitrate,
        framerate: fps,
      })
      if (res.supported) return codec
    } catch {
      // Try next profile
    }
  }
  return null
}

async function isAacSupported(sampleRate: number): Promise<boolean> {
  if (typeof AudioEncoder === 'undefined' || typeof AudioData === 'undefined') return false
  try {
    const res = await AudioEncoder.isConfigSupported({
      codec: 'mp4a.40.2',
      numberOfChannels: 2,
      sampleRate,
      bitrate: 128_000,
    })
    return Boolean(res.supported)
  } catch {
    return false
  }
}

async function exportWithWebCodecs(
  slides: Slide[],
  music: MusicTrack | null,
  resolution: VideoResolution,
  onProgress: (info: ExportProgressInfo) => void,
  signal?: AbortSignal,
  filePrefix = 'winner-promo',
): Promise<ExportResult> {
  const fps = 30
  const { width, height } = getResolutionDimensions(resolution)
  const bitrate = resolution === '1080x1920' ? 6_000_000 : 3_800_000

  const videoCodec = await pickSupportedVideoCodec(width, height, fps, bitrate)
  if (!videoCodec) {
    throw new Error('H.264 WebCodecs VideoEncoder unavailable')
  }

  const slices = buildTimelineSlices(slides)
  const totalDurationSec = slices.length > 0 ? slices[slices.length - 1].endSec : 0
  if (totalDurationSec <= 0) throw new Error('Add at least one slide before exporting.')

  onProgress({ percent: 4, stage: 'Preloading slide media...' })
  await preloadSlideImages(slides)
  if (typeof document !== 'undefined' && 'fonts' in document) {
    await document.fonts.ready
  }
  if (signal?.aborted) throw new Error('Export cancelled.')

  const sampleRate = 48000
  const includeAudio = Boolean(music?.audioBuffer) && (await isAacSupported(sampleRate))

  const target = new ArrayBufferTarget()
  const muxer = new Muxer({
    target,
    fastStart: 'in-memory',
    video: {
      codec: 'avc',
      width,
      height,
    },
    ...(includeAudio
      ? {
          audio: {
            codec: 'aac',
            numberOfChannels: 2,
            sampleRate,
          },
        }
      : {}),
  })

  let encoderError: Error | null = null

  const videoEncoder = new VideoEncoder({
    output: (chunk, meta) => muxer.addVideoChunk(chunk, meta),
    error: (err) => {
      encoderError = err instanceof Error ? err : new Error(String(err))
    },
  })

  videoEncoder.configure({
    codec: videoCodec,
    width,
    height,
    bitrate,
    framerate: fps,
  })

  let audioEncoder: AudioEncoder | null = null
  if (includeAudio && music) {
    onProgress({ percent: 10, stage: 'Mixing music fade & trim...' })
    const mixed = await renderMixedAudioBuffer(music, totalDurationSec, sampleRate)
    if (mixed) {
      audioEncoder = new AudioEncoder({
        output: (chunk, meta) => muxer.addAudioChunk(chunk, meta),
        error: (err) => {
          encoderError = err instanceof Error ? err : new Error(String(err))
        },
      })
      audioEncoder.configure({
        codec: 'mp4a.40.2',
        numberOfChannels: 2,
        sampleRate,
        bitrate: 128_000,
      })

      const left = mixed.getChannelData(0)
      const right = mixed.numberOfChannels > 1 ? mixed.getChannelData(1) : left
      const chunkFrames = 1024
      for (let offset = 0; offset < mixed.length; offset += chunkFrames) {
        const len = Math.min(chunkFrames, mixed.length - offset)
        const planar = new Float32Array(len * 2)
        planar.set(left.subarray(offset, offset + len), 0)
        planar.set(right.subarray(offset, offset + len), len)
        const audioData = new AudioData({
          format: 'f32-planar',
          sampleRate,
          numberOfFrames: len,
          numberOfChannels: 2,
          timestamp: Math.round((offset / sampleRate) * 1_000_000),
          data: planar,
        })
        audioEncoder.encode(audioData)
        audioData.close()
      }
      await audioEncoder.flush()
      audioEncoder.close()
    }
  }

  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext('2d')!

  const totalFrames = Math.max(1, Math.ceil(totalDurationSec * fps))
  const frameDurationUs = Math.round(1_000_000 / fps)

  for (let frameIdx = 0; frameIdx < totalFrames; frameIdx++) {
    if (signal?.aborted) {
      videoEncoder.close()
      throw new Error('Export cancelled.')
    }
    if (encoderError) throw encoderError

    const timeSec = frameIdx / fps
    renderTimelineFrame(ctx, slides, width, height, timeSec, null)

    const vf = new VideoFrame(canvas, {
      timestamp: frameIdx * frameDurationUs,
      duration: frameDurationUs,
    })

    const keyFrame = frameIdx % (fps * 2) === 0
    videoEncoder.encode(vf, { keyFrame })
    vf.close()

    if (videoEncoder.encodeQueueSize > 8) {
      await new Promise((r) => setTimeout(r, 8))
    }

    if (frameIdx % 6 === 0 || frameIdx === totalFrames - 1) {
      const pct = Math.min(96, Math.round(14 + (frameIdx / totalFrames) * 82))
      onProgress({
        percent: pct,
        stage: `Rendering MP4 frame ${frameIdx + 1}/${totalFrames}...`,
      })
      await new Promise((r) => setTimeout(r, 0))
    }
  }

  onProgress({ percent: 97, stage: 'Finalizing MP4 container...' })
  await videoEncoder.flush()
  videoEncoder.close()
  if (encoderError) throw encoderError

  muxer.finalize()
  const blob = new Blob([target.buffer], { type: 'video/mp4' })
  const objectUrl = URL.createObjectURL(blob)

  onProgress({ percent: 100, stage: 'MP4 Ready!' })
  return {
    blob,
    objectUrl,
    fileName: `${filePrefix}-${width}x${height}-${Math.round(totalDurationSec)}s.mp4`,
    mimeType: 'video/mp4',
    width,
    height,
    durationSec: totalDurationSec,
    sizeBytes: blob.size,
    encoderUsed: 'webcodecs-mp4',
  }
}

async function exportWithMediaRecorder(
  slides: Slide[],
  music: MusicTrack | null,
  resolution: VideoResolution,
  onProgress: (info: ExportProgressInfo) => void,
  signal?: AbortSignal,
  filePrefix = 'winner-promo',
): Promise<ExportResult> {
  const { width, height } = getResolutionDimensions(resolution)
  const slices = buildTimelineSlices(slides)
  const totalDurationSec = slices.length > 0 ? slices[slices.length - 1].endSec : 0
  if (totalDurationSec <= 0) throw new Error('Add at least one slide before exporting.')

  onProgress({ percent: 5, stage: 'Preparing real-time recorder...' })
  await preloadSlideImages(slides)

  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext('2d')!
  const stream = canvas.captureStream(30)

  const mimeCandidates = [
    'video/mp4;codecs=avc1,mp4a.40.2',
    'video/mp4',
    'video/webm;codecs=vp9,opus',
    'video/webm',
  ]
  const mimeType =
    mimeCandidates.find((m) => MediaRecorder.isTypeSupported(m)) || 'video/webm'

  const musicCtrl = new LiveMusicController()
  const recorder = new MediaRecorder(stream, {
    mimeType,
    videoBitsPerSecond: resolution === '1080x1920' ? 6_000_000 : 3_800_000,
  })

  const chunks: BlobPart[] = []
  recorder.ondataavailable = (ev) => {
    if (ev.data.size > 0) chunks.push(ev.data)
  }

  return new Promise<ExportResult>((resolve, reject) => {
    let rafId = 0
    const startMs = performance.now()

    const cleanup = () => {
      cancelAnimationFrame(rafId)
      musicCtrl.stop()
      stream.getTracks().forEach((t) => t.stop())
    }

    if (signal) {
      signal.addEventListener('abort', () => {
        cleanup()
        if (recorder.state !== 'inactive') recorder.stop()
        reject(new Error('Export cancelled.'))
      })
    }

    recorder.onstop = () => {
      cleanup()
      const finalMime = mimeType.includes('mp4') ? 'video/mp4' : 'video/webm'
      const ext = finalMime === 'video/mp4' ? 'mp4' : 'webm'
      const blob = new Blob(chunks, { type: finalMime })
      const objectUrl = URL.createObjectURL(blob)
      onProgress({ percent: 100, stage: 'Export Complete!' })
      resolve({
        blob,
        objectUrl,
        fileName: `${filePrefix}-${width}x${height}-${Math.round(totalDurationSec)}s.${ext}`,
        mimeType: finalMime,
        width,
        height,
        durationSec: totalDurationSec,
        sizeBytes: blob.size,
        encoderUsed: 'mediarecorder',
      })
    }

    recorder.start(250)
    if (music) musicCtrl.startFromTimeline(music, 0, totalDurationSec)

    const tick = () => {
      if (signal?.aborted) return
      const elapsedSec = (performance.now() - startMs) / 1000
      renderTimelineFrame(ctx, slides, width, height, Math.min(elapsedSec, totalDurationSec), null)
      const pct = Math.min(99, Math.round((elapsedSec / totalDurationSec) * 100))
      onProgress({
        percent: pct,
        stage: `Recording ${elapsedSec.toFixed(1)}s / ${totalDurationSec.toFixed(1)}s...`,
      })

      if (elapsedSec >= totalDurationSec) {
        if (recorder.state !== 'inactive') recorder.stop()
        return
      }
      rafId = requestAnimationFrame(tick)
    }

    rafId = requestAnimationFrame(tick)
  })
}

export async function exportSlideVideoToMp4(
  slides: Slide[],
  music: MusicTrack | null,
  resolution: VideoResolution,
  onProgress: (info: ExportProgressInfo) => void,
  signal?: AbortSignal,
  filePrefix = 'winner-promo',
): Promise<ExportResult> {
  try {
    return await exportWithWebCodecs(slides, music, resolution, onProgress, signal, filePrefix)
  } catch (err) {
    if (err instanceof Error && err.message === 'Export cancelled.') throw err
    return await exportWithMediaRecorder(slides, music, resolution, onProgress, signal, filePrefix)
  }
}
