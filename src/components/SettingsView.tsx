import { RotateCcw, Sliders, Type, Video, Volume2 } from 'lucide-react'
import { DEFAULT_SETTINGS } from '../data/games'
import type { AudioMode, StudioSettings, VideoQuality } from '../types/studio'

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
  const ov = settings.overlays

  return (
    <div className="space-y-6">
      <section className="glass-panel flex flex-wrap items-center justify-between gap-4 rounded-3xl p-5 sm:p-6">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl border border-amber-400/40 bg-amber-500/15">
            <Sliders className="h-5 w-5 text-amber-300" />
          </div>
          <div>
            <h1 className="font-display text-xl font-bold text-white sm:text-2xl">
              Game &amp; Video Studio Settings
            </h1>
            <p className="text-xs text-slate-400">
              Configure default 9:16 resolution, duration presets, audio synthesis, and Reels text overlays.
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={onResetDefaults}
          className="flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-900 px-4 py-2 text-xs font-bold text-slate-200 hover:border-amber-400/50 hover:text-amber-200"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          Reset All Defaults
        </button>
      </section>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Video & Audio Preferences */}
        <section className="glass-panel space-y-5 rounded-3xl p-5 sm:p-6">
          <h2 className="font-display flex items-center gap-2 text-sm font-bold tracking-wider text-amber-300 uppercase">
            <Video className="h-4 w-4" />
            Export Quality &amp; Duration
          </h2>

          <div>
            <p className="mb-2 text-[11px] font-semibold text-slate-400 uppercase">Resolution Preset</p>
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
                      ? 'border-amber-400 bg-amber-400/18 text-amber-200'
                      : 'border-slate-800 bg-slate-900 text-slate-300'
                  }`}
                >
                  <p className="text-xs font-bold">{q.label}</p>
                  <p className="text-[10px] opacity-75">{q.note}</p>
                </button>
              ))}
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between text-xs font-semibold text-slate-300">
              <span>Default Reel Duration</span>
              <span className="text-amber-300">{settings.videoDurationSec}s @ 30 FPS</span>
            </div>
            <div className="mt-2 grid grid-cols-4 gap-2">
              {[45, 50, 55, 60].map((sec) => (
                <button
                  key={sec}
                  type="button"
                  onClick={() => onUpdateSettings({ videoDurationSec: sec })}
                  className={`rounded-xl border py-2 text-xs font-bold ${
                    settings.videoDurationSec === sec
                      ? 'border-amber-400 bg-amber-400/20 text-amber-200'
                      : 'border-slate-800 bg-slate-900 text-slate-300'
                  }`}
                >
                  {sec}s
                </button>
              ))}
            </div>
          </div>

          <div>
            <p className="mb-2 flex items-center gap-1.5 text-[11px] font-semibold text-slate-400 uppercase">
              <Volume2 className="h-3.5 w-3.5 text-amber-300" />
              Audio Track Mode
            </p>
            <div className="grid grid-cols-3 gap-2">
              {(
                [
                  { id: 'sfx-only', label: 'SFX Only' },
                  { id: 'music-and-sfx', label: 'Music + SFX' },
                  { id: 'muted', label: 'Muted' },
                ] as Array<{ id: AudioMode; label: string }>
              ).map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() =>
                    onUpdateSettings({
                      audioMode: m.id,
                      sfxEnabled: m.id !== 'muted',
                      musicEnabled: m.id === 'music-and-sfx',
                    })
                  }
                  className={`rounded-xl border py-2 text-xs font-bold ${
                    settings.audioMode === m.id
                      ? 'border-amber-400 bg-amber-400/20 text-amber-200'
                      : 'border-slate-800 bg-slate-900 text-slate-300'
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* Editable Video Text Templates */}
        <section className="glass-panel space-y-3 rounded-3xl p-5 sm:p-6">
          <h2 className="font-display flex items-center gap-2 text-sm font-bold tracking-wider text-amber-300 uppercase">
            <Type className="h-4 w-4" />
            Default Reels Text Overlays
          </h2>
          {[
            { key: 'customTitle', label: 'Custom Overlay Title', placeholder: 'Optional override (else game title)' },
            { key: 'openingText', label: 'Opening Hook', placeholder: DEFAULT_SETTINGS.overlays.openingText },
            { key: 'challengeText', label: 'Challenge Prompt', placeholder: DEFAULT_SETTINGS.overlays.challengeText },
            { key: 'questionText', label: 'Question Overlay', placeholder: DEFAULT_SETTINGS.overlays.questionText },
            { key: 'engagementText', label: 'Engagement CTA', placeholder: DEFAULT_SETTINGS.overlays.engagementText },
            { key: 'endingText', label: 'Ending Message', placeholder: DEFAULT_SETTINGS.overlays.endingText },
          ].map((f) => (
            <div key={f.key}>
              <label className="mb-1 block text-[11px] font-semibold text-slate-400">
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
                className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs font-medium text-white outline-none focus:border-amber-400"
              />
            </div>
          ))}
        </section>
      </div>
    </div>
  )
}
