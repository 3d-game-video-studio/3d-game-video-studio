import {
  CalendarClock,
  Camera,
  Check,
  Copy,
  Download,
  ExternalLink,
  Plus,
  Send,
  Share2,
  Trash2,
  X,
} from 'lucide-react'
import { useState } from 'react'
import type {
  InstagramAccount,
  RecordedVideoAsset,
  ScheduledPostItem,
  StudioSettings,
} from '../types/studio'
import { buildReelCaption, downloadRecordedClip, shareClipDirectlyToApp } from '../utils/shareVideo'

interface ShareInstagramModalProps {
  clip: RecordedVideoAsset
  settings: StudioSettings
  onUpdateSettings: (patch: Partial<StudioSettings>) => void
  onSchedulePost: (post: ScheduledPostItem) => Promise<void>
  onClose: () => void
}

const DIRECT_PLATFORMS = [
  {
    id: 'meta-suite',
    label: 'Meta Business Suite',
    url: 'https://business.facebook.com/',
    badge: 'Best for Multi-Page',
  },
  {
    id: 'instagram',
    label: 'Instagram',
    url: 'https://www.instagram.com/',
    badge: 'Reels Upload',
  },
  {
    id: 'facebook',
    label: 'Facebook',
    url: 'https://www.facebook.com/',
    badge: 'Reels / Post',
  },
  {
    id: 'youtube',
    label: 'YouTube',
    url: 'https://studio.youtube.com/',
    badge: 'Shorts Upload',
  },
] as const

