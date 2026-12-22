import { Pause, Play, RotateCcw, Sparkles } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import type { SelectedElementRef, Slide, VideoResolution } from '../types/editor'
import { preloadSlideImages } from '../utils/imageCache'
import { getResolutionDimensions } from '../utils/mp4Exporter'
import {
  renderSingleSlide,
  renderTimelineFrame,
  resolveTimelineAtTime,
} from '../utils/slideRenderer'

interface SlidePreviewCanvasProps {
  slides: Slide[]
  selectedSlideIndex: number
  currentTimeSec: number
  totalDurationSec: number
  isPlaying: boolean
  isPreviewingSingleSlide: boolean
  resolution: VideoResolution
  selectedElement: SelectedElementRef
  onTogglePlayAll: () => void
  onPreviewSelectedSlide: () => void
  onSeek: (timeSec: number) => void
  onPlaybackTick?: (timeSec: number) => void
  onSelectElement: (ref: SelectedElementRef) => void
  onMoveElement: (ref: NonNullable<SelectedElementRef>, xPct: number, yPct: number) => void
  onActiveSlideChange: (idx: number) => void
}

function formatTime(sec: number): string {
  const s = Math.max(0, sec)
  const mins = Math.floor(s / 60)
  const rem = s % 60
  return `${String(mins).padStart(2, '0')}:${rem.toFixed(1).padStart(4, '0')}`
}

