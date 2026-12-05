import { useCallback, useEffect, useState } from 'react'
import { Dashboard } from './components/Dashboard'
import { GameWorkspace } from './components/GameWorkspace'
import { LoginGate } from './components/LoginGate'
import { SettingsView } from './components/SettingsView'
import { SidebarNav } from './components/SidebarNav'
import { SundayLiveSection } from './components/SundayLiveSection'
import { VideoStudioView } from './components/VideoStudioView'
import { DEFAULT_SETTINGS, GAMES } from './data/games'
import type {
  GameCategory,
  GameId,
  NavSection,
  RecordedVideoAsset,
  StudioSettings,
} from './types/studio'

const OWNER_ID = 'studio-owner'
const OWNER_PASS = 'StudioGold2026'
const TEMP_SETTINGS_KEY = 'studio_temp_settings_v1'

function loadInitialSettings(): StudioSettings {
  try {
    const raw = sessionStorage.getItem(TEMP_SETTINGS_KEY)
    if (!raw) return DEFAULT_SETTINGS
    const parsed = JSON.parse(raw) as Partial<StudioSettings>
    return {
      ...DEFAULT_SETTINGS,
      ...parsed,
      scripts: {
        ...DEFAULT_SETTINGS.scripts,
        ...(parsed.scripts ?? {}),
      },
    }
  } catch {
    return DEFAULT_SETTINGS
  }
}

export function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [activeSection, setActiveSection] = useState<NavSection>('dashboard')
  const [activeCategory, setActiveCategory] = useState<'all' | GameCategory>('all')
  const [activeGameId, setActiveGameId] = useState<GameId | null>(null)
  const [settings, setSettings] = useState<StudioSettings>(loadInitialSettings)
  const [latestClip, setLatestClip] = useState<RecordedVideoAsset | null>(null)

  // Save only UI preferences temporarily in sessionStorage (no game history or results)
  useEffect(() => {
    try {
      sessionStorage.setItem(TEMP_SETTINGS_KEY, JSON.stringify(settings))
    } catch {
      // Ignore storage quota errors
    }
  }, [settings])

  const releaseClip = useCallback(() => {
    setLatestClip((prev) => {
      if (prev?.objectUrl) {
        URL.revokeObjectURL(prev.objectUrl)
      }
      return null
    })
  }, [])

  // Revoke object URL on page unload
  useEffect(() => {
    return () => {
      if (latestClip?.objectUrl) {
        URL.revokeObjectURL(latestClip.objectUrl)
      }
    }
  }, [latestClip])

  const handleUpdateSettings = useCallback((patch: Partial<StudioSettings>) => {
    setSettings((prev) => ({ ...prev, ...patch }))
  }, [])

  const handleClipCreated = useCallback((clip: RecordedVideoAsset) => {
    setLatestClip((prev) => {
      if (prev?.objectUrl) {
        URL.revokeObjectURL(prev.objectUrl)
      }
      return clip
    })
  }, [])

  const handleClearTempData = useCallback(() => {
    releaseClip()
    try {
      sessionStorage.removeItem(TEMP_SETTINGS_KEY)
    } catch {
      // Ignore
    }
  }, [releaseClip])

  const handleLogout = useCallback(() => {
    releaseClip()
    setActiveGameId(null)
    setActiveSection('dashboard')
    setIsAuthenticated(false)
  }, [releaseClip])

  const handleSelectSection = useCallback((section: NavSection) => {
    setActiveGameId(null)
    setActiveSection(section)
    if (
      section === 'wheel' ||
      section === 'number' ||
      section === 'color' ||
      section === 'cup' ||
      section === 'dice' ||
      section === 'lottery'
    ) {
      setActiveCategory(section)
    } else if (section === 'dashboard') {
      setActiveCategory('all')
    }
  }, [])

  const handleOpenGame = useCallback((gameId: GameId) => {
    setActiveGameId(gameId)
  }, [])

  if (!isAuthenticated) {
    return (
      <LoginGate
        expectedUsername={OWNER_ID}
        expectedPassword={OWNER_PASS}
        onLoginSuccess={() => setIsAuthenticated(true)}
      />
    )
  }

  const activeGame = activeGameId
    ? GAMES.find((g) => g.id === activeGameId) ?? null
    : null

  const themeClass =
    settings.theme === 'royal-emerald'
      ? 'bg-[radial-gradient(circle_at_top,_rgba(245,158,11,0.14),_transparent_45%)]'
      : settings.theme === 'midnight-velvet'
        ? 'bg-[radial-gradient(circle_at_top,_rgba(225,29,72,0.08),_transparent_45%)]'
        : ''

  return (
    <div className={`studio-grid-bg flex min-h-screen w-full flex-col lg:flex-row ${themeClass}`}>
      <SidebarNav
        activeSection={activeSection}
        hasRecordedClip={Boolean(latestClip)}
        onSelectSection={handleSelectSection}
        onLogout={handleLogout}
      />

      <main className="flex-1 px-4 py-5 sm:px-6 lg:px-8 lg:py-7">
        <div className="mx-auto max-w-7xl">
          {activeGame ? (
            <GameWorkspace
              key={activeGame.id}
              game={activeGame}
              settings={settings}
              latestClip={latestClip}
              onSwitchGame={(id) => setActiveGameId(id)}
              onBack={() => setActiveGameId(null)}
              onUpdateSettings={handleUpdateSettings}
              onClipCreated={handleClipCreated}
              onOpenVideoStudio={() => {
                setActiveGameId(null)
                setActiveSection('video-studio')
              }}
            />
          ) : activeSection === 'video-studio' ? (
            <VideoStudioView
              clip={latestClip}
              settings={settings}
              onRecordAgain={(gid) => setActiveGameId(gid)}
              onReleaseClip={releaseClip}
              onBackToDashboard={() => handleSelectSection('dashboard')}
            />
          ) : activeSection === 'sunday-live' ? (
            <SundayLiveSection
              settings={settings}
              onOpenSettings={() => handleSelectSection('settings')}
            />
          ) : activeSection === 'settings' ? (
            <SettingsView
              settings={settings}
              onUpdateSettings={handleUpdateSettings}
              onResetDefaults={() => setSettings(DEFAULT_SETTINGS)}
              onClearTempData={handleClearTempData}
            />
          ) : (
            <Dashboard
              activeCategory={activeCategory}
              onSelectCategory={setActiveCategory}
              onOpenGame={handleOpenGame}
              onNavigate={handleSelectSection}
            />
          )}
        </div>
      </main>
    </div>
  )
}

export default App
