import type { ImageElement, Slide, TextElement } from '../types/editor'
import { nextId } from '../data/defaultTemplate'
import { createSamplePaymentReceipt, formatTodayPaymentDateTime } from './sampleAssets'

export interface ParsedWinnerEntry {
  name: string
  amountText: string
  numericAmount: number
}

const INDIAN_WINNER_NAMES: string[] = [
  'Kiran Deshpande',
  'Sagar Shinde',
  'Neha Kulkarni',
  'Aditya Pawar',
  'Pooja Jadhav',
  'Siddharth More',
  'Vaishali Kale',
  'Pratik Sawant',
  'Mansi Gokhale',
  'Omkar Bhosale',
  'Tanvi Deshmukh',
  'Nikhil Joshi',
  'Shruti Chavan',
  'Ritesh Kadam',
  'Ananya Patwardhan',
  'Gaurav Phadke',
  'Komal Gaikwad',
  'Saurabh Mane',
  'Pallavi Shirke',
  'Harshad Naik',
  'Rutuja Salunkhe',
  'Mayur Nimbalkar',
  'Divya Sonawane',
  'Abhishek Thorat',
  'Snehalata Waghmare',
  'Akash Rane',
  'Ashwini Borkar',
  'Vivek Jagtap',
  'Shweta Mahajan',
  'Chetan Kumbhar',
  'Pranjal Oak',
  'Tushar Gadgil',
  'Aarti Chitare',
  'Kunal Shelke',
  'Sonal Bapat',
  'Deepak Suryawanshi',
  'Nandini Kamble',
  'Swapnil Marathe',
  'Meera Ghorpade',
  'Tejas Khot',
  'Gauri Zambre',
  'Pankaj Mundhe',
  'Sayali Tambe',
  'Yashwant Bansode',
  'Kavita Sathe',
  'Prashant Raut',
  'Priyanka Phanse',
  'Varun Patankar',
  'Shraddha Gokhale',
  'Sanket Chavan',
  'Mohit Gupta',
  'Anjali Verma',
  'Rahul Tiwari',
  'Ritika Sharma',
  'Vikash Yadav',
  'Shubham Mishra',
  'Nidhi Pandey',
  'Karan Malhotra',
  'Simran Kaur',
  'Arjun Kapoor',
  'Megha Chauhan',
  'Rajat Saxena',
  'Swati Dubey',
  'Deepanshu Agarwal',
  'Bhavna Tripathi',
  'Harshit Srivastava',
  'Sakshi Nair',
  'Tarun Menon',
  'Lakshmi Iyer',
  'Karthik Reddy',
  'Divakar Krishnan',
  'Sowmya Rao',
  'Nitin Desai',
  'Suhani Patel',
  'Manish Shah',
  'Kruti Parmar',
  'Hardik Mehta',
  'Roshni Rathod',
  'Yuvraj Solanki',
  'Ishita Bhatt',
  'Pranav Thakkar',
  'Kajal Chaudhary',
  'Sandeep Soni',
  'Payal Prajapati',
  'Dinesh Rajput',
  'Reena Bishnoi',
  'Arvind Sinha',
  'Monika Chatterjee',
  'Naveen Sen',
  'Kriti Mukherjee',
  'Ankur Das',
  'Sohini Banerjee',
  'Subham Roy',
  'Riya Ghosh',
  'Soumya Bose',
  'Ayan Chatterjee',
  'Ishaan Kapoor',
  'Pallab Verma',
  'Shreya Iyer',
  'Aryan Malhotra',
]

// Strictly in-memory set tracking every name already used in this session (never repeats until pool finishes)
const usedIndianNames = new Set<string>()

function shuffleCopy<T>(items: T[]): T[] {
  const arr = [...items]
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[arr[i], arr[j]] = [arr[j], arr[i]]
  }
  return arr
}

