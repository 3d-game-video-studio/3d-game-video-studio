import {
  Copy,
  ImagePlus,
  Layers,
  Music,
  Pause,
  Play,
  Plus,
  Receipt,
  RefreshCw,
  Sparkles,
  Trash2,
  Trophy,
  Type,
  Upload,
  UserCheck,
  Wand2,
} from 'lucide-react'
import { useMemo, useState } from 'react'
import {
  BACKGROUND_PRESETS,
  DECOR_ITEMS,
  SLIDE_ANIMATIONS,
  TEXT_ANIMATIONS,
  TRANSITIONS,
  nextId,
} from '../data/defaultTemplate'
import type {
  DecorElement,
  ImageElement,
  ImageElementKind,
  MusicTrack,
  SelectedElementRef,
  Slide,
  TextElement,
} from '../types/editor'
import { extractWaveformPeaks } from '../utils/audioEngine'
import type { ParsedWinnerEntry } from '../utils/winnerPaymentSync'

export type InspectorTab = 'slide' | 'text' | 'media' | 'music'

interface SlideInspectorProps {
  activeTab: InspectorTab
  onTabChange: (tab: InspectorTab) => void
  slide: Slide
  slideIndex: number
  totalSlides: number
  selectedElement: SelectedElementRef
  onSelectElement: (ref: SelectedElementRef) => void
  onUpdateSlide: (patch: Partial<Slide>) => void
  onDuplicateSlide: () => void
  onDeleteSlide: () => void
  onPreviewSlide: () => void
  music: MusicTrack | null
  isAudioSoloPlaying: boolean
  onUploadMusic: (file: File) => void
  onUpdateMusic: (patch: Partial<MusicTrack>) => void
  onRemoveMusic: () => void
  onToggleAudioSolo: () => void
  winners: ParsedWinnerEntry[]
  onUpdateWinner: (idx: number, patch: { name?: string; amount?: string }) => void
  onAddWinnerWithValues: (name: string, amount: string) => void
  onRemoveWinner: (idx: number) => void
  onAutoFillIndianWinners: () => void
}

const COLOR_SWATCHES = [
  '#0f172a',
  '#7c3aed',
  '#0284c7',
  '#059669',
  '#d97706',
  '#e11d48',
  '#fde68a',
  '#ffffff',
]

function readFileAsObjectUrl(file: File): string {
  return URL.createObjectURL(file)
}

