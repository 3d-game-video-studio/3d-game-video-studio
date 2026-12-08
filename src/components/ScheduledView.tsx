import {
  AlertCircle,
  CalendarClock,
  Check,
  Clock,
  Copy,
  Download,
  Eye,
  Send,
  Trash2,
  X,
} from 'lucide-react'
import { useEffect, useState } from 'react'
import type { ScheduledPostItem } from '../types/studio'

interface ScheduledViewProps {
  posts: ScheduledPostItem[]
  webhookUrl: string
  onDeletePost: (id: string) => void
  onTriggerPostNow: (post: ScheduledPostItem) => Promise<void>
  onOpenSettings: () => void
  onOpenPreview: () => void
}

function formatCountdown(iso: string, nowMs: number): string {
  const diff = new Date(iso).getTime() - nowMs
  if (diff <= 0) return 'Due Now'
  const totalSec = Math.floor(diff / 1000)
  const hrs = Math.floor(totalSec / 3600)
  const mins = Math.floor((totalSec % 3600) / 60)
  const secs = totalSec % 60
  if (hrs > 0) return `in ${hrs}h ${mins}m`
  if (mins > 0) return `in ${mins}m ${secs}s`
  return `in ${secs}s`
}

export function ScheduledView({
  posts,
  webhookUrl,
  onDeletePost,
  onTriggerPostNow,
  onOpenSettings,
  onOpenPreview,
}: ScheduledViewProps) {
  const [nowMs, setNowMs] = useState(() => Date.now())
  const [viewingPost, setViewingPost] = useState<ScheduledPostItem | null>(null)
  const [copiedId, setCopiedId] = useState<string | null>(null)

  useEffect(() => {
    const id = window.setInterval(() => setNowMs(Date.now()), 1000)
    return () => window.clearInterval(id)
  }, [])

  const downloadScheduledVideo = (post: ScheduledPostItem) => {
    const a = document.createElement('a')
    a.href = post.objectUrl
    a.download = `${post.gameId}-${post.scheduledAtIso.slice(0, 10)}.${post.fileExtension}`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
  }

  return (
    <div className="space-y-5">
      <div className="glass-panel flex flex-wrap items-center justify-between gap-3 rounded-3xl p-5">
        <div>
          <h1 className="font-display text-xl font-bold text-slate-900 sm:text-2xl">
            Scheduled Posts ({posts.length})
          </h1>
          <p className="text-xs text-slate-600">
            Videos queued with target account(s), scheduled time, and caption.
          </p>
        </div>
        <button
          type="button"
          onClick={onOpenPreview}
          className="btn-gold rounded-xl px-4 py-2.5 text-xs tracking-wider uppercase"
        >
          Back to Video Preview
        </button>
      </div>

      {!webhookUrl.trim() && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-200 bg-amber-50/90 px-4 py-3 text-xs text-amber-950">
          <div className="flex items-start gap-2">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
            <span>
              <strong>Automation Endpoint Not Connected:</strong> When scheduled time arrives, auto-posting
              requires your Meta Graph API / Webhook URL in Game Settings; otherwise use{' '}
              <strong>Export &amp; Copy</strong> on each due post to publish cleanly via Meta Business Suite.
            </span>
          </div>
          <button
            type="button"
            onClick={onOpenSettings}
            className="rounded-lg border border-amber-300 bg-white px-3 py-1.5 font-bold text-amber-900 hover:bg-amber-100"
          >
            Configure in Settings
          </button>
        </div>
      )}

      {posts.length === 0 ? (
        <div className="glass-panel flex flex-col items-center justify-center rounded-3xl p-10 text-center">
          <div className="mb-3 flex h-14 w-14 items-center justify-center rounded-2xl border border-violet-200 bg-violet-50">
            <CalendarClock className="h-7 w-7 text-violet-600" />
          </div>
          <h2 className="font-display text-lg font-bold text-slate-900">No Scheduled Videos</h2>
          <p className="mt-1 max-w-md text-xs text-slate-600">
            Open Video Preview and press <strong>Share</strong> on any video to pick accounts, time
            (e.g. 6:00 PM), and caption to add it here.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {posts.map((post) => {
            const countdown = formatCountdown(post.scheduledAtIso, nowMs)
            return (
              <div key={post.id} className="glass-panel flex flex-col justify-between rounded-3xl p-4 sm:p-5">
                <div className="flex gap-4">
                  <div
                    onClick={() => setViewingPost(post)}
                    className="h-32 w-20 shrink-0 cursor-pointer overflow-hidden rounded-xl border border-violet-200 bg-slate-950"
                  >
                    {post.thumbnailDataUrl ? (
                      <img
                        src={post.thumbnailDataUrl}
                        alt={post.gameTitle}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <video src={post.objectUrl} muted className="h-full w-full object-cover" />
                    )}
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span
                        className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase ${
                          post.status === 'due-manual'
                            ? 'border border-amber-300 bg-amber-100 text-amber-900'
                            : 'border border-violet-200 bg-violet-50 text-violet-700'
                        }`}
                      >
                        <Clock className="h-3 w-3" />
                        {post.status === 'due-manual' ? 'Due — Ready to Post' : `Scheduled • ${countdown}`}
                      </span>
                      <span className="text-[11px] font-bold text-slate-700">{post.scheduledLabel}</span>
                    </div>

                    <h3 className="font-display mt-2 truncate text-base font-bold text-slate-900">
                      {post.gameTitle}
                    </h3>
                    <p className="text-xs font-semibold text-violet-700">{post.resultLabel}</p>

                    <div className="mt-2 flex flex-wrap gap-1">
                      {post.accounts.map((acc) => (
                        <span
                          key={acc}
                          className="rounded-md border border-violet-200 bg-violet-50 px-2 py-0.5 text-[10px] font-bold text-violet-800"
                        >
                          {acc}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="mt-3 rounded-2xl border border-violet-100 bg-violet-50/50 p-3">
                  <div className="mb-1 flex items-center justify-between">
                    <span className="text-[10px] font-bold tracking-wider text-slate-500 uppercase">
                      Scheduled Caption
                    </span>
                    <button
                      type="button"
                      onClick={async () => {
                        await navigator.clipboard.writeText(post.caption)
                        setCopiedId(post.id)
                        window.setTimeout(() => setCopiedId(null), 1600)
                      }}
                      className="flex items-center gap-1 text-[10px] font-bold text-violet-700"
                    >
                      {copiedId === post.id ? <Check className="h-3 w-3 text-emerald-600" /> : <Copy className="h-3 w-3" />}
                      {copiedId === post.id ? 'Copied' : 'Copy'}
                    </button>
                  </div>
                  <p className="line-clamp-3 text-[11px] leading-relaxed whitespace-pre-wrap text-slate-700">
                    {post.caption}
                  </p>
                </div>

                {post.statusNote && (
                  <p className="mt-2 rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-[11px] font-medium text-amber-900">
                    {post.statusNote}
                  </p>
                )}

                <div className="mt-3 flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => setViewingPost(post)}
                    className="flex items-center justify-center gap-1 rounded-xl border border-violet-200 bg-white px-3 py-2 text-xs font-bold text-violet-800 hover:bg-violet-50"
                  >
                    <Eye className="h-3.5 w-3.5" />
                    View
                  </button>
                  {webhookUrl.trim() ? (
                    <button
                      type="button"
                      onClick={() => void onTriggerPostNow(post)}
                      className="btn-gold flex flex-1 items-center justify-center gap-1.5 rounded-xl px-3 py-2 text-xs font-bold"
                    >
                      <Send className="h-3.5 w-3.5" />
                      Post via Webhook Now
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={async () => {
                        try {
                          await navigator.clipboard.writeText(post.caption)
                        } catch {
                          // Ignore
                        }
                        downloadScheduledVideo(post)
                      }}
                      className="flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs font-bold text-emerald-800 hover:bg-emerald-100"
                    >
                      <Download className="h-3.5 w-3.5" />
                      Export Video + Copy
                    </button>
                  )}
                  <button
                    type="button"
                    aria-label="Remove scheduled post"
                    onClick={() => onDeletePost(post.id)}
                    className="rounded-xl border border-rose-200 bg-white px-3 py-2 text-rose-600 hover:bg-rose-50"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            )
          })}
        </div>
      )}

      {viewingPost && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm">
          <div className="glass-panel flex max-h-[95vh] w-full max-w-md flex-col items-center rounded-3xl p-5">
            <div className="mb-3 flex w-full items-center justify-between">
              <div>
                <h3 className="font-display text-base font-bold text-slate-900">
                  {viewingPost.gameTitle}
                </h3>
                <p className="text-[11px] font-semibold text-violet-700">{viewingPost.scheduledLabel}</p>
              </div>
              <button
                type="button"
                aria-label="Close Video View"
                onClick={() => setViewingPost(null)}
                className="rounded-xl border border-slate-200 bg-white p-2 text-slate-600"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <video
              key={viewingPost.id}
              src={viewingPost.objectUrl}
              controls
              playsInline
              autoPlay
              className="aspect-[9/16] max-h-[65vh] w-full rounded-2xl border-2 border-violet-300 bg-black object-contain shadow-xl"
            />
          </div>
        </div>
      )}
    </div>
  )
}
