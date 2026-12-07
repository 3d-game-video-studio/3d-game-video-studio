import { Clapperboard, Film, Gamepad2, PlaySquare, Sparkles } from 'lucide-react'
import { GAMES } from '../data/games'
import type { GameId, NavSection } from '../types/studio'
import { GamePreviewCard3D } from './GamePreviewCard3D'

interface DashboardProps {
  mode: 'home' | 'all-games'
  videoCount: number
  onOpenGame: (gameId: GameId) => void
  onNavigate: (section: NavSection) => void
}

export function Dashboard({ mode, videoCount, onOpenGame, onNavigate }: DashboardProps) {
  return (
    <div className="space-y-6">
      {mode === 'home' ? (
        <section className="glass-panel relative overflow-hidden rounded-3xl p-5 sm:p-7">
          <div className="pointer-events-none absolute -top-24 -right-24 h-64 w-64 rounded-full bg-amber-400/12 blur-3xl" />
          <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-center">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-400/40 bg-amber-500/12 px-3 py-1 text-[11px] font-bold tracking-widest text-amber-300 uppercase">
                <Sparkles className="h-3.5 w-3.5 text-amber-300" />
                Realistic 3D Game Video Studio
              </span>
              <h1 className="font-display gold-text-gradient mt-3 text-2xl font-bold sm:text-3xl">
                9:16 Instagram Reels 3D Challenge Generator
              </h1>
              <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-300">
                Operate 7 physically lit 3D challenge games, configure winning targets, tracks, speeds,
                and editable hook/question overlays, record 45–60s portrait Reels at 1080×1920 30 FPS,
                and export directly.
              </p>
            </div>
            <div className="flex flex-wrap gap-2.5">
              <button
                type="button"
                onClick={() => onNavigate('create-video')}
                className="btn-gold flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs tracking-wider uppercase"
              >
                <Clapperboard className="h-4 w-4" />
                Create New Video
              </button>
              <button
                type="button"
                onClick={() => onNavigate('video-preview')}
                className="flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-900/90 px-4 py-2.5 text-xs font-semibold text-slate-200 transition hover:border-amber-400/50 hover:text-amber-200"
              >
                <PlaySquare className="h-4 w-4 text-amber-300" />
                Video Preview
              </button>
              <button
                type="button"
                onClick={() => onNavigate('my-videos')}
                className="flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-900/90 px-4 py-2.5 text-xs font-semibold text-slate-200 transition hover:border-amber-400/50 hover:text-amber-200"
              >
                <Film className="h-4 w-4 text-cyan-300" />
                My Videos ({videoCount})
              </button>
            </div>
          </div>

          <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div className="rounded-2xl border border-slate-800 bg-slate-900/75 p-3.5">
              <p className="text-[11px] font-semibold tracking-wider text-slate-400 uppercase">
                3D Challenge Games
              </p>
              <p className="font-display mt-1 text-2xl font-bold text-amber-300">{GAMES.length}</p>
            </div>
            <div className="rounded-2xl border border-slate-800 bg-slate-900/75 p-3.5">
              <p className="text-[11px] font-semibold tracking-wider text-slate-400 uppercase">
                Reel Output Format
              </p>
              <p className="font-display mt-1 text-xl font-bold text-white">1080×1920 • 30fps</p>
            </div>
            <div className="rounded-2xl border border-slate-800 bg-slate-900/75 p-3.5">
              <p className="text-[11px] font-semibold tracking-wider text-slate-400 uppercase">
                Reel Duration Range
              </p>
              <p className="font-display mt-1 text-xl font-bold text-emerald-300">45s – 60s</p>
            </div>
            <div className="rounded-2xl border border-slate-800 bg-slate-900/75 p-3.5">
              <p className="text-[11px] font-semibold tracking-wider text-slate-400 uppercase">
                Session Recordings
              </p>
              <p className="font-display mt-1 text-2xl font-bold text-cyan-300">{videoCount}</p>
            </div>
          </div>
        </section>
      ) : (
        <section className="glass-panel rounded-3xl p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-amber-400/40 bg-amber-500/15">
                <Gamepad2 className="h-5 w-5 text-amber-300" />
              </div>
              <div>
                <h1 className="font-display text-xl font-bold text-white sm:text-2xl">
                  All 7 Realistic 3D Games
                </h1>
                <p className="text-xs text-slate-400">
                  Select any 3D simulation below to customize game rules, text overlays, and export 9:16 Reels.
                </p>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Individual 3D Preview Cards Grid */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {GAMES.map((game) => (
          <GamePreviewCard3D
            key={game.id}
            game={game}
            onOpen={() => onOpenGame(game.id)}
          />
        ))}
      </section>
    </div>
  )
}
