import { ArrowLeftRight, GripVertical, Music, Plus, ZoomIn, ZoomOut } from 'lucide-react'
import { useMemo, useRef, useState } from 'react'
import type { MusicTrack, Slide } from '../types/editor'
import { extractWaveformPeaks } from '../utils/audioEngine'
import { buildTimelineSlices } from '../utils/slideRenderer'
import { SlideThumbnail } from './SlideThumbnail'

interface TimelineBarProps {
  slides: Slide[]
  selectedSlideIndex: number
  currentTimeSec: number
  music: MusicTrack | null
  timelineZoom: number
  onSelectSlide: (idx: number) => void
  onSeek: (timeSec: number) => void
  onReorderSlides: (fromIdx: number, toIdx: number) => void
  onResizeSlideDuration: (idx: number, durationSec: number) => void
  onZoomChange: (zoom: number) => void
  onAddSlide: () => void
  onUploadMusicClick: () => void
}

export function TimelineBar({
  slides,
  selectedSlideIndex,
  currentTimeSec,
  music,
  timelineZoom,
  onSelectSlide,
  onSeek,
  onReorderSlides,
  onResizeSlideDuration,
  onZoomChange,
  onAddSlide,
  onUploadMusicClick,
}: TimelineBarProps) {
  const trackScrollRef = useRef<HTMLDivElement | null>(null)
  const [dragIdx, setDragIdx] = useState<number | null>(null)
  const [dropTargetIdx, setDropTargetIdx] = useState<number | null>(null)

  const slices = useMemo(() => buildTimelineSlices(slides), [slides])
  const totalSec = slices.length > 0 ? slices[slices.length - 1].endSec : 1
  const pxPerSec = 42 * timelineZoom
  const totalWidthPx = Math.max(360, totalSec * pxPerSec)

  const waveformPeaks = useMemo(
    () => extractWaveformPeaks(music?.audioBuffer || null, 64),
    [music?.audioBuffer],
  )

  const handleRulerPointer = (clientX: number) => {
    const el = trackScrollRef.current
    if (!el) return
    const rect = el.getBoundingClientRect()
    const xInTrack = clientX - rect.left + el.scrollLeft
    const nextSec = Math.max(0, Math.min(totalSec, xInTrack / pxPerSec))
    onSeek(nextSec)
  }

  const handleStartResizeDuration = (
    e: React.PointerEvent<HTMLDivElement>,
    idx: number,
    initialDur: number,
  ) => {
    e.stopPropagation()
    e.preventDefault()
    const startX = e.clientX
    const targetEl = e.currentTarget
    targetEl.setPointerCapture(e.pointerId)

    const onMove = (ev: PointerEvent) => {
      const deltaPx = ev.clientX - startX
      const deltaSec = deltaPx / pxPerSec
      const clamped = Math.max(1, Math.min(20, Math.round((initialDur + deltaSec) * 2) / 2))
      onResizeSlideDuration(idx, clamped)
    }

    const onUp = () => {
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerup', onUp)
    }

    window.addEventListener('pointermove', onMove)
    window.addEventListener('pointerup', onUp)
  }

  const playheadLeftPx = Math.max(0, Math.min(totalWidthPx, currentTimeSec * pxPerSec))

  const tickStep = timelineZoom >= 1.4 ? 1 : timelineZoom >= 0.9 ? 2 : 5
  const ticks: number[] = []
  for (let t = 0; t <= Math.ceil(totalSec); t += tickStep) {
    ticks.push(t)
  }

  return (
    <section className="studio-panel rounded-2xl p-3">
      <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="font-gaming text-xs font-bold tracking-wider text-violet-700 uppercase">
            Video Timeline
          </span>
          <span className="rounded-full border border-slate-200 bg-slate-50 px-2 py-0.5 text-[10px] font-bold text-slate-700">
            {slides.length} Slides • {totalSec.toFixed(1)}s
          </span>
          <span className="hidden text-[10px] text-slate-500 sm:inline">
            Drag clips to reorder • Drag right edge to adjust duration • Click ruler to seek
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => onZoomChange(Math.max(0.65, Number((timelineZoom - 0.2).toFixed(2))))}
            aria-label="Zoom out timeline"
            className="rounded-lg border border-slate-200 bg-slate-50 p-1.5 text-slate-600 hover:border-violet-400 hover:text-violet-700"
          >
            <ZoomOut className="h-3.5 w-3.5" />
          </button>
          <input
            type="range"
            min={0.65}
            max={2.4}
            step={0.05}
            value={timelineZoom}
            onChange={(e) => onZoomChange(Number(e.target.value))}
            aria-label="Timeline zoom"
            className="w-20 accent-violet-600"
          />
          <button
            type="button"
            onClick={() => onZoomChange(Math.min(2.4, Number((timelineZoom + 0.2).toFixed(2))))}
            aria-label="Zoom in timeline"
            className="rounded-lg border border-slate-200 bg-slate-50 p-1.5 text-slate-600 hover:border-violet-400 hover:text-violet-700"
          >
            <ZoomIn className="h-3.5 w-3.5" />
          </button>

          <button
            type="button"
            onClick={onAddSlide}
            className="flex items-center gap-1 rounded-lg border border-amber-300 bg-amber-50 px-2.5 py-1 text-[11px] font-bold text-amber-800 hover:bg-amber-100"
          >
            <Plus className="h-3.5 w-3.5" />
            Slide
          </button>
        </div>
      </div>

      <div
        ref={trackScrollRef}
        className="relative overflow-x-auto rounded-xl border border-slate-200 bg-slate-50 pb-2"
      >
        <div className="relative" style={{ width: `${totalWidthPx + 40}px` }}>
          {/* Time Ruler */}
          <div
            role="slider"
            tabIndex={0}
            aria-label="Timeline seek ruler"
            aria-valuemin={0}
            aria-valuemax={totalSec}
            aria-valuenow={currentTimeSec}
            onPointerDown={(e) => handleRulerPointer(e.clientX)}
            onPointerMove={(e) => {
              if (e.buttons === 1) handleRulerPointer(e.clientX)
            }}
            className="relative h-7 cursor-pointer border-b border-slate-200 bg-white select-none"
          >
            {ticks.map((t) => (
              <div
                key={t}
                className="absolute top-0 bottom-0 flex flex-col justify-between border-l border-slate-300 pl-1"
                style={{ left: `${t * pxPerSec}px` }}
              >
                <span className="font-mono text-[9px] font-semibold text-slate-500">{t}s</span>
                <span className="h-1.5 w-px bg-slate-400" />
              </div>
            ))}
          </div>

          {/* Slide Clips Lane */}
          <div className="relative mt-2 flex items-stretch px-0" style={{ width: `${totalWidthPx}px` }}>
            {slices.map(({ slide, index, startSec, endSec }) => {
              const clipWidthPx = Math.max(54, slide.durationSec * pxPerSec)
              const isSelected = index === selectedSlideIndex
              const isDropTarget = dropTargetIdx === index && dragIdx !== null && dragIdx !== index

              return (
                <div
                  key={slide.id}
                  draggable
                  onDragStart={() => setDragIdx(index)}
                  onDragOver={(e) => {
                    e.preventDefault()
                    setDropTargetIdx(index)
                  }}
                  onDragLeave={() => setDropTargetIdx((prev) => (prev === index ? null : prev))}
                  onDrop={(e) => {
                    e.preventDefault()
                    if (dragIdx !== null && dragIdx !== index) {
                      onReorderSlides(dragIdx, index)
                    }
                    setDragIdx(null)
                    setDropTargetIdx(null)
                  }}
                  onDragEnd={() => {
                    setDragIdx(null)
                    setDropTargetIdx(null)
                  }}
                  onClick={() => {
                    onSelectSlide(index)
                    onSeek(startSec + 0.05)
                  }}
                  style={{ width: `${clipWidthPx}px` }}
                  className={`group relative flex h-20 shrink-0 cursor-pointer overflow-hidden rounded-xl border bg-white transition ${
                    isSelected
                      ? 'border-amber-400 ring-2 ring-amber-400/50 shadow-sm'
                      : isDropTarget
                        ? 'border-sky-400 ring-2 ring-sky-400/50'
                        : 'border-slate-200 hover:border-violet-300'
                  }`}
                >
                  <div className="relative h-full w-11 shrink-0 overflow-hidden border-r border-slate-200 bg-white">
                    <SlideThumbnail
                      slide={slide}
                      width={66}
                      height={116}
                      className="h-full w-full object-cover"
                    />
                    <span className="absolute top-1 left-1 rounded bg-slate-900/80 px-1 text-[9px] font-black text-amber-300">
                      #{index + 1}
                    </span>
                  </div>

                  <div className="flex min-w-0 flex-1 flex-col justify-between bg-gradient-to-br from-white to-sky-50/70 p-1.5 pr-3">
                    <div className="flex items-center gap-1">
                      <GripVertical className="h-3 w-3 shrink-0 text-slate-400" />
                      <span className="truncate text-[11px] font-bold text-slate-800">
                        {slide.title}
                      </span>
                    </div>
                    <div className="flex items-center justify-between gap-1 text-[9px]">
                      <span className="rounded bg-sky-50 px-1.5 py-0.5 font-mono font-bold text-sky-700">
                        {slide.durationSec}s
                      </span>
                      <span className="truncate font-medium text-slate-500">
                        {startSec.toFixed(0)}–{endSec.toFixed(0)}s
                      </span>
                    </div>
                  </div>

                  {index < slices.length - 1 && (
                    <div
                      title={`Transition: ${slide.transition} (${slide.transitionDuration}s)`}
                      className="pointer-events-none absolute top-1 right-2.5 flex items-center gap-0.5 rounded-full border border-violet-200 bg-violet-50 px-1.5 py-0.5 text-[8px] font-bold text-violet-700 uppercase"
                    >
                      <ArrowLeftRight className="h-2 w-2 text-sky-600" />
                      {slide.transition}
                    </div>
                  )}

                  <div
                    role="separator"
                    aria-label={`Adjust Slide ${index + 1} duration`}
                    onPointerDown={(e) => handleStartResizeDuration(e, index, slide.durationSec)}
                    title="Drag horizontally to adjust slide duration"
                    className="absolute top-0 right-0 bottom-0 flex w-2.5 cursor-ew-resize items-center justify-center bg-amber-300/35 opacity-80 transition hover:bg-amber-400"
                  >
                    <span className="h-6 w-0.5 rounded bg-amber-700" />
                  </div>
                </div>
              )
            })}
          </div>

          {/* Music Track Lane */}
          <div
            onClick={onUploadMusicClick}
            style={{ width: `${totalWidthPx}px` }}
            className="mt-2 flex h-11 cursor-pointer items-center gap-2 overflow-hidden rounded-xl border border-sky-200 bg-gradient-to-r from-sky-50 via-white to-violet-50 px-3 transition hover:border-sky-400"
          >
            <Music className="h-4 w-4 shrink-0 text-sky-600" />
            {music ? (
              <div className="flex min-w-0 flex-1 items-center gap-3">
                <div className="min-w-0 shrink-0">
                  <p className="max-w-[140px] truncate text-[11px] font-bold text-sky-800">
                    {music.fileName}
                  </p>
                  <p className="text-[9px] font-medium text-slate-500">
                    Vol {Math.round(music.volume * 100)}% • Fade {music.fadeInSec.toFixed(1)}s/
                    {music.fadeOutSec.toFixed(1)}s
                  </p>
                </div>
                <div className="flex h-7 flex-1 items-end gap-[2px] overflow-hidden opacity-85">
                  {waveformPeaks.map((pk, idx) => (
                    <div
                      key={idx}
                      className="flex-1 rounded-t bg-gradient-to-t from-violet-500 to-sky-400"
                      style={{ height: `${Math.round(pk * 100)}%` }}
                    />
                  ))}
                </div>
              </div>
            ) : (
              <span className="text-[11px] font-semibold text-slate-600">
                + Tap here or open Music tab to upload background audio track
              </span>
            )}
          </div>

          {/* Playhead Needle */}
          <div
            className="pointer-events-none absolute top-0 bottom-0 z-20 w-0.5 bg-amber-500 shadow-[0_0_8px_rgba(245,158,11,0.75)]"
            style={{ left: `${playheadLeftPx}px` }}
          >
            <div className="h-3 w-3 -translate-x-[5px] rotate-45 rounded-xs bg-amber-500" />
          </div>
        </div>
      </div>
    </section>
  )
}
