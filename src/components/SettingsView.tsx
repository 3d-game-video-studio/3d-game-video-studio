import { Check, RotateCcw, Shield, Trash2, Volume2 } from 'lucide-react'
import { useEffect, useState } from 'react'
import { DEFAULT_SETTINGS } from '../data/games'
import type { StudioSettings, VoiceLanguage } from '../types/studio'
import { audioEngine } from '../utils/audioEngine'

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
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([])
  const [savedNotice, setSavedNotice] = useState(false)

  useEffect(() => {
    const loadVoices = () => setVoices(audioEngine.getAvailableVoices())
    loadVoices()
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.onvoiceschanged = loadVoices
    }
    return () => {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.onvoiceschanged = null
      }
    }
  }, [])

  const updateScript = (
    phaseKey: 'intro' | 'countdown' | 'midPromo' | 'suspense' | 'reveal',
    lang: VoiceLanguage,
    value: string,
  ) => {
    onUpdateSettings({
      scripts: {
        ...settings.scripts,
        [phaseKey]: {
          ...settings.scripts[phaseKey],
          [lang]: value,
        },
      },
    })
  }

  const testVoice = () => {
    const sample = settings.scripts.intro[settings.language]
      .replace('{game}', '3D Number Roulette')
      .replace('{result}', '7')
    audioEngine.speak(sample, settings)
  }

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
            Configure voice languages, scripts, Web Audio levels, 9:16 video quality, Telegram LIVE
            details, and privacy cleanup.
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
        {/* Audio & Voice Settings */}
        <section className="glass-panel space-y-4 rounded-3xl p-5 sm:p-6">
          <h2 className="font-display text-lg font-bold text-amber-800">
            Voice, Sound Effects &amp; Music
          </h2>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-stone-700 uppercase">
                Default Language
              </label>
              <select
                value={settings.language}
                onChange={(e) => onUpdateSettings({ language: e.target.value as VoiceLanguage })}
                className="w-full rounded-xl border border-stone-300 bg-stone-50 px-3 py-2.5 text-sm text-stone-900 outline-none focus:border-amber-500"
              >
                <option value="en">English (en-IN / en-US)</option>
                <option value="hi">Hindi (हिन्दी)</option>
                <option value="mr">Marathi (मराठी)</option>
              </select>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-stone-700 uppercase">
                Browser TTS Voice
              </label>
              <select
                value={settings.selectedVoiceURI}
                onChange={(e) => onUpdateSettings({ selectedVoiceURI: e.target.value })}
                className="w-full rounded-xl border border-stone-300 bg-stone-50 px-3 py-2.5 text-sm text-stone-900 outline-none focus:border-amber-500"
              >
                <option value="">Auto-match language</option>
                {voices.map((v) => (
                  <option key={v.voiceURI} value={v.voiceURI}>
                    {v.name} ({v.lang})
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2.5">
            <button
              type="button"
              onClick={() => onUpdateSettings({ voiceEnabled: !settings.voiceEnabled })}
              className={`rounded-xl border py-2.5 text-xs font-bold transition ${
                settings.voiceEnabled
                  ? 'border-amber-400 bg-amber-100 text-amber-900'
                  : 'border-stone-200 bg-stone-50 text-stone-500'
              }`}
            >
              Voice: {settings.voiceEnabled ? 'ON' : 'OFF'}
            </button>
            <button
              type="button"
              onClick={() => onUpdateSettings({ sfxEnabled: !settings.sfxEnabled })}
              className={`rounded-xl border py-2.5 text-xs font-bold transition ${
                settings.sfxEnabled
                  ? 'border-amber-400 bg-amber-100 text-amber-900'
                  : 'border-stone-200 bg-stone-50 text-stone-500'
              }`}
            >
              SFX: {settings.sfxEnabled ? 'ON' : 'OFF'}
            </button>
            <button
              type="button"
              onClick={() => onUpdateSettings({ musicEnabled: !settings.musicEnabled })}
              className={`rounded-xl border py-2.5 text-xs font-bold transition ${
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

          <button
            type="button"
            onClick={testVoice}
            className="flex items-center gap-2 rounded-xl border border-amber-300 bg-amber-50 px-4 py-2 text-xs font-semibold text-amber-900 hover:bg-amber-100"
          >
            <Volume2 className="h-4 w-4" />
            Test Voice Script ({settings.language.toUpperCase()})
          </button>

          <p className="text-[11px] leading-relaxed text-stone-600">
            Note: Web Audio SFX &amp; background music are mixed directly into the recorded video
            track. Browser Speech Synthesis plays live on your speakers without requiring any exposed
            API keys.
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

        {/* Custom Voice Scripts */}
        <section className="glass-panel space-y-3 rounded-3xl p-5 sm:p-6">
          <h2 className="font-display text-lg font-bold text-amber-800">
            Voice-Over Scripts ({settings.language.toUpperCase()})
          </h2>
          <p className="text-[11px] text-stone-600">
            Placeholders supported: <code className="font-semibold text-amber-800">{'{game}'}</code> and{' '}
            <code className="font-semibold text-amber-800">{'{result}'}</code>.
          </p>

          {(
            [
              { key: 'intro', label: 'Intro (Choose Number / Color)' },
              { key: 'countdown', label: 'Countdown (3, 2, 1, Go!)' },
              { key: 'midPromo', label: 'Mid-Video Telegram Bio Promo' },
              { key: 'suspense', label: 'Suspense Slow-Motion' },
              { key: 'reveal', label: 'Final Result Reveal' },
            ] as const
          ).map(({ key, label }) => (
            <div key={key}>
              <label className="mb-1 block text-xs font-semibold text-stone-700 uppercase">
                {label}
              </label>
              <textarea
                rows={2}
                value={settings.scripts[key][settings.language]}
                onChange={(e) => updateScript(key, settings.language, e.target.value)}
                className="w-full rounded-xl border border-stone-300 bg-stone-50 p-3 text-xs text-stone-900 outline-none focus:border-amber-500 focus:bg-white"
              />
            </div>
          ))}
        </section>

        {/* Sunday LIVE, Ending Screen & Disclaimers */}
        <section className="glass-panel space-y-3.5 rounded-3xl p-5 sm:p-6">
          <h2 className="font-display text-lg font-bold text-amber-800">
            Sunday LIVE &amp; Daily Messaging
          </h2>

          <div>
            <label className="mb-1 block text-xs font-semibold text-stone-700 uppercase">
              Official Telegram Channel URL (Sunday LIVE)
            </label>
            <input
              type="url"
              value={settings.telegramUrl}
              onChange={(e) => onUpdateSettings({ telegramUrl: e.target.value })}
              placeholder={DEFAULT_SETTINGS.telegramUrl}
              className="w-full rounded-xl border border-stone-300 bg-stone-50 px-3 py-2 text-xs text-stone-900 outline-none focus:border-amber-500 focus:bg-white"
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

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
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

          <div>
            <label className="mb-1 block text-xs font-semibold text-stone-700 uppercase">
              Daily Entertainment Disclaimer
            </label>
            <textarea
              rows={2}
              value={settings.disclaimerText}
              onChange={(e) => onUpdateSettings({ disclaimerText: e.target.value })}
              className="w-full rounded-xl border border-stone-300 bg-stone-50 p-3 text-xs text-stone-900 outline-none focus:border-amber-500 focus:bg-white"
            />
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
