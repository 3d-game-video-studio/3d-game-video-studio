import {
  ArrowLeft,
  Copy,
  GripVertical,
  LayoutGrid,
  Minus,
  Plus,
  RotateCcw,
  Shield,
  Sparkles,
  Trash2,
  Video,
} from 'lucide-react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { DesignGalleryView } from './components/DesignGalleryView'
import { ExportModal } from './components/ExportModal'
import { PaymentProofShareStrip } from './components/PaymentProofShareStrip'
import { SlideInspector, type InspectorTab } from './components/SlideInspector'
import { SlidePreviewCanvas } from './components/SlidePreviewCanvas'
import { SlideThumbnail } from './components/SlideThumbnail'
import { TimelineBar } from './components/TimelineBar'
import {
  createSlidesForDesign,
  getDesignThemeById,
  type DesignThemeId,
} from './data/designThemes'
import {
  createBlankSlide,
  duplicateSlide,
  getTotalDurationSec,
  nextId,
  rescaleSlidesToDuration,
} from './data/defaultTemplate'
import type {
  MusicTrack,
  SelectedElementRef,
  Slide,
  VideoResolution,
} from './types/editor'
import { LiveMusicController, decodeMusicFile } from './utils/audioEngine'
import { preloadSlideImages } from './utils/imageCache'
import { buildTimelineSlices } from './utils/slideRenderer'
import {
  applyWinnersListToSlides,
  parseWinnersFromSlides,
  pickNextUniqueIndianNames,
  syncWinnerNamesToPaymentSlides,
} from './utils/winnerPaymentSync'

const DURATION_PRESETS: number[] = [15, 18, 20, 30]

