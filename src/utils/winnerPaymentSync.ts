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

const CURATED_INDIAN_WINNER_NAMES: string[] = [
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

// Expand pool to 350+ realistic 3-word Indian full names (First + Father + Surname)
const EXTRA_FEMALE_FIRST = [
  'Aarti', 'Aditi', 'Akanksha', 'Amruta', 'Ananya', 'Anjali', 'Archana', 'Asha', 'Ashwini', 'Avani',
  'Bhavna', 'Deepali', 'Divya', 'Gauri', 'Gayatri', 'Harshada', 'Ishita', 'Janvi', 'Jyoti', 'Kajal',
  'Kavita', 'Kavya', 'Khushi', 'Kirti', 'Komal', 'Kriti', 'Madhuri', 'Manisha', 'Mansi', 'Mayuri',
  'Meera', 'Monika', 'Muskan', 'Nandini', 'Navya', 'Neha', 'Nidhi', 'Nikita', 'Pallavi', 'Payal',
  'Pooja', 'Prajakta', 'Pranjal', 'Pratiksha', 'Priya', 'Priyanka', 'Radha', 'Rani', 'Rasika', 'Reena',
  'Rhea', 'Ritika', 'Riya', 'Rohini', 'Roshni', 'Rupali', 'Rutuja', 'Sakshi', 'Samiksha', 'Sanika',
  'Sayali', 'Seema', 'Sheetal', 'Shilpa', 'Shivani', 'Shraddha', 'Shravani', 'Shreya', 'Shruti', 'Shweta',
  'Simran', 'Smita', 'Sneha', 'Snehal', 'Sonal', 'Sonali', 'Suhani', 'Sujata', 'Sunita', 'Supriya',
  'Swati', 'Tanvi', 'Tejaswini', 'Trupti', 'Vaidehi', 'Vaishali', 'Vandana', 'Varsha', 'Vidhi', 'Yogita',
]
const EXTRA_MALE_FIRST = [
  'Aarav', 'Abhishek', 'Aditya', 'Ajinkya', 'Akash', 'Amit', 'Amol', 'Aniket', 'Ankur', 'Arjun',
  'Ashish', 'Atharva', 'Bhavesh', 'Chaitanya', 'Chetan', 'Darshan', 'Deepak', 'Devendra', 'Dhananjay', 'Dinesh',
  'Ganesh', 'Gaurav', 'Girish', 'Harsh', 'Harshad', 'Hemant', 'Hrishikesh', 'Jatin', 'Karan', 'Karthik',
  'Kaustubh', 'Ketan', 'Kiran', 'Kishor', 'Kunal', 'Mahesh', 'Mandar', 'Manish', 'Mayur', 'Milind',
  'Mohit', 'Nikhil', 'Nilesh', 'Nitin', 'Omkar', 'Onkar', 'Pankaj', 'Parag', 'Pradeep', 'Pramod',
  'Pranav', 'Prasad', 'Prashant', 'Pratik', 'Pravin', 'Rahul', 'Rajesh', 'Rakesh', 'Ramesh', 'Rishabh',
  'Ritesh', 'Rohan', 'Rohit', 'Rushikesh', 'Rutvik', 'Sachin', 'Sagar', 'Sameer', 'Sandeep', 'Sanket',
  'Santosh', 'Sarvesh', 'Saurabh', 'Shantanu', 'Shubham', 'Siddharth', 'Soham', 'Sumit', 'Sunil', 'Suraj',
  'Suresh', 'Swapnil', 'Tanmay', 'Tarun', 'Tejas', 'Tushar', 'Umesh', 'Vaibhav', 'Varun', 'Vijay',
  'Vikram', 'Vinayak', 'Vishal', 'Vivek', 'Yash', 'Yogesh',
]
const EXTRA_FATHER_NAMES = [
  'Anil', 'Arvind', 'Ashok', 'Babasaheb', 'Balasaheb', 'Chandrakant', 'Dattatray', 'Deepak', 'Dilip', 'Dinesh',
  'Eknath', 'Ganesh', 'Govind', 'Hemant', 'Jagdish', 'Jayant', 'Kailas', 'Kiran', 'Kishor', 'Laxman',
  'Madhukar', 'Mahendra', 'Mahesh', 'Manohar', 'Mohan', 'Narayan', 'Nitin', 'Pandurang', 'Prabhakar', 'Pradeep',
  'Prakash', 'Pramod', 'Pravin', 'Rajendra', 'Rajesh', 'Rakesh', 'Ramakant', 'Ramesh', 'Ravindra', 'Sadanand',
  'Sanjay', 'Santosh', 'Satish', 'Sharad', 'Shivaji', 'Shrikant', 'Subhash', 'Sudhir', 'Suhas', 'Sunil',
  'Suresh', 'Tukaram', 'Uday', 'Vasant', 'Vijay', 'Vikram', 'Vinod', 'Vishnu', 'Vitthal', 'Yogesh',
]
const EXTRA_SURNAMES = [
  'Patil', 'Kulkarni', 'Deshmukh', 'Joshi', 'Shinde', 'Pawar', 'Jadhav', 'More', 'Kadam', 'Sawant',
  'Bhosale', 'Kale', 'Gokhale', 'Chavan', 'Salunkhe', 'Jagtap', 'Thorat', 'Kumbhar', 'Shelke', 'Rane',
  'Suryawanshi', 'Marathe', 'Gadgil', 'Mundhe', 'Raut', 'Patankar', 'Khot', 'Patwardhan', 'Bansode', 'Naik',
  'Mane', 'Phadke', 'Ganjave', 'Deshpande', 'Apte', 'Bhave', 'Chaudhari', 'Gaikwad', 'Ghodke', 'Ingale',
  'Kamble', 'Kshirsagar', 'Lokhande', 'Mahajan', 'Mali', 'Narkhede', 'Nikam', 'Panchal', 'Pardeshi', 'Sonawane',
  'Tambe', 'Thakur', 'Waghmare', 'Zambre', 'Sharma', 'Verma', 'Gupta', 'Tiwari', 'Mishra', 'Nair',
]

function buildExpandedIndianWinnerPool(): string[] {
  const seen = new Set<string>(CURATED_INDIAN_WINNER_NAMES.map((n) => n.toLowerCase()))
  const list = [...CURATED_INDIAN_WINNER_NAMES]
  const totalGenerated = 260
  for (let i = 0; i < totalGenerated; i += 1) {
    const isFemale = i % 2 === 0
    const first = isFemale
      ? EXTRA_FEMALE_FIRST[(i * 7 + 3) % EXTRA_FEMALE_FIRST.length]
      : EXTRA_MALE_FIRST[(i * 11 + 5) % EXTRA_MALE_FIRST.length]
    const father = EXTRA_FATHER_NAMES[(i * 13 + 7) % EXTRA_FATHER_NAMES.length]
    const surname = EXTRA_SURNAMES[(i * 17 + 9) % EXTRA_SURNAMES.length]
    if (first.toLowerCase() === father.toLowerCase()) continue
    const fullName = `${first} ${father} ${surname}`
    const key = fullName.toLowerCase()
    if (!seen.has(key)) {
      seen.add(key)
      list.push(fullName)
    }
  }
  return list
}

const INDIAN_WINNER_NAMES: string[] = buildExpandedIndianWinnerPool()

// Persistent browser history of already-shown winner names so daily videos never repeat a name until pool finishes
const USED_NAMES_STORAGE_KEY = 'svs_used_winner_names_v1'
const usedIndianNames = new Set<string>()
let usedNamesLoaded = false

function loadUsedNamesSet(): Set<string> {
  if (!usedNamesLoaded) {
    usedNamesLoaded = true
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        const raw = window.localStorage.getItem(USED_NAMES_STORAGE_KEY)
        if (raw) {
          const parsed = JSON.parse(raw)
          if (Array.isArray(parsed)) {
            for (const item of parsed) {
              if (typeof item === 'string' && item.trim()) {
                usedIndianNames.add(item.trim().toLowerCase())
              }
            }
          }
        }
      }
    } catch {
      // Ignore storage read errors in restricted contexts
    }
  }
  return usedIndianNames
}

