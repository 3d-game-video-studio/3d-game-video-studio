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
        <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl border border-amber-400/40 bg-amber-500/15">
          <Film className="h-8 w-8 text-amber-300" />
        </div>
        <h2 className="font-display text-2xl font-bold text-white">No Recorded Reels Yet</h2>
        <p className="mt-2 max-w-md text-sm text-slate-400">
          Open any of the 7 3D games in <span className="font-semibold text-amber-300">Create New Video</span> and press{' '}
          <span className="font-semibold text-amber-200">Start &amp; Record</span> to capture a 9:16 (1080×1920) Instagram Reel.
        </p>
        <button
          type="button"
          onClick={onBrowseGames}
          className="btn-gold mt-6 rounded-xl px-6 py-3 text-xs tracking-wider uppercase"
        >
          Open All 7 Games
        </button>
      </div>
    )
  }

  if (mode === 'my-videos') {
    return (
      <div className="space-y-5">
        <div className="glass-panel flex flex-wrap items-center justify-between gap-3 rounded-3xl p-5">
          <div>
            <h1 className="font-display text-xl font-bold text-white sm:text-2xl">
              My Videos ({clips.length})
            </h1>
            <p className="text-xs text-slate-400">
              All 9:16 3D Challenge Reels generated during this studio session. Preview, export, or create variations anytime.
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
                  <div className="flex items-center justify-between text-[10px] font-bold tracking-wider uppercase">
                    <span className="rounded-full border border-amber-400/40 bg-amber-500/12 px-2.5 py-0.5 text-amber-300">
                      {clip.fileExtension.toUpperCase()} • {clip.width}×{clip.height}
                    </span>
                    <span className="text-slate-400">{clip.createdAtLabel}</span>
                  </div>
                  <h3 className="font-display mt-3 text-base font-bold text-white">
                    {clip.gameTitle}
                  </h3>
                  <p className="mt-1 text-xs text-amber-300">Outcome: {clip.resultLabel}</p>
                  <p className="mt-1 text-[11px] text-slate-400">
                    Duration: {clip.durationSec}s • {clip.fps} FPS • {mb} MB
                  </p>
                </div>

                <div className="mt-4 flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      onSelectClip(clip.id)
                      onNavigateMode('video-preview')
                    }}
                    className="flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-amber-400/45 bg-amber-500/15 py-2 text-xs font-bold text-amber-200 hover:bg-amber-500/25"
                  >
                    <PlaySquare className="h-3.5 w-3.5" />
                    Preview
                  </button>
                  <button
                    type="button"
                    onClick={() => downloadRecordedClip(clip)}
                    className="flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-emerald-400/45 bg-emerald-500/15 py-2 text-xs font-bold text-emerald-200 hover:bg-emerald-500/25"
                  >
                    <Download className="h-3.5 w-3.5" />
                    Export
                  </button>
                  <button
                    type="button"
                    aria-label="Delete video"
                    onClick={() => onDeleteClip(clip.id)}
                    className="rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-rose-300 hover:border-rose-500/50 hover:bg-rose-500/15"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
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
      {/* 9:16 Portrait Video Player */}
      <div className="glass-panel flex flex-col items-center rounded-3xl p-5 xl:col-span-5">
        <div className="mb-3 flex w-full items-center justify-between">
          <span className="flex items-center gap-2 text-xs font-bold tracking-wider text-amber-300 uppercase">
            <Clapperboard className="h-4 w-4" />
            9:16 Reel Preview Player
          </span>
          <span className="rounded-full border border-emerald-500/40 bg-emerald-500/15 px-2.5 py-0.5 text-[10px] font-bold text-emerald-200 uppercase">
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
          className="aspect-[9/16] w-full max-w-[330px] rounded-2xl border border-amber-400/40 bg-black object-contain shadow-2xl"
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
            className="flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-slate-700 bg-slate-900 py-2 text-xs font-bold text-slate-200 hover:border-amber-400/50"
          >
            <RotateCcw className="h-3.5 w-3.5 text-amber-300" />
            Replay
          </button>
          <button
            type="button"
            onClick={() => onRecordNew(activeClip.gameId)}
            className="flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-slate-700 bg-slate-900 py-2 text-xs font-bold text-slate-200 hover:border-amber-400/50"
          >
            Re-Edit Game
          </button>
        </div>
      </div>

      {/* Export Actions & Caption */}
      <div className="space-y-5 xl:col-span-7">
        <section className="glass-panel rounded-3xl p-6">
          <h2 className="font-display text-xl font-bold text-amber-200">
            {mode === 'export-videos' ? 'Export Video for Instagram Reels' : 'Video Output Specs'}
          </h2>
          <p className="mt-1 text-xs text-slate-400">
            Recorded cleanly at {activeClip.fps} FPS in {activeClip.width}×{activeClip.height} portrait aspect ratio.
          </p>

          <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div className="rounded-xl border border-slate-800 bg-slate-900/75 p-3">
              <p className="text-[10px] font-semibold text-slate-400 uppercase">Game</p>
              <p className="mt-1 truncate text-xs font-bold text-white">{activeClip.gameTitle}</p>
            </div>
            <div className="rounded-xl border border-slate-800 bg-slate-900/75 p-3">
              <p className="text-[10px] font-semibold text-slate-400 uppercase">Outcome</p>
              <p className="mt-1 truncate text-xs font-bold text-emerald-300">{activeClip.resultLabel}</p>
            </div>
            <div className="rounded-xl border border-slate-800 bg-slate-900/75 p-3">
              <p className="text-[10px] font-semibold text-slate-400 uppercase">Duration</p>
              <p className="mt-1 text-xs font-bold text-amber-300">{activeClip.durationSec}s @ {activeClip.fps}fps</p>
            </div>
            <div className="rounded-xl border border-slate-800 bg-slate-900/75 p-3">
              <p className="text-[10px] font-semibold text-slate-400 uppercase">File Size</p>
              <p className="mt-1 text-xs font-bold text-white">{sizeMB} MB ({activeClip.fileExtension.toUpperCase()})</p>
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
              className="flex items-center justify-center gap-2 rounded-xl border border-amber-400/50 bg-amber-500/15 px-5 py-3 text-xs font-bold tracking-wider text-amber-200 uppercase hover:bg-amber-500/25"
            >
              <Share2 className="h-4 w-4" />
              Share to Mobile App
            </button>
          </div>

          {statusMsg && (
            <p className="mt-3 rounded-xl border border-slate-800 bg-slate-950 px-3.5 py-2 text-xs text-amber-200">
              {statusMsg}
            </p>
          )}
        </section>

        <section className="glass-panel rounded-3xl p-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="font-display text-sm font-bold tracking-wider text-white uppercase">
              Instagram Reels Caption &amp; Hashtags
            </h3>
            <button
              type="button"
              onClick={() => void handleCopyCaption(activeClip)}
              className="flex items-center gap-1.5 rounded-xl border border-amber-400/45 bg-amber-500/15 px-3 py-1.5 text-xs font-bold text-amber-200 hover:bg-amber-500/25"
            >
              {copiedId === activeClip.id ? <Check className="h-3.5 w-3.5 text-emerald-300" /> : <Copy className="h-3.5 w-3.5" />}
              {copiedId === activeClip.id ? 'Copied' : 'Copy Caption'}
            </button>
          </div>
          <pre className="mt-3 rounded-2xl border border-slate-800 bg-slate-950 p-4 font-sans text-xs leading-relaxed whitespace-pre-wrap text-slate-300">
            {buildReelCaption(activeClip, settings)}
          </pre>
        </section>
      </div>
    </div>
  )
}
