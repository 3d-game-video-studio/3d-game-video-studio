import type { GameDefinition } from '../types/studio'

function Game3DIllustration({ game }: { game: GameDefinition }) {
  switch (game.id) {
    case 'cup-ball-challenge':
      return (
        <div className="flex items-end justify-center gap-3 pb-1">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="relative flex flex-col items-center">
              <div
                className={`h-11 w-8 rounded-t-md border border-amber-300/70 bg-gradient-to-b from-red-500 via-red-700 to-red-950 shadow-[0_10px_18px_rgba(0,0,0,0.6)] ${
                  i === 1 ? '-translate-y-2' : ''
                }`}
                style={{ clipPath: 'polygon(18% 0%, 82% 0%, 100% 100%, 0% 100%)' }}
              />
              {i === 1 && (
                <div className="mt-0.5 h-3 w-3 rounded-full bg-gradient-to-br from-amber-200 to-amber-600 shadow-[0_0_10px_#fbbf24]" />
              )}
            </div>
          ))}
        </div>
      )
    case 'lucky-number-wheel':
      return (
        <div className="relative flex items-center justify-center">
          <div className="h-20 w-20 animate-[spin_12s_linear_infinite] rounded-full border-4 border-amber-300 bg-[conic-gradient(#b91c1c_0_18deg,#1d4ed8_18deg_36deg,#047857_36deg_54deg,#d97706_54deg_72deg,#6d28d9_72deg_90deg,#b91c1c_90deg_108deg,#1d4ed8_108deg_126deg,#047857_126deg_144deg,#d97706_144deg_162deg,#6d28d9_162deg_180deg,#b91c1c_180deg_198deg,#1d4ed8_198deg_216deg,#047857_216deg_234deg,#d97706_234deg_252deg,#6d28d9_252deg_270deg,#b91c1c_270deg_288deg,#1d4ed8_288deg_306deg,#047857_306deg_324deg,#d97706_324deg_342deg,#6d28d9_342deg_360deg)] shadow-[0_10px_24px_rgba(0,0,0,0.65)]">
            <div className="absolute inset-0 m-auto h-5 w-5 rounded-full border border-amber-200 bg-slate-900" />
          </div>
          <div className="absolute -top-1.5 h-4 w-3 bg-amber-300 shadow" style={{ clipPath: 'polygon(0 0, 100% 0, 50% 100%)' }} />
        </div>
      )
    case 'rolling-ball-race':
      return (
        <div className="relative flex w-44 flex-col gap-1.5 [transform:perspective(220px)_rotateX(34deg)]">
          <div className="flex items-center justify-between rounded-lg border border-amber-400/40 bg-slate-900/90 px-3 py-2 shadow-inner">
            {['bg-red-500', 'bg-blue-500', 'bg-emerald-500', 'bg-amber-400', 'bg-violet-500', 'bg-cyan-400'].map(
              (c, idx) => (
                <div
                  key={idx}
                  className={`h-4 w-4 rounded-full ${c} shadow-[0_4px_10px_rgba(0,0,0,0.65)]`}
                  style={{ transform: `translateY(${(idx % 3) * 3 - 3}px)` }}
                />
              ),
            )}
          </div>
          <div className="h-2 w-full rounded bg-[repeating-linear-gradient(90deg,#f8fafc_0_8px,#0f172a_8px_16px)] opacity-85" />
        </div>
      )
    case 'lucky-ball-machine':
      return (
        <div className="relative flex flex-col items-center">
          <div className="relative flex h-20 w-20 items-center justify-center rounded-full border-2 border-cyan-200/50 bg-gradient-to-br from-white/15 via-cyan-400/10 to-slate-950/60 shadow-[inset_0_0_20px_rgba(125,211,252,0.25),0_12px_24px_rgba(0,0,0,0.6)]">
            <div className="absolute top-3 left-4 h-5 w-5 rounded-full bg-red-500 text-center text-[9px] leading-5 font-black text-white shadow">
              7
            </div>
            <div className="absolute right-4 bottom-4 h-5 w-5 rounded-full bg-emerald-500 text-center text-[9px] leading-5 font-black text-white shadow">
              12
            </div>
            <div className="h-6 w-6 rounded-full border border-amber-300 bg-amber-400 text-center text-[10px] leading-6 font-black text-slate-950 shadow-[0_0_14px_#fbbf24]">
              9
            </div>
          </div>
        </div>
      )
    case 'color-selector':
      return (
        <div className="relative flex items-center justify-center">
          <div className="h-20 w-20 rounded-full border-4 border-amber-300 bg-[conic-gradient(#dc2626_0_45deg,#2563eb_45deg_90deg,#059669_90deg_135deg,#d97706_135deg_180deg,#7c3aed_180deg_225deg,#0891b2_225deg_270deg,#e11d48_270deg_315deg,#eab308_315deg_360deg)] shadow-[0_10px_24px_rgba(0,0,0,0.6)]">
            <div className="absolute inset-0 m-auto h-6 w-6 rounded-full border-2 border-amber-200 bg-slate-950" />
          </div>
        </div>
      )
    case 'follow-the-ball':
      return (
        <div className="flex items-end justify-center gap-3 pb-1">
          {[0, 1, 2, 3].map((i) => (
            <div
              key={i}
              className="relative flex h-12 w-8 items-end justify-center rounded-t-md border border-cyan-200/70 bg-gradient-to-b from-cyan-300/25 to-cyan-500/10 shadow-[0_8px_18px_rgba(0,0,0,0.5)] backdrop-blur-xs"
              style={{ clipPath: 'polygon(16% 0%, 84% 0%, 100% 100%, 0% 100%)' }}
            >
              {i === 2 && (
                <div className="mb-1 h-4 w-4 rounded-full bg-amber-400 shadow-[0_0_12px_#fbbf24]" />
              )}
            </div>
          ))}
        </div>
      )
    case 'memory-challenge':
      return (
        <div className="grid grid-cols-4 gap-1.5 [transform:perspective(220px)_rotateX(16deg)]">
          {['bg-rose-500', 'bg-blue-500', 'bg-emerald-500', 'bg-slate-800', 'bg-amber-500', 'bg-violet-500', 'bg-cyan-500', 'bg-slate-800'].map(
            (cls, i) => (
              <div
                key={i}
                className={`flex h-7 w-7 items-center justify-center rounded-md border border-amber-300/50 text-[10px] font-black text-white shadow ${cls}`}
              >
                {cls.includes('slate') ? '?' : i + 1}
              </div>
            ),
          )}
        </div>
      )
  }
}

