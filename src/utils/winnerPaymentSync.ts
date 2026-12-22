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

function getPaymentLayoutSlots(count: number): Array<{ x: number; y: number; width: number; height: number }> {
  if (count <= 1) {
    return [{ x: 50, y: 55, width: 40, height: 35 }]
  }
  if (count === 2) {
    return [
      { x: 27, y: 55, width: 39, height: 34 },
      { x: 73, y: 55, width: 39, height: 34 },
    ]
  }
  return [
    { x: 30, y: 41, width: 28, height: 22 },
    { x: 70, y: 41, width: 28, height: 22 },
    { x: 30, y: 69, width: 28, height: 22 },
    { x: 70, y: 69, width: 28, height: 22 },
  ]
}

/**
 * Automatically syncs winner names & ₹ amounts from Winner Announcement into
 * Payment Successful proof cards, using today's live date & time.
 */
export function syncWinnerNamesToPaymentSlides(slides: Slide[]): Slide[] {
  const winners = parseWinnersFromSlides(slides)
  if (winners.length === 0) return slides

  // Show up to 4 winners (latest 4 if user added >4 so newly added winners are always visible!)
  const shownWinners = winners.length > 4 ? winners.slice(-4) : winners
  const totalPaid = winners.reduce((acc, w) => acc + w.numericAmount, 0)
  const slots = getPaymentLayoutSlots(shownWinners.length)
  const borderPalette = ['#10b981', '#f59e0b', '#7c3aed', '#0ea5e9']

  return slides.map((slide) => {
    const isPaymentSlide =
      /payment/i.test(slide.title) || slide.images.some((im) => im.kind === 'payment')
    if (!isPaymentSlide) return slide

    const nonPaymentImages = slide.images.filter((im) => im.kind !== 'payment')
    const existingPayments = slide.images.filter((im) => im.kind === 'payment')

    const nextPayments: ImageElement[] = shownWinners.map((w, idx) => {
      const prev = existingPayments[idx]
      const slot = slots[idx]
      const upiRef = `UPI-${48291030 + idx * 7}`
      const dateStr = formatTodayPaymentDateTime((shownWinners.length - idx) * 2)
      const isUserUploadedPhoto = Boolean(prev && !prev.src.startsWith('data:image/svg+xml'))

      return {
        id: prev?.id ?? `pay-sync-${idx + 1}-${Date.now()}`,
        kind: 'payment',
        src: isUserUploadedPhoto
          ? prev!.src
          : createSamplePaymentReceipt(w.amountText, w.name, upiRef, dateStr),
        label: `${w.amountText} PAID`,
        subLabel: `${w.name} • Verified`,
        x: slot.x,
        y: slot.y,
        width: slot.width,
        height: slot.height,
        borderRadius: 'rounded',
        borderColor: borderPalette[idx % borderPalette.length],
        animDelay: 0.2 + idx * 0.25,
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