export function pickNextUniqueIndianNames(count: number, currentNames: string[]): string[] {
  const currentSet = new Set(currentNames.map((n) => n.trim().toLowerCase()).filter(Boolean))
  for (const name of currentNames) {
    const trimmed = name.trim()
    if (trimmed) usedIndianNames.add(trimmed)
  }

  let available = INDIAN_WINNER_NAMES.filter(
    (name) => !usedIndianNames.has(name) && !currentSet.has(name.toLowerCase()),
  )

  if (available.length < count) {
    usedIndianNames.clear()
    for (const name of currentNames) {
      const trimmed = name.trim()
      if (trimmed) usedIndianNames.add(trimmed)
    }
    available = INDIAN_WINNER_NAMES.filter((name) => !currentSet.has(name.toLowerCase()))
  }

  const chosen = shuffleCopy(available).slice(0, count)
  for (const name of chosen) {
    usedIndianNames.add(name)
  }
  return chosen
}

const WINNER_LINE_RE = /^\s*(?:\d+[.)]\s*)?(.*?)\s*[—–-]+\s*₹\s*([\d,]*)\s*$/

export function parseWinnersFromSlides(slides: Slide[]): ParsedWinnerEntry[] {
  const winnerSlide =
    slides.find((s) => /winners?\s*(list|announcement)/i.test(s.title)) ||
    slides.find((s) => s.texts.some((t) => WINNER_LINE_RE.test(t.text)))

  if (!winnerSlide) return []

  const parsed: ParsedWinnerEntry[] = []
  for (const txt of winnerSlide.texts) {
    const m = txt.text.match(WINNER_LINE_RE)
    if (!m) continue
    const name = m[1].trim()
    const rawDigits = m[2].replace(/\s+/g, '')
    const amountText = `₹${rawDigits}`
    const numericAmount = Number(rawDigits.replace(/[^\d]/g, '')) || 0
    parsed.push({ name, amountText, numericAmount })
  }
  return parsed
}

function buildSyncedWinnerRow(
  idx: number,
  w: ParsedWinnerEntry,
  totalRows: number,
  existing?: TextElement,
  startY = 34,
): TextElement {
  const palette = ['#f59e0b', '#7c3aed', '#0ea5e9', '#10b981', '#ec4899']
  const stepY = totalRows <= 4 ? 12 : totalRows === 5 ? 10 : Math.max(8, 42 / Math.max(1, totalRows))
  const y = existing ? existing.y : Math.min(78, Math.round((startY + idx * stepY) * 10) / 10)
  return {
    id: existing?.id ?? nextId('txt'),
    text: `${idx + 1}. ${w.name}  —  ${w.amountText}`,
    x: existing?.x ?? 50,
    y,
    fontSize: existing?.fontSize ?? (totalRows > 4 ? 40 : 44),
    color: existing?.color ?? '#0f172a',
    fontWeight: existing?.fontWeight ?? 900,
    fontFamily: existing?.fontFamily ?? 'hindi-arya',
    align: existing?.align ?? 'center',
    shape: existing?.shape,
    bgColor: existing?.bgColor ?? 'rgba(255, 255, 255, 0.97)',
    borderColor: existing?.borderColor ?? palette[idx % palette.length],
    glow: existing?.glow ?? false,
    animation: existing?.animation ?? 'pop-up',
    animDuration: existing?.animDuration ?? 0.4,
    animDelay: existing?.animDelay ?? Math.min(2.0, 0.2 + idx * 0.22),
  }
}

/**
 * Replaces the winner entries across Slide 2 (Winning Team), Slide 3 (Winner Announcement),
 * and Slide 4 (Payment Successful) seamlessly from an explicit list of { name, amountText }.
 */
