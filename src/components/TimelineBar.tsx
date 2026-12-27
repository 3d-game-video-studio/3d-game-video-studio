import { Check, GripVertical, Image, Music, Plus, RefreshCw, Trash2, Trophy, Type, Upload, ZoomIn, ZoomOut, ArrowLeftRight } from 'lucide-react'
import { useMemo, useRef, useState } from 'react'
import { BACKGROUND_PRESETS } from '../data/defaultTemplate'
import type { MusicTrack, SelectedElementRef, Slide } from '../types/editor'
import { extractWaveformPeaks } from '../utils/audioEngine'
import { buildTimelineSlices } from '../utils/slideRenderer'
import type { ParsedWinnerEntry } from '../utils/winnerPaymentSync'
import { SlideThumbnail } from './SlideThumbnail'

interface TimelineBarProps {
  slides: Slide[]
  selectedSlideIndex: number
  selectedElement: SelectedElementRef
  currentTimeSec: number
  music: MusicTrack | null
  timelineZoom: number
  winners: ParsedWinnerEntry[]
  onUpdateWinner: (idx: number, patch: { name?: string; amount?: string }) => void
  onUploadWinnerPhoto: (idx: number, file: File) => void
  onAddWinner: () => void
  onRemoveWinner: (idx: number) => void
  onAutoFillIndianWinners: () => void
  onSelectSlide: (idx: number) => void
  onSelectTextElement: (slideIdx: number, textId: string) => void
  onUpdateTextValue: (slideIdx: number, textId: string, text: string) => void
  onAddTextToSlide: (slideIdx: number) => void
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
  selectedElement,
  currentTimeSec,
  music,
  timelineZoom,
  winners,
  onUpdateWinner,
  onUploadWinnerPhoto,
  onAddWinner,
  onRemoveWinner,
  onAutoFillIndianWinners,
  onSelectSlide,
  onSelectTextElement,
  onUpdateTextValue,
  onAddTextToSlide,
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
  const pxPerSec = 48 * timelineZoom
  const totalWidthPx = Math.max(420, totalSec * pxPerSec)

  const waveformPeaks = useMemo(
    () => extractWaveformPeaks(music?.audioBuffer || null, 64),
    [music?.audioBuffer],
  )

  const activeSlide = slides[selectedSlideIndex]
  const activeText =
    activeSlide && selectedElement?.type === 'text'
      ? activeSlide.texts.find((t) => t.id === selectedElement.id) ?? activeSlide.texts[0] ?? null
      : activeSlide?.texts[0] ?? null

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
      {/* Timeline Header */}
      <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="font-gaming text-xs font-bold tracking-wider text-violet-700 uppercase">
            Video Timeline
          </span>
          <span className="rounded-full border border-slate-200 bg-slate-50 px-2 py-0.5 text-[10px] font-bold text-slate-700">
            {slides.length} Slides • {totalSec.toFixed(1)}s
          </span>
          <span className="hidden text-[10px] text-slate-500 sm:inline">
            Top: Background Slides • Middle: Typing / Words • Bottom: Music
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

      {/* Scrollable 3-Lane Track Container */}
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

