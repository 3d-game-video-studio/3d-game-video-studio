import { useCallback, useEffect, useRef, useState } from 'react'
import { Dashboard } from './components/Dashboard'
import { GameWorkspace } from './components/GameWorkspace'
import { SettingsView } from './components/SettingsView'
import { SidebarNav } from './components/SidebarNav'
import { VideoStudioView } from './components/VideoStudioView'
import { DEFAULT_GAME_CONFIG, DEFAULT_SETTINGS, GAMES } from './data/games'
import type {
  GameConfig,
  GameId,
  NavSection,
  RecordedVideoAsset,
  SavedGamePreset,
  StudioSettings,
} from './types/studio'
import {
  deleteGamePreset,
  deleteStoredVideo,
  loadSavedPresets,
  loadStoredVideos,
  saveGamePreset,
  saveRecordedVideo,
} from './utils/studioStorage'

const SETTINGS_KEY = 'realistic_3d_reels_settings_v3'
const CONFIG_KEY = 'realistic_3d_reels_config_v3'

function loadSettings(): StudioSettings {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY)
    if (!raw) return DEFAULT_SETTINGS
    const parsed = JSON.parse(raw) as Partial<StudioSettings>
    return {
      ...DEFAULT_SETTINGS,
      ...parsed,
      audioMode: 'sfx-only',
      sfxEnabled: true,
      musicEnabled: false,
      sectionDurations: {
        ...DEFAULT_SETTINGS.sectionDurations,
        ...(parsed.sectionDurations ?? {}),
      },
      instagramAccounts:
        parsed.instagramAccounts && parsed.instagramAccounts.length > 0
          ? parsed.instagramAccounts
          : DEFAULT_SETTINGS.instagramAccounts,
      overlays: {
        ...DEFAULT_SETTINGS.overlays,
        ...(parsed.overlays ?? {}),
      },
    }
  } catch {
    return DEFAULT_SETTINGS
  }
}

function loadConfig(): GameConfig {
  try {
    const raw = localStorage.getItem(CONFIG_KEY)
    if (!raw) return DEFAULT_GAME_CONFIG
    const parsed = JSON.parse(raw) as Partial<GameConfig>
    return {
      ...DEFAULT_GAME_CONFIG,
      ...parsed,
      resultMode: 'custom-pool',
      cameraMode: 'cinematic',
    }
  } catch {
    return DEFAULT_GAME_CONFIG
  }
}

