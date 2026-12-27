import type { ImageElement, Slide, TextElement } from '../types/editor'
import { nextId } from '../data/defaultTemplate'
import {
  createSamplePaymentReceipt,
  createSampleWinnerAvatar,
  formatTodayPaymentDateTime,
} from './sampleAssets'

export interface ParsedWinnerEntry {
  name: string
  amountText: string
  numericAmount: number
}

const INDIAN_WINNER_NAMES: string[] = [
  'Pooja Amol Patil',
  'Kiran Raju Ganjave',
  'Sneha Pravin Kulkarni',
  'Sagar Ramesh Shinde',
  'Priya Mahesh Deshmukh',
  'Aditya Pravin Pawar',
  'Neha Rajesh Shinde',
  'Siddharth Deepak More',
  'Vaishali Pradeep Kale',
  'Pratik Ganesh Sawant',
  'Mansi Vijay Gokhale',
  'Omkar Suresh Bhosale',
  'Tanvi Ashok Bhosale',
  'Nikhil Sanjay Joshi',
  'Shruti Ganesh Chavan',
  'Ritesh Ashok Kadam',
  'Komal Sanjay Kadam',
  'Gaurav Vijay Phadke',
  'Pallavi Kiran Naik',
  'Saurabh Mahesh Mane',
  'Rutuja Ramesh Salunkhe',
  'Harshad Kiran Naik',
  'Divya Mohan Thorat',
  'Mayur Rajesh Salunkhe',
  'Ashwini Prakash Jagtap',
  'Abhishek Mohan Thorat',
  'Shweta Dilip Kumbhar',
  'Akash Vitthal Rane',
  'Sonal Rajendra Shelke',
  'Vivek Prakash Jagtap',
  'Nandini Narayan Suryawanshi',
  'Chetan Dilip Kumbhar',
  'Meera Subhash Marathe',
  'Tushar Santosh Gadgil',
  'Sayali Chandrakant Mundhe',
  'Kunal Rajendra Shelke',
  'Priyanka Eknath Raut',
  'Deepak Narayan Suryawanshi',
  'Shraddha Arvind Patankar',
  'Swapnil Subhash Marathe',
  'Kavita Suresh Joshi',
  'Tejas Pandurang Khot',
  'Aarti Santosh More',
  'Pankaj Chandrakant Mundhe',
  'Ananya Anil Patwardhan',
  'Yashwant Dattatray Bansode',
  'Anjali Sunil Gupta',
  'Prashant Eknath Raut',
  'Ritika Mahendra Tiwari',
  'Varun Arvind Patankar',
  'Nidhi Dinesh Mishra',
  'Sanket Babasaheb Chavan',
  'Simran Vikram Kapoor',
  'Mohit Sunil Gupta',
  'Swati Rakesh Agarwal',
  'Rahul Mahendra Tiwari',
  'Bhavna Manish Srivastava',
  'Vikash Harish Yadav',
  'Sakshi Krishnan Nair',
  'Shubham Dinesh Mishra',
  'Lakshmi Subramanian Iyer',
  'Karan Pankaj Malhotra',
  'Suhani Kantilal Patel',
  'Arjun Vikram Kapoor',
  'Roshni Bharat Parmar',
  'Rajat Mukesh Saxena',
  'Ishita Yogesh Bhatt',
  'Deepanshu Rakesh Agarwal',
  'Payal Baldev Chaudhary',
  'Harshit Manish Srivastava',
  'Reena Mohan Prajapati',
  'Tarun Krishnan Nair',
  'Kriti Kumar Sinha',
  'Karthik Subramanian Iyer',
  'Sohini Debashish Chatterjee',
  'Divakar Srinivas Reddy',
  'Riya Pradeep Roy',
  'Nitin Jayant Kulkarni',
  'Shreya Tapas Mukherjee',
  'Manish Kantilal Patel',
  'Gauri Pravin Deshpande',
  'Hardik Bharat Parmar',
  'Prajakta Vivek Joshi',
  'Yuvraj Jitendra Rathod',
  'Amruta Sagar Kadam',
  'Pranav Yogesh Bhatt',
  'Rohini Nitin Chavan',
  'Sandeep Baldev Chaudhary',
  'Mayuri Sachin Kulkarni',
  'Dinesh Mohan Prajapati',
  'Sonali Hemant Sawant',
  'Arvind Pratap Rajput',
  'Rupali Tukaram More',
  'Naveen Kumar Sinha',
  'Manisha Rajendra Patil',
  'Ankur Debashish Chatterjee',
  'Dipali Suresh Pawar',
  'Subham Pradeep Roy',
  'Yogita Pandurang Shinde',
  'Rohan Prabhakar Kulkarni',
  'Aarav Rajesh Sharma',
  'Vikram Anil Joshi',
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

  if (winnerSlide) {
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
    if (parsed.length > 0) return parsed
  }

  const paymentSlide =
    slides.find((s) => /payment/i.test(s.title) && s.images.some((im) => im.kind === 'payment')) ||
    slides.find((s) => s.images.some((im) => im.kind === 'payment'))

  if (!paymentSlide) return []

  return paymentSlide.images
    .filter((im) => im.kind === 'payment')
    .map((im) => {
      const name = im.label.trim() || 'Winner'
      const amtMatch = im.subLabel.match(/₹\s*([\d,]*)/)
      const rawDigits = amtMatch ? amtMatch[1].replace(/\s+/g, '') : '500'
      const amountText = `₹${rawDigits}`
      const numericAmount = Number(rawDigits.replace(/[^\d]/g, '')) || 0
      return { name, amountText, numericAmount }
    })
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
    fontSize: existing?.fontSize ?? (totalRows > 4 ? 35 : 42),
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
    const cleanDigits = w.amount.replace(/[^\d,]/g, '')
    const amountText = `₹${cleanDigits}`
    const numericAmount = Number(cleanDigits.replace(/[^\d]/g, '')) || 0
    return { name: cleanName, amountText, numericAmount }
  })

  const updatedTextSlides = slides.map((slide) => {
    const isWinnerAnnounce = /winners?\s*(list|announcement)|कल के विनर/i.test(slide.title)
    const isWinningTeam = /winning\s*team/i.test(slide.title)
    if (!isWinnerAnnounce && !isWinningTeam) return slide

    const nonWinnerTexts = slide.texts.filter((t) => !WINNER_LINE_RE.test(t.text))
    const existingWinnerTexts = slide.texts.filter((t) => WINNER_LINE_RE.test(t.text))

    const targetList = isWinningTeam ? normalized.slice(0, 2) : normalized
    const isSinglePhotoSlide = /कल के विनर/i.test(slide.title)
    const nextWinnerRows = targetList.map((w, idx) =>
      buildSyncedWinnerRow(
        idx,
        w,
        targetList.length,
        existingWinnerTexts[idx],
        isWinningTeam ? 46 : isSinglePhotoSlide ? 78 : 34,
      ),
    )

    // Keep heading/labels first, winner rows at bottom cleanly
    return {
      ...slide,
      texts: [...nonWinnerTexts, ...nextWinnerRows],
    }
  })

  return syncWinnerNamesToPaymentSlides(updatedTextSlides, normalized)
}

