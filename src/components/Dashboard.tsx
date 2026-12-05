import { motion } from 'framer-motion'
import {
  Clapperboard,
  Dice5,
  Disc3,
  Gift,
  Hash,
  Palette,
  Play,
  Sparkles,
  Trophy,
} from 'lucide-react'
import { CATEGORY_META, GAMES } from '../data/games'
import type { GameCategory, GameDefinition, GameId, NavSection } from '../types/studio'

interface DashboardProps {
  activeCategory: 'all' | GameCategory
  onSelectCategory: (cat: 'all' | GameCategory) => void
  onOpenGame: (gameId: GameId) => void
  onNavigate: (section: NavSection) => void
}

// Vibrant gradient card palettes inspired by modern colorful game portals on a crisp white canvas
const CARD_GRADIENTS = [
  'from-[#0f4c5c] via-[#1b6b7d] to-[#0a2e38]', // Ocean Teal
  'from-[#581c4f] via-[#832161] to-[#3b0f35]', // Berry Plum
  'from-[#0d4d44] via-[#14746f] to-[#082f2a]', // Emerald Teal
  'from-[#6b4410] via-[#a16207] to-[#422a06]', // Warm Amber Gold
  'from-[#1e3a5f] via-[#2b5876] to-[#112238]', // Deep Sapphire
  'from-[#7c2d12] via-[#b45309] to-[#431407]', // Copper Bronze
  'from-[#14532d] via-[#15803d] to-[#0a2e18]', // Forest Green
  'from-[#4c1d95] via-[#6d28d9] to-[#2e1065]', // Royal Violet
  'from-[#881337] via-[#be123c] to-[#4c0519]', // Crimson Rose
  'from-[#78350f] via-[#d97706] to-[#451a03]', // Sunburst Gold
]

function GamePreviewBadge({ game }: { game: GameDefinition }) {
  const iconClass = 'h-9 w-9 text-amber-200 drop-shadow-[0_4px_12px_rgba(0,0,0,0.45)]'
  const gradient = CARD_GRADIENTS[(game.number - 1) % CARD_GRADIENTS.length]

  const getIcon = () => {
    switch (game.category) {
      case 'wheel':
        return <Disc3 className={`${iconClass} animate-[spin_14s_linear_infinite]`} />
      case 'color':
        return <Palette className={iconClass} />
      case 'cup':
        return <Trophy className={iconClass} />
      case 'dice':
        return <Dice5 className={iconClass} />
      case 'number':
        return <Hash className={iconClass} />
      case 'lottery':
        return <Sparkles className={iconClass} />
    }
  }

  return (
    <div
      className={`relative flex h-32 w-full items-center justify-center overflow-hidden rounded-2xl bg-gradient-to-br ${gradient} shadow-inner`}
    >
      <div className="pointer-events-none absolute h-24 w-24 rounded-full border border-white/25" />
      <div className="pointer-events-none absolute h-16 w-16 rounded-full border border-dashed border-amber-200/45" />
      <div className="relative z-10 flex flex-col items-center gap-1.5">
        {getIcon()}
        <span className="rounded-full border border-white/20 bg-black/35 px-2.5 py-0.5 text-[10px] font-bold tracking-widest text-white uppercase backdrop-blur-xs">
          3D Scene #{game.number}
        </span>
      </div>
    </div>
  )
}

