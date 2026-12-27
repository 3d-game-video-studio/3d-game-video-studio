import { ArrowRight, Clock, Film, Minus, Plus, Shield, Sparkles } from 'lucide-react'
import { useEffect, useMemo, useRef, useState } from 'react'
import {
  DESIGN_THEMES,
  createSlidesForDesign,
  type DesignThemeConfig,
  type DesignThemeId,
} from '../data/designThemes'
import { preloadSlideImages } from '../utils/imageCache'
import { renderSingleSlide } from '../utils/slideRenderer'

interface DesignGalleryViewProps {
  selectedDurationSec: number
  onChangeDurationSec: (sec: number) => void
  onSelectDesign: (designId: DesignThemeId) => void
}

const GALLERY_DURATIONS = [15, 18, 20, 25, 30]

function DesignThumbnailCanvas({ theme }: { theme: DesignThemeConfig }) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const [tick, setTick] = useState(0)

  const previewSlide = useMemo(() => {
    const slides = createSlidesForDesign(theme.id, 18)
    return slides[0]
  }, [theme.id])

  useEffect(() => {
    let active = true
    void preloadSlideImages([previewSlide]).then(() => {
      if (active) setTick((t) => t + 1)
    })
    if (typeof document !== 'undefined' && 'fonts' in document) {
      void document.fonts.ready.then(() => {
        if (active) setTick((t) => t + 1)
      })
    }
    return () => {
      active = false
    }
  }, [previewSlide])

  useEffect(() => {
    const start = performance.now()
    const timer = window.setInterval(() => {
      const canvas = canvasRef.current
      if (!canvas) return
      const ctx = canvas.getContext('2d')
      if (!ctx) return
      const elapsed = (performance.now() - start) / 1000
      renderSingleSlide(ctx, previewSlide, 270, 480, 1.4 + (elapsed % 8), null)
    }, 85)
    return () => window.clearInterval(timer)
  }, [previewSlide, tick])

  return (
    <canvas
      ref={canvasRef}
      width={270}
      height={480}
      className="h-full w-full object-cover transition duration-300 group-hover:scale-[1.03]"
    />
  )
}