export function App() {
  // Strictly in-memory state — resets automatically on refresh/close (no DB, no backend, no storage)
  const [selectedDesignId, setSelectedDesignId] = useState<DesignThemeId | null>(null)
  const [galleryDurationSec, setGalleryDurationSec] = useState<number>(18)
  const [slides, setSlides] = useState<Slide[]>(() => createSlidesForDesign('golden-crown', 18))
  const [selectedSlideIndex, setSelectedSlideIndex] = useState(0)
  const [selectedElement, setSelectedElement] = useState<SelectedElementRef>(null)
  const [resolution, setResolution] = useState<VideoResolution>('1080x1920')
  const [currentTimeSec, setCurrentTimeSec] = useState(0)
  const [isPlaying, setIsPlaying] = useState(false)
  const [isPreviewingSingleSlide, setIsPreviewingSingleSlide] = useState(false)
  const [timelineZoom, setTimelineZoom] = useState(1)
  const [inspectorTab, setInspectorTab] = useState<InspectorTab>('text')
  const [mobileView, setMobileView] = useState<'preview' | 'edit'>('preview')
  const [music, setMusic] = useState<MusicTrack | null>(null)
  const [isAudioSoloPlaying, setIsAudioSoloPlaying] = useState(false)
  const [showExportModal, setShowExportModal] = useState(false)
  const [dragListIdx, setDragListIdx] = useState<number | null>(null)

  const musicCtrlRef = useRef<LiveMusicController | null>(null)
  if (!musicCtrlRef.current) {
    musicCtrlRef.current = new LiveMusicController()
  }

  const slices = useMemo(() => buildTimelineSlices(slides), [slides])
  const totalDurationSec = useMemo(() => getTotalDurationSec(slides), [slides])
  const winners = useMemo(() => parseWinnersFromSlides(slides), [slides])
  const safeSelectedIdx = Math.min(selectedSlideIndex, Math.max(0, slides.length - 1))
  const activeSlide = slides[safeSelectedIdx]

  const handleUpdateWinner = (idx: number, patch: { name?: string; amount?: string }) => {
    setSlides((prev) => {
      const current = parseWinnersFromSlides(prev).map((w) => ({
        name: w.name,
        amount: w.amountText,
      }))
      if (!current[idx]) return prev
      current[idx] = {
        name: patch.name !== undefined ? patch.name : current[idx].name,
        amount: patch.amount !== undefined ? patch.amount : current[idx].amount,
      }
      return applyWinnersListToSlides(prev, current)
    })
  }

  const handleAddWinnerWithValues = (name: string, amount: string) => {
    setSlides((prev) => {
      const current = parseWinnersFromSlides(prev).map((w) => ({
        name: w.name,
        amount: w.amountText,
      }))
      return applyWinnersListToSlides(prev, [...current, { name, amount }])
    })
  }

  const handleRemoveWinner = (idx: number) => {
    setSlides((prev) => {
      const current = parseWinnersFromSlides(prev).map((w) => ({
        name: w.name,
        amount: w.amountText,
      }))
      if (current.length <= 1) return prev
      return applyWinnersListToSlides(
        prev,
        current.filter((_, i) => i !== idx),
      )
    })
  }

  const handleAutoFillIndianWinners = () => {
    setSlides((prev) => {
      const current = parseWinnersFromSlides(prev).map((w) => ({
        name: w.name,
        amount: w.amountText,
      }))
      if (current.length === 0) return prev
      const freshNames = pickNextUniqueIndianNames(
        current.length,
        current.map((w) => w.name),
      )
      const updated = current.map((w, idx) => ({
        name: freshNames[idx] ?? w.name,
        amount: w.amount,
      }))
      return applyWinnersListToSlides(prev, updated, { forceFreshFaces: true })
    })
  }

  const handleUploadWinnerPhoto = (_idx: number, file: File) => {
    const src = URL.createObjectURL(file)
    setSlides((prev) =>
      prev.map((slide) => {
        const hasWinnerPhoto = slide.images.some((im) => im.kind === 'winner')
        if (!hasWinnerPhoto) return slide
        return {
          ...slide,
          images: slide.images.map((im) => (im.kind === 'winner' ? { ...im, src } : im)),
        }
      }),
    )
  }

  useEffect(() => {
    void preloadSlideImages(slides)
  }, [slides])

  useEffect(() => {
    const ctrl = musicCtrlRef.current
    if (!ctrl) return
    if (isPlaying && music) {
      setIsAudioSoloPlaying(false)
      ctrl.startFromTimeline(music, currentTimeSec, totalDurationSec)
    } else if (!isAudioSoloPlaying) {
      ctrl.stop()
    }
    return () => {
      if (!isAudioSoloPlaying) ctrl.stop()
    }
  }, [isPlaying, isPreviewingSingleSlide])

  useEffect(() => {
    if (music && (isPlaying || isAudioSoloPlaying)) {
      musicCtrlRef.current?.updateLiveVolume(music.volume)
    }
  }, [music?.volume, isPlaying, isAudioSoloPlaying])

  const updateSlideAt = (idx: number, patch: Partial<Slide>) => {
    setSlides((prev) => {
      const updated = prev.map((s, i) => (i === idx ? { ...s, ...patch } : s))
      // Sync payment proof cards when Winner slide text changes or Payment slide duration resizes
      if (
        (patch.texts !== undefined && !/payment/i.test(updated[idx]?.title || '')) ||
        (patch.durationSec !== undefined && /payment/i.test(updated[idx]?.title || ''))
      ) {
        return syncWinnerNamesToPaymentSlides(updated)
      }
      return updated
    })
  }

  const handleAddSlide = () => {
    setIsPlaying(false)
    const next = createBlankSlide(slides.length + 1)
    setSlides((prev) => [...prev, next])
    const newIdx = slides.length
    setSelectedSlideIndex(newIdx)
    setSelectedElement(null)
    setCurrentTimeSec(totalDurationSec + 0.05)
  }

  const handleDuplicateSlide = (idx: number) => {
    const target = slides[idx]
    if (!target) return
    const copy = duplicateSlide(target)
    const next = [...slides]
    next.splice(idx + 1, 0, copy)
    setSlides(next)
    setSelectedSlideIndex(idx + 1)
  }

  const handleDeleteSlide = (idx: number) => {
    if (slides.length <= 1) return
    const next = slides.filter((_, i) => i !== idx)
    setSlides(next)
    setSelectedSlideIndex(Math.max(0, Math.min(idx, next.length - 1)))
    setSelectedElement(null)
    setCurrentTimeSec(0)
  }

  const handleReorderSlides = (fromIdx: number, toIdx: number) => {
    if (
      fromIdx === toIdx ||
      fromIdx < 0 ||
      toIdx < 0 ||
      fromIdx >= slides.length ||
      toIdx >= slides.length
    ) {
      return
    }
    const next = [...slides]
    const [moved] = next.splice(fromIdx, 1)
    next.splice(toIdx, 0, moved)
    setSlides(next)
    setSelectedSlideIndex(toIdx)
  }

  const handleSelectSlide = (idx: number) => {
    setIsPlaying(false)
    setIsPreviewingSingleSlide(false)
    setSelectedSlideIndex(idx)
    setSelectedElement(null)
    const sl = slices[idx]
    if (sl) setCurrentTimeSec(sl.startSec + 0.05)
  }

  const handleApplyDurationPreset = (targetSec: number) => {
    const clamped = Math.max(10, Math.min(60, Math.round(targetSec)))
    setIsPlaying(false)
    setGalleryDurationSec(clamped)
    setSlides((prev) => syncWinnerNamesToPaymentSlides(rescaleSlidesToDuration(prev, clamped)))
    setCurrentTimeSec(0)
  }

  const handleOpenDesign = (designId: DesignThemeId) => {
    setIsPlaying(false)
    musicCtrlRef.current?.stop()
    setIsAudioSoloPlaying(false)
    setSelectedDesignId(designId)
    setSlides(createSlidesForDesign(designId, galleryDurationSec, { freshWinner: true }))
    setSelectedSlideIndex(0)
    setSelectedElement(null)
    setCurrentTimeSec(0)
  }

  const handleBackToDesigns = () => {
    setIsPlaying(false)
    musicCtrlRef.current?.stop()
    setIsAudioSoloPlaying(false)
    setSelectedDesignId(null)
  }

  const handleMoveElement = (
    ref: NonNullable<SelectedElementRef>,
    xPct: number,
    yPct: number,
  ) => {
    if (!activeSlide) return
    if (ref.type === 'text') {
      updateSlideAt(safeSelectedIdx, {
        texts: activeSlide.texts.map((t) => (t.id === ref.id ? { ...t, x: xPct, y: yPct } : t)),
      })
    } else if (ref.type === 'image') {
      updateSlideAt(safeSelectedIdx, {
        images: activeSlide.images.map((im) =>
          im.id === ref.id ? { ...im, x: xPct, y: yPct } : im,
        ),
      })
    } else if (ref.type === 'decor') {
      updateSlideAt(safeSelectedIdx, {
        decors: activeSlide.decors.map((d) => (d.id === ref.id ? { ...d, x: xPct, y: yPct } : d)),
      })
    }
  }

  const handleTogglePlayAll = () => {
    setIsAudioSoloPlaying(false)
    if (isPlaying && !isPreviewingSingleSlide) {
      setIsPlaying(false)
      musicCtrlRef.current?.stop()
    } else {
      setIsPreviewingSingleSlide(false)
      setIsPlaying(true)
    }
  }

  const handlePreviewSingleSlide = () => {
    setIsAudioSoloPlaying(false)
    if (isPlaying && isPreviewingSingleSlide) {
      setIsPlaying(false)
      setIsPreviewingSingleSlide(false)
      musicCtrlRef.current?.stop()
    } else {
      setIsPreviewingSingleSlide(true)
      setCurrentTimeSec(0)
      setIsPlaying(true)
    }
  }

  const handleUploadMusic = async (file: File) => {
    try {
      const track = await decodeMusicFile(file)
      if (music?.objectUrl) URL.revokeObjectURL(music.objectUrl)
      setMusic(track)
    } catch {
      // Ignore invalid audio format
    }
  }

  const handleToggleAudioSolo = () => {
    const ctrl = musicCtrlRef.current
    if (!ctrl || !music) return
    if (isAudioSoloPlaying) {
      ctrl.stop()
      setIsAudioSoloPlaying(false)
    } else {
      setIsPlaying(false)
      ctrl.startFromTimeline(music, 0, totalDurationSec)
      setIsAudioSoloPlaying(true)
    }
  }

  const handleResetTemplate = () => {
    setIsPlaying(false)
    musicCtrlRef.current?.stop()
    setIsAudioSoloPlaying(false)
    const activeId = selectedDesignId ?? 'golden-crown'
    setSlides(createSlidesForDesign(activeId, galleryDurationSec, { freshWinner: true }))
    setSelectedSlideIndex(0)
    setSelectedElement(null)
    setCurrentTimeSec(0)
    setMusic(null)
  }

  if (!selectedDesignId) {
    return (
      <DesignGalleryView
        selectedDurationSec={galleryDurationSec}
        onChangeDurationSec={setGalleryDurationSec}
        onSelectDesign={handleOpenDesign}
      />
    )
  }

  const activeTheme = getDesignThemeById(selectedDesignId)

  return (
    <div className="flex min-h-screen flex-col text-slate-900">
      {/* Top White Studio Header */}
      <header className="sticky top-0 z-30 border-b border-slate-200/90 bg-white/95 px-3 py-2.5 backdrop-blur-md sm:px-5">
        <div className="mx-auto flex max-w-[1600px] flex-wrap items-center justify-between gap-2.5">
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={handleBackToDesigns}
              title="All 6 Video Designs"
              className="flex items-center gap-1 rounded-xl border border-violet-200 bg-violet-50 px-2.5 py-2 text-[11px] font-bold text-violet-700 transition hover:bg-violet-600 hover:text-white"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <LayoutGrid className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">6 Designs</span>
            </button>
            <img
              src="./promo-logo.jpg"
              alt="PLAY2WIN Logo"
              className="h-9 w-9 rounded-full border-2 border-amber-400 bg-white object-cover shadow-sm"
            />
            <div>
              <div className="flex items-center gap-2">
                <h1 className="font-gaming text-sm font-black tracking-wider text-slate-900 sm:text-base">
                  SLIDE VIDEO STUDIO
                </h1>
                <span
                  className="hidden items-center gap-1 rounded-full px-2 py-0.5 text-[9px] font-black text-white md:inline-flex"
                  style={{ backgroundColor: activeTheme.accentHex }}
                >
                  {activeTheme.numberBadge}: {activeTheme.name}
                </span>
              </div>
              <p className="text-[10px] text-slate-500">
                <Shield className="mr-1 inline h-2.5 w-2.5 text-emerald-600" />
                {activeTheme.hindiTagline} • Manual 9:16 Editor
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="flex flex-wrap items-center gap-1 rounded-xl border border-slate-200 bg-slate-50 p-1">
              <span className="px-1 text-[10px] font-bold text-slate-500">TIME</span>
              {DURATION_PRESETS.map((sec) => {
                const isActive = Math.round(totalDurationSec) === sec
                return (
                  <button
                    key={sec}
                    type="button"
                    onClick={() => handleApplyDurationPreset(sec)}
                    className={`rounded-lg px-2 py-1 text-[11px] font-bold transition ${
                      isActive
                        ? 'bg-violet-600 text-white shadow-xs'
                        : 'text-slate-600 hover:bg-white'
                    }`}
                  >
                    {sec}s
                  </button>
                )
              })}
              <div className="ml-0.5 flex items-center gap-1 border-l border-slate-200 pl-1.5">
                <button
                  type="button"
                  aria-label="Decrease video time by 1 second"
                  onClick={() => handleApplyDurationPreset(Math.round(totalDurationSec) - 1)}
                  className="rounded-md border border-slate-200 bg-white p-1 text-slate-700 hover:border-violet-400 hover:text-violet-700"
                >
                  <Minus className="h-3 w-3" />
                </button>
                <span className="min-w-[36px] text-center font-mono text-[11px] font-black text-violet-700">
                  {totalDurationSec.toFixed(1).replace(/\.0$/, '')}s
                </span>
                <button
                  type="button"
                  aria-label="Increase video time by 1 second"
                  onClick={() => handleApplyDurationPreset(Math.round(totalDurationSec) + 1)}
                  className="rounded-md border border-slate-200 bg-white p-1 text-slate-700 hover:border-violet-400 hover:text-violet-700"
                >
                  <Plus className="h-3 w-3" />
                </button>
              </div>
            </div>

            <select
              aria-label="Video Resolution"
              value={resolution}
              onChange={(e) => setResolution(e.target.value as VideoResolution)}
              className="rounded-xl border border-slate-200 bg-white px-2.5 py-2 text-[11px] font-bold text-violet-700 outline-none focus:border-sky-400"
            >
              <option value="1080x1920">1080 × 1920 (Full HD 9:16)</option>
              <option value="720x1280">720 × 1280 (HD Fast 9:16)</option>
            </select>

            <button
              type="button"
              onClick={handleResetTemplate}
              title={`Reset ${activeTheme.name} design`}
              className="flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-2.5 py-2 text-[11px] font-bold text-slate-700 hover:border-sky-400 hover:bg-sky-50"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span className="hidden md:inline">Reset Design</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setIsPlaying(false)
                musicCtrlRef.current?.stop()
                setShowExportModal(true)
              }}
              className="btn-gold-neon flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs tracking-wider uppercase"
            >
              <Video className="h-4 w-4" />
              Export MP4
            </button>
          </div>
        </div>

        <div className="mt-2 grid grid-cols-2 gap-1.5 lg:hidden">
          <button
            type="button"
            onClick={() => setMobileView('preview')}
            className={`rounded-lg py-1.5 text-xs font-bold ${
              mobileView === 'preview'
                ? 'bg-violet-600 text-white'
                : 'border border-slate-200 bg-slate-50 text-slate-600'
            }`}
          >
            Preview &amp; Timeline
          </button>
          <button
            type="button"
            onClick={() => setMobileView('edit')}
            className={`rounded-lg py-1.5 text-xs font-bold ${
              mobileView === 'edit'
                ? 'bg-amber-400 text-slate-900'
                : 'border border-slate-200 bg-slate-50 text-slate-600'
            }`}
          >
            Edit Slide / Text / Music
          </button>
        </div>
      </header>

      {/* Main 3-Column Studio Workspace */}
      <main className="mx-auto flex w-full max-w-[1600px] flex-1 flex-col gap-3 p-3 sm:p-4">
        <div className="grid flex-1 grid-cols-1 gap-3 lg:grid-cols-12">
          {/* Left Panel: Slides Sequence Manager */}
          <aside className="studio-panel hidden flex-col rounded-2xl p-3 lg:col-span-3 lg:flex">
            <div className="mb-2.5 flex items-center justify-between">
              <span className="flex items-center gap-1.5 font-gaming text-xs font-bold text-violet-700 uppercase">
                <Sparkles className="h-3.5 w-3.5 text-amber-500" />
                Slides ({slides.length})
              </span>
              <button
                type="button"
                onClick={handleAddSlide}
                className="btn-purple-neon flex items-center gap-1 rounded-lg px-2.5 py-1 text-[11px]"
              >
                <Plus className="h-3.5 w-3.5" />
                New Slide
              </button>
            </div>

            <div className="flex-1 space-y-2 overflow-y-auto pr-1">
              {slides.map((sl, idx) => {
                const isSel = idx === safeSelectedIdx
                return (
                  <div
                    key={sl.id}
                    draggable
                    onDragStart={() => setDragListIdx(idx)}
                    onDragOver={(e) => e.preventDefault()}
                    onDrop={(e) => {
                      e.preventDefault()
                      if (dragListIdx !== null && dragListIdx !== idx) {
                        handleReorderSlides(dragListIdx, idx)
                      }
                      setDragListIdx(null)
                    }}
                    onClick={() => handleSelectSlide(idx)}
                    className={`flex cursor-pointer items-center gap-2.5 rounded-xl border p-2 transition ${
                      isSel
                        ? 'border-amber-400 bg-amber-50 shadow-xs'
                        : 'border-slate-200 bg-slate-50/70 hover:border-violet-300 hover:bg-white'
                    }`}
                  >
                    <GripVertical className="h-4 w-4 shrink-0 text-slate-400" />
                    <div className="h-14 w-8 shrink-0 overflow-hidden rounded-lg border border-slate-200 bg-white">
                      <SlideThumbnail
                        slide={sl}
                        width={54}
                        height={96}
                        className="h-full w-full object-cover"
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-xs font-bold text-slate-900">{sl.title}</p>
                      <p className="mt-0.5 text-[10px] text-slate-500">
                        {sl.durationSec}s • {sl.slideAnimation}
                      </p>
                    </div>
                    <div className="flex flex-col gap-1">
                      <button
                        type="button"
                        aria-label={`Duplicate ${sl.title}`}
                        onClick={(e) => {
                          e.stopPropagation()
                          handleDuplicateSlide(idx)
                        }}
                        className="rounded p-1 text-slate-500 hover:bg-sky-50 hover:text-sky-700"
                      >
                        <Copy className="h-3 w-3" />
                      </button>
                      <button
                        type="button"
                        disabled={slides.length <= 1}
                        aria-label={`Delete ${sl.title}`}
                        onClick={(e) => {
                          e.stopPropagation()
                          handleDeleteSlide(idx)
                        }}
                        className="rounded p-1 text-slate-500 hover:bg-rose-50 hover:text-rose-600 disabled:opacity-30"
                      >
                        <Trash2 className="h-3 w-3" />
                      </button>
                    </div>
                  </div>
                )
              })}
            </div>
          </aside>

          {/* Center Panel: 9:16 Live Preview */}
          <section
            className={`lg:col-span-5 ${mobileView === 'preview' ? 'block' : 'hidden lg:block'}`}
          >
            <SlidePreviewCanvas
              slides={slides}
              selectedSlideIndex={safeSelectedIdx}
              currentTimeSec={currentTimeSec}
              totalDurationSec={totalDurationSec}
              isPlaying={isPlaying}
              isPreviewingSingleSlide={isPreviewingSingleSlide}
              resolution={resolution}
              selectedElement={selectedElement}
              onTogglePlayAll={handleTogglePlayAll}
              onPreviewSelectedSlide={handlePreviewSingleSlide}
              onSeek={(sec) => {
                setCurrentTimeSec(sec)
                if (isPlaying && music) {
                  musicCtrlRef.current?.startFromTimeline(music, sec, totalDurationSec)
                }
              }}
              onPlaybackTick={setCurrentTimeSec}
              onSelectElement={setSelectedElement}
              onMoveElement={handleMoveElement}
              onActiveSlideChange={(idx) => setSelectedSlideIndex(idx)}
            />
          </section>

          {/* Right Panel: Slide / Text / Media / Music Inspector */}
          <section
            className={`lg:col-span-4 ${mobileView === 'edit' ? 'block' : 'hidden lg:block'}`}
          >
            {activeSlide && (
              <SlideInspector
                activeTab={inspectorTab}
                onTabChange={setInspectorTab}
                slide={activeSlide}
                slideIndex={safeSelectedIdx}
                totalSlides={slides.length}
                selectedElement={selectedElement}
                onSelectElement={setSelectedElement}
                onUpdateSlide={(patch) => updateSlideAt(safeSelectedIdx, patch)}
                onDuplicateSlide={() => handleDuplicateSlide(safeSelectedIdx)}
                onDeleteSlide={() => handleDeleteSlide(safeSelectedIdx)}
                onPreviewSlide={handlePreviewSingleSlide}
                music={music}
                isAudioSoloPlaying={isAudioSoloPlaying}
                onUploadMusic={(f) => void handleUploadMusic(f)}
                onUpdateMusic={(patch) =>
                  setMusic((prev) => (prev ? { ...prev, ...patch } : prev))
                }
                onRemoveMusic={() => {
                  musicCtrlRef.current?.stop()
                  setIsAudioSoloPlaying(false)
                  if (music?.objectUrl) URL.revokeObjectURL(music.objectUrl)
                  setMusic(null)
                }}
                onToggleAudioSolo={handleToggleAudioSolo}
                winners={winners}
                onUpdateWinner={handleUpdateWinner}
                onAddWinnerWithValues={handleAddWinnerWithValues}
                onRemoveWinner={handleRemoveWinner}
                onAutoFillIndianWinners={handleAutoFillIndianWinners}
              />
            )}
          </section>
        </div>

        {/* Bottom Visual Timeline */}
        <TimelineBar
          slides={slides}
          selectedSlideIndex={safeSelectedIdx}
          selectedElement={selectedElement}
          currentTimeSec={currentTimeSec}
          music={music}
          timelineZoom={timelineZoom}
          winners={winners}
          onUpdateWinner={handleUpdateWinner}
          onUploadWinnerPhoto={handleUploadWinnerPhoto}
          onAddWinner={() => handleAddWinnerWithValues('Rahul Mahendra Tiwari', '500')}
          onRemoveWinner={handleRemoveWinner}
          onAutoFillIndianWinners={handleAutoFillIndianWinners}
          onSelectSlide={handleSelectSlide}
          onSelectTextElement={(slideIdx, textId) => {
            setIsPlaying(false)
            setIsPreviewingSingleSlide(false)
            setSelectedSlideIndex(slideIdx)
            setSelectedElement({ type: 'text', id: textId })
            setInspectorTab('text')
          }}
          onUpdateTextValue={(slideIdx, textId, text) => {
            const targetSlide = slides[slideIdx]
            if (!targetSlide) return
            updateSlideAt(slideIdx, {
              texts: targetSlide.texts.map((t) => (t.id === textId ? { ...t, text } : t)),
            })
          }}
          onAddTextToSlide={(slideIdx) => {
            const targetSlide = slides[slideIdx]
            if (!targetSlide) return
            const nextTxt = {
              id: nextId('txt'),
              text: 'नया टेक्स्ट लिखें',
              x: 50,
              y: 50,
              fontSize: 48,
              color: '#0f172a',
              fontWeight: 900 as const,
              fontFamily: 'hindi-laila' as const,
              align: 'center' as const,
              bgColor: 'rgba(255, 255, 255, 0.96)',
              borderColor: '#7c3aed',
              glow: false,
              animation: 'pop-up' as const,
              animDuration: 0.45,
              animDelay: 0.15,
            }
            updateSlideAt(slideIdx, { texts: [...targetSlide.texts, nextTxt] })
            setSelectedSlideIndex(slideIdx)
            setSelectedElement({ type: 'text', id: nextTxt.id })
            setInspectorTab('text')
          }}
          onSeek={(sec) => {
            setCurrentTimeSec(sec)
            const matched = slices.find((s) => sec >= s.startSec && sec <= s.endSec)
            if (matched && !isPlaying) setSelectedSlideIndex(matched.index)
          }}
          onReorderSlides={handleReorderSlides}
          onResizeSlideDuration={(idx, dur) => updateSlideAt(idx, { durationSec: dur })}
          onZoomChange={setTimelineZoom}
          onAddSlide={handleAddSlide}
          onUploadMusicClick={() => {
            setInspectorTab('music')
            setMobileView('edit')
          }}
        />

        {/* Per-Winner Payment Proof Photos + Share right below Video & Edit Winners */}
        <PaymentProofShareStrip slides={slides} winners={winners} />
      </main>

      {showExportModal && (
        <ExportModal
          slides={slides}
          selectedSlideIndex={safeSelectedIdx}
          designLabel={`${activeTheme.numberBadge}: ${activeTheme.name}`}
          designSlug={activeTheme.id}
          music={music}
          resolution={resolution}
          onClose={() => setShowExportModal(false)}
        />
      )}
    </div>
  )
}

export default App