export function applyWinnersListToSlides(
  slides: Slide[],
  winners: Array<{ name: string; amount: string }>,
): Slide[] {
  const normalized: ParsedWinnerEntry[] = winners.map((w) => {
    const cleanName = w.name
    const cleanRawAmt = w.amount.replace(/\s+/g, '')
    const amountText = cleanRawAmt.startsWith('₹') ? cleanRawAmt : `₹${cleanRawAmt}`
    const numericAmount = Number(cleanRawAmt.replace(/[^\d]/g, '')) || 0
    return { name: cleanName, amountText, numericAmount }
  })

  const updatedTextSlides = slides.map((slide) => {
    const isWinnerAnnounce = /winners?\s*(list|announcement)/i.test(slide.title)
    const isWinningTeam = /winning\s*team/i.test(slide.title)
    if (!isWinnerAnnounce && !isWinningTeam) return slide

    const nonWinnerTexts = slide.texts.filter((t) => !WINNER_LINE_RE.test(t.text))
    const existingWinnerTexts = slide.texts.filter((t) => WINNER_LINE_RE.test(t.text))

    const targetList = isWinningTeam ? normalized.slice(0, 2) : normalized
    const nextWinnerRows = targetList.map((w, idx) =>
      buildSyncedWinnerRow(
        idx,
        w,
        targetList.length,
        existingWinnerTexts[idx],
        isWinningTeam ? 46 : 34,
      ),
    )

    // Keep heading first, winner rows in middle, footer CTA last
    const heading = nonWinnerTexts[0] ? [nonWinnerTexts[0]] : []
    const tail = nonWinnerTexts.slice(1)
    return {
      ...slide,
      texts: [...heading, ...nextWinnerRows, ...tail],
    }
  })

  return syncWinnerNamesToPaymentSlides(updatedTextSlides)
}

/**
 * Syncs winner names & ₹ amounts from Winner Announcement into zoomed-in sequential
 * Payment Successful proof cards (one after another at center), using today's live date & time.
 */
export function syncWinnerNamesToPaymentSlides(slides: Slide[]): Slide[] {
  const winners = parseWinnersFromSlides(slides)
  if (winners.length === 0) return slides

  const totalPaid = winners.reduce((acc, w) => acc + w.numericAmount, 0)
  const borderPalette = ['#10b981', '#f59e0b', '#7c3aed', '#0ea5e9', '#ec4899']

  return slides.map((slide) => {
    const isPaymentSlide =
      /payment/i.test(slide.title) || slide.images.some((im) => im.kind === 'payment')
    if (!isPaymentSlide) return slide

    const nonPaymentImages = slide.images.filter((im) => im.kind !== 'payment')
    const existingPayments = slide.images.filter((im) => im.kind === 'payment')

    const slideDur = Math.max(2, slide.durationSec)
    const startOffset = 0.15
    const step = Math.max(0.42, (slideDur - 0.7) / winners.length)
    const stackOffsets = [
      { dx: -2, dy: -1, rot: -3.2 },
      { dx: 2, dy: 0, rot: 2.8 },
      { dx: -1, dy: 1, rot: -2.0 },
      { dx: 1, dy: 1.5, rot: 1.6 },
      { dx: 0, dy: 2, rot: -1.4 },
    ]

    const nextPayments: ImageElement[] = winners.map((w, idx) => {
      const prev = existingPayments[idx]
      const upiRef = `UPI-${48291030 + idx * 7}`
      const dateStr = formatTodayPaymentDateTime((winners.length - idx) * 2)
      const isUserUploadedPhoto = Boolean(prev && !prev.src.startsWith('data:image/svg+xml'))
      const animDelay = Number((startOffset + idx * step).toFixed(2))
      const pose = stackOffsets[idx % stackOffsets.length]

      const safeName = w.name.trim() || 'Winner'
      const safeAmt = w.amountText === '₹' ? '₹0' : w.amountText
      return {
        id: prev?.id ?? `pay-sync-${idx + 1}-${Date.now()}`,
        kind: 'payment',
        src: isUserUploadedPhoto
          ? prev!.src
          : createSamplePaymentReceipt(safeAmt, safeName, upiRef, dateStr),
        label: safeName,
        subLabel: `${safeAmt} • Paytm UPI ✓`,
        x: 50 + pose.dx,
        y: 54 + pose.dy,
        width: 58,
        height: 46,
        borderRadius: 'rounded',
        borderColor: borderPalette[idx % borderPalette.length],
        animDelay,
        rotationDeg: pose.rot,
      }
    })

    const nextTexts = slide.texts.map((t) => {
      if (/TOTAL PAID|कुल पेमेंट/i.test(t.text) && totalPaid > 0) {
        return {
          ...t,
          y: 89,
          text: `आज कुल पेमेंट: ₹${totalPaid.toLocaleString('en-IN')}+`,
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