export function App() {
  const [activeSection, setActiveSection] = useState<NavSection>('home')
  const [activeGameId, setActiveGameId] = useState<GameId>(GAMES[0].id)
  const [config, setConfig] = useState<GameConfig>(loadConfig)
  const [settings, setSettings] = useState<StudioSettings>(loadSettings)
  const [clips, setClips] = useState<RecordedVideoAsset[]>([])
  const [savedPresets, setSavedPresets] = useState<SavedGamePreset[]>([])
  const [selectedClipId, setSelectedClipId] = useState<string | null>(null)
  const clipsRef = useRef<RecordedVideoAsset[]>([])

  useEffect(() => {
    clipsRef.current = clips
  }, [clips])

  useEffect(() => {
    let active = true
    void Promise.all([loadStoredVideos(), loadSavedPresets()]).then(([loadedClips, loadedPresets]) => {
      if (!active) {
        loadedClips.forEach((c) => {
          if (c.objectUrl) URL.revokeObjectURL(c.objectUrl)
        })
        return
      }
      if (loadedClips.length > 0) {
        setClips(loadedClips)
        setSelectedClipId(loadedClips[0].id)
      }
      setSavedPresets(loadedPresets.filter((p) => GAMES.some((g) => g.id === p.gameId)))
    })
    return () => {
      active = false
    }
  }, [])

  useEffect(() => {
    try {
      localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings))
    } catch {
      // Ignore quota errors
    }
  }, [settings])

  useEffect(() => {
    try {
      localStorage.setItem(CONFIG_KEY, JSON.stringify(config))
    } catch {
      // Ignore quota errors
    }
  }, [config])

  useEffect(() => {
    return () => {
      clipsRef.current.forEach((c) => {
        if (c.objectUrl) URL.revokeObjectURL(c.objectUrl)
      })
    }
  }, [])

  const handleUpdateSettings = useCallback((patch: Partial<StudioSettings>) => {
    setSettings((prev) => ({ ...prev, ...patch }))
  }, [])

  const handleUpdateConfig = useCallback((patch: Partial<GameConfig>) => {
    setConfig((prev) => ({ ...prev, ...patch }))
  }, [])

  const handleClipCreated = useCallback((asset: RecordedVideoAsset) => {
    setClips((prev) => [asset, ...prev])
    setSelectedClipId(asset.id)
    void saveRecordedVideo(asset)
  }, [])

  const handleDeleteClip = useCallback((clipId: string) => {
    setClips((prev) => {
      const target = prev.find((c) => c.id === clipId)
      if (target?.objectUrl) URL.revokeObjectURL(target.objectUrl)
      const remaining = prev.filter((c) => c.id !== clipId)
      setSelectedClipId((curr) => (curr === clipId ? (remaining[0]?.id ?? null) : curr))
      return remaining
    })
    void deleteStoredVideo(clipId)
  }, [])

  const handleDuplicateClip = useCallback((clip: RecordedVideoAsset) => {
    const safeGameId = GAMES.some((g) => g.id === clip.gameId) ? clip.gameId : GAMES[0].id
    setActiveGameId(safeGameId)
    if (clip.configSnapshot) {
      setConfig({
        ...DEFAULT_GAME_CONFIG,
        ...clip.configSnapshot,
        resultMode: 'custom-pool',
        cameraMode: 'cinematic',
      })
    }
    if (clip.overlaysSnapshot) {
      setSettings((prev) => ({ ...prev, overlays: { ...prev.overlays, ...clip.overlaysSnapshot } }))
    }
    setActiveSection('create-video')
  }, [])

  const handleSavePreset = useCallback(
    async (name: string) => {
      const preset: SavedGamePreset = {
        id: `preset-${Date.now()}`,
        name,
        gameId: activeGameId,
        config: structuredClone(config),
        overlays: structuredClone(settings.overlays),
        createdAtLabel: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      }
      setSavedPresets((prev) => [preset, ...prev])
      await saveGamePreset(preset)
    },
    [activeGameId, config, settings.overlays],
  )

  const handleLoadPreset = useCallback((preset: SavedGamePreset) => {
    const safeGameId = GAMES.some((g) => g.id === preset.gameId) ? preset.gameId : GAMES[0].id
    setActiveGameId(safeGameId)
    setConfig({
      ...DEFAULT_GAME_CONFIG,
      ...preset.config,
      resultMode: 'custom-pool',
      cameraMode: 'cinematic',
    })
    setSettings((prev) => ({ ...prev, overlays: { ...prev.overlays, ...preset.overlays } }))
    setActiveSection('create-video')
  }, [])

  const handleDeletePreset = useCallback((id: string) => {
    setSavedPresets((prev) => prev.filter((p) => p.id !== id))
    void deleteGamePreset(id)
  }, [])

  const handleOpenGame = useCallback(
    (gameId: GameId) => {
      if (gameId !== activeGameId) {
        setConfig((prev) => ({ ...prev, customPool: [] }))
      }
      setActiveGameId(gameId)
      const found = GAMES.find((g) => g.id === gameId)
      if (found) {
        setSettings((prev) => ({
          ...prev,
          overlays: {
            ...prev.overlays,
            openingText: found.defaultHook,
            introText: found.defaultIntroPrompt,
            questionText: found.defaultQuestion,
            answerPrefixText: '',
          },
        }))
      }
      setActiveSection('create-video')
    },
    [activeGameId],
  )

  const activeGame = GAMES.find((g) => g.id === activeGameId) ?? GAMES[0]
  const latestClip = clips.find((c) => c.id === selectedClipId) ?? clips[0] ?? null

  return (
    <div className="studio-grid-bg min-h-screen text-slate-900">
      <SidebarNav
        activeSection={activeSection}
        videoCount={clips.length}
        hasActiveClip={clips.length > 0}
        onSelectSection={setActiveSection}
      />

      <main className="px-4 py-5 pb-14 lg:ml-64 lg:px-8 lg:py-7">
        <div className="mx-auto max-w-7xl">
          {(activeSection === 'home' || activeSection === 'all-games') && (
            <Dashboard
              mode={activeSection}
              videoCount={clips.length}
              onOpenGame={handleOpenGame}
              onNavigate={setActiveSection}
            />
          )}

          {activeSection === 'create-video' && (
            <GameWorkspace
              game={activeGame}
              config={config}
              settings={settings}
              latestClip={latestClip}
              savedPresets={savedPresets}
              onBack={() => setActiveSection('all-games')}
              onSwitchGame={handleOpenGame}
              onUpdateConfig={handleUpdateConfig}
              onUpdateSettings={handleUpdateSettings}
              onClipCreated={handleClipCreated}
              onSavePreset={handleSavePreset}
              onLoadPreset={handleLoadPreset}
              onOpenPreview={() => setActiveSection('video-preview')}
            />
          )}

          {(activeSection === 'video-preview' ||
            activeSection === 'my-videos' ||
            activeSection === 'export-videos') && (
            <VideoStudioView
              mode={activeSection}
              clips={clips}
              selectedClipId={selectedClipId}
              settings={settings}
              onSelectClip={setSelectedClipId}
              onDeleteClip={handleDeleteClip}
              onDuplicateClip={handleDuplicateClip}
              onRecordNew={handleOpenGame}
              onNavigateMode={setActiveSection}
              onBrowseGames={() => setActiveSection('all-games')}
            />
          )}

          {activeSection === 'game-settings' && (
            <SettingsView
              settings={settings}
              savedPresets={savedPresets}
              onUpdateSettings={handleUpdateSettings}
              onLoadPreset={handleLoadPreset}
              onDeletePreset={handleDeletePreset}
              onResetDefaults={() => {
                setSettings(DEFAULT_SETTINGS)
                setConfig(DEFAULT_GAME_CONFIG)
              }}
            />
          )}
        </div>
      </main>
    </div>
  )
}

export default App
