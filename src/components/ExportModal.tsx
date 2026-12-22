import { CheckCircle2, Download, Film, Loader2, Share2, ShieldCheck, X } from 'lucide-react'
import { useEffect, useMemo, useRef, useState } from 'react'
import type { ExportResult, MusicTrack, Slide, VideoResolution } from '../types/editor'
import { exportSlideVideoToMp4 } from '../utils/mp4Exporter'

interface ExportModalProps {
  slides: Slide[]
  selectedSlideIndex?: number
  designLabel?: string
  designSlug?: string
  music: MusicTrack | null
  resolution: VideoResolution
  onClose: () => void
}

export function ExportModal({
  slides,
  selectedSlideIndex = 0,
  designLabel,
  designSlug = 'winner-promo',
  music,
  resolution,
  onClose,
}: ExportModalProps) {
  const [exportScope, setExportScope] = useState<'design' | 'single'>('design')
  const [percent, setPercent] = useState(0)
  const [stage, setStage] = useState('Initializing client-side renderer...')
  const [result, setResult] = useState<ExportResult | null>(null)
  const [errorMsg, setErrorMsg] = useState('')
  const [shareNote, setShareNote] = useState('')
  const abortRef = useRef<AbortController | null>(null)

  const activeSlide = slides[selectedSlideIndex] ?? slides[0]
  const targetSlides = useMemo(
    () => (exportScope === 'single' && activeSlide ? [activeSlide] : slides),
    [exportScope, activeSlide, slides],
  )
  const filePrefix =
    exportScope === 'single' && activeSlide
      ? `${designSlug}-slide-${selectedSlideIndex + 1}`
      : designSlug

  useEffect(() => {
    const ctrl = new AbortController()
    abortRef.current = ctrl
    setResult(null)
    setErrorMsg('')
    setPercent(0)
    setStage('Initializing client-side renderer...')

    void exportSlideVideoToMp4(
      targetSlides,
      music,
      resolution,
      (info) => {
        setPercent(info.percent)
        setStage(info.stage)
      },
      ctrl.signal,
      filePrefix,
    )
      .then((res) => {
        setResult(res)
      })
      .catch((err) => {
        if (err instanceof Error && err.message === 'Export cancelled.') return
        setErrorMsg(err instanceof Error ? err.message : 'Failed to render video.')
      })

    return () => {
      ctrl.abort()
    }
  }, [targetSlides, music, resolution, filePrefix])

  useEffect(() => {
    return () => {
      if (result?.objectUrl) {
        URL.revokeObjectURL(result.objectUrl)
      }
    }
  }, [result])

  const handleDownload = () => {
    if (!result) return
    const a = document.createElement('a')
    a.href = result.objectUrl
    a.download = result.fileName
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
  }

  const handleShare = async () => {
    if (!result) return
    setShareNote('')
    const file = new File([result.blob], result.fileName, { type: result.mimeType })
    const nav = navigator as Navigator & { canShare?: (data: ShareData) => boolean }
    if (nav && 'share' in nav) {
      try {
        const data: ShareData = {
          title: 'Winner Announcement Promo Video',
          text: 'Check out today’s winner announcement video!',
          files: [file],
        }
        if (!nav.canShare || nav.canShare(data)) {
          await nav.share(data)
          setShareNote('Shared successfully via device Share menu!')
          return
        }
      } catch (err) {
        if (err instanceof Error && err.name === 'AbortError') return
      }
    }
    setShareNote(
      'Direct Web Share file transfer is supported on mobile browsers. On desktop, click Download MP4 above.',
    )
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 p-4 backdrop-blur-sm">
      <div className="studio-panel max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-3xl p-5 sm:p-6">
        <div className="flex items-center justify-between border-b border-slate-200 pb-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-amber-300 bg-amber-50">
              <Film className="h-5 w-5 text-amber-600" />
            </div>
            <div>
              <h2 className="font-gaming text-base font-bold text-slate-900">
                Client-Side MP4 Export
              </h2>
              <p className="text-[11px] font-semibold text-violet-700">
                {designLabel ? `Only ${designLabel} • ` : ''}
                {resolution} • {targetSlides.length} {targetSlides.length === 1 ? 'Slide' : 'Slides'}
              </p>
            </div>
          </div>
          <button
            type="button"
            aria-label="Close Export Dialog"
            onClick={() => {
              abortRef.current?.abort()
              onClose()
            }}
            className="rounded-xl border border-slate-200 bg-slate-50 p-2 text-slate-600 hover:border-rose-300 hover:bg-rose-50 hover:text-rose-600"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-4 space-y-4">
          {slides.length > 1 && activeSlide && (
            <div className="grid grid-cols-2 gap-2 rounded-2xl border border-slate-200 bg-slate-50 p-1.5">
              <button
                type="button"
                onClick={() => setExportScope('design')}
                className={`rounded-xl px-2.5 py-2 text-[11px] font-bold transition ${
                  exportScope === 'design'
                    ? 'bg-violet-600 text-white shadow-xs'
                    : 'text-slate-600 hover:bg-white'
                }`}
              >
                फक्त हा संपूर्ण व्हिडिओ ({slides.length} Slides)
              </button>
              <button
                type="button"
                onClick={() => setExportScope('single')}
                className={`rounded-xl px-2.5 py-2 text-[11px] font-bold transition ${
                  exportScope === 'single'
                    ? 'bg-amber-400 text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:bg-white'
                }`}
              >
                फक्त चालू स्लाईड (#{selectedSlideIndex + 1})
              </button>
            </div>
          )}

          <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2 text-[11px] text-emerald-800">
            <ShieldCheck className="h-4 w-4 shrink-0 text-emerald-600" />
            <span>
              Rendered 100% locally in your browser — no video, photo, or audio is uploaded anywhere.
            </span>
          </div>

          {!result && !errorMsg && (
            <div className="studio-card space-y-3 rounded-2xl p-4">
              <div className="flex items-center justify-between text-xs font-bold">
                <span className="flex items-center gap-2 text-sky-700">
                  <Loader2 className="h-4 w-4 animate-spin text-amber-500" />
                  {stage}
                </span>
                <span className="font-mono text-amber-600">{percent}%</span>
              </div>
              <div className="h-3 w-full overflow-hidden rounded-full bg-slate-200">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-violet-600 via-sky-500 to-amber-400 transition-all duration-150"
                  style={{ width: `${percent}%` }}
                />
              </div>
            </div>
          )}

          {errorMsg && (
            <div className="rounded-2xl border border-rose-200 bg-rose-50 p-4 text-xs font-semibold text-rose-700">
              {errorMsg}
            </div>
          )}

          {result && (
            <div className="space-y-4">
              <div className="flex items-center justify-between rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs text-emerald-900">
                <span className="flex items-center gap-2 font-bold">
                  <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                  Render Complete! ({(result.sizeBytes / (1024 * 1024)).toFixed(2)} MB)
                </span>
                <span className="rounded bg-white px-2 py-0.5 font-mono text-[10px] font-bold text-violet-700 shadow-xs">
                  {result.encoderUsed === 'webcodecs-mp4' ? 'H.264 MP4' : result.mimeType}
                </span>
              </div>

              <div className="flex justify-center">
                <video
                  src={result.objectUrl}
                  controls
                  autoPlay
                  playsInline
                  className="aspect-[9/16] max-h-[46vh] rounded-2xl border-2 border-amber-300 bg-white object-contain shadow-xl"
                />
              </div>

              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                <button
                  type="button"
                  onClick={handleDownload}
                  className="btn-gold-neon flex items-center justify-center gap-2 rounded-xl py-3 text-xs tracking-wider uppercase"
                >
                  <Download className="h-4 w-4" />
                  Download MP4
                </button>

                <button
                  type="button"
                  onClick={() => void handleShare()}
                  className="btn-purple-neon flex items-center justify-center gap-2 rounded-xl py-3 text-xs tracking-wider uppercase"
                >
                  <Share2 className="h-4 w-4" />
                  Share Video
                </button>
              </div>

              {shareNote && (
                <p className="rounded-xl border border-sky-200 bg-sky-50 px-3 py-2 text-center text-[11px] font-medium text-sky-800">
                  {shareNote}
                </p>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
