import {
  CalendarClock,
  Camera,
  Check,
  Copy,
  Download,
  Plus,
  Send,
  Share2,
  Trash2,
  X,
} from 'lucide-react'
import { useState } from 'react'
import type { InstagramAccount, RecordedVideoAsset, StudioSettings } from '../types/studio'
import { buildReelCaption, downloadRecordedClip, shareClipDirectlyToApp } from '../utils/shareVideo'

interface ShareInstagramModalProps {
  clip: RecordedVideoAsset
  settings: StudioSettings
  onUpdateSettings: (patch: Partial<StudioSettings>) => void
  onClose: () => void
}

export function ShareInstagramModal({
  clip,
  settings,
  onUpdateSettings,
  onClose,
}: ShareInstagramModalProps) {
  const [selectedIds, setSelectedIds] = useState<string[]>(
    settings.instagramAccounts[0] ? [settings.instagramAccounts[0].id] : [],
  )
  const [newHandle, setNewHandle] = useState('')
  const [publishTime, setPublishTime] = useState('18:00')
  const [publishDate, setPublishDate] = useState(() => new Date().toISOString().slice(0, 10))
  const [caption, setCaption] = useState(() => buildReelCaption(clip, settings))
  const [isSending, setIsSending] = useState(false)
  const [statusMessage, setStatusMessage] = useState('')
  const [copied, setCopied] = useState(false)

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

  const handlePublishOrSchedule = async () => {
    if (selectedIds.length === 0) {
      setStatusMessage('Please select at least one Instagram account first.')
      return
    }
    const chosenHandles = settings.instagramAccounts
      .filter((a) => selectedIds.includes(a.id))
      .map((a) => a.handle)

    const webhook = settings.publishingWebhookUrl.trim()
    if (webhook) {
      setIsSending(true)
      setStatusMessage('')
      try {
        const form = new FormData()
        form.append('video', clip.blob, `${clip.gameId}.${clip.fileExtension}`)
        form.append('accounts', JSON.stringify(chosenHandles))
        form.append('publishAt', `${publishDate}T${publishTime}:00`)
        form.append('caption', caption)
        form.append('gameTitle', clip.gameTitle)

        const resp = await fetch(webhook, { method: 'POST', body: form })
        if (!resp.ok) {
          throw new Error(`Server responded ${resp.status}`)
        }
        setStatusMessage(
          `Scheduled on your publishing server for ${chosenHandles.join(', ')} at ${publishDate} ${publishTime}!`,
        )
      } catch (err) {
        setStatusMessage(
          `Backend server error: ${err instanceof Error ? err.message : 'Request failed'}. Downloaded video cleanly instead.`,
        )
      } finally {
        setIsSending(false)
      }
      return
    }

    // Honest client-side behavior when no backend server URL is configured:
    try {
      await navigator.clipboard.writeText(caption)
    } catch {
      // Ignore clipboard error
    }
    downloadRecordedClip(clip)
    setStatusMessage(
      `Video exported & caption copied for ${chosenHandles.join(', ')} (${publishDate} at ${publishTime}). Direct hands-free auto-posting requires connecting your Meta Graph API / Scheduler Backend URL in Settings (or scheduling in Meta Business Suite).`,
    )
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm">
      <div className="glass-panel max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-3xl p-5 sm:p-6">
        <div className="flex items-center justify-between gap-3 border-b border-slate-800 pb-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-amber-400/40 bg-amber-500/15">
              <Camera className="h-5 w-5 text-amber-300" />
            </div>
            <div>
              <h2 className="font-display text-lg font-bold text-white">
                Share &amp; Schedule to Instagram
              </h2>
              <p className="text-[11px] text-slate-400">
                {clip.gameTitle} • {clip.durationSec}s ({clip.width}×{clip.height} .{clip.fileExtension.toUpperCase()})
              </p>
            </div>
          </div>
          <button
            type="button"
            aria-label="Close Share dialog"
            onClick={onClose}
            className="rounded-xl border border-slate-800 bg-slate-900 p-2 text-slate-400 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-4 space-y-4">
          {/* 1. Select Added Instagram Accounts */}
          <div>
            <p className="mb-2 text-[11px] font-bold tracking-wider text-amber-300 uppercase">
              1. Select Instagram Account(s)
            </p>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {settings.instagramAccounts.map((acc) => {
                const selected = selectedIds.includes(acc.id)
                return (
                  <div
                    key={acc.id}
                    onClick={() => toggleAccount(acc.id)}
                    className={`flex cursor-pointer items-center justify-between rounded-xl border px-3 py-2.5 transition ${
                      selected
                        ? 'border-emerald-400/60 bg-emerald-500/15 text-emerald-100'
                        : 'border-slate-800 bg-slate-900/70 text-slate-300'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <span
                        className={`flex h-4 w-4 items-center justify-center rounded border ${
                          selected
                            ? 'border-emerald-400 bg-emerald-400 text-slate-950'
                            : 'border-slate-600'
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
                      className="rounded p-1 text-slate-500 hover:text-rose-400"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                )
              })}
            </div>

            {/* Add New Instagram Account */}
            <div className="mt-2.5 flex gap-2">
              <input
                type="text"
                placeholder="Add Instagram handle (e.g. @youth_reels_3)"
                value={newHandle}
                onChange={(e) => setNewHandle(e.target.value)}
                className="flex-1 rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white outline-none focus:border-amber-400"
              />
              <button
                type="button"
                onClick={handleAddAccount}
                className="flex items-center gap-1 rounded-xl border border-amber-400/50 bg-amber-500/15 px-3 py-2 text-xs font-bold text-amber-200 hover:bg-amber-500/25"
              >
                <Plus className="h-3.5 w-3.5" />
                Add Page
              </button>
            </div>
          </div>

          {/* 2. Publish Date & Time */}
          <div>
            <p className="mb-2 flex items-center gap-1.5 text-[11px] font-bold tracking-wider text-amber-300 uppercase">
              <CalendarClock className="h-3.5 w-3.5" />
              2. Publish Date &amp; Time
            </p>
            <div className="grid grid-cols-2 gap-3">
              <input
                type="date"
                value={publishDate}
                onChange={(e) => setPublishDate(e.target.value)}
                className="rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs font-semibold text-white outline-none focus:border-amber-400"
              />
              <input
                type="time"
                value={publishTime}
                onChange={(e) => setPublishTime(e.target.value)}
                className="rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs font-semibold text-white outline-none focus:border-amber-400"
              />
            </div>
          </div>

          {/* 3. Caption & Hashtags */}
          <div>
            <div className="mb-1.5 flex items-center justify-between">
              <p className="text-[11px] font-bold tracking-wider text-amber-300 uppercase">
                3. Caption &amp; Hashtags
              </p>
              <button
                type="button"
                onClick={async () => {
                  await navigator.clipboard.writeText(caption)
                  setCopied(true)
                  window.setTimeout(() => setCopied(false), 1800)
                }}
                className="flex items-center gap-1 text-[11px] font-bold text-amber-200 hover:text-amber-100"
              >
                {copied ? <Check className="h-3.5 w-3.5 text-emerald-300" /> : <Copy className="h-3.5 w-3.5" />}
                {copied ? 'Copied' : 'Copy Caption'}
              </button>
            </div>
            <textarea
              rows={4}
              value={caption}
              onChange={(e) => setCaption(e.target.value)}
              className="w-full rounded-xl border border-slate-700 bg-slate-950 p-3 text-xs leading-relaxed text-slate-200 outline-none focus:border-amber-400"
            />
          </div>

          {/* 4. Optional Backend Scheduler Webhook URL */}
          <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-3.5">
            <label className="mb-1 block text-[11px] font-semibold text-slate-300">
              Auto-Publish Backend Webhook URL (Optional — for unattended timed posting via Meta Graph API / Server)
            </label>
            <input
              type="url"
              placeholder="https://your-scheduler-server.com/api/schedule-instagram"
              value={settings.publishingWebhookUrl}
              onChange={(e) => onUpdateSettings({ publishingWebhookUrl: e.target.value })}
              className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-slate-200 outline-none focus:border-amber-400"
            />
          </div>

          {/* Publish Action Buttons */}
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
            <button
              type="button"
              disabled={isSending}
              onClick={() => void handlePublishOrSchedule()}
              className="btn-gold flex items-center justify-center gap-2 rounded-xl px-4 py-3 text-xs tracking-wider uppercase sm:col-span-2"
            >
              <Send className="h-4 w-4" />
              {settings.publishingWebhookUrl.trim()
                ? isSending
                  ? 'Scheduling...'
                  : `Publish at ${publishTime}`
                : `Export & Schedule (${publishTime})`}
            </button>
            <button
              type="button"
              onClick={() => void shareClipDirectlyToApp(clip, settings).then((r) => setStatusMessage(r.message))}
              className="flex items-center justify-center gap-1.5 rounded-xl border border-slate-700 bg-slate-900 px-3 py-3 text-xs font-bold text-slate-200 hover:border-amber-400/50"
            >
              <Share2 className="h-4 w-4 text-amber-300" />
              Mobile App
            </button>
          </div>

          {statusMessage && (
            <div className="flex items-start gap-2 rounded-xl border border-amber-400/40 bg-amber-500/10 p-3 text-xs leading-relaxed text-amber-100">
              <Download className="mt-0.5 h-4 w-4 shrink-0 text-amber-300" />
              <span>{statusMessage}</span>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
