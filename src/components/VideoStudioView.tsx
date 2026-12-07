import {
  Check,
  Clapperboard,
  Copy,
  Download,
  Film,
  PlaySquare,
  RotateCcw,
  Share2,
  Trash2,
} from 'lucide-react'
import { useRef, useState } from 'react'
import type { GameId, RecordedVideoAsset, StudioSettings } from '../types/studio'
import { buildReelCaption, downloadRecordedClip, shareClipDirectlyToApp } from '../utils/shareVideo'

interface VideoStudioViewProps {
  mode: 'video-preview' | 'my-videos' | 'export-videos'
  clips: RecordedVideoAsset[]
  selectedClipId: string | null
  settings: StudioSettings
  onSelectClip: (clipId: string) => void
  onDeleteClip: (clipId: string) => void
  onDuplicateClip: (clip: RecordedVideoAsset) => void
  onRecordNew: (gameId: GameId) => void
  onNavigateMode: (mode: 'video-preview' | 'my-videos' | 'export-videos') => void
  onBrowseGames: () => void
}

export function VideoStudioView({
  mode,
  clips,
  selectedClipId,
  settings,
  onSelectClip,
  onDeleteClip,
  onDuplicateClip,
  onRecordNew,
  onNavigateMode,
  onBrowseGames,
}: VideoStudioViewProps) {
  const videoRef = useRef<HTMLVideoElement>(null)
  const [copiedId, setCopiedId] = useState<string | null>(null)
  const [statusMsg, setStatusMsg] = useState('')

  const activeClip = clips.find((c) => c.id === selectedClipId) ?? clips[0] ?? null

  const handleCopyCaption = async (clip: RecordedVideoAsset) => {
    try {
      await navigator.clipboard.writeText(buildReelCaption(clip, settings))
      setCopiedId(clip.id)
      window.setTimeout(() => setCopiedId(null), 2000)
    } catch {
      setStatusMsg('Clipboard permission blocked — copy text manually.')
    }
  }

  const handleShare = async (clip: RecordedVideoAsset) => {
    const res = await shareClipDirectlyToApp(clip, settings)
    setStatusMsg(res.message)
  }

  if (clips.length === 0) {
    return (
      <div className="glass-panel flex flex-col items-center justify-center rounded-3xl p-8 text-center sm:p-14">
        <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl border border-violet-200 bg-violet-50">
          <Film className="h-8 w-8 text-violet-600" />
        </div>
        <h2 className="font-display text-2xl font-bold text-slate-900">No Recorded Reels Yet</h2>
        <p className="mt-2 max-w-md text-sm text-slate-600">
          Open either of the 2 3D games and press{' '}
          <span className="font-semibold text-violet-700">Start &amp; Create Video</span> to capture a 9:16 (1080×1920) Instagram Reel saved in IndexedDB.
        </p>
        <button
          type="button"
          onClick={onBrowseGames}
          className="btn-gold mt-6 rounded-xl px-6 py-3 text-xs tracking-wider uppercase"
        >
          Open All 2 Games
        </button>
      </div>
    )
  }

  if (mode === 'my-videos') {
    return (
      <div className="space-y-5">
        <div className="glass-panel flex flex-wrap items-center justify-between gap-3 rounded-3xl p-5">
          <div>
            <h1 className="font-display text-xl font-bold text-slate-900 sm:text-2xl">
              My Videos ({clips.length})
            </h1>
            <p className="text-xs text-slate-600">
              Saved in browser IndexedDB storage. Preview, export, delete, or duplicate configuration into Create New Video.
            </p>
          </div>
          <button
            type="button"
            onClick={onBrowseGames}
            className="btn-gold rounded-xl px-4 py-2.5 text-xs tracking-wider uppercase"
          >
            Create New Video
          </button>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {clips.map((clip) => {
            const mb = (clip.sizeBytes / (1024 * 1024)).toFixed(2)
            return (
              <div key={clip.id} className="glass-panel flex flex-col justify-between rounded-3xl p-4">
                <div>
                  {clip.thumbnailDataUrl && (
                    <div className="mb-3 overflow-hidden rounded-2xl border border-violet-100 bg-slate-950">
                      <img
                        src={clip.thumbnailDataUrl}
                        alt={clip.gameTitle}
                        className="h-44 w-full object-cover"
                      />
                    </div>
                  )}
                  <div className="flex items-center justify-between text-[10px] font-bold tracking-wider uppercase">
                    <span className="rounded-full border border-violet-200 bg-violet-50 px-2.5 py-0.5 text-violet-700">
                      {clip.fileExtension.toUpperCase()} • {clip.width}×{clip.height}
                    </span>
                    <span className="text-slate-500">{clip.createdAtLabel}</span>
                  </div>
                  <h3 className="font-display mt-2.5 text-base font-bold text-slate-900">
                    {clip.gameTitle}
                  </h3>
                  <p className="mt-1 text-xs font-semibold text-violet-700">Outcome: {clip.resultLabel}</p>
                  <p className="mt-1 text-[11px] text-slate-500">
                    Duration: {clip.durationSec}s • {clip.fps} FPS • {mb} MB
                  </p>
                </div>

                <div className="mt-4 space-y-2">
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        onSelectClip(clip.id)
                        onNavigateMode('video-preview')
                      }}
                      className="flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-violet-200 bg-violet-50 py-2 text-xs font-bold text-violet-800 hover:bg-violet-100"
                    >
                      <PlaySquare className="h-3.5 w-3.5" />
                      Preview
                    </button>
                    <button
                      type="button"
                      onClick={() => downloadRecordedClip(clip)}
                      className="flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-emerald-200 bg-emerald-50 py-2 text-xs font-bold text-emerald-800 hover:bg-emerald-100"
                    >
                      <Download className="h-3.5 w-3.5" />
                      Export
                    </button>
                    <button
                      type="button"
                      aria-label="Delete video"
                      onClick={() => onDeleteClip(clip.id)}
                      className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-rose-500 hover:border-rose-300 hover:bg-rose-50"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                  <button
                    type="button"
                    onClick={() => onDuplicateClip(clip)}
                    className="flex w-full items-center justify-center gap-1.5 rounded-xl border border-violet-200 bg-white py-2 text-xs font-bold text-violet-800 hover:bg-violet-50"
                  >
                    <Copy className="h-3.5 w-3.5" />
                    Duplicate Config
                  </button>
                </div>
              </div>
            )
          })}
        </div>
      </div>
    )
  }

  if (!activeClip) return null
  const sizeMB = (activeClip.sizeBytes / (1024 * 1024)).toFixed(2)

  return (
    <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
      <div className="glass-panel flex flex-col items-center rounded-3xl p-5 xl:col-span-5">
        <div className="mb-3 flex w-full items-center justify-between">
          <span className="flex items-center gap-2 text-xs font-bold tracking-wider text-violet-700 uppercase">
            <Clapperboard className="h-4 w-4" />
            9:16 Reel Preview Player
          </span>
          <span className="rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-[10px] font-bold text-emerald-700 uppercase">
            {activeClip.fileExtension} • {activeClip.width}×{activeClip.height}
          </span>
        </div>

        <video
          key={activeClip.id}
          ref={videoRef}
          src={activeClip.objectUrl}
          controls
          playsInline
          autoPlay
          className="aspect-[9/16] w-full max-w-[330px] rounded-2xl border-2 border-violet-300 bg-black object-contain shadow-2xl"
        />

        <div className="mt-3 flex w-full max-w-[330px] gap-2">
          <button
            type="button"
            onClick={() => {
              if (videoRef.current) {
                videoRef.current.currentTime = 0
                void videoRef.current.play()
              }
            }}
            className="flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-violet-200 bg-white py-2 text-xs font-bold text-slate-800 hover:bg-violet-50"
          >
            <RotateCcw className="h-3.5 w-3.5 text-violet-600" />
            Replay
          </button>
          <button
            type="button"
            onClick={() => onRecordNew(activeClip.gameId)}
            className="flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-violet-200 bg-white py-2 text-xs font-bold text-slate-800 hover:bg-violet-50"
          >
            Re-Edit Game
          </button>
        </div>
      </div>

      <div className="space-y-5 xl:col-span-7">
        <section className="glass-panel rounded-3xl p-6">
          <h2 className="font-display text-xl font-bold text-slate-900">
            {mode === 'export-videos' ? 'Export Video for Instagram Reels' : 'Video Output Specs'}
          </h2>
          <p className="mt-1 text-xs text-slate-600">
            Recorded cleanly at {activeClip.fps} FPS in {activeClip.width}×{activeClip.height} portrait aspect ratio.
          </p>

          <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div className="rounded-xl border border-violet-100 bg-violet-50/50 p-3">
              <p className="text-[10px] font-semibold text-slate-500 uppercase">Game</p>
              <p className="mt-1 truncate text-xs font-bold text-slate-900">{activeClip.gameTitle}</p>
            </div>
            <div className="rounded-xl border border-violet-100 bg-violet-50/50 p-3">
              <p className="text-[10px] font-semibold text-slate-500 uppercase">Outcome</p>
              <p className="mt-1 truncate text-xs font-bold text-emerald-700">{activeClip.resultLabel}</p>
            </div>
            <div className="rounded-xl border border-violet-100 bg-violet-50/50 p-3">
              <p className="text-[10px] font-semibold text-slate-500 uppercase">Duration</p>
              <p className="mt-1 text-xs font-bold text-violet-700">{activeClip.durationSec}s @ {activeClip.fps}fps</p>
            </div>
            <div className="rounded-xl border border-violet-100 bg-violet-50/50 p-3">
              <p className="text-[10px] font-semibold text-slate-500 uppercase">File Size</p>
              <p className="mt-1 text-xs font-bold text-slate-900">{sizeMB} MB ({activeClip.fileExtension.toUpperCase()})</p>
            </div>
          </div>

          <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
            <button
              type="button"
              onClick={() => downloadRecordedClip(activeClip)}
              className="btn-gold flex items-center justify-center gap-2 rounded-xl px-5 py-3 text-xs tracking-wider uppercase"
            >
              <Download className="h-4 w-4" />
              Export .{activeClip.fileExtension.toUpperCase()} Video
            </button>
            <button
              type="button"
              onClick={() => void handleShare(activeClip)}
              className="flex items-center justify-center gap-2 rounded-xl border border-violet-300 bg-violet-50 px-5 py-3 text-xs font-bold tracking-wider text-violet-800 uppercase hover:bg-violet-100"
            >
              <Share2 className="h-4 w-4" />
              Share to Mobile App
            </button>
          </div>

          {statusMsg && (
            <p className="mt-3 rounded-xl border border-violet-200 bg-violet-50 px-3.5 py-2 text-xs text-violet-900">
              {statusMsg}
            </p>
          )}
        </section>

        <section className="glass-panel rounded-3xl p-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="font-display text-sm font-bold tracking-wider text-slate-900 uppercase">
              Instagram Reels Caption &amp; Hashtags
            </h3>
            <button
              type="button"
              onClick={() => void handleCopyCaption(activeClip)}
              className="flex items-center gap-1.5 rounded-xl border border-violet-200 bg-violet-50 px-3 py-1.5 text-xs font-bold text-violet-800 hover:bg-violet-100"
            >
              {copiedId === activeClip.id ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Copy className="h-3.5 w-3.5" />}
              {copiedId === activeClip.id ? 'Copied' : 'Copy Caption'}
            </button>
          </div>
          <pre className="mt-3 rounded-2xl border border-violet-100 bg-violet-50/40 p-4 font-sans text-xs leading-relaxed whitespace-pre-wrap text-slate-700">
            {buildReelCaption(activeClip, settings)}
          </pre>
        </section>
      </div>
    </div>
  )
}
