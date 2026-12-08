import type { RecordedVideoAsset, StudioSettings } from '../types/studio'

export function buildReelCaption(clip: RecordedVideoAsset | null, settings: StudioSettings): string {
  const isWheel = clip?.gameId === 'lucky-number-wheel'
  const title = clip ? clip.gameTitle : '3D Challenge Reel'
  const hook = isWheel ? 'CHOOSE YOUR LUCKY NUMBER!' : 'CAN YOU FIND THE BALL?'
  const question = isWheel ? 'COMMENT YOUR LUCKY NUMBER!' : 'WHICH CUP HOLDS THE BALL?'
  const { engagementText, endingText } = settings.overlays
  const hashtags = isWheel
    ? '#LuckyNumber #SpinTheWheel #NumberChallenge #ReelsGame #YouthGames'
    : '#CupAndBall #ShellGame #VisualChallenge #ReelsGame #YouthGames'

  return [
    `${title} — ${hook}`,
    '',
    `${question}`,
    `${engagementText}`,
    '',
    `${endingText}`,
    '',
    '🎁 ऐसे मजेदार गेम खेलें और शानदार Rewards जीतें! हमारे पेज के Bio में दिए गए Telegram लिंक से चैनल से जुड़ें। 🎉',
    '',
    hashtags,
  ].join('\n')
}

export async function shareClipDirectlyToApp(
  clip: RecordedVideoAsset,
  settings: StudioSettings,
): Promise<{ ok: boolean; message: string }> {
  const caption = buildReelCaption(clip, settings)
  const fileName = `${clip.gameId}-${Date.now()}.${clip.fileExtension}`
  const file = new File([clip.blob], fileName, {
    type: clip.mimeType || (clip.fileExtension === 'mp4' ? 'video/mp4' : 'video/webm'),
  })

  if (typeof navigator !== 'undefined' && 'share' in navigator) {
    try {
      const nav = navigator as Navigator & { canShare?: (data: ShareData) => boolean }
      const payload: ShareData = {
        title: clip.gameTitle,
        text: caption,
        files: [file],
      }
      if (!nav.canShare || nav.canShare(payload)) {
        await navigator.share(payload)
        return {
          ok: true,
          message: 'Shared directly! Caption text is ready to paste into your Reels post.',
        }
      }
    } catch (err) {
      if (err instanceof Error && err.name === 'AbortError') {
        return { ok: false, message: 'Share cancelled by user.' }
      }
    }
  }

  return {
    ok: false,
    message:
      'Direct file share is not supported in this desktop browser — click Export MP4 below to download and upload to Instagram Reels.',
  }
}

export function downloadRecordedClip(clip: RecordedVideoAsset): void {
  const a = document.createElement('a')
  a.href = clip.objectUrl
  a.download = `${clip.gameId}-9x16-${clip.durationSec}s.${clip.fileExtension}`
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
}
