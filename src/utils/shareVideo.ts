import type { RecordedVideoAsset, StudioSettings } from '../types/studio'

export function buildDailyReelCaption(
  clip: RecordedVideoAsset | null,
  settings: StudioSettings,
): string {
  const title = clip?.gameTitle ?? 'Daily 3D Entertainment Game'
  return `${title} — ${settings.endingHeadline}\n${settings.endingSubheadline} ${settings.endingCta}\n\n${settings.disclaimerText}`
}

export async function shareClipDirectlyToApp(
  clip: RecordedVideoAsset,
  settings: StudioSettings,
): Promise<{ ok: boolean; message: string }> {
  const caption = buildDailyReelCaption(clip, settings)

  if (typeof navigator === 'undefined' || typeof navigator.share !== 'function') {
    return {
      ok: false,
      message:
        'Direct app share sheet is supported on mobile browsers (Android Chrome / iOS Safari over HTTPS). On this desktop browser, use Preview or Download.',
    }
  }

  // Strip codec suffix (e.g. ";codecs=vp9,opus") so mobile share sheets accept the File MIME cleanly
  const cleanMime = clip.mimeType.split(';')[0].trim() || (clip.fileExtension === 'mp4' ? 'video/mp4' : 'video/webm')
  const fileName = `${clip.gameId}.${clip.fileExtension}`
  const file = new File([clip.blob], fileName, { type: cleanMime })

  try {
    if (typeof navigator.canShare === 'function' && navigator.canShare({ files: [file] })) {
      await navigator.share({
        title: `${clip.gameTitle} — 3D Game & Video Studio`,
        text: caption,
        files: [file],
      })
      return {
        ok: true,
        message: 'Video sent directly via mobile app share sheet (no phone storage download needed).',
      }
    }

    // Some browsers don't allow sharing .webm files directly; report honestly instead of pretending
    return {
      ok: false,
      message: `This browser/device does not allow direct file sharing for .${clip.fileExtension.toUpperCase()} via the web share sheet. On Android Chrome/iOS Safari HTTPS with MP4 support it opens the bottom app sheet directly; otherwise download and upload manually.`,
    }
  } catch (err) {
    if ((err as Error)?.name === 'AbortError') {
      return { ok: false, message: 'Share cancelled.' }
    }
    return {
      ok: false,
      message: `Could not open app share sheet: ${(err as Error)?.message || 'unsupported file share'}.`,
    }
  }
}