export function DesignGalleryView({
  selectedDurationSec,
  onChangeDurationSec,
  onSelectDesign,
}: DesignGalleryViewProps) {
  return (
    <div className="min-h-screen text-slate-900">
      {/* Top Studio Gallery Header */}
      <header className="sticky top-0 z-30 border-b border-slate-200/90 bg-white/95 px-3 py-3 backdrop-blur-md sm:px-6">
        <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <img
              src="./promo-logo.jpg"
              alt="PLAY2WIN Logo"
              className="h-11 w-11 rounded-full border-2 border-amber-400 bg-white object-cover shadow-sm"
            />
            <div>
              <div className="flex items-center gap-2">
                <h1 className="font-gaming text-base font-black tracking-wider text-slate-900 sm:text-lg">
                  SLIDE VIDEO STUDIO
                </h1>
                <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-[10px] font-bold text-emerald-700">
                  <Shield className="h-3 w-3" />
                  6 Designs • 5 Slides
                </span>
              </div>
              <p className="text-xs text-slate-500">
                कोणतीही एक डिझाइन निवडा — प्रत्येक डिझाइनच्या पहिल्या स्लाईडवर वेगळा Hook, वेगळा रंग, वेगळे ॲनिमेशन व पेमेंट प्रूफ आहेत!
              </p>
            </div>
          </div>

          {/* Flexible Total Duration Selector */}
          <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-violet-200 bg-violet-50/70 px-3 py-2">
            <span className="flex items-center gap-1 text-[11px] font-bold text-violet-800">
              <Clock className="h-3.5 w-3.5" />
              Video Time:
            </span>
            <div className="flex items-center gap-1">
              {GALLERY_DURATIONS.map((sec) => {
                const active = selectedDurationSec === sec
                return (
                  <button
                    key={sec}
                    type="button"
                    onClick={() => onChangeDurationSec(sec)}
                    className={`rounded-lg px-2.5 py-1 text-xs font-bold transition ${
                      active
                        ? 'bg-violet-600 text-white shadow-xs'
                        : 'bg-white text-slate-700 hover:bg-violet-100'
                    }`}
                  >
                    {sec}s
                  </button>
                )
              })}
            </div>
            <div className="flex items-center gap-1 border-l border-violet-200 pl-2">
              <button
                type="button"
                aria-label="Decrease video duration"
                onClick={() => onChangeDurationSec(Math.max(10, selectedDurationSec - 1))}
                className="rounded-lg border border-violet-200 bg-white p-1 text-violet-700 hover:bg-violet-100"
              >
                <Minus className="h-3.5 w-3.5" />
              </button>
              <span className="min-w-[38px] text-center font-mono text-xs font-black text-violet-900">
                {selectedDurationSec}s
              </span>
              <button
                type="button"
                aria-label="Increase video duration"
                onClick={() => onChangeDurationSec(Math.min(60, selectedDurationSec + 1))}
                className="rounded-lg border border-violet-200 bg-white p-1 text-violet-700 hover:bg-violet-100"
              >
                <Plus className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* 6 Design Showcase Grid */}
      <main className="mx-auto max-w-[1440px] px-3 py-6 sm:px-6">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="flex items-center gap-2 font-gaming text-base font-black text-slate-900 sm:text-lg">
              <Sparkles className="h-5 w-5 text-amber-500" />
              6 वेगवेगळ्या डिझाइन्स (Choose Your Video Design)
            </h2>
            <p className="mt-0.5 text-xs text-slate-600">
              सगळ्या डिझाइन्समध्ये तुमचाच PLAY2WIN लोगो + बॅकग्राउंड वॉटरमार्क, वेगवेगळे Hooks, पेमेंट प्रूफ आणि {selectedDurationSec}s वेळ सेट आहे.
            </p>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-200 bg-amber-50 px-3 py-1 text-xs font-bold text-amber-800">
            <Film className="h-3.5 w-3.5" />
            Click any card to Open Editor
          </span>
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {DESIGN_THEMES.map((theme) => (
            <button
              key={theme.id}
              type="button"
              onClick={() => onSelectDesign(theme.id)}
              className="group flex flex-col overflow-hidden rounded-3xl border-2 border-slate-200/90 bg-white p-4 text-left shadow-sm transition duration-200 hover:-translate-y-1 hover:border-violet-400 hover:shadow-xl"
            >
              {/* Card Preview Header */}
              <div className="mb-3 flex items-center justify-between gap-2">
                <span
                  className="rounded-full px-2.5 py-0.5 text-[11px] font-black text-white shadow-xs"
                  style={{ backgroundColor: theme.accentHex }}
                >
                  {theme.numberBadge}
                </span>
                <div className="flex items-center gap-1.5">
                  {theme.paletteDots.map((dot, idx) => (
                    <span
                      key={idx}
                      className="h-3.5 w-3.5 rounded-full border border-white shadow-xs"
                      style={{ backgroundColor: dot }}
                    />
                  ))}
                  <span className="ml-1 rounded-full border border-slate-200 bg-slate-50 px-2 py-0.5 font-mono text-[10px] font-bold text-slate-600">
                    {selectedDurationSec}s • 5 Slides
                  </span>
                </div>
              </div>

              {/* 9:16 Live Preview Frame */}
              <div
                className="relative mx-auto mb-4 aspect-[9/16] w-full max-w-[230px] overflow-hidden rounded-2xl border-2 border-slate-200 shadow-md"
                style={{ background: theme.previewGradient }}
              >
                <DesignThumbnailCanvas theme={theme} />
              </div>

              {/* Card Title & Open CTA */}
              <div className="mt-auto space-y-2">
                <div>
                  <h3 className="font-gaming text-base font-black text-slate-900 group-hover:text-violet-700">
                    {theme.name}
                  </h3>
                  <p className="text-xs font-bold text-violet-700">{theme.hindiTagline}</p>
                  <div className="mt-1 flex flex-wrap gap-1">
                    <span
                      className="inline-block rounded-md px-2 py-0.5 text-[10px] font-extrabold text-white"
                      style={{ backgroundColor: theme.accentHex }}
                    >
                      {theme.hook.badge}
                    </span>
                    <span className="inline-block rounded-md border border-slate-200 bg-slate-100 px-2 py-0.5 text-[10px] font-bold text-slate-700">
                      {theme.animStyleBadge}
                    </span>
                    <span className="inline-block rounded-md border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-[10px] font-extrabold text-emerald-800">
                      Comment: {theme.commentWord}
                    </span>
                  </div>
                  <p className="mt-1 line-clamp-2 text-[11px] text-slate-500">
                    {theme.description}
                  </p>
                </div>

                <div className="flex items-center justify-between rounded-2xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs font-extrabold text-slate-800 transition group-hover:border-violet-500 group-hover:bg-violet-600 group-hover:text-white">
                  <span>Open Design Studio</span>
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                </div>
              </div>
            </button>
          ))}
        </div>
      </main>
    </div>
  )
}
