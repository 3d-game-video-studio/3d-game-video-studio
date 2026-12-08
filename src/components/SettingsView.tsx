import {
  Camera,
  Clock,
  KeyRound,
  Plus,
  RotateCcw,
  Sliders,
  Trash2,
  Type,
  Video,
  Volume2,
  Webhook,
} from 'lucide-react'
import { useState } from 'react'
import { DEFAULT_SETTINGS } from '../data/games'
import type {
  InstagramAccount,
  StudioSettings,
  TimelineSectionDurations,
  VideoQuality,
} from '../types/studio'

interface SettingsViewProps {
  settings: StudioSettings
  onUpdateSettings: (patch: Partial<StudioSettings>) => void
  onResetDefaults: () => void
}

export function SettingsView({
  settings,
  onUpdateSettings,
  onResetDefaults,
}: SettingsViewProps) {
  const [newHandle, setNewHandle] = useState('')
  const ov = settings.overlays
  const sec = settings.sectionDurations

  const updateSection = (key: keyof TimelineSectionDurations, val: number) => {
    const next = { ...sec, [key]: Math.max(2, val) }
    const total =
      next.openingSec +
      next.introSec +
      next.mainGameSec +
      next.thinkingSec +
      next.revealSec +
      next.outroSec
    onUpdateSettings({
      sectionDurations: next,
      videoDurationSec: total,
    })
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
    setNewHandle('')
  }

  return (
    <div className="space-y-6">
      <section className="glass-panel flex flex-wrap items-center justify-between gap-4 rounded-3xl p-5 sm:p-6">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl border border-violet-200 bg-violet-50">
            <Sliders className="h-5 w-5 text-violet-600" />
          </div>
          <div>
            <h1 className="font-display text-xl font-bold text-slate-900 sm:text-2xl">
              Game &amp; Studio Settings
            </h1>
            <p className="text-xs text-slate-600">
              Configure export quality, timeline durations, overlays, connected pages, webhook, and login access.
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={onResetDefaults}
          className="flex items-center gap-2 rounded-xl border border-violet-200 bg-white px-4 py-2 text-xs font-bold text-slate-700 hover:border-violet-400 hover:bg-violet-50"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          Reset All Defaults
        </button>
      </section>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <section className="glass-panel space-y-5 rounded-3xl p-5 sm:p-6">
          <h2 className="font-display flex items-center gap-2 text-sm font-bold tracking-wider text-violet-800 uppercase">
            <Video className="h-4 w-4 text-violet-600" />
            Export Quality &amp; Audio
          </h2>

          <div>
            <p className="mb-2 text-[11px] font-semibold text-slate-500 uppercase">Resolution Preset</p>
            <div className="grid grid-cols-3 gap-2">
              {(
                [
                  { id: '1080p', label: '1080×1920', note: 'Full HD Reels' },
                  { id: '720p', label: '720×1280', note: 'Fast Export' },
                  { id: '540p', label: '540×960', note: 'Lightweight' },
                ] as Array<{ id: VideoQuality; label: string; note: string }>
              ).map((q) => (
                <button
                  key={q.id}
                  type="button"
                  onClick={() => onUpdateSettings({ videoQuality: q.id })}
                  className={`rounded-xl border p-2.5 text-left transition ${
                    settings.videoQuality === q.id
                      ? 'border-violet-600 bg-violet-600 text-white'
                      : 'border-violet-200 bg-white text-slate-700'
                  }`}
                >
                  <p className="text-xs font-bold">{q.label}</p>
                  <p className="text-[10px] opacity-80">{q.note}</p>
                </button>
              ))}
            </div>
          </div>

          <div>
            <p className="mb-2 flex items-center gap-1.5 text-[11px] font-semibold text-slate-500 uppercase">
              <Volume2 className="h-3.5 w-3.5 text-violet-600" />
              Audio Track Mode
            </p>
            <div className="rounded-xl border border-violet-600 bg-violet-600 py-2 text-center text-xs font-bold text-white">
              Realistic SFX Only (Active)
            </div>
          </div>

          <div className="border-t border-violet-100 pt-4">
            <div className="mb-2 flex items-center justify-between">
              <p className="flex items-center gap-1.5 text-[11px] font-bold tracking-wider text-violet-800 uppercase">
                <Clock className="h-3.5 w-3.5 text-violet-600" />
                Editable Video Section Durations
              </p>
              <span className="text-xs font-bold text-violet-700">
                Total: {settings.videoDurationSec}s
              </span>
            </div>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              {[
                { key: 'openingSec', label: 'Opening (s)', min: 2, max: 10 },
                { key: 'introSec', label: 'Game Intro (s)', min: 2, max: 10 },
                { key: 'mainGameSec', label: 'Main Game (s)', min: 8, max: 35 },
                { key: 'thinkingSec', label: 'Thinking Time (s)', min: 3, max: 15 },
                { key: 'revealSec', label: 'Result Reveal (s)', min: 3, max: 12 },
                { key: 'outroSec', label: 'Outro (s)', min: 2, max: 10 },
              ].map((item) => (
                <div key={item.key} className="rounded-xl border border-violet-100 bg-violet-50/40 p-2.5">
                  <label className="block text-[10px] font-semibold text-slate-600">
                    {item.label}
                  </label>
                  <input
                    type="number"
                    min={item.min}
                    max={item.max}
                    value={sec[item.key as keyof TimelineSectionDurations]}
                    onChange={(e) =>
                      updateSection(item.key as keyof TimelineSectionDurations, Number(e.target.value))
                    }
                    className="mt-1 w-full rounded-lg border border-violet-200 bg-white px-2 py-1 text-xs font-bold text-slate-900"
                  />
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="glass-panel space-y-3 rounded-3xl p-5 sm:p-6">
          <h2 className="font-display flex items-center gap-2 text-sm font-bold tracking-wider text-violet-800 uppercase">
            <Type className="h-4 w-4 text-violet-600" />
            Default Reels Text Overlays
          </h2>
          {[
            { key: 'customTitle', label: 'Custom Overlay Title', placeholder: 'Optional override (else game title)' },
            { key: 'openingText', label: 'Opening Hook', placeholder: DEFAULT_SETTINGS.overlays.openingText },
            { key: 'introText', label: 'Game Intro Text', placeholder: DEFAULT_SETTINGS.overlays.introText },
            { key: 'challengeText', label: 'Challenge Prompt', placeholder: DEFAULT_SETTINGS.overlays.challengeText },
            { key: 'questionText', label: 'Question Overlay', placeholder: DEFAULT_SETTINGS.overlays.questionText },
            { key: 'answerPrefixText', label: 'Final Answer Prefix', placeholder: 'FINAL RESULT' },
            { key: 'engagementText', label: 'Engagement CTA', placeholder: DEFAULT_SETTINGS.overlays.engagementText },
            { key: 'endingText', label: 'Ending Message', placeholder: DEFAULT_SETTINGS.overlays.endingText },
          ].map((f) => (
            <div key={f.key}>
              <label className="mb-1 block text-[11px] font-semibold text-slate-600">
                {f.label}
              </label>
              <input
                type="text"
                value={ov[f.key as keyof typeof ov]}
                placeholder={f.placeholder}
                onChange={(e) =>
                  onUpdateSettings({
                    overlays: { ...ov, [f.key]: e.target.value },
                  })
                }
                className="w-full rounded-xl border border-violet-200 bg-white px-3 py-2 text-xs font-medium text-slate-900 outline-none focus:border-violet-600"
              />
            </div>
          ))}
        </section>
      </div>

      {/* Connected Accounts + Auto-Publish Webhook + Studio Login Credentials */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <section className="glass-panel space-y-4 rounded-3xl p-5 sm:p-6">
          <h2 className="font-display flex items-center gap-2 text-sm font-bold tracking-wider text-violet-800 uppercase">
            <Camera className="h-4 w-4 text-violet-600" />
            Connected Accounts &amp; Auto-Publish Webhook
          </h2>

          <div className="flex flex-wrap gap-2">
            {settings.instagramAccounts.map((acc) => (
              <div
                key={acc.id}
                className="flex items-center gap-2 rounded-xl border border-violet-200 bg-violet-50 px-3 py-1.5 text-xs font-bold text-violet-900"
              >
                <span>{acc.handle}</span>
                <button
                  type="button"
                  aria-label={`Remove ${acc.handle}`}
                  onClick={() =>
                    onUpdateSettings({
                      instagramAccounts: settings.instagramAccounts.filter((a) => a.id !== acc.id),
                    })
                  }
                  className="text-slate-400 hover:text-rose-600"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}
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
              Add Page
            </button>
          </div>

          <div className="border-t border-violet-100 pt-3">
            <label className="mb-1 flex items-center gap-1.5 text-[11px] font-semibold text-slate-600">
              <Webhook className="h-3.5 w-3.5 text-violet-600" />
              Auto-Publish Webhook URL (Meta Graph API / Make / Server)
            </label>
            <input
              type="url"
              placeholder="https://your-scheduler-server.com/api/publish-reel"
              value={settings.publishingWebhookUrl}
              onChange={(e) => onUpdateSettings({ publishingWebhookUrl: e.target.value })}
              className="w-full rounded-xl border border-violet-200 bg-white px-3 py-2 text-xs text-slate-900 outline-none focus:border-violet-600"
            />
          </div>
        </section>

        <section className="glass-panel space-y-4 rounded-3xl p-5 sm:p-6">
          <h2 className="font-display flex items-center gap-2 text-sm font-bold tracking-wider text-violet-800 uppercase">
            <KeyRound className="h-4 w-4 text-violet-600" />
            Studio Login Credentials
          </h2>
          <p className="text-xs text-slate-600">
            Update the username and password required when opening the studio link.
          </p>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-[11px] font-semibold text-slate-600">
                Username
              </label>
              <input
                type="text"
                value={settings.adminUsername}
                onChange={(e) => onUpdateSettings({ adminUsername: e.target.value })}
                className="w-full rounded-xl border border-violet-200 bg-white px-3 py-2 text-xs font-bold text-slate-900 outline-none focus:border-violet-600"
              />
            </div>
            <div>
              <label className="mb-1 block text-[11px] font-semibold text-slate-600">
                Password
              </label>
              <input
                type="text"
                value={settings.adminPassword}
                onChange={(e) => onUpdateSettings({ adminPassword: e.target.value })}
                className="w-full rounded-xl border border-violet-200 bg-white px-3 py-2 text-xs font-bold text-slate-900 outline-none focus:border-violet-600"
              />
            </div>
          </div>
        </section>
      </div>
    </div>
  )
}
