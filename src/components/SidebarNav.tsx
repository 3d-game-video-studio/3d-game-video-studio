import {
  Clapperboard,
  Crown,
  Dice5,
  Disc3,
  Gift,
  Hash,
  LayoutDashboard,
  LogOut,
  Menu,
  Palette,
  Settings,
  Sparkles,
  Trophy,
  X,
} from 'lucide-react'
import { useState, type ReactNode } from 'react'
import { GAMES } from '../data/games'
import type { NavSection } from '../types/studio'

interface SidebarNavProps {
  activeSection: NavSection
  hasRecordedClip: boolean
  onSelectSection: (section: NavSection) => void
  onLogout: () => void
}

const NAV_ITEMS: Array<{ id: NavSection; label: string; icon: ReactNode; badge?: string }> = [
  { id: 'dashboard', label: `Total Games (${GAMES.length})`, icon: <LayoutDashboard className="h-4 w-4" /> },
  { id: 'wheel', label: '3D Wheel Games', icon: <Disc3 className="h-4 w-4" /> },
  { id: 'number', label: 'Number Games', icon: <Hash className="h-4 w-4" /> },
  { id: 'color', label: 'Color Games', icon: <Palette className="h-4 w-4" /> },
  { id: 'cup', label: 'Cup Games', icon: <Trophy className="h-4 w-4" /> },
  { id: 'dice', label: 'Dice Games', icon: <Dice5 className="h-4 w-4" /> },
  { id: 'lottery', label: 'Lottery Games', icon: <Sparkles className="h-4 w-4" /> },
  { id: 'video-studio', label: 'Video Studio', icon: <Clapperboard className="h-4 w-4" /> },
  { id: 'sunday-live', label: 'Sunday LIVE', icon: <Gift className="h-4 w-4" />, badge: 'TG' },
  { id: 'settings', label: 'Settings', icon: <Settings className="h-4 w-4" /> },
]

export function SidebarNav({
  activeSection,
  hasRecordedClip,
  onSelectSection,
  onLogout,
}: SidebarNavProps) {
  const [mobileOpen, setMobileOpen] = useState(false)

  const handlePick = (id: NavSection) => {
    onSelectSection(id)
    setMobileOpen(false)
  }

  return (
    <>
      {/* Mobile Top Bar */}
      <header className="sticky top-0 z-40 flex items-center justify-between border-b border-stone-200 bg-white/95 px-4 py-3 backdrop-blur-md lg:hidden">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-amber-300 bg-amber-50">
            <Crown className="h-4 w-4 text-amber-600" />
          </div>
          <div>
            <p className="font-display text-sm font-bold tracking-wider text-amber-800">
              3D GAME STUDIO
            </p>
            <p className="text-[10px] text-stone-500">Personal Video Suite</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => handlePick('video-studio')}
            className="relative rounded-xl border border-amber-300 bg-amber-50 px-2.5 py-1.5 text-xs font-semibold text-amber-800"
          >
            Studio
            {hasRecordedClip && (
              <span className="ml-1.5 inline-block h-2 w-2 rounded-full bg-emerald-500" />
            )}
          </button>
          <button
            type="button"
            aria-label="Toggle navigation menu"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="rounded-xl border border-stone-200 bg-stone-50 p-2 text-stone-700"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </header>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 bg-stone-950/35 backdrop-blur-sm lg:hidden">
          <div className="flex h-full w-72 flex-col justify-between border-r border-stone-200 bg-white p-5 shadow-2xl">
            <div>
              <div className="mb-5 flex items-center justify-between">
                <span className="font-display text-base font-bold text-amber-800">NAVIGATION</span>
                <button
                  type="button"
                  onClick={() => setMobileOpen(false)}
                  className="rounded-lg p-1 text-stone-500 hover:text-stone-900"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
              <nav className="space-y-1">
                {NAV_ITEMS.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handlePick(item.id)}
                    className={`flex w-full items-center justify-between rounded-xl px-3.5 py-2.5 text-left text-sm font-medium transition ${
                      activeSection === item.id
                        ? 'border border-amber-300 bg-amber-50 text-amber-900'
                        : 'text-stone-700 hover:bg-stone-100 hover:text-stone-900'
                    }`}
                  >
                    <span className="flex items-center gap-3">
                      {item.icon}
                      {item.label}
                    </span>
                    {item.id === 'video-studio' && hasRecordedClip && (
                      <span className="h-2 w-2 rounded-full bg-emerald-500" />
                    )}
                    {item.badge && (
                      <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-bold text-amber-800">
                        {item.badge}
                      </span>
                    )}
                  </button>
                ))}
              </nav>
            </div>
            <button
              type="button"
              onClick={onLogout}
              className="flex w-full items-center justify-center gap-2 rounded-xl border border-rose-200 bg-rose-50 py-2.5 text-sm font-semibold text-rose-700 hover:bg-rose-100"
            >
              <LogOut className="h-4 w-4" />
              Logout
            </button>
          </div>
        </div>
      )}

      {/* Desktop Sidebar */}
      <aside className="sticky top-0 hidden h-screen w-68 shrink-0 flex-col justify-between border-r border-stone-200 bg-white/95 p-5 backdrop-blur-md lg:flex">
        <div>
          <div className="mb-7 flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl border border-amber-300 bg-amber-50 shadow-sm">
              <Crown className="h-5 w-5 text-amber-600" />
            </div>
            <div>
              <h2 className="font-display gold-text-gradient text-sm font-bold tracking-wider">
                3D GAME STUDIO
              </h2>
              <p className="text-[11px] text-stone-500">Owner Reel Production</p>
            </div>
          </div>

          <nav className="space-y-1">
            {NAV_ITEMS.map((item) => {
              const active = activeSection === item.id
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handlePick(item.id)}
                  className={`flex w-full items-center justify-between rounded-xl px-3.5 py-2.5 text-left text-sm font-medium transition ${
                    active
                      ? 'border border-amber-300 bg-gradient-to-r from-amber-50 to-orange-50/70 font-semibold text-amber-900 shadow-xs'
                      : 'border border-transparent text-stone-700 hover:bg-stone-100 hover:text-stone-900'
                  }`}
                >
                  <span className="flex items-center gap-3">
                    <span className={active ? 'text-amber-600' : 'text-stone-400'}>
                      {item.icon}
                    </span>
                    {item.label}
                  </span>
                  {item.id === 'video-studio' && hasRecordedClip && (
                    <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-700">
                      READY
                    </span>
                  )}
                  {item.badge && (
                    <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-bold text-amber-800">
                      {item.badge}
                    </span>
                  )}
                </button>
              )
            })}
          </nav>
        </div>

        <div className="space-y-3 border-t border-stone-200 pt-4">
          <div className="rounded-xl border border-stone-200 bg-stone-50 p-3 text-[11px] text-stone-600">
            <p className="font-semibold text-stone-800">Zero-History Privacy</p>
            <p className="mt-0.5">No saved results or database. Clips stay in RAM until cleared.</p>
          </div>
          <button
            type="button"
            onClick={onLogout}
            className="flex w-full items-center justify-center gap-2 rounded-xl border border-rose-200 bg-rose-50 py-2.5 text-sm font-semibold text-rose-700 transition hover:bg-rose-100"
          >
            <LogOut className="h-4 w-4" />
            Logout Studio
          </button>
        </div>
      </aside>
    </>
  )
}