interface GamePreviewCard3DProps {
  game: GameDefinition
  onOpen: () => void
}

export function GamePreviewCard3D({ game, onOpen }: GamePreviewCard3DProps) {
  return (
    <article
      onClick={onOpen}
      className="glass-panel glass-panel-hover group flex cursor-pointer flex-col justify-between rounded-3xl p-4"
    >
      <div>
        {/* 3D Scene Stage Thumbnail */}
        <div
          className="relative flex h-36 w-full items-center justify-center overflow-hidden rounded-2xl border border-white/10 shadow-inner"
          style={{
            background: `radial-gradient(circle at 50% 42%, ${game.stageBgCenter}, ${game.stageBgEdge})`,
          }}
        >
          <Game3DIllustration game={game} />
          <div className="absolute top-2.5 left-2.5 rounded-full border border-white/15 bg-black/50 px-2.5 py-0.5 text-[10px] font-bold tracking-widest text-amber-200 uppercase backdrop-blur-xs">
            Game {game.number}
          </div>
          <div className="absolute top-2.5 right-2.5 rounded-full border border-white/10 bg-black/45 px-2 py-0.5 text-[10px] font-semibold text-slate-200">
            {game.badge}
          </div>
        </div>

        <h3 className="font-display mt-3.5 text-base font-bold text-white transition group-hover:text-amber-300">
          {game.title}
        </h3>
        <p className="mt-0.5 text-[11px] font-semibold text-amber-400/90">{game.subtitle}</p>
        <p className="mt-2 line-clamp-3 text-xs leading-relaxed text-slate-400">
          {game.description}
        </p>
      </div>

      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation()
          onOpen()
        }}
        className="btn-gold mt-4 flex w-full items-center justify-center gap-2 rounded-xl py-2.5 text-xs tracking-wider uppercase"
      >
        Open &amp; Create 9:16 Video
      </button>
    </article>
  )
}
