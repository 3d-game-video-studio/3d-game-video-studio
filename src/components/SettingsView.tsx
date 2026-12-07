import { Bookmark, Clock, RotateCcw, Sliders, Trash2, Type, Video, Volume2 } from 'lucide-react'
import { DEFAULT_SETTINGS } from '../data/games'
import type {
  AudioMode,
  SavedGamePreset,
  StudioSettings,
  TimelineSectionDurations,
  VideoQuality,
} from '../types/studio'

interface SettingsViewProps {
  settings: StudioSettings
  savedPresets: SavedGamePreset[]
  onUpdateSettings: (patch: Partial<StudioSettings>) => void
  onLoadPreset: (preset: SavedGamePreset) => void
  onDeletePreset: (id: string) => void
  onResetDefaults: () => void
}

export function SettingsView({
  settings,
  savedPresets,
  onUpdateSettings,
  onLoadPreset,
  onDeletePreset,
  onResetDefaults,
}: SettingsViewProps) {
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

  return (
    <div className="space-y-6">
      <section className="glass-panel flex flex-wrap items-center justify-between gap-4 rounded-3xl p-5 sm:p-6">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl border border-violet-200 bg-violet-50">
            <Sliders className="h-5 w-5 text-violet-600" />
          </div>
          <div>
            <h1 className="font-display text-xl font-bold text-slate-900 sm:text-2xl">
              Game &amp; Video Studio Settings
            </h1>
            <p className="text-xs text-slate-600">
              Configure 9:16 resolution, editable section timelines (45–60s), audio, text overlays &amp; saved configs.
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
                      ? 'border-violet-600 bg-violet-600 text-white'
                      : 'border-violet-200 bg-white text-slate-700'
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>
          </div>

          {/* Editable Video Section Durations */}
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

      {/* Saved Game Configurations Manager */}
      <section className="glass-panel rounded-3xl p-5 sm:p-6">
        <h2 className="font-display flex items-center gap-2 text-sm font-bold tracking-wider text-violet-800 uppercase">
          <Bookmark className="h-4 w-4 text-violet-600" />
          Saved Game Configurations ({savedPresets.length})
        </h2>
        {savedPresets.length === 0 ? (
          <p className="mt-2 text-xs text-slate-500">
            No saved presets yet. Configure any game in Create New Video and click &ldquo;Save Config&rdquo; to store it in IndexedDB.
          </p>
        ) : (
          <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {savedPresets.map((p) => (
              <div
                key={p.id}
                className="flex items-center justify-between rounded-2xl border border-violet-100 bg-violet-50/40 p-3"
              >
                <div>
                  <p className="text-xs font-bold text-slate-900">{p.name}</p>
                  <p className="text-[10px] text-slate-500">Saved {p.createdAtLabel}</p>
                </div>
                <div className="flex gap-1.5">
                  <button
                    type="button"
                    onClick={() => onLoadPreset(p)}
                    className="rounded-lg bg-violet-600 px-2.5 py-1 text-[11px] font-bold text-white hover:bg-violet-700"
                  >
                    Load
                  </button>
                  <button
                    type="button"
                    aria-label="Delete saved config"
                    onClick={() => onDeletePreset(p.id)}
                    className="rounded-lg border border-slate-200 bg-white p-1.5 text-rose-500 hover:bg-rose-50"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  )
}