          {/* LANE 1: Background & Slide Clips (Top Row) */}
          <div className="mt-1.5 flex items-center gap-1.5 px-2 text-[9px] font-extrabold tracking-wider text-amber-700 uppercase">
            <Image className="h-3 w-3" />
            <span>1. Background / Slides</span>
          </div>
          <div className="relative mt-1 flex items-stretch px-0" style={{ width: `${totalWidthPx}px` }}>
            {slices.map(({ slide, index, startSec, endSec }) => {
              const clipWidthPx = Math.max(64, slide.durationSec * pxPerSec)
              const isSelected = index === selectedSlideIndex
              const isDropTarget = dropTargetIdx === index && dragIdx !== null && dragIdx !== index
              const presetLabel = slide.customBackgroundUrl
                ? 'Custom BG'
                : BACKGROUND_PRESETS.find((b) => b.id === slide.backgroundPreset)?.label ??
                  slide.backgroundPreset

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
                  className={`group relative flex h-18 shrink-0 cursor-pointer overflow-hidden rounded-xl border bg-white transition ${
                    isSelected
                      ? 'border-amber-400 ring-2 ring-amber-400/50 shadow-sm'
                      : isDropTarget
                        ? 'border-sky-400 ring-2 ring-sky-400/50'
                        : 'border-slate-200 hover:border-violet-300'
                  }`}
                >
                  <div className="relative h-full w-10 shrink-0 overflow-hidden border-r border-slate-200 bg-white">
                    <SlideThumbnail
                      slide={slide}
                      width={60}
                      height={106}
                      className="h-full w-full object-cover"
                    />
                    <span className="absolute top-1 left-1 rounded bg-slate-900/80 px-1 text-[9px] font-black text-amber-300">
                      #{index + 1}
                    </span>
                  </div>

                  <div className="flex min-w-0 flex-1 flex-col justify-between bg-gradient-to-br from-white to-amber-50/50 p-1.5 pr-3">
                    <div className="flex items-center gap-1">
                      <GripVertical className="h-3 w-3 shrink-0 text-slate-400" />
                      <span className="truncate text-[10px] font-bold text-slate-800">
                        {presetLabel}
                      </span>
                    </div>
                    <div className="flex items-center justify-between gap-1 text-[9px]">
                      <span className="rounded bg-amber-50 px-1.5 py-0.5 font-mono font-bold text-amber-800">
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

          {/* LANE 2: Typing / Words Track (Directly Below Background Clips!) */}
          <div className="mt-2 flex items-center gap-1.5 px-2 text-[9px] font-extrabold tracking-wider text-violet-700 uppercase">
            <Type className="h-3 w-3" />
            <span>2. Typing / Words Track (Click any word chip to edit)</span>
          </div>
          <div className="relative mt-1 flex items-stretch px-0" style={{ width: `${totalWidthPx}px` }}>
            {slices.map(({ slide, index, startSec }) => {
              const clipWidthPx = Math.max(64, slide.durationSec * pxPerSec)
              const isSlideSel = index === selectedSlideIndex

              return (
                <div
                  key={`txt-lane-${slide.id}`}
                  style={{ width: `${clipWidthPx}px` }}
                  className={`flex min-h-16 shrink-0 flex-col gap-1 border-r border-slate-200 px-1.5 py-1.5 transition ${
                    isSlideSel ? 'bg-violet-50/80' : 'bg-white/85'
                  }`}
                >
                  <div className="flex flex-wrap items-center gap-1">
                    {slide.texts.map((txt, tIdx) => {
                      const isTextSel =
                        isSlideSel &&
                        selectedElement?.type === 'text' &&
                        selectedElement.id === txt.id

                      if (isTextSel) {
                        const isMultiLine = txt.text.includes('\n')
                        return (
                          <div
                            key={txt.id}
                            onClick={(e) => e.stopPropagation()}
                            className="flex w-full items-center gap-1 rounded-md border-2 border-sky-500 bg-sky-500 px-1.5 py-0.5 text-[10px] font-bold text-white shadow-sm"
                          >
                            <span className="shrink-0 text-[8px] font-black text-amber-200">
                              T{tIdx + 1}
                            </span>
                            {isMultiLine ? (
                              <textarea
                                rows={2}
                                autoFocus
                                aria-label={`Edit blue chip ${slide.title} T${tIdx + 1}`}
                                value={txt.text}
                                onChange={(e) => onUpdateTextValue(index, txt.id, e.target.value)}
                                className="min-w-[90px] flex-1 rounded bg-white px-1.5 py-0.5 text-[11px] font-bold text-slate-900 outline-none"
                              />
                            ) : (
                              <input
                                type="text"
                                autoFocus
                                aria-label={`Edit blue chip ${slide.title} T${tIdx + 1}`}
                                value={txt.text}
                                onChange={(e) => onUpdateTextValue(index, txt.id, e.target.value)}
                                className="min-w-[90px] flex-1 rounded bg-white px-1.5 py-0.5 text-[11px] font-bold text-slate-900 outline-none"
                              />
                            )}
                            <span
                              title="Editing directly inside blue chip"
                              className="shrink-0 rounded bg-sky-600 p-0.5 text-amber-200"
                            >
                              <Check className="h-3 w-3" />
                            </span>
                          </div>
                        )
                      }

                      return (
                        <button
                          key={txt.id}
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation()
                            onSelectTextElement(index, txt.id)
                            onSeek(startSec + Math.min(slide.durationSec * 0.4, txt.animDelay + 0.15))
                          }}
                          title={`Click to edit: ${txt.text}`}
                          className="inline-flex max-w-full items-center gap-1 truncate rounded-md border border-violet-200 bg-white px-1.5 py-0.5 text-[10px] font-bold text-slate-800 transition hover:border-sky-400 hover:bg-sky-50"
                        >
                          <span className="text-[8px] font-black text-violet-600">T{tIdx + 1}</span>
                          <span className="truncate">{txt.text.replace(/\n/g, ' ')}</span>
                        </button>
                      )
                    })}
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation()
                        onAddTextToSlide(index)
                      }}
                      title={`Add text to Slide #${index + 1}`}
                      className="inline-flex items-center gap-0.5 rounded-md border border-dashed border-violet-300 bg-violet-50/70 px-1.5 py-0.5 text-[9px] font-bold text-violet-700 hover:bg-violet-100"
                    >
                      <Plus className="h-2.5 w-2.5" />
                      Text
                    </button>
                  </div>
                </div>
              )
            })}
          </div>

          {/* LANE 3: Music Track */}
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
                3. Music Track — Tap here to upload background audio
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

      {/* Quick Inline Typing Bar right below Timeline for Selected Word */}
      {activeSlide && activeText && (
        <div className="mt-2.5 flex flex-wrap items-center gap-2 rounded-xl border border-violet-200 bg-violet-50/50 px-3 py-2">
          <span className="flex items-center gap-1 text-[11px] font-extrabold text-violet-800">
            <Type className="h-3.5 w-3.5 text-amber-600" />
            Slide #{selectedSlideIndex + 1} Word:
          </span>
          <input
            type="text"
            aria-label="Quick edit timeline word"
            value={activeText.text.replace(/\n/g, ' ')}
            onChange={(e) => onUpdateTextValue(selectedSlideIndex, activeText.id, e.target.value)}
            placeholder="Type Hindi or English text here..."
            className="min-w-[200px] flex-1 rounded-lg border border-violet-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-900 outline-none focus:border-amber-400"
          />
        </div>
      )}

      {/* Direct Winner Names & ₹ Editor right below Timeline */}
      {winners.length > 0 && (
        <div className="mt-2.5 rounded-xl border border-amber-200 bg-amber-50/45 p-2.5">
          <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
            <span className="flex items-center gap-1.5 text-[11px] font-extrabold text-amber-900">
              <Trophy className="h-3.5 w-3.5 text-amber-600" />
              Edit Winners (Changes Winner Slide + Payment Cards Together):
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onAutoFillIndianWinners}
                aria-label="Auto fill new Indian winner names"
                title="नवीन भारतीय विजेत्यांची नावे ऑटोमॅटिक भरा (पुन्हा-पुन्हा न येणारी)"
                className="group flex h-9 w-9 items-center justify-center rounded-full border-2 border-amber-400 bg-gradient-to-br from-amber-300 via-amber-400 to-orange-400 text-slate-900 shadow-md transition hover:scale-105 hover:border-violet-600 active:scale-95"
              >
                <RefreshCw className="h-4 w-4 transition-transform duration-300 group-hover:rotate-180" />
              </button>
              <button
                type="button"
                onClick={onAddWinner}
                className="btn-purple-neon flex items-center gap-1 rounded-lg px-2.5 py-1 text-[10px]"
              >
                <Plus className="h-3 w-3" />
                Add Winner
              </button>
            </div>
          </div>
          <div
            className={`grid gap-2 ${
              winners.length === 1
                ? 'max-w-md grid-cols-1'
                : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5'
            }`}
          >
            {winners.map((w, idx) => (
              <div
                key={`tl-winner-${idx}`}
                className="flex items-center gap-1.5 rounded-lg border border-amber-200 bg-white p-1.5"
              >
                <span className="rounded bg-amber-100 px-1.5 py-0.5 text-[10px] font-black text-amber-800">
                  #{idx + 1}
                </span>
                <input
                  type="text"
                  aria-label={`Timeline Winner ${idx + 1} Name`}
                  placeholder="Winner Name"
                  value={w.name}
                  onChange={(e) => onUpdateWinner(idx, { name: e.target.value })}
                  className="min-w-0 flex-1 rounded border border-slate-200 px-2 py-1 text-xs font-semibold text-slate-900 outline-none focus:border-violet-500"
                />
                <div className="flex items-center rounded border border-slate-200 bg-emerald-50/50 px-1.5 focus-within:border-violet-500">
                  <span className="text-[11px] font-black text-emerald-700">₹</span>
                  <input
                    type="text"
                    aria-label={`Timeline Winner ${idx + 1} Amount`}
                    placeholder="500"
                    value={w.amountText.replace(/^₹/, '')}
                    onChange={(e) => onUpdateWinner(idx, { amount: e.target.value })}
                    className="w-12 bg-transparent py-1 pl-0.5 text-xs font-bold text-emerald-800 outline-none"
                  />
                </div>
                <label
                  title="विजेत्याचा फोटो अपलोड करा (Slide 2)"
                  className="cursor-pointer rounded border border-sky-200 bg-sky-50 p-1 text-sky-700 hover:bg-sky-100"
                >
                  <Upload className="h-3.5 w-3.5" />
                  <input
                    type="file"
                    accept="image/*"
                    aria-label={`Upload Winner ${idx + 1} Photo`}
                    className="hidden"
                    onChange={(e) => {
                      const f = e.target.files?.[0]
                      if (f) onUploadWinnerPhoto(idx, f)
                    }}
                  />
                </label>
                <button
                  type="button"
                  disabled={winners.length <= 1}
                  aria-label={`Remove Winner ${idx + 1}`}
                  onClick={() => onRemoveWinner(idx)}
                  className="rounded p-1 text-rose-500 hover:bg-rose-50 disabled:opacity-30"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </section>
  )
}
