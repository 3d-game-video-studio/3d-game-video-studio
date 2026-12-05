import {
  Check,
  Clapperboard,
  Copy,
  Download,
  ExternalLink,
  Film,
  Info,
  RotateCcw,
  Share2,
  Trash2,
} from 'lucide-react'
import { useRef, useState } from 'react'
import type { GameId, RecordedVideoAsset, StudioSettings } from '../types/studio'

interface VideoStudioViewProps {
  clip: RecordedVideoAsset | null
  settings: StudioSettings
  onRecordAgain: (gameId: GameId) => void
  onReleaseClip: () => void
  onBackToDashboard: () => void
}

export function VideoStudioView({
  clip,
  settings,
  onRecordAgain,
  onReleaseClip,
  onBackToDashboard,
}: VideoStudioViewProps) {
  const videoRef = useRef<HTMLVideoElement>(null)
  const [copiedCaption, setCopiedCaption] = useState(false)
  const [shareStatus, setShareStatus] = useState('')

  const buildDailyCaption = () => {
    const title = clip?.gameTitle ?? 'Daily 3D Entertainment Game'
    return `${title} — ${settings.endingHeadline}\n${settings.endingSubheadline} ${settings.endingCta}\n\n${settings.disclaimerText}`
  }

  const handleCopyCaption = async () => {
    try {
      await navigator.clipboard.writeText(buildDailyCaption())
      setCopiedCaption(true)
      window.setTimeout(() => setCopiedCaption(false), 2200)
    } catch {
      setShareStatus('Clipboard access blocked. Please select and copy the caption manually.')
    }
  }

  const handleDownload = () => {
    if (!clip) return
    const a = document.createElement('a')
    a.href = clip.objectUrl
    a.download = `${clip.gameId}-${Date.now()}.${clip.fileExtension}`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    setShareStatus(
      `Downloaded as .${clip.fileExtension.toUpperCase()}. You can now release temporary video memory when ready.`,
    )
  }

  const handleNativeShare = async () => {
    if (!clip) return
    if (typeof navigator === 'undefined' || !navigator.share) {
      setShareStatus(
        'Native share sheet is not available in this desktop browser. Download the video below and upload manually.',
      )
      return
    }
    try {
      const file = new File(
        [clip.blob],
        `${clip.gameId}.${clip.fileExtension}`,
        { type: clip.mimeType },
      )
      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        await navigator.share({
          title: `${clip.gameTitle} — 3D Game & Video Studio`,
          text: buildDailyCaption(),
          files: [file],
        })
        setShareStatus('Shared via device share sheet.')
      } else {
        await navigator.share({
          title: clip.gameTitle,
          text: buildDailyCaption(),
        })
        setShareStatus('Shared caption. Download the video file to attach it manually.')
      }
    } catch (err) {
      if ((err as Error)?.name !== 'AbortError') {
        setShareStatus('Share cancelled or not supported for video files on this browser.')
      }
    }
  }

  const handlePlatformUploadHelper = async (platform: 'Instagram' | 'Facebook' | 'YouTube') => {
    await handleCopyCaption()
    setShareStatus(
      `Daily caption copied! Direct auto-posting to ${platform} requires official platform OAuth APIs — download the video file above and upload it directly in ${platform}.`,
    )
  }

  const handleReplay = () => {
    if (!videoRef.current) return
    videoRef.current.currentTime = 0
    void videoRef.current.play()
  }

  if (!clip) {
    return (
      <div className="glass-panel flex flex-col items-center justify-center rounded-3xl p-8 text-center sm:p-12">
        <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl border border-amber-300 bg-amber-50">
          <Film className="h-8 w-8 text-amber-600" />
        </div>
        <h2 className="font-display text-2xl font-bold text-stone-900">Video Studio Ready</h2>
        <p className="mt-2 max-w-md text-sm text-stone-600">
          No active video clip is currently held in memory. Open any of the 10 3D games and press{' '}
          <span className="font-semibold text-amber-800">Start Game &amp; Record</span> to create a
          40–50 second 9:16 social Reel.
        </p>
        <button
          type="button"
          onClick={onBackToDashboard}
          className="btn-gold mt-6 rounded-xl px-6 py-3 text-xs tracking-wider uppercase"
        >
          Browse 3D Games
        </button>
      </div>
    )
  }

  const sizeMB = (clip.sizeBytes / (1024 * 1024)).toFixed(2)

  return (
    <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
      {/* 9:16 Preview Player */}
      <div className="glass-panel flex flex-col items-center rounded-3xl p-5 xl:col-span-5">
        <div className="mb-3 flex w-full items-center justify-between">
          <span className="flex items-center gap-2 text-xs font-bold tracking-wider text-amber-800 uppercase">
            <Clapperboard className="h-4 w-4 text-amber-600" />
            9:16 Reel Preview
          </span>
          <span className="rounded-full border border-emerald-300 bg-emerald-50 px-2.5 py-0.5 text-[11px] font-bold text-emerald-700 uppercase">
            {clip.fileExtension} • {clip.width}×{clip.height}
          </span>
        </div>

        <div className="relative aspect-[9/16] w-full max-w-[320px] overflow-hidden rounded-2xl border border-amber-300 bg-[#0b0705] shadow-xl">
          <video
            ref={videoRef}
            src={clip.objectUrl}
            controls
            playsInline
            className="h-full w-full object-contain"
          />
        </div>

        <div className="mt-4 flex w-full max-w-[320px] gap-2">
          <button
            type="button"
            onClick={handleReplay}
            className="flex flex-1 items-center justify-center gap-2 rounded-xl border border-stone-200 bg-stone-50 py-2.5 text-xs font-semibold text-stone-800 transition hover:bg-stone-100"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Replay
          </button>
          <button
            type="button"
            onClick={() => onRecordAgain(clip.gameId)}
            className="flex flex-1 items-center justify-center gap-2 rounded-xl border border-amber-300 bg-amber-50 py-2.5 text-xs font-semibold text-amber-900 transition hover:bg-amber-100"
          >
            <Clapperboard className="h-3.5 w-3.5" />
            Record Again
          </button>
        </div>
      </div>

      {/* Export, Share & Privacy Cleanup */}
      <div className="space-y-5 xl:col-span-7">
        <div className="glass-panel rounded-3xl p-5 sm:p-6">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="text-xs font-bold tracking-widest text-amber-700 uppercase">
                Clip Summary (In-Memory Only)
              </p>
              <h2 className="font-display mt-1 text-2xl font-bold text-stone-900">
                {clip.gameTitle}
              </h2>
            </div>
            <div className="rounded-xl border border-amber-300 bg-amber-50 px-3.5 py-2 text-right">
              <p className="text-[10px] font-semibold text-amber-800 uppercase">Revealed Result</p>
              <p className="font-display text-lg font-bold text-stone-900">{clip.resultLabel}</p>
            </div>
          </div>

          <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div className="rounded-xl border border-stone-200 bg-stone-50 p-3">
              <p className="text-[10px] text-stone-500 uppercase">Duration</p>
              <p className="mt-0.5 text-sm font-bold text-stone-900">{clip.durationSec}s</p>
            </div>
            <div className="rounded-xl border border-stone-200 bg-stone-50 p-3">
              <p className="text-[10px] text-stone-500 uppercase">Format</p>
              <p className="mt-0.5 text-sm font-bold text-amber-700 uppercase">
                {clip.fileExtension}
              </p>
            </div>
            <div className="rounded-xl border border-stone-200 bg-stone-50 p-3">
              <p className="text-[10px] text-stone-500 uppercase">File Size</p>
              <p className="mt-0.5 text-sm font-bold text-stone-900">{sizeMB} MB</p>
            </div>
            <div className="rounded-xl border border-stone-200 bg-stone-50 p-3">
              <p className="text-[10px] text-stone-500 uppercase">Created</p>
              <p className="mt-0.5 text-sm font-bold text-stone-900">{clip.createdAtLabel}</p>
            </div>
          </div>

          <div className="mt-4 flex items-start gap-2 rounded-xl border border-stone-200 bg-stone-50 p-3 text-xs text-stone-700">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
            <p>
              Recorded MIME type: <code className="font-semibold text-amber-800">{clip.mimeType}</code>.{' '}
              {clip.fileExtension === 'webm'
                ? 'This browser encoded natively as WebM (not renamed to MP4). WebM is supported by YouTube Shorts and modern uploaders, or you can convert locally if MP4 is required.'
                : 'Encoded natively as MP4 for Instagram Reels, Facebook Reels, and YouTube Shorts.'}
            </p>
          </div>

          <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
            <button
              type="button"
              onClick={handleDownload}
              className="btn-gold flex items-center justify-center gap-2 rounded-xl py-3.5 text-sm uppercase"
            >
              <Download className="h-4 w-4" />
              Download .{clip.fileExtension.toUpperCase()} Video
            </button>
            <button
              type="button"
              onClick={handleNativeShare}
              className="flex items-center justify-center gap-2 rounded-xl border border-amber-300 bg-amber-50 py-3.5 text-sm font-bold text-amber-900 transition hover:bg-amber-100"
            >
              <Share2 className="h-4 w-4" />
              Device Share Sheet
            </button>
          </div>

          <div className="mt-4">
            <p className="mb-2 text-xs font-semibold tracking-wider text-stone-500 uppercase">
              Social Media Upload Helpers (Copy Caption + Upload File)
            </p>
            <div className="grid grid-cols-3 gap-2.5">
              {(['Instagram', 'Facebook', 'YouTube'] as const).map((platform) => (
                <button
                  key={platform}
                  type="button"
                  onClick={() => handlePlatformUploadHelper(platform)}
                  className="flex items-center justify-center gap-1.5 rounded-xl border border-stone-200 bg-stone-50 py-2.5 text-xs font-semibold text-stone-800 transition hover:border-amber-400 hover:bg-amber-50"
                >
                  <ExternalLink className="h-3.5 w-3.5" />
                  {platform}
                </button>
              ))}
            </div>
          </div>

          {shareStatus && (
            <p className="mt-3 rounded-xl border border-amber-300 bg-amber-50 px-3.5 py-2.5 text-xs text-amber-900">
              {shareStatus}
            </p>
          )}
        </div>

        <div className="glass-panel rounded-3xl p-5 sm:p-6">
          <div className="mb-2 flex items-center justify-between">
            <h3 className="text-sm font-bold tracking-wider text-amber-800 uppercase">
              Daily Reel Caption (No Prizes / Entertainment Only)
            </h3>
            <button
              type="button"
              onClick={handleCopyCaption}
              className="flex items-center gap-1.5 rounded-lg border border-stone-200 bg-stone-50 px-3 py-1.5 text-xs font-semibold text-stone-800 hover:bg-stone-100"
            >
              {copiedCaption ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Copy className="h-3.5 w-3.5" />}
              {copiedCaption ? 'Copied' : 'Copy Caption'}
            </button>
          </div>
          <pre className="whitespace-pre-wrap rounded-xl border border-stone-200 bg-stone-50 p-3.5 text-xs leading-relaxed text-stone-700">
            {buildDailyCaption()}
          </pre>
        </div>

        <div className="glass-panel flex flex-col justify-between gap-4 rounded-3xl border-rose-200 p-5 sm:flex-row sm:items-center">
          <div>
            <h3 className="text-sm font-bold text-stone-900">Temporary Video Cleanup</h3>
            <p className="mt-0.5 text-xs text-stone-600">
              Revoke the temporary browser object URL and release this video from memory after
              downloading or sharing.
            </p>
          </div>
          <button
            type="button"
            onClick={onReleaseClip}
            className="flex shrink-0 items-center justify-center gap-2 rounded-xl border border-rose-300 bg-rose-50 px-4 py-2.5 text-xs font-bold text-rose-700 transition hover:bg-rose-100"
          >
            <Trash2 className="h-4 w-4" />
            Release Video Memory
          </button>
        </div>
      </div>
    </div>
  )
}
