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
                ? 'border border-violet-300 bg-violet-600 text-white shadow-[0_8px_20px_rgba(101,50,232,0.22)]'
                : 'border border-transparent text-slate-700 hover:border-violet-200 hover:bg-violet-50 hover:text-violet-800'
            }`}
          >
            <span className="flex items-center gap-2.5">
              <span className={active ? 'text-white' : 'text-violet-600'}>{item.icon}</span>
              {item.label}
            </span>
            {item.badge && (
              <span
                className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                  active
                    ? 'bg-white/20 text-white'
                    : 'border border-violet-200 bg-violet-50 text-violet-700'
                }`}
              >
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
      <header className="sticky top-0 z-40 flex items-center justify-between border-b border-violet-200/80 bg-white/95 px-4 py-3 backdrop-blur-md lg:hidden">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-violet-200 bg-violet-50">
            <Crown className="h-4 w-4 text-violet-600" />
          </div>
          <div>
            <p className="font-display text-sm font-bold tracking-wider text-violet-950">
              3D REELS STUDIO
            </p>
            <p className="text-[10px] text-slate-500">9:16 Game Video Generator</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => handlePick('create-video')}
            className="rounded-xl bg-violet-600 px-3 py-1.5 text-xs font-bold text-white shadow-sm"
          >
            Create
          </button>
          <button
            type="button"
            aria-label="Toggle navigation menu"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="rounded-xl border border-violet-200 bg-violet-50/70 p-2 text-slate-800"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </header>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/35 backdrop-blur-xs lg:hidden">
          <div className="flex h-full w-72 flex-col justify-between border-r border-violet-200 bg-white p-5 shadow-2xl">
            <div>
              <div className="mb-5 flex items-center justify-between">
                <span className="font-display text-sm font-bold tracking-wider text-violet-700">
                  STUDIO MENU
                </span>
                <button
                  type="button"
                  onClick={() => setMobileOpen(false)}
                  className="rounded-lg p-1 text-slate-500 hover:bg-violet-50 hover:text-violet-700"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
              {renderLinks()}
            </div>
            <div className="rounded-2xl border border-violet-200 bg-violet-50/70 p-3.5 text-[11px] text-slate-600">
              9:16 Portrait • 1080×1920 • 30 FPS Real-Time WebGL + Web Audio Engine
            </div>
          </div>
        </div>
      )}

      {/* Desktop Fixed Sidebar */}
      <aside className="hidden lg:fixed lg:inset-y-0 lg:left-0 lg:flex lg:w-64 lg:flex-col lg:justify-between lg:border-r lg:border-violet-200/75 lg:bg-white/95 lg:p-5 lg:shadow-[4px_0_24px_rgba(76,29,149,0.04)]">
        <div>
          <div className="mb-6 flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl border border-violet-200 bg-gradient-to-br from-violet-600 to-indigo-600 shadow-md">
              <Crown className="h-5 w-5 text-white" />
            </div>
            <div>
              <p className="font-display text-sm font-bold tracking-wider text-slate-900">
                3D REELS STUDIO
              </p>
              <p className="text-[10px] font-medium text-violet-600">Instagram Reels Suite</p>
            </div>
          </div>
          {renderLinks()}
        </div>

        <div className="rounded-2xl border border-violet-200 bg-violet-50/75 p-3.5 text-[11px] leading-relaxed text-slate-600">
          <p className="font-bold text-violet-800">Client-Side 3D Engine</p>
          <p className="mt-1">
            Zero mandatory cloud APIs. Videos encode locally to MP4/WebM in browser memory.
          </p>
        </div>
      </aside>
    </>
  )
}