export function ShareInstagramModal({
  clip,
  settings,
  onUpdateSettings,
  onSchedulePost,
  onClose,
}: ShareInstagramModalProps) {
  const [selectedIds, setSelectedIds] = useState<string[]>(
    settings.instagramAccounts[0] ? [settings.instagramAccounts[0].id] : [],
  )
  const [newHandle, setNewHandle] = useState('')
  const [publishTime, setPublishTime] = useState('18:00')
  const [publishDate, setPublishDate] = useState(() => new Date().toISOString().slice(0, 10))
  const [caption, setCaption] = useState(() => buildReelCaption(clip, settings))
  const [isSaving, setIsSaving] = useState(false)
  const [errorMsg, setErrorMsg] = useState('')
  const [copied, setCopied] = useState(false)
  const [sharedPlatform, setSharedPlatform] = useState<{
    label: string
    url: string
  } | null>(null)
  const [nativeShareMsg, setNativeShareMsg] = useState('')

  const toggleAccount = (id: string) => {
    setSelectedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]))
  }

  const handleAddAccount = () => {
    const clean = newHandle.trim().replace(/^@*/, '')
    if (!clean) return
    const nextAcc: InstagramAccount = {
      id: `ig-${Date.now()}`,
      handle: `@${clean}`,
      displayName: clean,
    }
    onUpdateSettings({ instagramAccounts: [...settings.instagramAccounts, nextAcc] })
    setSelectedIds((prev) => [...prev, nextAcc.id])
    setNewHandle('')
  }

  const handleRemoveAccount = (id: string) => {
    onUpdateSettings({
      instagramAccounts: settings.instagramAccounts.filter((a) => a.id !== id),
    })
    setSelectedIds((prev) => prev.filter((x) => x !== id))
  }

  const handlePlatformClick = (platform: { label: string; url: string }) => {
    setNativeShareMsg('')
    // Fire clipboard copy without awaiting so download + window.open stay inside the synchronous click gesture.
    if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
      void navigator.clipboard.writeText(caption).catch(() => {})
    }
    downloadRecordedClip(clip)
    window.open(platform.url, '_blank', 'noopener,noreferrer')
    setSharedPlatform(platform)
  }

  const handleNativeShare = async () => {
    if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
      void navigator.clipboard.writeText(caption).catch(() => {})
    }
    const res = await shareClipDirectlyToApp(clip, settings)
    setNativeShareMsg(res.message)
  }

  const handleSchedule = async () => {
    if (selectedIds.length === 0) {
      setErrorMsg('Please select at least one connected account.')
      return
    }
    const chosenHandles = settings.instagramAccounts
      .filter((a) => selectedIds.includes(a.id))
      .map((a) => a.handle)

    const scheduledAtIso = `${publishDate}T${publishTime}:00`
    const scheduledLabel = `${publishDate} at ${publishTime}`

    setIsSaving(true)
    setErrorMsg('')
    try {
      const clonedBlob = clip.blob.slice(0, clip.blob.size, clip.blob.type)
      const post: ScheduledPostItem = {
        id: `sched-${Date.now()}`,
        clipId: clip.id,
        gameId: clip.gameId,
        gameTitle: clip.gameTitle,
        resultLabel: clip.resultLabel,
        thumbnailDataUrl: clip.thumbnailDataUrl,
        blob: clonedBlob,
        objectUrl: URL.createObjectURL(clonedBlob),
        mimeType: clip.mimeType,
        fileExtension: clip.fileExtension,
        durationSec: clip.durationSec,
        width: clip.width,
        height: clip.height,
        accounts: chosenHandles,
        scheduledAtIso,
        scheduledLabel,
        caption,
        status: 'scheduled',
      }
      await onSchedulePost(post)
      onClose()
    } catch {
      setErrorMsg('Could not schedule video. Please try again.')
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-sm">
      <div className="glass-panel max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-3xl p-5 sm:p-6">
        <div className="flex items-center justify-between gap-3 border-b border-violet-100 pb-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-violet-200 bg-violet-50">
              <Camera className="h-5 w-5 text-violet-600" />
            </div>
            <div>
              <h2 className="font-display text-lg font-bold text-slate-900">
                Share Video &amp; Schedule
              </h2>
              <p className="text-[11px] text-slate-500">
                {clip.gameTitle} • {clip.durationSec}s ({clip.width}×{clip.height} .{clip.fileExtension.toUpperCase()})
              </p>
            </div>
          </div>
          <button
            type="button"
            aria-label="Close Share dialog"
            onClick={onClose}
            className="rounded-xl border border-slate-200 bg-white p-2 text-slate-500 hover:bg-violet-50 hover:text-violet-700"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-4 space-y-5">
          {/* 1. Direct App Export + Auto Copy Caption & Hashtags */}
          <div className="rounded-2xl border border-violet-200 bg-violet-50/70 p-4">
            <p className="mb-1 flex items-center gap-1.5 text-[11px] font-bold tracking-wider text-violet-800 uppercase">
              <Share2 className="h-3.5 w-3.5 text-violet-600" />
              1. Share Directly to App (Auto Download + Copy Caption &amp; 5 Hashtags)
            </p>
            <p className="mb-3 text-[11px] text-slate-600">
              Click any app below to download your video, copy caption + 5 hashtags automatically, and open that app:
            </p>
            <div className="grid grid-cols-2 gap-2.5">
              {DIRECT_PLATFORMS.map((pf) => (
                <button
                  key={pf.id}
                  type="button"
                  onClick={() => handlePlatformClick(pf)}
                  className="flex flex-col items-start rounded-xl border border-violet-200 bg-white px-3.5 py-2.5 text-left transition hover:border-violet-600 hover:bg-violet-50"
                >
                  <span className="flex w-full items-center justify-between text-xs font-extrabold text-slate-900">
                    {pf.label}
                    <ExternalLink className="h-3.5 w-3.5 text-violet-600" />
                  </span>
                  <span className="mt-0.5 text-[10px] font-semibold text-violet-700">{pf.badge}</span>
                </button>
              ))}
            </div>

            <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => void handleNativeShare()}
                className="inline-flex items-center gap-1.5 rounded-lg border border-violet-200 bg-white px-3 py-1.5 text-[11px] font-bold text-violet-800 hover:bg-violet-100"
              >
                <Share2 className="h-3.5 w-3.5" />
                Share via Phone / OS Share Menu
              </button>
              {nativeShareMsg && (
                <span className="text-[11px] font-medium text-slate-600">{nativeShareMsg}</span>
              )}
            </div>

            {sharedPlatform && (
              <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-emerald-300 bg-emerald-50 px-3.5 py-2.5 text-xs text-emerald-950">
                <span className="flex items-center gap-1.5 font-semibold">
                  <Download className="h-4 w-4 shrink-0 text-emerald-700" />
                  Video downloaded &amp; caption + hashtags copied for {sharedPlatform.label}!
                </span>
                <a
                  href={sharedPlatform.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-3 py-1 text-[11px] font-bold text-white hover:bg-emerald-700"
                >
                  Open {sharedPlatform.label}
                  <ExternalLink className="h-3 w-3" />
                </a>
              </div>
            )}
          </div>

          {/* 2. Editable Caption & 5 Hashtags */}
          <div>
            <div className="mb-1.5 flex items-center justify-between">
              <p className="text-[11px] font-bold tracking-wider text-violet-700 uppercase">
                2. Caption &amp; Top 5 Hashtags
              </p>
              <button
                type="button"
                onClick={async () => {
                  await navigator.clipboard.writeText(caption)
                  setCopied(true)
                  window.setTimeout(() => setCopied(false), 1800)
                }}
                className="flex items-center gap-1 text-[11px] font-bold text-violet-700 hover:text-violet-900"
              >
                {copied ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Copy className="h-3.5 w-3.5" />}
                {copied ? 'Copied' : 'Copy Caption'}
              </button>
            </div>
            <textarea
              rows={5}
              value={caption}
              onChange={(e) => setCaption(e.target.value)}
              className="w-full rounded-xl border border-violet-200 bg-white p-3 text-xs leading-relaxed text-slate-800 outline-none focus:border-violet-600"
            />
          </div>

          {/* 3. Schedule to Queue */}
          <div className="space-y-3 border-t border-violet-100 pt-4">
            <p className="flex items-center gap-1.5 text-[11px] font-bold tracking-wider text-violet-700 uppercase">
              <CalendarClock className="h-3.5 w-3.5" />
              3. Or Add to Scheduled Queue
            </p>

            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {settings.instagramAccounts.map((acc) => {
                const selected = selectedIds.includes(acc.id)
                return (
                  <div
                    key={acc.id}
                    onClick={() => toggleAccount(acc.id)}
                    className={`flex cursor-pointer items-center justify-between rounded-xl border px-3 py-2 transition ${
                      selected
                        ? 'border-violet-600 bg-violet-50 text-violet-950'
                        : 'border-slate-200 bg-white text-slate-700'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <span
                        className={`flex h-4 w-4 items-center justify-center rounded border ${
                          selected
                            ? 'border-violet-600 bg-violet-600 text-white'
                            : 'border-slate-300'
                        }`}
                      >
                        {selected && <Check className="h-3 w-3" />}
                      </span>
                      <span className="text-xs font-bold">{acc.handle}</span>
                    </div>
                    <button
                      type="button"
                      aria-label={`Remove ${acc.handle}`}
                      onClick={(e) => {
                        e.stopPropagation()
                        handleRemoveAccount(acc.id)
                      }}
                      className="rounded p-1 text-slate-400 hover:text-rose-600"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                )
              })}
            </div>

            <div className="flex gap-2">
              <input
                type="text"
                placeholder="Add account handle (e.g. @youth_reels_3)"
                value={newHandle}
                onChange={(e) => setNewHandle(e.target.value)}
                className="flex-1 rounded-xl border border-violet-200 bg-white px-3 py-2 text-xs text-slate-900 outline-none focus:border-violet-600"
              />
              <button
                type="button"
                onClick={handleAddAccount}
                className="flex items-center gap-1 rounded-xl border border-violet-200 bg-violet-50 px-3 py-2 text-xs font-bold text-violet-800 hover:bg-violet-100"
              >
                <Plus className="h-3.5 w-3.5" />
                Add Account
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <input
                type="date"
                value={publishDate}
                onChange={(e) => setPublishDate(e.target.value)}
                className="rounded-xl border border-violet-200 bg-white px-3 py-2 text-xs font-semibold text-slate-900 outline-none focus:border-violet-600"
              />
              <input
                type="time"
                value={publishTime}
                onChange={(e) => setPublishTime(e.target.value)}
                className="rounded-xl border border-violet-200 bg-white px-3 py-2 text-xs font-semibold text-slate-900 outline-none focus:border-violet-600"
              />
            </div>

            {errorMsg && (
              <p className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-700">
                {errorMsg}
              </p>
            )}

            <button
              type="button"
              disabled={isSaving}
              onClick={() => void handleSchedule()}
              className="btn-gold flex w-full items-center justify-center gap-2 rounded-xl px-4 py-3 text-xs tracking-wider uppercase"
            >
              <Send className="h-4 w-4" />
              {isSaving ? 'Adding to Scheduled...' : `Schedule for ${publishTime} (${publishDate})`}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
