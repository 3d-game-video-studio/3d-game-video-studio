import type { ImageElement, Slide } from '../types/editor'
import { createSamplePaymentReceipt, formatTodayPaymentDateTime } from './sampleAssets'

export interface ParsedWinnerEntry {
  name: string
  amountText: string
  numericAmount: number
}

const WINNER_LINE_RE = /^\s*(?:\d+[.)]\s*)?(.+?)\s*[—–-]+\s*(₹?\s*[\d,]+)\s*$/

export function parseWinnersFromSlides(slides: Slide[]): ParsedWinnerEntry[] {
  const winnerSlide =
    slides.find((s) => /winner\s*announcement/i.test(s.title)) ||
    slides.find((s) => s.texts.some((t) => WINNER_LINE_RE.test(t.text)))

  if (!winnerSlide) return []

  const parsed: ParsedWinnerEntry[] = []
  for (const txt of winnerSlide.texts) {
    const m = txt.text.match(WINNER_LINE_RE)
    if (!m) continue
    const name = m[1].trim()
    const rawAmt = m[2].replace(/\s+/g, '')
    const amountText = rawAmt.startsWith('₹') ? rawAmt : `₹${rawAmt}`
    const numericAmount = Number(rawAmt.replace(/[^\d]/g, '')) || 0
    if (name) {
      parsed.push({ name, amountText, numericAmount })
    }
  }
  return parsed
}

/**
 * Syncs winner names & ₹ amounts from Winner Announcement into zoomed-in sequential
 * Payment Successful proof cards (one after another at center), using today's live date & time.
 */
export function syncWinnerNamesToPaymentSlides(slides: Slide[]): Slide[] {
  const winners = parseWinnersFromSlides(slides)
  if (winners.length === 0) return slides

  const totalPaid = winners.reduce((acc, w) => acc + w.numericAmount, 0)
  const borderPalette = ['#10b981', '#f59e0b', '#7c3aed', '#0ea5e9']

  return slides.map((slide) => {
    const isPaymentSlide =
      /payment/i.test(slide.title) || slide.images.some((im) => im.kind === 'payment')
    if (!isPaymentSlide) return slide

    const nonPaymentImages = slide.images.filter((im) => im.kind !== 'payment')
    const existingPayments = slide.images.filter((im) => im.kind === 'payment')

    const slideDur = Math.max(2, slide.durationSec)
    const startOffset = 0.15
    const step = Math.max(1.1, (slideDur - 0.55) / winners.length)

    const nextPayments: ImageElement[] = winners.map((w, idx) => {
      const prev = existingPayments[idx]
      const upiRef = `UPI-${48291030 + idx * 7}`
      const dateStr = formatTodayPaymentDateTime((winners.length - idx) * 2)
      const isUserUploadedPhoto = Boolean(prev && !prev.src.startsWith('data:image/svg+xml'))
      const animDelay = Number((startOffset + idx * step).toFixed(2))
      const nextDelay = Number((startOffset + (idx + 1) * step).toFixed(2))
      const hideAtSec = idx < winners.length - 1 ? Number((nextDelay + 0.58).toFixed(2)) : undefined

      return {
        id: prev?.id ?? `pay-sync-${idx + 1}-${Date.now()}`,
        kind: 'payment',
        src: isUserUploadedPhoto
          ? prev!.src
          : createSamplePaymentReceipt(w.amountText, w.name, upiRef, dateStr),
        label: `${w.amountText} PAID`,
        subLabel: `${w.name} • Verified`,
        x: 50,
        y: 55,
        width: 60,
        height: 48,
        borderRadius: 'rounded',
        borderColor: borderPalette[idx % borderPalette.length],
        animDelay,
        hideAtSec,
      }
    })

    const nextTexts = slide.texts.map((t) => {
      if (/TOTAL PAID/i.test(t.text) && totalPaid > 0) {
        return {
          ...t,
          y: 89,
          text: `TOTAL PAID TODAY: ₹${totalPaid.toLocaleString('en-IN')}+`,
        }
      }
      return t
    })

    return {
      ...slide,
      images: [...nonPaymentImages, ...nextPayments],
      texts: nextTexts,
    }
  })
}
