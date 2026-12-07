import {
  Clapperboard,
  Crown,
  Download,
  Film,
  Gamepad2,
  Home,
  Menu,
  PlaySquare,
  Sliders,
  X,
} from 'lucide-react'
import { useState, type ReactNode } from 'react'
import { GAMES } from '../data/games'
import type { NavSection } from '../types/studio'

interface SidebarNavProps {
  activeSection: NavSection
  videoCount: number
  hasActiveClip: boolean
  onSelectSection: (section: NavSection) => void
}

export function SidebarNav({
  activeSection,
  videoCount,
  hasActiveClip,
  onSelectSection,
}: SidebarNavProps) {
  const [mobileOpen, setMobileOpen] = useState(false)

  const navItems: Array<{ id: NavSection; label: string; icon: ReactNode; badge?: string }> = [
    { id: 'home', label: 'Home', icon: <Home className="h-4 w-4" /> },
    { id: 'all-games', label: 'All Games', icon: <Gamepad2 className="h-4 w-4" />, badge: String(GAMES.length) },
    { id: 'create-video', label: 'Create New Video', icon: <Clapperboard className="h-4 w-4" /> },
    {
      id: 'video-preview',
      label: 'Video Preview',
      icon: <PlaySquare className="h-4 w-4" />,
      badge: hasActiveClip ? 'READY' : undefined,
    },
    {
      id: 'my-videos',
      label: 'My Videos',
      icon: <Film className="h-4 w-4" />,
      badge: videoCount > 0 ? String(videoCount) : undefined,
    },
    { id: 'game-settings', label: 'Game Settings', icon: <Sliders className="h-4 w-4" /> },
    { id: 'export-videos', label: 'Export Videos', icon: <Download className="h-4 w-4" /> },
  ]

  const handlePick = (id: NavSection) => {
    onSelectSection(id)
    setMobileOpen(false)
  }

  const renderLinks = () => (
    <nav className="space-y-1.5">
      {navItems.map((item) => {
        const active = activeSection === item.id
        return (
          <button
            key={item.id}
            type="button"
            onClick={() => handlePick(item.id)}
            className={`flex w-full items-center justify-between rounded-xl px-3.5 py-2.5 text-left text-xs font-semibold transition ${
              active
                ? 'border border-amber-400/50 bg-amber-400/12 text-amber-200 shadow-[0_6px_20px_rgba(245,158,11,0.12)]'
                : 'border border-transparent text-slate-300 hover:border-slate-800 hover:bg-slate-800/60 hover:text-white'
            }`}
          >
            <span className="flex items-center gap-2.5">
              <span className={active ? 'text-amber-400' : 'text-slate-400'}>{item.icon}</span>
              {item.label}
            </span>
            {item.badge && (
              <span className="rounded-full border border-amber-400/35 bg-amber-500/15 px-2 py-0.5 text-[10px] font-bold text-amber-300">
                {item.badge}
              </span>
            )}
          </button>
        )
      })}
    </nav>
  )

  return (
    <>
      {/* Mobile Header */}
      <header className="sticky top-0 z-40 flex items-center justify-between border-b border-slate-800/80 bg-[#07090f]/95 px-4 py-3 backdrop-blur-md lg:hidden">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-amber-400/40 bg-amber-500/15">
            <Crown className="h-4 w-4 text-amber-300" />
          </div>
          <div>
            <p className="font-display text-sm font-bold tracking-wider text-amber-200">
              3D REELS STUDIO
            </p>
            <p className="text-[10px] text-slate-400">9:16 Game Video Generator</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => handlePick('create-video')}
            className="rounded-xl border border-amber-400/40 bg-amber-500/15 px-3 py-1.5 text-xs font-semibold text-amber-200"
          >
            Create
          </button>
          <button
            type="button"
            aria-label="Toggle navigation menu"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="rounded-xl border border-slate-800 bg-slate-900 p-2 text-slate-200"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </header>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs lg:hidden">
          <div className="flex h-full w-72 flex-col justify-between border-r border-slate-800 bg-[#0b0f19] p-5 shadow-2xl">
            <div>
              <div className="mb-5 flex items-center justify-between">
                <span className="font-display text-sm font-bold tracking-wider text-amber-300">
                  STUDIO MENU
                </span>
                <button
                  type="button"
                  onClick={() => setMobileOpen(false)}
                  className="rounded-lg p-1 text-slate-400 hover:bg-slate-800 hover:text-white"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
              {renderLinks()}
            </div>
            <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-3.5 text-[11px] text-slate-400">
              9:16 Portrait • 1080×1920 • 30 FPS Real-Time WebGL + Web Audio Engine
            </div>
          </div>
        </div>
      )}

      {/* Desktop Fixed Sidebar */}
      <aside className="hidden lg:fixed lg:inset-y-0 lg:left-0 lg:flex lg:w-64 lg:flex-col lg:justify-between lg:border-r lg:border-slate-800/80 lg:bg-[#0b0f19]/95 lg:p-5">
        <div>
          <div className="mb-6 flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl border border-amber-400/45 bg-gradient-to-br from-amber-500/25 to-amber-600/10 shadow-lg">
              <Crown className="h-5 w-5 text-amber-300" />
            </div>
            <div>
              <p className="font-display text-sm font-bold tracking-wider text-amber-200">
                3D REELS STUDIO
              </p>
              <p className="text-[10px] font-medium text-slate-400">Instagram Reels Suite</p>
            </div>
          </div>
          {renderLinks()}
        </div>

        <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-3.5 text-[11px] leading-relaxed text-slate-400">
          <p className="font-semibold text-amber-300">Client-Side 3D Engine</p>
          <p className="mt-1">
            Zero mandatory cloud APIs. Videos encode locally to MP4/WebM in browser memory.
          </p>
        </div>
      </aside>
    </>
  )
}
