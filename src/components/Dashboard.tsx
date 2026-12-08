import { CalendarClock, PlaySquare, Sparkles } from 'lucide-react'
import { GAMES } from '../data/games'
import type { GameId, NavSection } from '../types/studio'
import { GamePreviewCard3D } from './GamePreviewCard3D'

interface DashboardProps {
  videoCount: number
  scheduledCount: number
  onOpenGame: (gameId: GameId) => void
  onNavigate: (section: NavSection) => void
}

export function Dashboard({
  videoCount,
  scheduledCount,
  onOpenGame,
  onNavigate,
}: DashboardProps) {
  return (
    <div className="space-y-6">
      <section className="glass-panel relative overflow-hidden rounded-3xl p-5 sm:p-7">
        <div className="pointer-events-none absolute -top-24 -right-24 h-64 w-64 rounded-full bg-violet-400/15 blur-3xl" />
        <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-center">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-violet-200 bg-violet-50 px-3 py-1 text-[11px] font-bold tracking-widest text-violet-700 uppercase">
              <Sparkles className="h-3.5 w-3.5 text-violet-600" />
              Realistic 3D Game Video Studio
            </span>
            <h1 className="font-display gold-text-gradient mt-3 text-2xl font-bold sm:text-3xl">
              9:16 Instagram Reels 3D Challenge Generator
            </h1>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-600">
              Select a game below to set Time &amp; Custom Pool targets, generate your 9:16 Reel, review
              inside Video Preview, and schedule posts with captions for your connected pages.
            </p>
          </div>
          <div className="flex flex-wrap gap-2.5">
            <button
              type="button"
              onClick={() => onNavigate('video-preview')}
              className="btn-gold flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs tracking-wider uppercase"
            >
              <PlaySquare className="h-4 w-4" />
              Video Preview ({videoCount})
            </button>
            <button
              type="button"
              onClick={() => onNavigate('scheduled')}
              className="flex items-center gap-2 rounded-xl border border-violet-200 bg-white px-4 py-2.5 text-xs font-semibold text-slate-800 shadow-xs transition hover:border-violet-400 hover:bg-violet-50"
            >
              <CalendarClock className="h-4 w-4 text-violet-600" />
              Scheduled ({scheduledCount})
            </button>
          </div>
        </div>
      </section>

      {/* 2 Games Grid */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2">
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
