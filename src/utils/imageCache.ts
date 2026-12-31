import type { Slide } from '../types/editor'
import { BOY_AVATAR_URLS, GIRL_AVATAR_URLS } from './sampleAssets'

const imageMap = new Map<string, HTMLImageElement>()
const pendingMap = new Map<string, Promise<HTMLImageElement | null>>()

export function getCachedImageSync(src: string): HTMLImageElement | null {
  const img = imageMap.get(src)
  if (img && img.complete && img.naturalWidth > 0) return img
  if (!pendingMap.has(src)) {
    void loadCachedImage(src)
  }
  return null
}

export function loadCachedImage(src: string): Promise<HTMLImageElement | null> {
  const existing = imageMap.get(src)
  if (existing && existing.complete && existing.naturalWidth > 0) {
    return Promise.resolve(existing)
  }
  const inflight = pendingMap.get(src)
  if (inflight) return inflight

  const p = new Promise<HTMLImageElement | null>((resolve) => {
    const img = new Image()
    img.crossOrigin = 'anonymous'
    img.onload = () => {
      imageMap.set(src, img)
      pendingMap.delete(src)
      resolve(img)
    }
    img.onerror = () => {
      pendingMap.delete(src)
      resolve(null)
    }
    img.src = src
  })
  pendingMap.set(src, p)
  return p
}

export async function preloadSlideImages(slides: Slide[]): Promise<void> {
  const urls = new Set<string>(['./promo-logo.jpg'])
  for (const s of slides) {
    if (s.customBackgroundUrl) urls.add(s.customBackgroundUrl)
    for (const img of s.images) {
      if (img.src) urls.add(img.src)
    }
  }
  await Promise.all(Array.from(urls).map((u) => loadCachedImage(u)))
  for (const url of [...GIRL_AVATAR_URLS, ...BOY_AVATAR_URLS]) {
    if (!imageMap.has(url)) void loadCachedImage(url)
  }
}