export function Dashboard({
  activeCategory,
  onSelectCategory,
  onOpenGame,
  onNavigate,
}: DashboardProps) {
  const visibleGames =
    activeCategory === 'all'
      ? GAMES
      : GAMES.filter((g) => g.category === activeCategory)

  return (
    <div className="space-y-6">
      {/* Hero Studio Banner */}
      <section className="glass-panel relative overflow-hidden rounded-3xl p-5 sm:p-7">
        <div className="pointer-events-none absolute -top-24 -right-24 h-64 w-64 rounded-full bg-amber-300/20 blur-3xl" />
        <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-center">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-300 bg-amber-50 px-3 py-1 text-[11px] font-bold tracking-widest text-amber-800 uppercase">
              <Sparkles className="h-3.5 w-3.5 text-amber-600" />
              Daily 9:16 Entertainment Reel Studio
            </span>
            <h1 className="font-display gold-text-gradient mt-3 text-2xl font-bold sm:text-3xl">
              Personal 3D Game &amp; Video Dashboard
            </h1>
            <p className="mt-2 max-w-2xl text-sm text-stone-600">
              Select any of the {GAMES.length} realistic 3D games, lock your predetermined
              entertainment result before starting, record a customizable 9:16 vertical Reel with
              realistic spinning sound effects and music, and share directly on mobile apps.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => onNavigate('video-studio')}
              className="flex items-center gap-2 rounded-xl border border-amber-300 bg-amber-50 px-4 py-2.5 text-sm font-semibold text-amber-900 transition hover:bg-amber-100"
            >
              <Clapperboard className="h-4 w-4 text-amber-700" />
              Video Studio
            </button>
            <button
              type="button"
              onClick={() => onNavigate('sunday-live')}
              className="flex items-center gap-2 rounded-xl border border-stone-200 bg-stone-50 px-4 py-2.5 text-sm font-semibold text-stone-800 transition hover:border-amber-300 hover:bg-amber-50/50"
            >
              <Gift className="h-4 w-4 text-amber-600" />
              Sunday LIVE (Telegram)
            </button>
          </div>
        </div>

        {/* Summary KPI Strip */}
        <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div className="rounded-2xl border border-stone-200 bg-stone-50/80 p-3.5">
            <p className="text-[11px] font-semibold tracking-wider text-stone-500 uppercase">
              Total 3D Games
            </p>
            <p className="font-display mt-1 text-2xl font-bold text-amber-700">{GAMES.length}</p>
          </div>
          <div className="rounded-2xl border border-stone-200 bg-stone-50/80 p-3.5">
            <p className="text-[11px] font-semibold tracking-wider text-stone-500 uppercase">
              Reel Target Format
            </p>
            <p className="font-display mt-1 text-2xl font-bold text-stone-900">9:16 HD</p>
          </div>
          <div className="rounded-2xl border border-stone-200 bg-stone-50/80 p-3.5">
            <p className="text-[11px] font-semibold tracking-wider text-stone-500 uppercase">
              Audio Track
            </p>
            <p className="font-display mt-1 text-xl font-bold text-stone-900">Spin SFX + Music</p>
          </div>
          <div className="rounded-2xl border border-stone-200 bg-stone-50/80 p-3.5">
            <p className="text-[11px] font-semibold tracking-wider text-stone-500 uppercase">
              Result Mode
            </p>
            <p className="mt-1 text-sm font-bold text-emerald-700">Owner Predetermined</p>
          </div>
        </div>
      </section>

      {/* Category Filter Pills */}
      <div className="flex flex-wrap gap-2">
        {CATEGORY_META.map((cat) => {
          const active = activeCategory === cat.id
          return (
            <button
              key={cat.id}
              type="button"
              onClick={() => onSelectCategory(cat.id)}
              className={`rounded-full px-4 py-2 text-xs font-semibold transition ${
                active
                  ? 'btn-gold'
                  : 'border border-stone-200 bg-white text-stone-700 shadow-xs hover:border-amber-400 hover:text-amber-800'
              }`}
            >
              {cat.label}
            </button>
          )
        })}
      </div>

      {/* 3D Game Cards Grid */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {visibleGames.map((game, index) => (
          <motion.article
            key={game.id}
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: index * 0.03 }}
            className="glass-panel glass-panel-hover flex flex-col justify-between rounded-3xl p-4"
          >
            <div>
              <GamePreviewBadge game={game} />
              <div className="mt-4 flex items-center justify-between gap-2">
                <span className="rounded-full border border-amber-200 bg-amber-50 px-2.5 py-0.5 text-[10px] font-bold tracking-wider text-amber-800 uppercase">
                  {game.categoryLabel}
                </span>
                <span className="text-[11px] font-medium text-stone-500">
                  {game.options.length} Options
                </span>
              </div>
              <h3 className="font-display mt-2.5 text-lg font-bold text-stone-900">
                {game.title}
              </h3>
              <p className="mt-1.5 text-xs leading-relaxed text-stone-600">
                {game.description}
              </p>
            </div>

            <button
              type="button"
              onClick={() => onOpenGame(game.id)}
              className="btn-gold mt-4 flex w-full items-center justify-center gap-2 rounded-xl py-2.5 text-xs tracking-wider uppercase"
            >
              <Play className="h-3.5 w-3.5 fill-current" />
              Open Game
            </button>
          </motion.article>
        ))}
      </div>
    </div>
  )
}