function saveUsedNamesSet(set: Set<string>): void {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.setItem(USED_NAMES_STORAGE_KEY, JSON.stringify(Array.from(set)))
    }
  } catch {
    // Ignore storage write errors in restricted contexts
  }
}

function shuffleCopy<T>(items: T[]): T[] {
  const arr = [...items]
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[arr[i], arr[j]] = [arr[j], arr[i]]
  }
  return arr
}

export function pickNextUniqueIndianNames(count: number, currentNames: string[] = []): string[] {
  const used = loadUsedNamesSet()
  const currentSet = new Set(currentNames.map((n) => n.trim().toLowerCase()).filter(Boolean))
  for (const name of currentNames) {
    const trimmed = name.trim().toLowerCase()
    if (trimmed) used.add(trimmed)
  }

  let available = INDIAN_WINNER_NAMES.filter(
    (name) => !used.has(name.toLowerCase()) && !currentSet.has(name.toLowerCase()),
  )

  if (available.length < count) {
    used.clear()
    for (const name of currentNames) {
      const trimmed = name.trim().toLowerCase()
      if (trimmed) used.add(trimmed)
    }
    available = INDIAN_WINNER_NAMES.filter((name) => !currentSet.has(name.toLowerCase()))
  }

  const chosen = shuffleCopy(available).slice(0, count)
  for (const name of chosen) {
    used.add(name.toLowerCase())
  }
  saveUsedNamesSet(used)
  return chosen
}

export function pickFreshWinnerForNewVideo(): string {
  return pickNextUniqueIndianNames(1)[0] ?? 'Pooja Amol Patil'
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
  options?: { forceFreshFaces?: boolean },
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

  return syncWinnerNamesToPaymentSlides(updatedTextSlides, normalized, options)
}

/**
 * Syncs winner names, Boy/Girl winner avatar (if not custom-uploaded), and ₹ amounts into
 * Slide 2 (Winner Portrait) + Slide 3 (Payment Proof card(s)), using today's live date & time.
 */
export function syncWinnerNamesToPaymentSlides(
  slides: Slide[],
  explicitWinners?: ParsedWinnerEntry[],
  options?: { forceFreshFaces?: boolean },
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
        const isBuiltInWinner =
          im.src.startsWith('data:image/svg+xml') || /^\.\/winner-(?:boy|girl)-\d+\.jpg$/.test(im.src)
        return {
          ...im,
          src: isBuiltInWinner
            ? createSampleWinnerAvatar(safeName, im.borderColor || '#f59e0b', `WINNER ${safeAmt}`, {
                currentSrc: im.src,
                forceFreshFace: options?.forceFreshFaces,
              })
            : im.src,
          label: '',
          subLabel: '',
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
