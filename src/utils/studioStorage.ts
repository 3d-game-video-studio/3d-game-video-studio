import type { RecordedVideoAsset, ScheduledPostItem } from '../types/studio'

const DB_NAME = 'realistic-3d-reels-studio-db'
const DB_VERSION = 2
const VIDEOS_STORE = 'videos'
const SCHEDULED_STORE = 'scheduled_posts'

interface StoredVideoRecord extends Omit<RecordedVideoAsset, 'objectUrl'> {
  createdAtMs: number
}

interface StoredScheduledRecord extends Omit<ScheduledPostItem, 'objectUrl'> {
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
        if (!db.objectStoreNames.contains(VIDEOS_STORE)) {
          db.createObjectStore(VIDEOS_STORE, { keyPath: 'id' })
        }
        if (!db.objectStoreNames.contains(SCHEDULED_STORE)) {
          db.createObjectStore(SCHEDULED_STORE, { keyPath: 'id' })
        }
      }
      req.onsuccess = () => resolve(req.result)
      req.onerror = () => resolve(null)
    } catch {
      resolve(null)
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
  const { objectUrl: _omit, ...rest } = asset
  const record: StoredVideoRecord = {
    ...rest,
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

export async function loadScheduledPosts(): Promise<ScheduledPostItem[]> {
  const db = await openStudioDb()
  if (!db) return []
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(SCHEDULED_STORE, 'readonly')
      const req = tx.objectStore(SCHEDULED_STORE).getAll()
      req.onsuccess = () => {
        const raw = (req.result as StoredScheduledRecord[]) || []
        raw.sort((a, b) => new Date(a.scheduledAtIso).getTime() - new Date(b.scheduledAtIso).getTime())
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

export async function saveScheduledPost(post: ScheduledPostItem): Promise<void> {
  const db = await openStudioDb()
  if (!db) return
  const { objectUrl: _omit, ...rest } = post
  const record: StoredScheduledRecord = {
    ...rest,
    createdAtMs: Date.now(),
  }
  await new Promise<void>((resolve) => {
    try {
      const tx = db.transaction(SCHEDULED_STORE, 'readwrite')
      tx.objectStore(SCHEDULED_STORE).put(record)
      tx.oncomplete = () => resolve()
      tx.onerror = () => resolve()
    } catch {
      resolve()
    }
  })
}

export async function deleteScheduledPost(id: string): Promise<void> {
  const db = await openStudioDb()
  if (!db) return
  await new Promise<void>((resolve) => {
    try {
      const tx = db.transaction(SCHEDULED_STORE, 'readwrite')
      tx.objectStore(SCHEDULED_STORE).delete(id)
      tx.oncomplete = () => resolve()
      tx.onerror = () => resolve()
    } catch {
      resolve()
    }
  })
}
