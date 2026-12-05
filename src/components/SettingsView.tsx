import { Check, ImagePlus, RotateCcw, Shield, Trash2 } from 'lucide-react'
import { useState, type ChangeEvent } from 'react'
import { DEFAULT_SETTINGS } from '../data/games'
import type { StudioSettings } from '../types/studio'

function readLogoAsDataUrl(file: File, onDone: (dataUrl: string) => void) {
  const reader = new FileReader()
  reader.onload = () => {
    const img = new Image()
    img.onload = () => {
      const maxDim = 540
      const ratio = Math.min(1, maxDim / Math.max(img.width, img.height))
      const canvas = document.createElement('canvas')
      canvas.width = Math.max(1, Math.round(img.width * ratio))
      canvas.height = Math.max(1, Math.round(img.height * ratio))
      const ctx = canvas.getContext('2d')
      if (ctx) {
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height)
        onDone(canvas.toDataURL('image/png'))
      }
    }
    if (typeof reader.result === 'string') {
      img.src = reader.result
    }
  }
  reader.readAsDataURL(file)
}

interface SettingsViewProps {
  settings: StudioSettings
  onUpdateSettings: (patch: Partial<StudioSettings>) => void
  onResetDefaults: () => void
  onClearTempData: () => void
}

export function SettingsView({
  settings,
  onUpdateSettings,
  onResetDefaults,
  onClearTempData,
}: SettingsViewProps) {
  const [savedNotice, setSavedNotice] = useState(false)

  const flashSaved = () => {
    setSavedNotice(true)
    window.setTimeout(() => setSavedNotice(false), 1800)
  }

  return (
    <div className="space-y-6">
      <div className="glass-panel flex flex-wrap items-center justify-between gap-4 rounded-3xl p-5 sm:p-6">
        <div>
          <h1 className="font-display gold-text-gradient text-2xl font-bold sm:text-3xl">
            Studio Settings
          </h1>
          <p className="mt-1 text-xs text-stone-600">
            Configure spinning sound effects, background music, 9:16 video quality &amp; duration,
            Telegram LIVE details, and privacy cleanup.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => {
              onResetDefaults()
              flashSaved()
            }}
            className="flex items-center gap-2 rounded-xl border border-stone-200 bg-stone-50 px-4 py-2 text-xs font-semibold text-stone-800 hover:bg-stone-100"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Restore Defaults
          </button>
          {savedNotice && (
            <span className="flex items-center gap-1 rounded-xl border border-emerald-300 bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-700">
              <Check className="h-3.5 w-3.5" />
              Updated
            </span>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Sound Effects & Background Music */}
        <section className="glass-panel space-y-4 rounded-3xl p-5 sm:p-6">
          <h2 className="font-display text-lg font-bold text-amber-800">
            Spinning Audio, SFX &amp; Background Music
          </h2>

          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => onUpdateSettings({ sfxEnabled: !settings.sfxEnabled })}
              className={`rounded-xl border py-3 text-xs font-bold transition ${
                settings.sfxEnabled
                  ? 'border-amber-400 bg-amber-100 text-amber-900'
                  : 'border-stone-200 bg-stone-50 text-stone-500'
              }`}
            >
              Spin &amp; SFX: {settings.sfxEnabled ? 'ON' : 'OFF'}
            </button>
            <button
              type="button"
              onClick={() => onUpdateSettings({ musicEnabled: !settings.musicEnabled })}
              className={`rounded-xl border py-3 text-xs font-bold transition ${
                settings.musicEnabled
                  ? 'border-amber-400 bg-amber-100 text-amber-900'
                  : 'border-stone-200 bg-stone-50 text-stone-500'
              }`}
            >
              Music: {settings.musicEnabled ? 'ON' : 'OFF'}
            </button>
          </div>

          <div>
            <div className="mb-1 flex justify-between text-xs text-stone-700">
              <span>Master Volume</span>
              <span className="font-bold text-amber-700">
                {Math.round(settings.masterVolume * 100)}%
              </span>
            </div>
            <input
              type="range"
              min={0}
              max={1}
              step={0.05}
              value={settings.masterVolume}
              onChange={(e) => onUpdateSettings({ masterVolume: Number(e.target.value) })}
              className="w-full accent-amber-600"
            />
          </div>

          <p className="rounded-xl border border-stone-200 bg-stone-50 p-3 text-[11px] leading-relaxed text-stone-600">
            Continuous spinning rotor sound, mechanical peg clicks, countdown tones (3-2-1-GO!),
            reveal fanfare, and optional background music are mixed directly into the recorded 9:16
            video audio track.
          </p>
        </section>

        {/* Video, Animation & Theme Settings */}
        <section className="glass-panel space-y-4 rounded-3xl p-5 sm:p-6">
          <h2 className="font-display text-lg font-bold text-amber-800">
            Video Creation &amp; Theme
          </h2>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-stone-700 uppercase">
                Video Quality (9:16)
              </label>
              <select
                value={settings.videoQuality}
                onChange={(e) =>
                  onUpdateSettings({ videoQuality: e.target.value as StudioSettings['videoQuality'] })
                }
                className="w-full rounded-xl border border-stone-300 bg-stone-50 px-3 py-2.5 text-sm text-stone-900 outline-none focus:border-amber-500"
              >
                <option value="1080p">Full HD (1080 × 1920)</option>
                <option value="720p">Standard HD (720 × 1280)</option>
                <option value="540p">Mobile Fast (540 × 960)</option>
              </select>
            </div>

            <div>
              <label
                htmlFor="settings-duration"
                className="mb-1.5 block text-xs font-semibold text-stone-700 uppercase"
              >
                Video Duration Target (10–120s)
              </label>
              <div className="flex items-center gap-2">
                <input
                  id="settings-duration"
                  type="number"
                  min={10}
                  max={120}
                  step={1}
                  value={settings.videoDurationSec}
                  onChange={(e) => {
                    const val = Number(e.target.value)
                    if (!Number.isNaN(val)) {
                      onUpdateSettings({
                        videoDurationSec: Math.max(10, Math.min(120, Math.round(val))),
                      })
                    }
                  }}
                  className="w-full rounded-xl border border-stone-300 bg-stone-50 px-3 py-2.5 text-sm font-bold text-stone-900 outline-none focus:border-amber-500"
                />
                <span className="text-xs font-semibold text-stone-600">sec</span>
              </div>
              <div className="mt-1.5 flex flex-wrap gap-1">
                {[30, 40, 45, 50, 60].map((sec) => (
                  <button
                    key={sec}
                    type="button"
                    onClick={() => onUpdateSettings({ videoDurationSec: sec })}
                    className={`rounded-md border px-2 py-0.5 text-[11px] font-semibold ${
                      settings.videoDurationSec === sec
                        ? 'border-amber-500 bg-amber-100 text-amber-900'
                        : 'border-stone-200 bg-stone-50 text-stone-600'
                    }`}
                  >
                    {sec}s
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-stone-700 uppercase">
                Default Video Format
              </label>
              <select
                value={settings.preferredFormat}
                onChange={(e) =>
                  onUpdateSettings({
                    preferredFormat: e.target.value as StudioSettings['preferredFormat'],
                  })
                }
                className="w-full rounded-xl border border-stone-300 bg-stone-50 px-3 py-2.5 text-sm text-stone-900 outline-none focus:border-amber-500"
              >
                <option value="auto-mp4">MP4 Preferred (Fallback WebM)</option>
                <option value="webm">WebM (VP9 / VP8)</option>
              </select>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-stone-700 uppercase">
                Studio Theme
              </label>
              <select
                value={settings.theme}
                onChange={(e) =>
                  onUpdateSettings({ theme: e.target.value as StudioSettings['theme'] })
                }
                className="w-full rounded-xl border border-stone-300 bg-stone-50 px-3 py-2.5 text-sm text-stone-900 outline-none focus:border-amber-500"
              >
                <option value="obsidian-gold">Crisp White &amp; Warm Gold</option>
                <option value="midnight-velvet">Warm White &amp; Rose Tint</option>
                <option value="royal-emerald">Solar Amber Glow</option>
              </select>
            </div>
          </div>

          <div>
            <div className="mb-1 flex justify-between text-xs text-stone-700">
              <span>Preview Animation Speed (Non-Recording Play)</span>
              <span className="font-bold text-amber-700">{settings.animationSpeed.toFixed(1)}×</span>
            </div>
            <input
              type="range"
              min={0.5}
              max={3}
              step={0.25}
              value={settings.animationSpeed}
              onChange={(e) => onUpdateSettings({ animationSpeed: Number(e.target.value) })}
              className="w-full accent-amber-600"
            />
          </div>
        </section>

        {/* Video Top Logo, Bottom Caption & Disclaimers */}
        <section className="glass-panel space-y-3.5 rounded-3xl p-5 sm:p-6 lg:col-span-2">
          <h2 className="font-display text-lg font-bold text-amber-800">
            Video Logo, Bottom Caption, Sunday LIVE &amp; Disclaimers
          </h2>

          {/* Top Logo Uploader */}
          <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-amber-200 bg-amber-50/50 p-4">
            <div className="flex items-center gap-3">
              {settings.logoDataUrl ? (
                <img
                  src={settings.logoDataUrl}
                  alt="Video Top Logo"
                  className="h-14 w-auto max-w-[160px] rounded-xl border border-amber-300 bg-[#2c110a] p-1.5 object-contain"
                />
              ) : (
                <div className="flex h-14 w-14 items-center justify-center rounded-xl border border-dashed border-amber-400 bg-white text-amber-600">
                  <ImagePlus className="h-6 w-6" />
                </div>
              )}
              <div>
                <p className="text-xs font-bold text-stone-900 uppercase">
                  Top Video Logo (Replaces Header Text)
                </p>
                <p className="mt-0.5 text-[11px] text-stone-600">
                  Upload your PNG/JPG logo to display cleanly above the 3D game box in recorded Reels.
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <label className="btn-gold cursor-pointer rounded-xl px-4 py-2 text-xs uppercase">
                {settings.logoDataUrl ? 'Change Logo' : 'Upload Logo'}
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e: ChangeEvent<HTMLInputElement>) => {
                    const file = e.target.files?.[0]
                    if (file) {
                      readLogoAsDataUrl(file, (url) => {
                        onUpdateSettings({ logoDataUrl: url })
                        flashSaved()
                      })
                    }
                  }}
                />
              </label>
              {settings.logoDataUrl && (
                <button
                  type="button"
                  onClick={() => onUpdateSettings({ logoDataUrl: '' })}
                  className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-700 hover:bg-rose-100"
                >
                  Remove
                </button>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-stone-700 uppercase">
                Bottom Video Caption (Shown Below Game Box)
              </label>
              <textarea
                rows={2}
                value={settings.videoBottomCaption}
                onChange={(e) => onUpdateSettings({ videoBottomCaption: e.target.value })}
                className="w-full rounded-xl border border-stone-300 bg-stone-50 p-3 text-xs text-stone-900 outline-none focus:border-amber-500 focus:bg-white"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-stone-700 uppercase">
                Mid-Video Telegram Bio Promo Text (On-Screen Banner)
              </label>
              <textarea
                rows={2}
                value={settings.midPromoBannerText}
                onChange={(e) => onUpdateSettings({ midPromoBannerText: e.target.value })}
                className="w-full rounded-xl border border-stone-300 bg-stone-50 p-3 text-xs text-stone-900 outline-none focus:border-amber-500 focus:bg-white"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-stone-700 uppercase">
                Official Telegram Channel URL (Sunday LIVE)
              </label>
              <input
                type="url"
                value={settings.telegramUrl}
                onChange={(e) => onUpdateSettings({ telegramUrl: e.target.value })}
                placeholder={DEFAULT_SETTINGS.telegramUrl}
                className="w-full rounded-xl border border-stone-300 bg-stone-50 px-3 py-2.5 text-xs text-stone-900 outline-none focus:border-amber-500 focus:bg-white"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-stone-700 uppercase">
                Sunday LIVE Promotion Message
              </label>
              <textarea
                rows={3}
                value={settings.sundayLiveMessage}
                onChange={(e) => onUpdateSettings({ sundayLiveMessage: e.target.value })}
                className="w-full rounded-xl border border-stone-300 bg-stone-50 p-3 text-xs text-stone-900 outline-none focus:border-amber-500 focus:bg-white"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-stone-700 uppercase">
                Daily Entertainment Disclaimer
              </label>
              <textarea
                rows={3}
                value={settings.disclaimerText}
                onChange={(e) => onUpdateSettings({ disclaimerText: e.target.value })}
                className="w-full rounded-xl border border-stone-300 bg-stone-50 p-3 text-xs text-stone-900 outline-none focus:border-amber-500 focus:bg-white"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-stone-700 uppercase">
                Video Ending Headline
              </label>
              <input
                type="text"
                value={settings.endingHeadline}
                onChange={(e) => onUpdateSettings({ endingHeadline: e.target.value })}
                className="w-full rounded-xl border border-stone-300 bg-stone-50 px-3 py-2 text-xs text-stone-900 outline-none focus:border-amber-500 focus:bg-white"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-stone-700 uppercase">
                Ending Subheadline
              </label>
              <input
                type="text"
                value={settings.endingSubheadline}
                onChange={(e) => onUpdateSettings({ endingSubheadline: e.target.value })}
                className="w-full rounded-xl border border-stone-300 bg-stone-50 px-3 py-2 text-xs text-stone-900 outline-none focus:border-amber-500 focus:bg-white"
              />
            </div>
          </div>
        </section>
      </div>

      {/* Privacy & Data Cleanup */}
      <section className="glass-panel flex flex-col justify-between gap-4 rounded-3xl p-5 sm:flex-row sm:items-center sm:p-6">
        <div className="flex items-start gap-3">
          <Shield className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" />
          <div>
            <h3 className="text-sm font-bold text-stone-900">
              Privacy &amp; Temporary Memory Management
            </h3>
            <p className="mt-0.5 text-xs text-stone-600">
              No game history, saved results, user accounts, or analytics are stored. Clear any
              temporary video buffers and object URLs immediately.
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => {
            onClearTempData()
            flashSaved()
          }}
          className="flex shrink-0 items-center justify-center gap-2 rounded-xl border border-rose-300 bg-rose-50 px-4 py-2.5 text-xs font-bold text-rose-700 hover:bg-rose-100"
        >
          <Trash2 className="h-4 w-4" />
          Clear Temporary Data
        </button>
      </section>
    </div>
  )
}
