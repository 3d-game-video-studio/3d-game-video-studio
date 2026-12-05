import { ExternalLink, Gift, Send, Settings, ShieldCheck } from 'lucide-react'
import type { StudioSettings } from '../types/studio'

interface SundayLiveSectionProps {
  settings: StudioSettings
  onOpenSettings: () => void
}

export function SundayLiveSection({ settings, onOpenSettings }: SundayLiveSectionProps) {
  const isPlaceholder =
    !settings.telegramUrl || settings.telegramUrl.includes('your_official_channel')

  return (
    <div className="space-y-6">
      <div className="glass-panel relative overflow-hidden rounded-3xl p-6 sm:p-9">
        <div className="pointer-events-none absolute -top-24 -right-24 h-72 w-72 rounded-full bg-amber-300/20 blur-3xl" />

        <div className="inline-flex items-center gap-2 rounded-full border border-amber-300 bg-amber-50 px-3.5 py-1 text-xs font-bold tracking-widest text-amber-800 uppercase">
          <Gift className="h-4 w-4 text-amber-600" />
          Separate Weekly Event • Telegram Exclusive
        </div>

        <h1 className="font-display gold-text-gradient mt-4 text-3xl font-bold sm:text-4xl">
          {settings.sundayLiveTitle}
        </h1>

        <div className="mt-5 max-w-2xl whitespace-pre-line rounded-2xl border border-amber-200 bg-amber-50/60 p-5 text-base leading-relaxed text-stone-800">
          {settings.sundayLiveMessage}
        </div>

        <div className="mt-6 flex flex-wrap items-center gap-3">
          <a
            href={settings.telegramUrl || '#'}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-gold inline-flex items-center gap-2.5 rounded-xl px-6 py-3.5 text-sm uppercase"
          >
            <Send className="h-4 w-4" />
            Join Official Telegram Channel
            <ExternalLink className="h-4 w-4" />
          </a>

          <button
            type="button"
            onClick={onOpenSettings}
            className="inline-flex items-center gap-2 rounded-xl border border-stone-200 bg-stone-50 px-5 py-3.5 text-sm font-semibold text-stone-800 transition hover:bg-stone-100"
          >
            <Settings className="h-4 w-4 text-amber-700" />
            Edit Message &amp; Telegram Link
          </button>
        </div>

        <p className="mt-3 text-xs text-stone-600">
          Configured Telegram URL:{' '}
          <code className="rounded bg-stone-100 px-2 py-0.5 font-semibold text-amber-800">
            {settings.telegramUrl}
          </code>
          {isPlaceholder && (
            <span className="ml-2 font-medium text-amber-700">
              (Placeholder active — update in Settings before sharing publicly)
            </span>
          )}
        </p>
      </div>

      {/* Compliance & Separation Notice */}
      <div className="glass-panel rounded-3xl p-6">
        <div className="flex items-start gap-3">
          <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" />
          <div>
            <h2 className="text-base font-bold text-stone-900">
              Strict Separation Policy: Daily Reels vs. Sunday LIVE
            </h2>
            <ul className="mt-2 space-y-1.5 text-xs leading-relaxed text-stone-700">
              <li>
                • <strong>Daily Social Media Reels</strong> are strictly for entertainment only — no
                gifts, prizes, cash, or monetary rewards are offered or implied.
              </li>
              <li>
                • <strong>Daily Reel comments</strong> do not automatically qualify viewers for
                Sunday LIVE gifts.
              </li>
              <li>
                • The <strong>Sunday LIVE Gift Game</strong> is conducted separately every Sunday on
                your configured official Telegram channel.
              </li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  )
}