export function SlideInspector({
  activeTab,
  onTabChange,
  slide,
  slideIndex,
  totalSlides,
  selectedElement,
  onSelectElement,
  onUpdateSlide,
  onDuplicateSlide,
  onDeleteSlide,
  onPreviewSlide,
  music,
  isAudioSoloPlaying,
  onUploadMusic,
  onUpdateMusic,
  onRemoveMusic,
  onToggleAudioSolo,
  winners,
  onUpdateWinner,
  onAddWinnerWithValues,
  onRemoveWinner,
  onAutoFillIndianWinners,
}: SlideInspectorProps) {
  const [winnerNameInput, setWinnerNameInput] = useState('')
  const [winnerAmountInput, setWinnerAmountInput] = useState('5,000')

  const activeText =
    selectedElement?.type === 'text'
      ? slide.texts.find((t) => t.id === selectedElement.id) ?? slide.texts[0] ?? null
      : slide.texts[0] ?? null

  const activeImage =
    selectedElement?.type === 'image'
      ? slide.images.find((i) => i.id === selectedElement.id) ?? slide.images[0] ?? null
      : slide.images[0] ?? null

  const activeDecor =
    selectedElement?.type === 'decor'
      ? slide.decors.find((d) => d.id === selectedElement.id) ?? slide.decors[0] ?? null
      : slide.decors[0] ?? null

  const waveform = useMemo(
    () => extractWaveformPeaks(music?.audioBuffer || null, 48),
    [music?.audioBuffer],
  )

  const updateText = (id: string, patch: Partial<TextElement>) => {
    onUpdateSlide({
      texts: slide.texts.map((t) => (t.id === id ? { ...t, ...patch } : t)),
    })
  }

  const addText = () => {
    const newTxt: TextElement = {
      id: nextId('txt'),
      text: 'NEW WINNER TEXT',
      x: 50,
      y: 50,
      fontSize: 56,
      color: '#0f172a',
      fontWeight: 900,
      fontFamily: 'gaming',
      align: 'center',
      bgColor: 'rgba(255, 255, 255, 0.94)',
      borderColor: '#f59e0b',
      glow: false,
      animation: 'pop-up',
      animDuration: 0.5,
      animDelay: 0.15,
    }
    onUpdateSlide({ texts: [...slide.texts, newTxt] })
    onSelectElement({ type: 'text', id: newTxt.id })
  }

  const addWinnerRow = () => {
    const cleanName = winnerNameInput.trim() || 'Pooja Amol Patil'
    const rawAmt = winnerAmountInput.trim() || '5,000'
    onAddWinnerWithValues(cleanName, rawAmt)
    setWinnerNameInput('')
  }

  const handleUploadImageKind = (file: File, kind: ImageElementKind) => {
    const src = readFileAsObjectUrl(file)
    const isWinner = kind === 'winner'
    const isPayment = kind === 'payment'
    const nextImg: ImageElement = {
      id: nextId('img'),
      kind,
      src,
      label: isWinner ? 'Winner Name' : isPayment ? '₹10,000 PAID' : '',
      subLabel: isWinner ? '₹10,000 WON' : isPayment ? 'UPI Proof' : '',
      x: 50,
      y: 52,
      width: isWinner ? 32 : isPayment ? 44 : 42,
      height: isWinner ? 20 : isPayment ? 34 : 26,
      borderRadius: isWinner ? 'circle' : 'rounded',
      borderColor: isWinner ? '#f59e0b' : isPayment ? '#10b981' : '#7c3aed',
      animDelay: 0.2,
    }
    onUpdateSlide({ images: [...slide.images, nextImg] })
    onSelectElement({ type: 'image', id: nextImg.id })
  }

  const updateImage = (id: string, patch: Partial<ImageElement>) => {
    onUpdateSlide({
      images: slide.images.map((im) => (im.id === id ? { ...im, ...patch } : im)),
    })
  }

  const addDecor = (kind: DecorElement['kind'], defaultColor: string) => {
    const nextDec: DecorElement = {
      id: nextId('dec'),
      kind,
      x: 50,
      y: 30,
      size: 130,
      rotation: 0,
      opacity: 0.95,
      color: defaultColor,
    }
    onUpdateSlide({ decors: [...slide.decors, nextDec] })
    onSelectElement({ type: 'decor', id: nextDec.id })
  }

  const updateDecor = (id: string, patch: Partial<DecorElement>) => {
    onUpdateSlide({
      decors: slide.decors.map((d) => (d.id === id ? { ...d, ...patch } : d)),
    })
  }

  const tabs: Array<{ id: InspectorTab; label: string; icon: typeof Layers }> = [
    { id: 'slide', label: 'Slide & BG', icon: Layers },
    { id: 'text', label: 'Words', icon: Type },
    { id: 'media', label: 'Media', icon: Trophy },
    { id: 'music', label: 'Music', icon: Music },
  ]

  return (
    <div className="studio-panel flex h-full flex-col rounded-2xl p-3 sm:p-4">
      <div className="mb-3 grid grid-cols-4 gap-1.5 rounded-xl border border-slate-200 bg-slate-100/80 p-1">
        {tabs.map((tab) => {
          const Icon = tab.icon
          const active = activeTab === tab.id
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => onTabChange(tab.id)}
              className={`flex flex-col items-center justify-center gap-0.5 rounded-lg py-2 text-[10px] font-bold transition sm:flex-row sm:gap-1.5 sm:text-[11px] ${
                active
                  ? 'bg-gradient-to-r from-violet-600 to-sky-500 text-white shadow-sm'
                  : 'text-slate-600 hover:bg-white hover:text-slate-900'
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              <span>{tab.label}</span>
            </button>
          )
        })}
      </div>

      <div className="flex-1 space-y-4 overflow-y-auto pr-1 text-xs">
        {activeTab === 'slide' && (
          <>
            <button
              type="button"
              onClick={() => onTabChange('text')}
              className="btn-gold-neon flex w-full items-center justify-center gap-2 rounded-xl px-3 py-2.5 text-xs"
            >
              <Type className="h-4 w-4" />
              Edit Page Words &amp; Add Winner Names →
            </button>

            <div className="studio-card space-y-3 rounded-xl p-3">
              <div className="flex items-center justify-between gap-2">
                <span className="font-gaming text-[11px] font-bold text-violet-700 uppercase">
                  Slide #{slideIndex + 1} Settings
                </span>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={onPreviewSlide}
                    className="rounded-lg border border-violet-200 bg-violet-50 px-2 py-1 text-[10px] font-bold text-violet-700 hover:bg-violet-100"
                  >
                    Preview
                  </button>
                  <button
                    type="button"
                    onClick={onDuplicateSlide}
                    title="Duplicate slide"
                    className="rounded-lg border border-slate-200 bg-white p-1.5 text-slate-600 hover:border-sky-400 hover:text-sky-700"
                  >
                    <Copy className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    disabled={totalSlides <= 1}
                    onClick={onDeleteSlide}
                    title="Delete slide"
                    className="rounded-lg border border-rose-200 bg-rose-50 p-1.5 text-rose-600 hover:bg-rose-100 disabled:opacity-40"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

              <div>
                <label className="mb-1 block text-[10px] font-semibold text-slate-500 uppercase">
                  Slide Title
                </label>
                <input
                  type="text"
                  value={slide.title}
                  onChange={(e) => onUpdateSlide({ title: e.target.value })}
                  className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-900 outline-none focus:border-violet-500"
                />
              </div>

              <div>
                <div className="mb-1 flex justify-between text-[11px]">
                  <span className="font-semibold text-slate-700">Slide Duration</span>
                  <span className="font-mono font-bold text-sky-700">{slide.durationSec}s</span>
                </div>
                <input
                  type="range"
                  min={1}
                  max={20}
                  step={0.5}
                  value={slide.durationSec}
                  onChange={(e) => onUpdateSlide({ durationSec: Number(e.target.value) })}
                  className="w-full accent-amber-500"
                />
              </div>
            </div>

            <div className="studio-card space-y-3 rounded-xl p-3">
              <div className="flex items-center justify-between">
                <span className="font-gaming text-[11px] font-bold text-sky-700 uppercase">
                  Fresh Background Library
                </span>
                <label className="flex cursor-pointer items-center gap-1 rounded-lg border border-sky-200 bg-sky-50 px-2.5 py-1 text-[10px] font-bold text-sky-700 hover:bg-sky-100">
                  <Upload className="h-3 w-3" />
                  Custom BG
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => {
                      const f = e.target.files?.[0]
                      if (f) onUpdateSlide({ customBackgroundUrl: readFileAsObjectUrl(f) })
                    }}
                  />
                </label>
              </div>

              {slide.customBackgroundUrl && (
                <div className="flex items-center justify-between rounded-lg border border-emerald-200 bg-emerald-50 px-2.5 py-1.5 text-[11px]">
                  <span className="font-semibold text-emerald-800">Custom image active</span>
                  <button
                    type="button"
                    onClick={() => onUpdateSlide({ customBackgroundUrl: null })}
                    className="font-bold text-rose-600 hover:underline"
                  >
                    Use Preset
                  </button>
                </div>
              )}

              <div className="grid grid-cols-2 gap-1.5">
                {BACKGROUND_PRESETS.map((bg) => {
                  const active = !slide.customBackgroundUrl && slide.backgroundPreset === bg.id
                  return (
                    <button
                      key={bg.id}
                      type="button"
                      onClick={() =>
                        onUpdateSlide({ backgroundPreset: bg.id, customBackgroundUrl: null })
                      }
                      className={`flex items-center gap-2 rounded-lg border p-2 text-left transition ${
                        active
                          ? 'border-amber-400 bg-amber-50 shadow-xs'
                          : 'border-slate-200 bg-white hover:border-violet-300'
                      }`}
                    >
                      <span
                        className="h-6 w-6 shrink-0 rounded-md border border-slate-300"
                        style={{ background: bg.swatch }}
                      />
                      <span className="min-w-0">
                        <span className="block truncate text-[10px] font-bold text-slate-900">
                          {bg.label}
                        </span>
                        <span className="block truncate text-[9px] text-slate-500">
                          {bg.tagline}
                        </span>
                      </span>
                    </button>
                  )
                })}
              </div>

              <div>
                <div className="mb-1 flex justify-between text-[11px]">
                  <span className="font-semibold text-slate-700">Soft White Wash Overlay</span>
                  <span className="font-mono font-bold text-violet-700">
                    {Math.round(slide.backgroundOverlayOpacity * 100)}%
                  </span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={0.85}
                  step={0.05}
                  value={slide.backgroundOverlayOpacity}
                  onChange={(e) =>
                    onUpdateSlide({ backgroundOverlayOpacity: Number(e.target.value) })
                  }
                  className="w-full accent-violet-600"
                />
              </div>
            </div>

            <div className="studio-card space-y-3 rounded-xl p-3">
              <span className="flex items-center gap-1.5 font-gaming text-[11px] font-bold text-violet-700 uppercase">
                <Wand2 className="h-3.5 w-3.5 text-sky-600" />
                Slide Animation &amp; Transition
              </span>

              <div>
                <label className="mb-1 block text-[10px] font-semibold text-slate-500 uppercase">
                  Slide Animation (11 Modes)
                </label>
                <select
                  value={slide.slideAnimation}
                  onChange={(e) =>
                    onUpdateSlide({ slideAnimation: e.target.value as Slide['slideAnimation'] })
                  }
                  className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-xs font-semibold text-slate-900 outline-none focus:border-sky-500"
                >
                  {SLIDE_ANIMATIONS.map((an) => (
                    <option key={an.id} value={an.id}>
                      {an.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <div className="mb-1 flex justify-between text-[10px]">
                    <span className="text-slate-600">Anim Duration</span>
                    <span className="font-mono font-bold text-sky-700">
                      {slide.slideAnimDuration}s
                    </span>
                  </div>
                  <input
                    type="range"
                    min={0.2}
                    max={2.0}
                    step={0.05}
                    value={slide.slideAnimDuration}
                    onChange={(e) =>
                      onUpdateSlide({ slideAnimDuration: Number(e.target.value) })
                    }
                    className="w-full accent-sky-500"
                  />
                </div>
                <div>
                  <div className="mb-1 flex justify-between text-[10px]">
                    <span className="text-slate-600">Anim Delay</span>
                    <span className="font-mono font-bold text-sky-700">{slide.slideAnimDelay}s</span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={2.0}
                    step={0.05}
                    value={slide.slideAnimDelay}
                    onChange={(e) => onUpdateSlide({ slideAnimDelay: Number(e.target.value) })}
                    className="w-full accent-sky-500"
                  />
                </div>
              </div>

              <div className="border-t border-slate-200 pt-2.5">
                <label className="mb-1 block text-[10px] font-semibold text-slate-500 uppercase">
                  Transition To Next Slide
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <select
                    value={slide.transition}
                    onChange={(e) =>
                      onUpdateSlide({ transition: e.target.value as Slide['transition'] })
                    }
                    className="rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-xs font-semibold text-slate-900 outline-none focus:border-violet-500"
                  >
                    {TRANSITIONS.map((tr) => (
                      <option key={tr.id} value={tr.id}>
                        {tr.label}
                      </option>
                    ))}
                  </select>
                  <div>
                    <div className="mb-1 flex justify-between text-[10px]">
                      <span className="text-slate-600">Dur</span>
                      <span className="font-mono font-bold text-violet-700">
                        {slide.transitionDuration}s
                      </span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={1.5}
                      step={0.05}
                      value={slide.transitionDuration}
                      onChange={(e) =>
                        onUpdateSlide({ transitionDuration: Number(e.target.value) })
                      }
                      className="w-full accent-violet-600"
                    />
                  </div>
                </div>
              </div>
            </div>
          </>
        )}

        {activeTab === 'text' && (
          <>
            {/* Quick Add Winner Full Name + ₹ Form */}
            <div className="studio-card space-y-2.5 rounded-xl border border-violet-200 bg-violet-50/40 p-3">
              <div className="flex items-center justify-between">
                <span className="font-gaming text-[11px] font-bold text-violet-700 uppercase">
                  + Add Winner (Full Name + ₹)
                </span>
                <button
                  type="button"
                  onClick={addText}
                  className="rounded-lg border border-amber-300 bg-amber-50 px-2 py-1 text-[10px] font-bold text-amber-800 hover:bg-amber-100"
                >
                  + Custom Text
                </button>
              </div>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-5">
                <input
                  type="text"
                  placeholder="Winner Full Name (e.g. Pooja Amol Patil)"
                  value={winnerNameInput}
                  onChange={(e) => setWinnerNameInput(e.target.value)}
                  className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-900 outline-none focus:border-violet-500 sm:col-span-3"
                />
                <input
                  type="text"
                  placeholder="₹ Amount (e.g. 25,000)"
                  value={winnerAmountInput}
                  onChange={(e) => setWinnerAmountInput(e.target.value)}
                  className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-900 outline-none focus:border-violet-500 sm:col-span-2"
                />
              </div>
              <button
                type="button"
                onClick={addWinnerRow}
                className="btn-purple-neon flex w-full items-center justify-center gap-1.5 rounded-lg py-2 text-xs"
              >
                <Plus className="h-3.5 w-3.5" />
                Add Winner Name + ₹ to Slide
              </button>

              {winners.length > 0 && (
                <div className="space-y-1.5 border-t border-violet-200/70 pt-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="block text-[10px] font-bold text-slate-600 uppercase">
                      Edit Existing Winners ({winners.length})
                    </span>
                    <button
                      type="button"
                      onClick={onAutoFillIndianWinners}
                      aria-label="Inspector auto fill new Indian winner names"
                      title="नवीन भारतीय नावे भरा"
                      className="group flex h-8 w-8 items-center justify-center rounded-full border-2 border-amber-400 bg-gradient-to-br from-amber-300 to-orange-400 text-slate-900 shadow-sm transition hover:scale-105 hover:border-violet-600 active:scale-95"
                    >
                      <RefreshCw className="h-3.5 w-3.5 transition-transform duration-300 group-hover:rotate-180" />
                    </button>
                  </div>
                  {winners.map((w, idx) => (
                    <div key={`insp-win-${idx}`} className="flex items-center gap-1.5">
                      <span className="w-5 text-[10px] font-black text-violet-700">#{idx + 1}</span>
                      <input
                        type="text"
                        aria-label={`Inspector Winner ${idx + 1} Name`}
                        value={w.name}
                        onChange={(e) => onUpdateWinner(idx, { name: e.target.value })}
                        className="min-w-0 flex-1 rounded-lg border border-slate-200 bg-white px-2 py-1 text-xs font-semibold text-slate-900 outline-none focus:border-amber-400"
                      />
                      <input
                        type="text"
                        aria-label={`Inspector Winner ${idx + 1} Amount`}
                        value={w.amountText.replace(/^₹/, '')}
                        onChange={(e) => onUpdateWinner(idx, { amount: e.target.value })}
                        className="w-20 rounded-lg border border-slate-200 bg-white px-2 py-1 text-xs font-bold text-emerald-700 outline-none focus:border-amber-400"
                      />
                      <button
                        type="button"
                        disabled={winners.length <= 1}
                        aria-label={`Inspector Remove Winner ${idx + 1}`}
                        onClick={() => onRemoveWinner(idx)}
                        className="rounded p-1 text-rose-500 hover:bg-rose-50 disabled:opacity-30"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Inline Editable List of ALL Words on Current Page */}
            <div className="studio-card space-y-2 rounded-xl p-3">
              <span className="font-gaming block text-[11px] font-bold text-sky-700 uppercase">
                All Words on Slide #{slideIndex + 1} ({slide.texts.length})
              </span>
              <div className="space-y-2">
                {slide.texts.map((t, idx) => {
                  const isSel = activeText?.id === t.id
                  return (
                    <div
                      key={t.id}
                      onClick={() => onSelectElement({ type: 'text', id: t.id })}
                      className={`rounded-xl border p-2 transition ${
                        isSel
                          ? 'border-sky-400 bg-sky-50/70'
                          : 'border-slate-200 bg-white hover:border-violet-300'
                      }`}
                    >
                      <div className="mb-1 flex items-center justify-between text-[10px]">
                        <span className="font-bold text-slate-600">
                          Line #{idx + 1} {isSel ? '• Styling Below' : ''}
                        </span>
                        <button
                          type="button"
                          aria-label={`Delete Line ${idx + 1}`}
                          onClick={(e) => {
                            e.stopPropagation()
                            onUpdateSlide({
                              texts: slide.texts.filter((item) => item.id !== t.id),
                            })
                            if (activeText?.id === t.id) onSelectElement(null)
                          }}
                          className="rounded p-0.5 text-rose-500 hover:bg-rose-50"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                      <textarea
                        rows={t.text.includes('\n') ? 2 : 1}
                        value={t.text}
                        onFocus={() => onSelectElement({ type: 'text', id: t.id })}
                        onChange={(e) => updateText(t.id, { text: e.target.value })}
                        className="w-full rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-xs font-semibold text-slate-900 outline-none focus:border-amber-400"
                      />
                    </div>
                  )
                })}
              </div>
            </div>

            {activeText ? (
              <div className="studio-card space-y-3 rounded-xl p-3">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-bold text-sky-700">Selected Line Style &amp; Animation</span>
                  <button
                    type="button"
                    onClick={() => {
                      onUpdateSlide({
                        texts: slide.texts.filter((t) => t.id !== activeText.id),
                      })
                      onSelectElement(null)
                    }}
                    className="flex items-center gap-1 text-[11px] font-bold text-rose-600 hover:text-rose-700"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Delete
                  </button>
                </div>

                <textarea
                  rows={2}
                  value={activeText.text}
                  onChange={(e) => updateText(activeText.id, { text: e.target.value })}
                  className="w-full rounded-lg border border-slate-200 bg-white p-2 text-xs font-semibold text-slate-900 outline-none focus:border-amber-400"
                />

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <div className="mb-1 flex justify-between text-[10px]">
                      <span className="text-slate-600">Size</span>
                      <span className="font-mono font-bold text-amber-700">
                        {activeText.fontSize}px
                      </span>
                    </div>
                    <input
                      type="range"
                      min={18}
                      max={120}
                      step={2}
                      value={activeText.fontSize}
                      onChange={(e) =>
                        updateText(activeText.id, { fontSize: Number(e.target.value) })
                      }
                      className="w-full accent-amber-500"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-[10px] text-slate-600">Font Style</label>
                    <select
                      value={activeText.fontFamily}
                      onChange={(e) =>
                        updateText(activeText.id, {
                          fontFamily: e.target.value as TextElement['fontFamily'],
                        })
                      }
                      className="w-full rounded-lg border border-slate-200 bg-white px-2 py-1 text-xs font-medium text-slate-900"
                    >
                      <option value="hindi-yatra">Yatra One (Fancy Poster Hindi)</option>
                      <option value="hindi-modak">Modak (Fancy 3D Bold Hindi)</option>
                      <option value="hindi-amita">Amita (Fancy Calligraphy Hindi)</option>
                      <option value="hindi-laila">Laila (Fancy Stylish Swirl Hindi)</option>
                      <option value="hindi-arya">Arya (Fancy Gaming Geometric Hindi)</option>
                      <option value="hindi-ranga">Ranga (Fancy Action Marker Hindi)</option>
                      <option value="hindi-tillana">Tillana (Fancy Hand-Lettered Hindi)</option>
                      <option value="hindi-gotu">Gotu (Fancy Classic Display Hindi)</option>
                      <option value="hindi-eczar">Eczar (Fancy Royal Serif Hindi)</option>
                      <option value="hindi-rozha">Rozha One (Royal Display Hindi)</option>
                      <option value="hindi-kalam">Kalam (Brush Script Hindi)</option>
                      <option value="hindi-teko">Teko (Tall Esports Hindi)</option>
                      <option value="hindi-poppins">Poppins (Clean Modern Hindi)</option>
                      <option value="gaming">Gaming Orbitron (Auto Fancy Hindi)</option>
                      <option value="royal">Royal Cinzel (Auto Fancy Hindi)</option>
                      <option value="sans">Standard Sans</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <div className="mb-1 flex justify-between text-[10px]">
                      <span className="text-slate-600">Pos X</span>
                      <span className="font-mono font-bold text-slate-800">{activeText.x}%</span>
                    </div>
                    <input
                      type="range"
                      min={5}
                      max={95}
                      value={activeText.x}
                      onChange={(e) => updateText(activeText.id, { x: Number(e.target.value) })}
                      className="w-full accent-sky-500"
                    />
                  </div>
                  <div>
                    <div className="mb-1 flex justify-between text-[10px]">
                      <span className="text-slate-600">Pos Y</span>
                      <span className="font-mono font-bold text-slate-800">{activeText.y}%</span>
                    </div>
                    <input
                      type="range"
                      min={5}
                      max={95}
                      value={activeText.y}
                      onChange={(e) => updateText(activeText.id, { y: Number(e.target.value) })}
                      className="w-full accent-sky-500"
                    />
                  </div>
                </div>

                <div className="flex items-center justify-between gap-2">
                  <span className="text-[10px] font-semibold text-slate-500 uppercase">Badge Shape</span>
                  <select
                    value={activeText.shape || 'pill'}
                    onChange={(e) =>
                      updateText(activeText.id, {
                        shape: e.target.value as 'pill' | 'circle',
                      })
                    }
                    className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-slate-900"
                  >
                    <option value="pill">Rounded Pill</option>
                    <option value="circle">Circle Badge (गोल)</option>
                  </select>
                </div>

                <div>
                  <span className="mb-1.5 block text-[10px] font-semibold text-slate-500 uppercase">
                    Text Color &amp; Glow
                  </span>
                  <div className="flex flex-wrap items-center gap-1.5">
                    {COLOR_SWATCHES.map((col) => (
                      <button
                        key={col}
                        type="button"
                        onClick={() => updateText(activeText.id, { color: col })}
                        className={`h-6 w-6 rounded-full border-2 ${
                          activeText.color === col
                            ? 'scale-110 border-sky-500 ring-2 ring-sky-200'
                            : 'border-slate-300'
                        }`}
                        style={{ backgroundColor: col }}
                      />
                    ))}
                    <label className="ml-auto flex items-center gap-1.5 text-[11px] font-semibold text-slate-700">
                      <input
                        type="checkbox"
                        checked={activeText.glow}
                        onChange={(e) => updateText(activeText.id, { glow: e.target.checked })}
                        className="accent-violet-600"
                      />
                      Soft Glow
                    </label>
                  </div>
                </div>

                <div className="border-t border-slate-200 pt-2.5">
                  <label className="mb-1 block text-[10px] font-semibold text-violet-700 uppercase">
                    Text Animation
                  </label>
                  <select
                    value={activeText.animation}
                    onChange={(e) =>
                      updateText(activeText.id, {
                        animation: e.target.value as TextElement['animation'],
                      })
                    }
                    className="mb-2 w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-900"
                  >
                    {TEXT_ANIMATIONS.map((an) => (
                      <option key={an.id} value={an.id}>
                        {an.label}
                      </option>
                    ))}
                  </select>

                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <div className="mb-1 flex justify-between text-[10px]">
                        <span className="text-slate-600">Anim Dur</span>
                        <span className="font-mono font-bold text-violet-700">
                          {activeText.animDuration}s
                        </span>
                      </div>
                      <input
                        type="range"
                        min={0.2}
                        max={2.5}
                        step={0.05}
                        value={activeText.animDuration}
                        onChange={(e) =>
                          updateText(activeText.id, { animDuration: Number(e.target.value) })
                        }
                        className="w-full accent-violet-600"
                      />
                    </div>
                    <div>
                      <div className="mb-1 flex justify-between text-[10px]">
                        <span className="text-slate-600">Anim Delay</span>
                        <span className="font-mono font-bold text-violet-700">
                          {activeText.animDelay}s
                        </span>
                      </div>
                      <input
                        type="range"
                        min={0}
                        max={3.5}
                        step={0.05}
                        value={activeText.animDelay}
                        onChange={(e) =>
                          updateText(activeText.id, { animDelay: Number(e.target.value) })
                        }
                        className="w-full accent-violet-600"
                      />
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <p className="rounded-xl border border-slate-200 bg-white p-4 text-center text-slate-500">
                No text on this slide yet. Click <strong>Add Text</strong> above.
              </p>
            )}
          </>
        )}

        {activeTab === 'media' && (
          <>
            <div className="studio-card space-y-2.5 rounded-xl p-3">
              <span className="font-gaming text-[11px] font-bold text-amber-700 uppercase">
                Upload Photos &amp; Proofs
              </span>
              <div className="grid grid-cols-3 gap-1.5">
                <label className="flex cursor-pointer flex-col items-center gap-1 rounded-xl border border-amber-200 bg-amber-50 p-2 text-center hover:bg-amber-100">
                  <UserCheck className="h-4 w-4 text-amber-600" />
                  <span className="text-[10px] font-bold text-amber-900">Winner Photo</span>
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => {
                      const f = e.target.files?.[0]
                      if (f) handleUploadImageKind(f, 'winner')
                    }}
                  />
                </label>

                <label className="flex cursor-pointer flex-col items-center gap-1 rounded-xl border border-emerald-200 bg-emerald-50 p-2 text-center hover:bg-emerald-100">
                  <Receipt className="h-4 w-4 text-emerald-600" />
                  <span className="text-[10px] font-bold text-emerald-900">Payment Proof</span>
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => {
                      const f = e.target.files?.[0]
                      if (f) handleUploadImageKind(f, 'payment')
                    }}
                  />
                </label>

                <label className="flex cursor-pointer flex-col items-center gap-1 rounded-xl border border-violet-200 bg-violet-50 p-2 text-center hover:bg-violet-100">
                  <ImagePlus className="h-4 w-4 text-violet-600" />
                  <span className="text-[10px] font-bold text-violet-900">Custom Image</span>
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => {
                      const f = e.target.files?.[0]
                      if (f) handleUploadImageKind(f, 'custom')
                    }}
                  />
                </label>
              </div>
            </div>

            {slide.images.length > 0 && (
              <div className="studio-card space-y-2.5 rounded-xl p-3">
                <div className="flex flex-wrap gap-1.5">
                  {slide.images.map((im, idx) => (
                    <button
                      key={im.id}
                      type="button"
                      onClick={() => onSelectElement({ type: 'image', id: im.id })}
                      className={`rounded-lg border px-2 py-1 text-[10px] font-bold ${
                        activeImage?.id === im.id
                          ? 'border-sky-400 bg-sky-50 text-sky-800'
                          : 'border-slate-200 bg-white text-slate-700'
                      }`}
                    >
                      {im.kind.toUpperCase()} #{idx + 1}
                    </button>
                  ))}
                </div>

                {activeImage && (
                  <div className="space-y-2 border-t border-slate-200 pt-2">
                    <div className="flex items-center justify-between">
                      <label className="cursor-pointer rounded-lg border border-sky-200 bg-sky-50 px-2.5 py-1 text-[10px] font-bold text-sky-700 hover:bg-sky-100">
                        Replace Image File
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={(e) => {
                            const f = e.target.files?.[0]
                            if (f) updateImage(activeImage.id, { src: readFileAsObjectUrl(f) })
                          }}
                        />
                      </label>
                      <button
                        type="button"
                        onClick={() => {
                          onUpdateSlide({
                            images: slide.images.filter((i) => i.id !== activeImage.id),
                          })
                          onSelectElement(null)
                        }}
                        className="text-[11px] font-bold text-rose-600 hover:text-rose-700"
                      >
                        Remove
                      </button>
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <input
                        type="text"
                        placeholder="Label (Winner Name)"
                        value={activeImage.label}
                        onChange={(e) => updateImage(activeImage.id, { label: e.target.value })}
                        className="rounded-lg border border-slate-200 bg-white px-2 py-1 text-[11px] text-slate-900"
                      />
                      <input
                        type="text"
                        placeholder="Prize / Sub-label"
                        value={activeImage.subLabel}
                        onChange={(e) => updateImage(activeImage.id, { subLabel: e.target.value })}
                        className="rounded-lg border border-slate-200 bg-white px-2 py-1 text-[11px] text-slate-900"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <span className="text-[10px] text-slate-600">
                          Width ({activeImage.width}%)
                        </span>
                        <input
                          type="range"
                          min={14}
                          max={92}
                          value={activeImage.width}
                          onChange={(e) =>
                            updateImage(activeImage.id, { width: Number(e.target.value) })
                          }
                          className="w-full accent-amber-500"
                        />
                      </div>
                      <div>
                        <span className="text-[10px] text-slate-600">
                          Height ({activeImage.height}%)
                        </span>
                        <input
                          type="range"
                          min={10}
                          max={76}
                          value={activeImage.height}
                          onChange={(e) =>
                            updateImage(activeImage.id, { height: Number(e.target.value) })
                          }
                          className="w-full accent-amber-500"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <select
                        value={activeImage.borderRadius}
                        onChange={(e) =>
                          updateImage(activeImage.id, {
                            borderRadius: e.target.value as ImageElement['borderRadius'],
                          })
                        }
                        className="rounded-lg border border-slate-200 bg-white px-2 py-1 text-[11px] text-slate-900"
                      >
                        <option value="circle">Circle Frame</option>
                        <option value="rounded">Rounded Card</option>
                        <option value="sharp">Sharp Edge</option>
                      </select>
                      <div>
                        <span className="text-[10px] text-slate-600">
                          Delay ({activeImage.animDelay}s)
                        </span>
                        <input
                          type="range"
                          min={0}
                          max={3}
                          step={0.05}
                          value={activeImage.animDelay}
                          onChange={(e) =>
                            updateImage(activeImage.id, { animDelay: Number(e.target.value) })
                          }
                          className="w-full accent-violet-600"
                        />
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}

            <div className="studio-card space-y-2.5 rounded-xl p-3">
              <span className="flex items-center gap-1.5 font-gaming text-[11px] font-bold text-violet-700 uppercase">
                <Sparkles className="h-3.5 w-3.5 text-amber-500" />
                Add Decorative Elements
              </span>
              <div className="grid grid-cols-2 gap-1.5">
                {DECOR_ITEMS.map((item) => (
                  <button
                    key={item.kind}
                    type="button"
                    onClick={() => addDecor(item.kind, item.defaultColor)}
                    className="flex items-center justify-between rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-[11px] font-semibold text-slate-800 hover:border-amber-400"
                  >
                    <span>{item.label}</span>
                    <Plus className="h-3 w-3 text-amber-600" />
                  </button>
                ))}
              </div>

              {slide.decors.length > 0 && activeDecor && (
                <div className="space-y-2 border-t border-slate-200 pt-2">
                  <div className="flex flex-wrap gap-1">
                    {slide.decors.map((d, idx) => (
                      <button
                        key={d.id}
                        type="button"
                        onClick={() => onSelectElement({ type: 'decor', id: d.id })}
                        className={`rounded px-2 py-0.5 text-[10px] font-bold ${
                          activeDecor.id === d.id
                            ? 'bg-amber-400 text-slate-900'
                            : 'bg-slate-200 text-slate-700'
                        }`}
                      >
                        {d.kind} #{idx + 1}
                      </button>
                    ))}
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] text-slate-600">Size: {activeDecor.size}px</span>
                    <button
                      type="button"
                      onClick={() => {
                        onUpdateSlide({
                          decors: slide.decors.filter((d) => d.id !== activeDecor.id),
                        })
                        onSelectElement(null)
                      }}
                      className="text-[10px] font-bold text-rose-600"
                    >
                      Remove Decor
                    </button>
                  </div>
                  <input
                    type="range"
                    min={40}
                    max={280}
                    value={activeDecor.size}
                    onChange={(e) => updateDecor(activeDecor.id, { size: Number(e.target.value) })}
                    className="w-full accent-amber-500"
                  />
                </div>
              )}
            </div>
          </>
        )}

        {activeTab === 'music' && (
          <div className="studio-card space-y-3 rounded-xl p-3">
            <span className="font-gaming text-[11px] font-bold text-sky-700 uppercase">
              Background Music Track
            </span>

            <label className="flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-violet-300 bg-violet-50/70 p-3 text-xs font-bold text-violet-800 hover:bg-violet-100">
              <Upload className="h-4 w-4 text-amber-600" />
              {music ? 'Replace Audio File (MP3/WAV/AAC)' : 'Upload Background Music (MP3 / WAV)'}
              <input
                type="file"
                accept="audio/*"
                className="hidden"
                onChange={(e) => {
                  const f = e.target.files?.[0]
                  if (f) onUploadMusic(f)
                }}
              />
            </label>

            {music ? (
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2 rounded-lg border border-slate-200 bg-white px-2.5 py-2">
                  <div className="min-w-0">
                    <p className="truncate font-bold text-sky-800">{music.fileName}</p>
                    <p className="text-[10px] text-slate-500">
                      Track Length: {music.durationSec.toFixed(1)}s
                    </p>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={onToggleAudioSolo}
                      className="btn-gold-neon flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-[11px]"
                    >
                      {isAudioSoloPlaying ? (
                        <Pause className="h-3.5 w-3.5" />
                      ) : (
                        <Play className="h-3.5 w-3.5" />
                      )}
                      {isAudioSoloPlaying ? 'Pause' : 'Play'}
                    </button>
                    <button
                      type="button"
                      onClick={onRemoveMusic}
                      className="rounded-lg border border-rose-200 bg-rose-50 p-1.5 text-rose-600 hover:bg-rose-100"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>

                <div className="rounded-lg border border-slate-200 bg-white p-2">
                  <div className="flex h-12 items-end gap-[2px]">
                    {waveform.map((pk, idx) => {
                      const ratio = idx / waveform.length
                      const secAtBar = ratio * music.durationSec
                      const inTrim = secAtBar >= music.trimStartSec && secAtBar <= music.trimEndSec
                      return (
                        <div
                          key={idx}
                          className={`flex-1 rounded-t ${
                            inTrim
                              ? 'bg-gradient-to-t from-violet-500 to-sky-400'
                              : 'bg-slate-200 opacity-60'
                          }`}
                          style={{ height: `${Math.round(pk * 100)}%` }}
                        />
                      )
                    })}
                  </div>
                </div>

                <div>
                  <div className="mb-1 flex justify-between text-[11px]">
                    <span className="text-slate-700">Music Volume</span>
                    <span className="font-mono font-bold text-amber-700">
                      {Math.round(music.volume * 100)}%
                    </span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={1.5}
                    step={0.05}
                    value={music.volume}
                    onChange={(e) => onUpdateMusic({ volume: Number(e.target.value) })}
                    className="w-full accent-amber-500"
                  />
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <div className="mb-1 flex justify-between text-[10px]">
                      <span className="text-slate-600">Fade In</span>
                      <span className="font-mono font-bold text-sky-700">
                        {music.fadeInSec.toFixed(1)}s
                      </span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={5}
                      step={0.1}
                      value={music.fadeInSec}
                      onChange={(e) => onUpdateMusic({ fadeInSec: Number(e.target.value) })}
                      className="w-full accent-sky-500"
                    />
                  </div>
                  <div>
                    <div className="mb-1 flex justify-between text-[10px]">
                      <span className="text-slate-600">Fade Out</span>
                      <span className="font-mono font-bold text-sky-700">
                        {music.fadeOutSec.toFixed(1)}s
                      </span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={5}
                      step={0.1}
                      value={music.fadeOutSec}
                      onChange={(e) => onUpdateMusic({ fadeOutSec: Number(e.target.value) })}
                      className="w-full accent-sky-500"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2 border-t border-slate-200 pt-2">
                  <div>
                    <div className="mb-1 flex justify-between text-[10px]">
                      <span className="text-slate-600">Trim Start</span>
                      <span className="font-mono font-bold text-violet-700">
                        {music.trimStartSec.toFixed(1)}s
                      </span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={Math.max(0, music.trimEndSec - 0.5)}
                      step={0.2}
                      value={music.trimStartSec}
                      onChange={(e) => onUpdateMusic({ trimStartSec: Number(e.target.value) })}
                      className="w-full accent-violet-600"
                    />
                  </div>
                  <div>
                    <div className="mb-1 flex justify-between text-[10px]">
                      <span className="text-slate-600">Trim End</span>
                      <span className="font-mono font-bold text-violet-700">
                        {music.trimEndSec.toFixed(1)}s
                      </span>
                    </div>
                    <input
                      type="range"
                      min={Math.min(music.durationSec, music.trimStartSec + 0.5)}
                      max={music.durationSec}
                      step={0.2}
                      value={music.trimEndSec}
                      onChange={(e) => onUpdateMusic({ trimEndSec: Number(e.target.value) })}
                      className="w-full accent-violet-600"
                    />
                  </div>
                </div>
              </div>
            ) : (
              <p className="text-[11px] leading-relaxed text-slate-600">
                Upload any royalty-free track or beat from your device. Everything stays locally in
                your browser memory — zero uploads.
              </p>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