function getInitials(name: string): string {
  const parts = (name.trim() || 'W').split(/\s+/).filter(Boolean)
  if (parts.length >= 2) {
    return `${parts[0][0] ?? ''}${parts[parts.length - 1][0] ?? ''}`.toUpperCase()
  }
  return (parts[0]?.slice(0, 2) ?? 'W').toUpperCase()
}

/**
 * Syncs winner names, winner portrait initials (if not custom-uploaded), and ₹ amounts into
 * Slide 2 (Winner Portrait) + Slide 3 (Payment Proof card(s)), using today's live date & time.
 */
export function syncWinnerNamesToPaymentSlides(
  slides: Slide[],
  explicitWinners?: ParsedWinnerEntry[],
): Slide[] {
  const winners = explicitWinners && explicitWinners.length > 0 ? explicitWinners : parseWinnersFromSlides(slides)
  if (winners.length === 0) return slides

  const totalPaid = winners.reduce((acc, w) => acc + w.numericAmount, 0)
  const borderPalette = ['#10b981', '#f59e0b', '#7c3aed', '#0ea5e9', '#ec4899']

  return slides.map((slide) => {
    const isWinnerSlide = /कल के विनर|winners?\s*(list|announcement)/i.test(slide.title)
    const isPaymentSlide =
      /payment|पेमेंट/i.test(slide.title) || slide.images.some((im) => im.kind === 'payment')

    let nextImages = slide.images
    let nextTexts = slide.texts

    if (isWinnerSlide) {
      const firstWinner = winners[0]
      const safeName = firstWinner.name.trim() || 'Winner'
      const safeAmt = firstWinner.amountText === '₹' ? '₹500' : firstWinner.amountText
      nextImages = slide.images.map((im) => {
        if (im.kind !== 'winner') return im
        const isSampleSvg = im.src.startsWith('data:image/svg+xml')
        return {
          ...im,
          src: isSampleSvg
            ? createSampleWinnerAvatar(getInitials(safeName), im.borderColor || '#f59e0b', `WINNER ${safeAmt}`)
            : im.src,
          label: safeName,
          subLabel: `${safeAmt} WINNER`,
        }
      })
    }

    if (isPaymentSlide) {
      const nonPaymentImages = nextImages.filter((im) => im.kind !== 'payment')
      const existingPayments = nextImages.filter((im) => im.kind === 'payment')

      const firstPay = existingPayments[0]
      const cardW = firstPay?.width ?? 54
      const cardH = firstPay?.height ?? 40
      const baseY = firstPay ? Math.max(54, Math.min(68, Math.round(firstPay.y))) : 63

      const slideDur = Math.max(2, slide.durationSec)
      const startOffset = 0.25
      const step = Math.max(0.42, (slideDur - 0.85) / winners.length)
      const stackOffsets = [
        { dx: -2, dy: -1, rot: -3.0 },
        { dx: 2, dy: 0, rot: 2.6 },
        { dx: -1, dy: 1, rot: -1.8 },
        { dx: 1, dy: 1.5, rot: 1.6 },
        { dx: 0, dy: 2, rot: -1.2 },
      ]

      const nextPayments: ImageElement[] = winners.map((w, idx) => {
        const prev = existingPayments[idx]
        const upiRef = `UPI-${48291030 + idx * 7}`
        const dateStr = formatTodayPaymentDateTime((winners.length - idx) * 2)
        const isUserUploadedPhoto = Boolean(prev && !prev.src.startsWith('data:image/svg+xml'))
        const animDelay = winners.length === 1 ? 0.25 : Number((startOffset + idx * step).toFixed(2))
        const pose = winners.length === 1 ? { dx: 0, dy: 0, rot: 0 } : stackOffsets[idx % stackOffsets.length]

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
          y: baseY + pose.dy,
          width: cardW,
          height: cardH,
          borderRadius: 'rounded',
          borderColor: prev?.borderColor ?? borderPalette[idx % borderPalette.length],
          animDelay,
          rotationDeg: pose.rot,
        }
      })

      nextImages = [...nonPaymentImages, ...nextPayments]
      nextTexts = nextTexts.map((t) => {
        if (/TOTAL PAID|कुल पेमेंट/i.test(t.text) && totalPaid > 0) {
          return {
            ...t,
            text: `आज कुल पेमेंट: ₹${totalPaid.toLocaleString('en-IN')}+`,
          }
        }
        return t
      })
    }

    return {
      ...slide,
      images: nextImages,
      texts: nextTexts,
    }
  })
}
