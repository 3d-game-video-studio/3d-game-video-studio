import { useCallback, useEffect, useRef, useState } from 'react'
import { Dashboard } from './components/Dashboard'
import { GameWorkspace } from './components/GameWorkspace'
import { LoginScreen } from './components/LoginScreen'
import { ScheduledView } from './components/ScheduledView'
import { SettingsView } from './components/SettingsView'
import { SidebarNav } from './components/SidebarNav'
import { VideoStudioView } from './components/VideoStudioView'
import { DEFAULT_GAME_CONFIG, DEFAULT_SETTINGS, GAMES } from './data/games'
import type {
  GameConfig,
  GameId,
  NavSection,
  RecordedVideoAsset,
  ScheduledPostItem,
  StudioSettings,
} from './types/studio'
import {
  deleteScheduledPost,
  deleteStoredVideo,
  loadScheduledPosts,
  loadStoredVideos,
  saveRecordedVideo,
  saveScheduledPost,
} from './utils/studioStorage'

const SETTINGS_KEY = 'realistic_3d_reels_settings_v3'
const CONFIG_KEY = 'realistic_3d_reels_config_v3'
const AUTH_SESSION_KEY = 'realistic_3d_reels_auth_session_v1'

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
        questionText:
          parsed.overlays?.questionText === 'WHICH NUMBER WILL WIN?' ||
          parsed.overlays?.questionText === 'WHICH NUMBER WILL COME? COMMENT NOW!'
            ? 'COMMENT YOUR LUCKY NUMBER!'
            : (parsed.overlays?.questionText ?? DEFAULT_SETTINGS.overlays.questionText),
      },
      adminUsername: parsed.adminUsername?.trim() || DEFAULT_SETTINGS.adminUsername,
      adminPassword: parsed.adminPassword || DEFAULT_SETTINGS.adminPassword,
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
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(() => {
    try {
      return sessionStorage.getItem(AUTH_SESSION_KEY) === '1'
    } catch {
      return false
    }
  })
  const [activeSection, setActiveSection] = useState<NavSection>('home')
  const [activeGameId, setActiveGameId] = useState<GameId>(GAMES[0].id)
  const [config, setConfig] = useState<GameConfig>(loadConfig)
  const [settings, setSettings] = useState<StudioSettings>(loadSettings)
  const [clips, setClips] = useState<RecordedVideoAsset[]>([])
  const [scheduledPosts, setScheduledPosts] = useState<ScheduledPostItem[]>([])
  const clipsRef = useRef<RecordedVideoAsset[]>([])
  const scheduledRef = useRef<ScheduledPostItem[]>([])
  const dispatchingRef = useRef<Set<string>>(new Set())

  useEffect(() => {
    clipsRef.current = clips
  }, [clips])

  useEffect(() => {
    scheduledRef.current = scheduledPosts
  }, [scheduledPosts])

  useEffect(() => {
    let active = true
    void Promise.all([loadStoredVideos(), loadScheduledPosts()]).then(([loadedClips, loadedSched]) => {
      if (!active) {
        loadedClips.forEach((c) => {
          if (c.objectUrl) URL.revokeObjectURL(c.objectUrl)
        })
        loadedSched.forEach((s) => {
          if (s.objectUrl) URL.revokeObjectURL(s.objectUrl)
        })
        return
      }
      if (loadedClips.length > 0) setClips(loadedClips)
      if (loadedSched.length > 0) setScheduledPosts(loadedSched)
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
      scheduledRef.current.forEach((s) => {
        if (s.objectUrl) URL.revokeObjectURL(s.objectUrl)
      })
    }
  }, [])

  const handleDeleteScheduled = useCallback((id: string) => {
    setScheduledPosts((prev) => {
      const target = prev.find((p) => p.id === id)
      if (target?.objectUrl) URL.revokeObjectURL(target.objectUrl)
      return prev.filter((p) => p.id !== id)
    })
    void deleteScheduledPost(id)
  }, [])

  const dispatchPostToWebhook = useCallback(
    async (post: ScheduledPostItem) => {
      const webhook = settings.publishingWebhookUrl.trim()
      if (!webhook) {
        const updated: ScheduledPostItem = {
          ...post,
          status: 'due-manual',
          statusNote:
            'Scheduled time reached — Connect Meta Graph API / Webhook URL in Game Settings or use Export Video + Copy.',
        }
        setScheduledPosts((prev) => prev.map((p) => (p.id === post.id ? updated : p)))
        await saveScheduledPost(updated)
        return
      }

      try {
        const form = new FormData()
        form.append('video', post.blob, `${post.gameId}.${post.fileExtension}`)
        form.append('accounts', JSON.stringify(post.accounts))
        form.append('publishAt', post.scheduledAtIso)
        form.append('caption', post.caption)
        form.append('gameTitle', post.gameTitle)

        const resp = await fetch(webhook, { method: 'POST', body: form })
        if (!resp.ok) throw new Error(`HTTP ${resp.status}`)
        handleDeleteScheduled(post.id)
      } catch (err) {
        const updated: ScheduledPostItem = {
          ...post,
          status: 'due-manual',
          statusNote: `Webhook publish failed (${err instanceof Error ? err.message : 'network error'}). Export & post manually.`,
        }
        setScheduledPosts((prev) => prev.map((p) => (p.id === post.id ? updated : p)))
        await saveScheduledPost(updated)
      }
    },
    [settings.publishingWebhookUrl, handleDeleteScheduled],
  )

  // Live scheduler check every 5s: dispatches due posts automatically if webhook is configured
  useEffect(() => {
    const checkDue = () => {
      const now = Date.now()
      scheduledRef.current.forEach((post) => {
        if (post.status !== 'scheduled') return
        if (new Date(post.scheduledAtIso).getTime() <= now && !dispatchingRef.current.has(post.id)) {
          dispatchingRef.current.add(post.id)
          void dispatchPostToWebhook(post).finally(() => {
            dispatchingRef.current.delete(post.id)
          })
        }
      })
    }
    checkDue()
    const timer = window.setInterval(checkDue, 5000)
    return () => window.clearInterval(timer)
  }, [dispatchPostToWebhook])

  const handleUpdateSettings = useCallback((patch: Partial<StudioSettings>) => {
    setSettings((prev) => ({ ...prev, ...patch }))
  }, [])

  const handleUpdateConfig = useCallback((patch: Partial<GameConfig>) => {
    setConfig((prev) => ({ ...prev, ...patch }))
  }, [])

  const handleClipCreated = useCallback((asset: RecordedVideoAsset) => {
    setClips((prev) => [asset, ...prev])
    void saveRecordedVideo(asset)
    setActiveSection('video-preview')
  }, [])

  const handleDeleteClip = useCallback((clipId: string) => {
    setClips((prev) => {
      const target = prev.find((c) => c.id === clipId)
      if (target?.objectUrl) URL.revokeObjectURL(target.objectUrl)
      return prev.filter((c) => c.id !== clipId)
    })
    void deleteStoredVideo(clipId)
  }, [])

  const handleSchedulePost = useCallback(async (post: ScheduledPostItem) => {
    setScheduledPosts((prev) =>
      [...prev, post].sort(
        (a, b) => new Date(a.scheduledAtIso).getTime() - new Date(b.scheduledAtIso).getTime(),
      ),
    )
    await saveScheduledPost(post)
    setActiveSection('scheduled')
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

  if (!isAuthenticated) {
    return (
      <LoginScreen
        expectedUsername={settings.adminUsername}
        expectedPassword={settings.adminPassword}
        onLoginSuccess={() => {
          try {
            sessionStorage.setItem(AUTH_SESSION_KEY, '1')
          } catch {
            // Ignore
          }
          setIsAuthenticated(true)
        }}
      />
    )
  }

  const activeGame = GAMES.find((g) => g.id === activeGameId) ?? GAMES[0]

  return (
    <div className="studio-grid-bg min-h-screen text-slate-900">
      <SidebarNav
        activeSection={activeSection}
        videoCount={clips.length}
        scheduledCount={scheduledPosts.length}
        onSelectSection={setActiveSection}
        onLogout={() => {
          try {
            sessionStorage.removeItem(AUTH_SESSION_KEY)
          } catch {
            // Ignore
          }
          setIsAuthenticated(false)
        }}
      />

      <main className="px-4 py-5 pb-14 lg:ml-64 lg:px-8 lg:py-7">
        <div className="mx-auto max-w-7xl">
          {activeSection === 'home' && (
            <Dashboard
              videoCount={clips.length}
              scheduledCount={scheduledPosts.length}
              onOpenGame={handleOpenGame}
              onNavigate={setActiveSection}
            />
          )}

          {activeSection === 'create-video' && (
            <GameWorkspace
              game={activeGame}
              config={config}
              settings={settings}
              onBack={() => setActiveSection('home')}
              onSwitchGame={handleOpenGame}
              onUpdateConfig={handleUpdateConfig}
              onUpdateSettings={handleUpdateSettings}
              onClipCreated={handleClipCreated}
            />
          )}

          {activeSection === 'video-preview' && (
            <VideoStudioView
              clips={clips}
              settings={settings}
              onUpdateSettings={handleUpdateSettings}
              onDeleteClip={handleDeleteClip}
              onSchedulePost={handleSchedulePost}
              onBrowseGames={() => setActiveSection('home')}
            />
          )}

          {activeSection === 'scheduled' && (
            <ScheduledView
              posts={scheduledPosts}
              webhookUrl={settings.publishingWebhookUrl}
              onDeletePost={handleDeleteScheduled}
              onTriggerPostNow={dispatchPostToWebhook}
              onOpenSettings={() => setActiveSection('game-settings')}
              onOpenPreview={() => setActiveSection('video-preview')}
            />
          )}

          {activeSection === 'game-settings' && (
            <SettingsView
              settings={settings}
              onUpdateSettings={handleUpdateSettings}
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