export function SlidePreviewCanvas({
  slides,
  selectedSlideIndex,
  currentTimeSec,
  totalDurationSec,
  isPlaying,
  isPreviewingSingleSlide,
  resolution,
  selectedElement,
  onTogglePlayAll,
  onPreviewSelectedSlide,
  onSeek,
  onPlaybackTick,
  onSelectElement,
  onMoveElement,
  onActiveSlideChange,
}: SlidePreviewCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const dragStateRef = useRef<{
    ref: NonNullable<SelectedElementRef>
    offsetX: number
    offsetY: number
  } | null>(null)
  const [liveClockSec, setLiveClockSec] = useState(currentTimeSec)
  const [fontsLoadedTick, setFontsLoadedTick] = useState(0)

  useEffect(() => {
    if (typeof document !== 'undefined' && 'fonts' in document) {
      void document.fonts.ready.then(() => {
        setFontsLoadedTick((n) => n + 1)
      })
    }
  }, [])

  useEffect(() => {
    let active = true
    void preloadSlideImages(slides).then(() => {
      if (active) setFontsLoadedTick((n) => n + 1)
    })
    return () => {
      active = false
    }
  }, [slides])

  const latestCurrentTimeRef = useRef(currentTimeSec)
  latestCurrentTimeRef.current = currentTimeSec
  const latestSlideIndexRef = useRef(selectedSlideIndex)
  latestSlideIndexRef.current = selectedSlideIndex
  const onSeekRef = useRef(onSeek)
  onSeekRef.current = onSeek
  const onPlaybackTickRef = useRef(onPlaybackTick ?? onSeek)
  onPlaybackTickRef.current = onPlaybackTick ?? onSeek
  const onActiveSlideRef = useRef(onActiveSlideChange)
  onActiveSlideRef.current = onActiveSlideChange
  const onTogglePlayAllRef = useRef(onTogglePlayAll)
  onTogglePlayAllRef.current = onTogglePlayAll
  const onPreviewSelectedRef = useRef(onPreviewSelectedSlide)
  onPreviewSelectedRef.current = onPreviewSelectedSlide

  const { width } = getResolutionDimensions(resolution)
  const previewW = width === 1080 ? 540 : 450
  const previewH = Math.round((previewW * 16) / 9)

  useEffect(() => {
    if (!isPlaying) setLiveClockSec(currentTimeSec)
  }, [currentTimeSec, isPlaying])

  useEffect(() => {
    if (isPlaying) return
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    if (isPreviewingSingleSlide && slides[selectedSlideIndex]) {
      const slide = slides[selectedSlideIndex]
      renderSingleSlide(
        ctx,
        slide,
        previewW,
        previewH,
        Math.min(slide.durationSec * 0.72, 1.5),
        selectedElement,
      )
    } else {
      const frame = resolveTimelineAtTime(slides, currentTimeSec)
      if (frame && frame.currentLocalTimeSec < 0.35 && frame.transitionProgress === 0) {
        const settledTime = Math.min(frame.currentSlide.durationSec * 0.72, 1.5)
        renderSingleSlide(ctx, frame.currentSlide, previewW, previewH, settledTime, selectedElement)
      } else {
        renderTimelineFrame(ctx, slides, previewW, previewH, currentTimeSec, selectedElement)
      }
    }
  }, [
    slides,
    selectedSlideIndex,
    currentTimeSec,
    isPlaying,
    isPreviewingSingleSlide,
    previewW,
    previewH,
    selectedElement,
    fontsLoadedTick,
  ])

  useEffect(() => {
    if (!isPlaying) return
    let rafId = 0
    const startWall = performance.now()
    const startVideoSec = isPreviewingSingleSlide
      ? 0
      : latestCurrentTimeRef.current >= totalDurationSec - 0.05
        ? 0
        : latestCurrentTimeRef.current
    const singleSlide = slides[latestSlideIndexRef.current]
    const singleDuration = singleSlide ? singleSlide.durationSec : 3
    let lastParentSyncMs = 0

    const loop = (now: number) => {
      const elapsed = (now - startWall) / 1000
      const canvas = canvasRef.current
      const ctx = canvas?.getContext('2d')

      if (isPreviewingSingleSlide && singleSlide) {
        const localT = startVideoSec + elapsed
        if (localT >= singleDuration) {
          setLiveClockSec(singleDuration)
          if (ctx) {
            renderSingleSlide(ctx, singleSlide, previewW, previewH, singleDuration, null)
          }
          onPreviewSelectedRef.current()
          return
        }
        setLiveClockSec(localT)
        if (ctx) {
          renderSingleSlide(ctx, singleSlide, previewW, previewH, localT, null)
        }
        rafId = requestAnimationFrame(loop)
        return
      }

      const nextTime = startVideoSec + elapsed
      if (nextTime >= totalDurationSec) {
        onPlaybackTickRef.current(0)
        onTogglePlayAllRef.current()
        return
      }

      setLiveClockSec(nextTime)
      if (now - lastParentSyncMs >= 65) {
        lastParentSyncMs = now
        onPlaybackTickRef.current(nextTime)
      }
      if (ctx) {
        const st = renderTimelineFrame(ctx, slides, previewW, previewH, nextTime, null)
        if (st && st.currentIndex !== latestSlideIndexRef.current) {
          latestSlideIndexRef.current = st.currentIndex
          onActiveSlideRef.current(st.currentIndex)
        }
      }
      rafId = requestAnimationFrame(loop)
    }

    rafId = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(rafId)
  }, [isPlaying, isPreviewingSingleSlide, slides, totalDurationSec, previewW, previewH])

  const getCanvasPct = (clientX: number, clientY: number) => {
    const rect = canvasRef.current?.getBoundingClientRect()
    if (!rect) return { xPct: 50, yPct: 50 }
    const xPct = Math.max(4, Math.min(96, ((clientX - rect.left) / rect.width) * 100))
    const yPct = Math.max(4, Math.min(96, ((clientY - rect.top) / rect.height) * 100))
    return { xPct, yPct }
  }

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (isPlaying) return
    const slide = slides[selectedSlideIndex]
    if (!slide) return

    const { xPct, yPct } = getCanvasPct(e.clientX, e.clientY)

    for (let i = slide.texts.length - 1; i >= 0; i--) {
      const t = slide.texts[i]
      const xMatch =
        t.align === 'left'
          ? xPct >= t.x - 4 && xPct <= t.x + 56
          : t.align === 'right'
            ? xPct <= t.x + 4 && xPct >= t.x - 56
            : Math.abs(xPct - t.x) < 30
      if (xMatch && Math.abs(yPct - t.y) < 7) {
        const ref: NonNullable<SelectedElementRef> = { type: 'text', id: t.id }
        onSelectElement(ref)
        dragStateRef.current = { ref, offsetX: t.x - xPct, offsetY: t.y - yPct }
        e.currentTarget.setPointerCapture(e.pointerId)
        return
      }
    }

    for (let i = slide.images.length - 1; i >= 0; i--) {
      const im = slide.images[i]
      if (Math.abs(xPct - im.x) <= im.width / 2 + 4 && Math.abs(yPct - im.y) <= im.height / 2 + 4) {
        const ref: NonNullable<SelectedElementRef> = { type: 'image', id: im.id }
        onSelectElement(ref)
        dragStateRef.current = { ref, offsetX: im.x - xPct, offsetY: im.y - yPct }
        e.currentTarget.setPointerCapture(e.pointerId)
        return
      }
    }

    for (let i = slide.decors.length - 1; i >= 0; i--) {
      const d = slide.decors[i]
      if (Math.abs(xPct - d.x) < 12 && Math.abs(yPct - d.y) < 8) {
        const ref: NonNullable<SelectedElementRef> = { type: 'decor', id: d.id }
        onSelectElement(ref)
        dragStateRef.current = { ref, offsetX: d.x - xPct, offsetY: d.y - yPct }
        e.currentTarget.setPointerCapture(e.pointerId)
        return
      }
    }

    onSelectElement(null)
  }

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const drag = dragStateRef.current
    if (!drag) return
    const { xPct, yPct } = getCanvasPct(e.clientX, e.clientY)
    onMoveElement(
      drag.ref,
      Math.round(Math.max(5, Math.min(95, xPct + drag.offsetX))),
      Math.round(Math.max(5, Math.min(95, yPct + drag.offsetY))),
    )
  }

  const handlePointerUp = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (dragStateRef.current) {
      dragStateRef.current = null
      try {
        e.currentTarget.releasePointerCapture(e.pointerId)
      } catch {
        // Ignore if not captured
      }
    }
  }

  const currentSlide = slides[selectedSlideIndex]

  return (
    <div className="studio-panel flex flex-col items-center justify-between rounded-2xl p-3 sm:p-4">
      <div className="mb-2 flex w-full items-center justify-between gap-2 text-[11px]">
        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-1 rounded-full border border-violet-200 bg-violet-50 px-2.5 py-0.5 font-bold text-violet-700">
            <Sparkles className="h-3 w-3 text-amber-500" />
            9:16 • {resolution}
          </span>
          {currentSlide && (
            <span className="hidden truncate font-semibold text-slate-600 sm:inline">
              {currentSlide.title}
            </span>
          )}
        </div>
        <span className="font-mono text-xs font-bold text-violet-700">
          {formatTime(liveClockSec)} /{' '}
          {formatTime(
            isPreviewingSingleSlide && currentSlide ? currentSlide.durationSec : totalDurationSec,
          )}
        </span>
      </div>

      <div className="relative flex w-full items-center justify-center">
        <div className="relative aspect-[9/16] max-h-[54vh] w-auto overflow-hidden rounded-2xl border-2 border-slate-200 bg-white shadow-[0_14px_38px_rgba(15,23,42,0.12)] sm:max-h-[58vh]">
          <canvas
            ref={canvasRef}
            width={previewW}
            height={previewH}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            className="h-full w-full cursor-grab touch-none active:cursor-grabbing"
          />
          {!isPlaying && (
            <div className="pointer-events-none absolute bottom-2 left-1/2 -translate-x-1/2 rounded-full border border-slate-200 bg-white/90 px-2.5 py-0.5 text-[10px] font-semibold text-slate-600 shadow-xs backdrop-blur-sm">
              Drag elements on canvas to reposition
            </div>
          )}
        </div>
      </div>

      <div className="mt-3 flex w-full flex-wrap items-center justify-center gap-2">
        <button
          type="button"
          onClick={onTogglePlayAll}
          className="btn-gold-neon flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs tracking-wide uppercase"
        >
          {isPlaying && !isPreviewingSingleSlide ? (
            <>
              <Pause className="h-3.5 w-3.5" />
              Pause
            </>
          ) : (
            <>
              <Play className="h-3.5 w-3.5" />
              Play Full Video
            </>
          )}
        </button>

        <button
          type="button"
          onClick={onPreviewSelectedSlide}
          className="btn-purple-neon flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs"
        >
          {isPlaying && isPreviewingSingleSlide ? (
            <>
              <Pause className="h-3.5 w-3.5" />
              Stop Slide
            </>
          ) : (
            <>
              <Play className="h-3.5 w-3.5" />
              Preview Slide
            </>
          )}
        </button>

        <button
          type="button"
          onClick={() => onSeek(0)}
          title="Jump to 00:00"
          className="flex items-center gap-1 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-700 transition hover:border-sky-400 hover:bg-sky-50 hover:text-sky-700"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          00:00
        </button>
      </div>
    </div>
  )
}
