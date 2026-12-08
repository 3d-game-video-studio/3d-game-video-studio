import { Download, Eye, Film, Share2, Trash2, X } from 'lucide-react'
import { useState } from 'react'
import type { RecordedVideoAsset, ScheduledPostItem, StudioSettings } from '../types/studio'
import { downloadRecordedClip } from '../utils/shareVideo'
import { ShareInstagramModal } from './ShareInstagramModal'

interface VideoStudioViewProps {
  clips: RecordedVideoAsset[]
  settings: StudioSettings
  onUpdateSettings: (patch: Partial<StudioSettings>) => void
  onDeleteClip: (clipId: string) => void
  onSchedulePost: (post: ScheduledPostItem) => Promise<void>
  onBrowseGames: () => void
}

export function VideoStudioView({
  clips,
  settings,
  onUpdateSettings,
  onDeleteClip,
  onSchedulePost,
  onBrowseGames,
}: VideoStudioViewProps) {
  const [viewingClip, setViewingClip] = useState<RecordedVideoAsset | null>(null)
  const [sharingClip, setSharingClip] = useState<RecordedVideoAsset | null>(null)

  if (clips.length === 0) {
    return (
      <div className="glass-panel flex flex-col items-center justify-center rounded-3xl p-8 text-center sm:p-14">
        <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl border border-violet-200 bg-violet-50">
          <Film className="h-8 w-8 text-violet-600" />
        </div>
        <h2 className="font-display text-2xl font-bold text-slate-900">No Videos Created Yet</h2>
        <p className="mt-2 max-w-md text-sm text-slate-600">
          Go to Home, select a game, and click{' '}
          <span className="font-semibold text-violet-700">Start &amp; Create Video</span>. Once complete,
          your video will open automatically right here!
        </p>
        <button
          type="button"
          onClick={onBrowseGames}
          className="btn-gold mt-6 rounded-xl px-6 py-3 text-xs tracking-wider uppercase"
        >
          Go to Home Games
        </button>
      </div>
    )
  }

  return (
    <div className="space-y-5">
      <div className="glass-panel flex flex-wrap items-center justify-between gap-3 rounded-3xl p-5">
        <div>
          <h1 className="font-display text-xl font-bold text-slate-900 sm:text-2xl">
            Video Preview ({clips.length})
          </h1>
          <p className="text-xs text-slate-600">
            Watch generated videos with View, schedule posts with Share, or remove with Delete.
          </p>
        </div>
        <button
          type="button"
          onClick={onBrowseGames}
          className="btn-gold rounded-xl px-4 py-2.5 text-xs tracking-wider uppercase"
        >
          Create Another Video
        </button>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
        {clips.map((clip) => {
          const mb = (clip.sizeBytes / (1024 * 1024)).toFixed(2)
          return (
            <div key={clip.id} className="glass-panel flex flex-col justify-between rounded-3xl p-4">
              <div>
                <div
                  onClick={() => setViewingClip(clip)}
                  className="mb-3 cursor-pointer overflow-hidden rounded-2xl border border-violet-100 bg-slate-950"
                >
                  {clip.thumbnailDataUrl ? (
                    <img
                      src={clip.thumbnailDataUrl}
                      alt={clip.gameTitle}
                      className="h-52 w-full object-cover"
                    />
                  ) : (
                    <video
                      src={clip.objectUrl}
                      muted
                      playsInline
                      className="h-52 w-full object-cover"
                    />
                  )}
                </div>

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

              <div className="mt-4 grid grid-cols-3 gap-2">
                <button
                  type="button"
                  onClick={() => setViewingClip(clip)}
                  className="flex items-center justify-center gap-1 rounded-xl border border-violet-200 bg-violet-50 py-2 text-xs font-bold text-violet-800 hover:bg-violet-100"
                >
                  <Eye className="h-3.5 w-3.5" />
                  View
                </button>
                <button
                  type="button"
                  onClick={() => setSharingClip(clip)}
                  className="btn-gold flex items-center justify-center gap-1 rounded-xl py-2 text-xs font-bold"
                >
                  <Share2 className="h-3.5 w-3.5" />
                  Share
                </button>
                <button
                  type="button"
                  onClick={() => onDeleteClip(clip.id)}
                  className="flex items-center justify-center gap-1 rounded-xl border border-rose-200 bg-white py-2 text-xs font-bold text-rose-600 hover:bg-rose-50"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Delete
                </button>
              </div>
            </div>
          )
        })}
      </div>

      {/* View Video Modal */}
      {viewingClip && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm">
          <div className="glass-panel flex max-h-[95vh] w-full max-w-md flex-col items-center rounded-3xl p-5">
            <div className="mb-3 flex w-full items-center justify-between">
              <div>
                <h3 className="font-display text-base font-bold text-slate-900">
                  {viewingClip.gameTitle}
                </h3>
                <p className="text-[11px] font-semibold text-violet-700">{viewingClip.resultLabel}</p>
              </div>
              <button
                type="button"
                aria-label="Close Video View"
                onClick={() => setViewingClip(null)}
                className="rounded-xl border border-slate-200 bg-white p-2 text-slate-600 hover:bg-violet-50"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <video
              key={viewingClip.id}
              src={viewingClip.objectUrl}
              controls
              playsInline
              autoPlay
              className="aspect-[9/16] max-h-[65vh] w-full rounded-2xl border-2 border-violet-300 bg-black object-contain shadow-xl"
            />

            <div className="mt-4 flex w-full gap-2">
              <button
                type="button"
                onClick={() => downloadRecordedClip(viewingClip)}
                className="flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-emerald-200 bg-emerald-50 py-2.5 text-xs font-bold text-emerald-800 hover:bg-emerald-100"
              >
                <Download className="h-4 w-4" />
                Download .{viewingClip.fileExtension.toUpperCase()}
              </button>
              <button
                type="button"
                onClick={() => {
                  const target = viewingClip
                  setViewingClip(null)
                  setSharingClip(target)
                }}
                className="btn-gold flex flex-1 items-center justify-center gap-1.5 rounded-xl py-2.5 text-xs font-bold"
              >
                <Share2 className="h-4 w-4" />
                Share
              </button>
            </div>
          </div>
        </div>
      )}

      {sharingClip && (
        <ShareInstagramModal
          clip={sharingClip}
          settings={settings}
          onUpdateSettings={onUpdateSettings}
          onSchedulePost={onSchedulePost}
          onClose={() => setSharingClip(null)}
        />
      )}
    </div>
  )
}
