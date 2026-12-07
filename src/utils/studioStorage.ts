import type { RecordedVideoAsset, SavedGamePreset } from '../types/studio'

const DB_NAME = 'realistic-3d-reels-studio-db'
const DB_VERSION = 1
const PRESETS_STORE = 'presets'
const VIDEOS_STORE = 'videos'

interface StoredVideoRecord extends Omit<RecordedVideoAsset, 'objectUrl'> {
  createdAtMs: number
}

function openStudioDb(): Promise<IDBDatabase | null> {
  if (typeof window === 'undefined' || !('indexedDB' in window)) {
    return Promise.resolve(null)
  }
  return new Promise((resolve) => {
    try {
      const req = window.indexedDB.open(DB_NAME, DB_VERSION)
      req.onupgradeneeded = () => {
        const db = req.result
        if (!db.objectStoreNames.contains(PRESETS_STORE)) {
          db.createObjectStore(PRESETS_STORE, { keyPath: 'id' })
        }
        if (!db.objectStoreNames.contains(VIDEOS_STORE)) {
          db.createObjectStore(VIDEOS_STORE, { keyPath: 'id' })
        }
      }
      req.onsuccess = () => resolve(req.result)
      req.onerror = () => resolve(null)
    } catch {
      resolve(null)
    }
  })
}

export async function loadSavedPresets(): Promise<SavedGamePreset[]> {
  const db = await openStudioDb()
  if (!db) return []
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(PRESETS_STORE, 'readonly')
      const req = tx.objectStore(PRESETS_STORE).getAll()
      req.onsuccess = () => resolve((req.result as SavedGamePreset[]) || [])
      req.onerror = () => resolve([])
    } catch {
      resolve([])
    }
  })
}

export async function saveGamePreset(preset: SavedGamePreset): Promise<void> {
  const db = await openStudioDb()
  if (!db) return
  await new Promise<void>((resolve) => {
    try {
      const tx = db.transaction(PRESETS_STORE, 'readwrite')
      tx.objectStore(PRESETS_STORE).put(preset)
      tx.oncomplete = () => resolve()
      tx.onerror = () => resolve()
    } catch {
      resolve()
    }
  })
}

export async function deleteGamePreset(id: string): Promise<void> {
  const db = await openStudioDb()
  if (!db) return
  await new Promise<void>((resolve) => {
    try {
      const tx = db.transaction(PRESETS_STORE, 'readwrite')
      tx.objectStore(PRESETS_STORE).delete(id)
      tx.oncomplete = () => resolve()
      tx.onerror = () => resolve()
    } catch {
      resolve()
    }
  })
}

export async function loadStoredVideos(): Promise<RecordedVideoAsset[]> {
  const db = await openStudioDb()
  if (!db) return []
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(VIDEOS_STORE, 'readonly')
      const req = tx.objectStore(VIDEOS_STORE).getAll()
      req.onsuccess = () => {
        const raw = (req.result as StoredVideoRecord[]) || []
        raw.sort((a, b) => (b.createdAtMs ?? 0) - (a.createdAtMs ?? 0))
        const hydrated = raw.map((r) => ({
          ...r,
          objectUrl: URL.createObjectURL(r.blob),
        }))
        resolve(hydrated)
      }
      req.onerror = () => resolve([])
    } catch {
      resolve([])
    }
  })
}

export async function saveRecordedVideo(asset: RecordedVideoAsset): Promise<void> {
  const db = await openStudioDb()
  if (!db) return
  const record: StoredVideoRecord = {
    id: asset.id,
    gameId: asset.gameId,
    gameTitle: asset.gameTitle,
    resultLabel: asset.resultLabel,
    thumbnailDataUrl: asset.thumbnailDataUrl,
    configSnapshot: asset.configSnapshot,
    overlaysSnapshot: asset.overlaysSnapshot,
    blob: asset.blob,
    mimeType: asset.mimeType,
    fileExtension: asset.fileExtension,
    durationSec: asset.durationSec,
    width: asset.width,
    height: asset.height,
    fps: asset.fps,
    sizeBytes: asset.sizeBytes,
    createdAtLabel: asset.createdAtLabel,
    createdAtMs: Date.now(),
  }
  await new Promise<void>((resolve) => {
    try {
      const tx = db.transaction(VIDEOS_STORE, 'readwrite')
      tx.objectStore(VIDEOS_STORE).put(record)
      tx.oncomplete = () => resolve()
      tx.onerror = () => resolve()
    } catch {
      resolve()
    }
  })
}

export async function deleteStoredVideo(id: string): Promise<void> {
  const db = await openStudioDb()
  if (!db) return
  await new Promise<void>((resolve) => {
    try {
      const tx = db.transaction(VIDEOS_STORE, 'readwrite')
      tx.objectStore(VIDEOS_STORE).delete(id)
      tx.oncomplete = () => resolve()
      tx.onerror = () => resolve()
    } catch {
      resolve()
    }
  })
}
