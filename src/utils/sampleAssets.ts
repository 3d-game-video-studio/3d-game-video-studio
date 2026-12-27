/**
 * Procedural sample artwork generators (in-memory SVG data URLs)
 * Fresh bright white & clean studio cards so default Winner & Payment Proof slides look crisp.
 */

function svgToDataUrl(svg: string): string {
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`
}

const FEMALE_FIRST_NAMES = new Set([
  'pooja', 'puja', 'sneha', 'priya', 'neha', 'vaishali', 'mansi', 'tanvi', 'shruti', 'komal',
  'pallavi', 'rutuja', 'divya', 'ashwini', 'shweta', 'sonal', 'nandini', 'meera', 'sayali',
  'sayli', 'priyanka', 'shraddha', 'kavita', 'aarti', 'ananya', 'anjali', 'ritika', 'nidhi',
  'simran', 'swati', 'bhavna', 'sakshi', 'lakshmi', 'suhani', 'roshni', 'ishita', 'payal',
  'reena', 'kriti', 'sohini', 'riya', 'shreya', 'gauri', 'prajakta', 'amruta', 'rohini',
  'mayuri', 'sonali', 'rupali', 'manisha', 'dipali', 'deepali', 'yogita', 'kajal', 'monika',
  'pranjal', 'seema', 'rani', 'radha', 'rekha', 'sunita', 'anita', 'kavya', 'diya', 'aditi',
  'kirti', 'nikita', 'harshada', 'tejaswini', 'vaidehi', 'gayatri', 'madhuri', 'supriya',
  'snehal', 'vidya', 'varsha', 'bhagyashree', 'samiksha', 'sanika', 'saniya', 'janvi',
  'shravani', 'tanushree', 'namrata', 'rasika', 'sujata', 'archana', 'swapnali', 'sheetal',
  'rashmi', 'shilpa', 'meenal', 'trupti', 'amisha', 'khushi', 'naina', 'muskan', 'pratiksha',
  'akanksha', 'shivani', 'shiwani', 'jyoti', 'smita', 'savita', 'vandana', 'kalpana', 'usha',
  'asha', 'nisha', 'sangeeta', 'mamta', 'geeta', 'meena', 'hema', 'shobha', 'lalita', 'padma',
  'vidhi', 'ishwari', 'arya', 'aarya', 'navya', 'avani', 'siya', 'tara', 'pihu', 'rhea', 'zoya',
  'snehalata',
])

export function inferWinnerGender(winnerName: string): 'female' | 'male' {
  const first = (winnerName.trim().split(/\s+/)[0] || '').toLowerCase().replace(/[^a-z]/g, '')
  if (!first) return 'male'
  if (FEMALE_FIRST_NAMES.has(first)) return 'female'
  if (/(ika|ita|shree|priya|devi|lata|vati)$/.test(first)) return 'female'
  return 'male'
}

export function createSampleWinnerAvatar(
  winnerName: string,
  accentHex: string,
  rankLabel: string,
): string {
  const gender = inferWinnerGender(winnerName)
  const avatarArtwork =
    gender === 'female'
      ? `
      <!-- Girl Back Long Hair -->
      <path d="M88 158 C84 96 116 62 160 62 C204 62 236 96 232 158 L244 244 C222 254 198 258 160 258 C122 258 98 254 76 244 Z" fill="#1e1b4b"/>
      <!-- Girl Shoulders / Kurti Outfit -->
      <path d="M74 298 C78 228 114 202 160 202 C206 202 242 228 246 298 Z" fill="${accentHex}"/>
      <path d="M134 206 L160 238 L186 206" fill="none" stroke="#fde047" stroke-width="4" stroke-linecap="round"/>
      <!-- Neck -->
      <rect x="144" y="176" width="32" height="34" rx="14" fill="#f1b894"/>
      <!-- Girl Face -->
      <ellipse cx="160" cy="142" rx="46" ry="50" fill="#f4c19f"/>
      <!-- Blush cheeks -->
      <ellipse cx="131" cy="152" rx="8" ry="4.5" fill="#fb7185" fill-opacity="0.35"/>
      <ellipse cx="189" cy="152" rx="8" ry="4.5" fill="#fb7185" fill-opacity="0.35"/>
      <!-- Front Parted Hair + Cute Hairband/Clip -->
      <path d="M112 132 C112 86 140 74 160 74 C180 74 208 86 208 132 C196 108 178 100 160 104 C142 100 124 108 112 132 Z" fill="#1e1b4b"/>
      <path d="M114 114 Q160 88 206 114" fill="none" stroke="#f59e0b" stroke-width="5" stroke-linecap="round"/>
      <!-- Cute Earrings -->
      <circle cx="114" cy="156" r="4.5" fill="#fbbf24"/>
      <circle cx="206" cy="156" r="4.5" fill="#fbbf24"/>
      <!-- Eyes & Eyebrows & Bindi & Smile -->
      <path d="M132 128 Q140 123 148 127" fill="none" stroke="#1e1b4b" stroke-width="3" stroke-linecap="round"/>
      <path d="M172 127 Q180 123 188 128" fill="none" stroke="#1e1b4b" stroke-width="3" stroke-linecap="round"/>
      <circle cx="141" cy="139" r="5" fill="#0f172a"/>
      <circle cx="179" cy="139" r="5" fill="#0f172a"/>
      <circle cx="142.5" cy="137.5" r="1.6" fill="#ffffff"/>
      <circle cx="180.5" cy="137.5" r="1.6" fill="#ffffff"/>
      <circle cx="160" cy="126" r="2.6" fill="#e11d48"/>
      <path d="M146 162 Q160 175 174 162" fill="none" stroke="#be123c" stroke-width="3.5" stroke-linecap="round"/>`
      : `
      <!-- Boy Shoulders / Sporty Jacket -->
      <path d="M70 298 C74 226 112 200 160 200 C208 200 246 226 250 298 Z" fill="${accentHex}"/>
      <path d="M130 202 L160 246 L190 202 Z" fill="#ffffff" fill-opacity="0.92"/>
      <path d="M142 204 L160 232 L178 204" fill="none" stroke="#f59e0b" stroke-width="3.5" stroke-linejoin="round"/>
      <!-- Neck -->
      <rect x="142" y="176" width="36" height="34" rx="14" fill="#e8ae86"/>
      <!-- Ears -->
      <ellipse cx="111" cy="144" rx="7" ry="12" fill="#e8ae86"/>
      <ellipse cx="209" cy="144" rx="7" ry="12" fill="#e8ae86"/>
      <!-- Boy Face -->
      <ellipse cx="160" cy="140" rx="46" ry="51" fill="#f0ba94"/>
      <!-- Stylish Short Quiff Hair -->
      <path d="M111 136 C108 86 134 62 166 64 C196 66 212 88 209 136 C204 114 190 100 170 98 C144 96 122 108 111 136 Z" fill="#0f172a"/>
      <path d="M132 76 Q166 56 196 82" fill="none" stroke="#334155" stroke-width="4" stroke-linecap="round"/>
      <!-- Eyes, Eyebrows & Confident Smile -->
      <path d="M130 126 Q140 121 150 125" fill="none" stroke="#0f172a" stroke-width="3.6" stroke-linecap="round"/>
      <path d="M170 125 Q180 121 190 126" fill="none" stroke="#0f172a" stroke-width="3.6" stroke-linecap="round"/>
      <circle cx="141" cy="138" r="5" fill="#0f172a"/>
      <circle cx="179" cy="138" r="5" fill="#0f172a"/>
      <circle cx="142.5" cy="136.5" r="1.6" fill="#ffffff"/>
      <circle cx="180.5" cy="136.5" r="1.6" fill="#ffffff"/>
      <path d="M144 162 Q160 176 176 162" fill="none" stroke="#9a3412" stroke-width="3.6" stroke-linecap="round"/>`

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="320" height="320" viewBox="0 0 320 320">
    <defs>
      <radialGradient id="bg" cx="50%" cy="35%" r="72%">
        <stop offset="0%" stop-color="#ffffff"/>
        <stop offset="68%" stop-color="#f1f5f9"/>
        <stop offset="100%" stop-color="${accentHex}" stop-opacity="0.28"/>
      </radialGradient>
      <linearGradient id="ring" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#f59e0b"/>
        <stop offset="50%" stop-color="${accentHex}"/>
        <stop offset="100%" stop-color="#0ea5e9"/>
      </linearGradient>
    </defs>
    <rect width="320" height="320" fill="url(#bg)"/>
    ${avatarArtwork}
    <circle cx="160" cy="160" r="150" fill="none" stroke="url(#ring)" stroke-width="12"/>
    <rect x="66" y="250" width="188" height="42" rx="21" fill="${accentHex}" stroke="#ffffff" stroke-width="2.5"/>
    <text x="160" y="277" text-anchor="middle" font-family="Arial,sans-serif" font-weight="900" font-size="18" fill="#ffffff">${rankLabel}</text>
  </svg>`
  return svgToDataUrl(svg)
}

export function formatTodayPaymentDateTime(offsetMinutes = 0): string {
  const dt = new Date(Date.now() - offsetMinutes * 60_000)
  const day = dt.getDate()
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
  const mon = months[dt.getMonth()]
  let hours = dt.getHours()
  const mins = String(dt.getMinutes()).padStart(2, '0')
  const ampm = hours >= 12 ? 'PM' : 'AM'
  hours = hours % 12 || 12
  return `${day} ${mon} ${dt.getFullYear()} • ${hours}:${mins} ${ampm}`
}

const ONES_WORDS = [
  '',
  'One',
  'Two',
  'Three',
  'Four',
  'Five',
  'Six',
  'Seven',
  'Eight',
  'Nine',
  'Ten',
  'Eleven',
  'Twelve',
  'Thirteen',
  'Fourteen',
  'Fifteen',
  'Sixteen',
  'Seventeen',
  'Eighteen',
  'Nineteen',
]
const TENS_WORDS = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety']

function twoDigitWords(n: number): string {
  if (n <= 0) return ''
  if (n < 20) return ONES_WORDS[n]
  const t = Math.floor(n / 10)
  const o = n % 10
  return o ? `${TENS_WORDS[t]} ${ONES_WORDS[o]}` : TENS_WORDS[t]
}

function threeDigitWords(n: number): string {
  const h = Math.floor(n / 100)
  const rem = n % 100
  const parts: string[] = []
  if (h > 0) parts.push(`${ONES_WORDS[h]} Hundred`)
  if (rem > 0) parts.push(twoDigitWords(rem))
  return parts.join(' ')
}

function amountToRupeesWords(amountText: string): string {
  const num = Number(amountText.replace(/[^\d]/g, ''))
  if (!Number.isFinite(num) || num <= 0) return 'Rupees Zero Only'
  if (num >= 100_000_000) return `Rupees ${num.toLocaleString('en-IN')} Only`
  const crore = Math.floor(num / 10_000_000)
  const lakh = Math.floor((num % 10_000_000) / 100_000)
  const thousand = Math.floor((num % 100_000) / 1_000)
  const rest = num % 1_000
  const parts: string[] = []
  if (crore > 0) parts.push(`${twoDigitWords(crore)} Crore`)
  if (lakh > 0) parts.push(`${twoDigitWords(lakh)} Lakh`)
  if (thousand > 0) parts.push(`${twoDigitWords(thousand)} Thousand`)
  if (rest > 0) parts.push(threeDigitWords(rest))
  return `Rupees ${parts.join(' ')} Only`
}

export function createSamplePaymentReceipt(
  amountText: string,
  recipientName: string,
  upiRef: string,
  timeText = formatTodayPaymentDateTime(),
): string {
  const safeName = (recipientName.trim() || 'Winner').slice(0, 28)
  const nameParts = safeName.split(/\s+/).filter(Boolean)
  const initials =
    nameParts.length >= 2
      ? `${nameParts[0][0] ?? ''}${nameParts[nameParts.length - 1][0] ?? ''}`.toUpperCase()
      : (nameParts[0]?.slice(0, 2) ?? 'W').toUpperCase()
  const last4 = (upiRef.replace(/\D/g, '').slice(-4) || '1038').padStart(4, '0')
  const rupeesWords = amountToRupeesWords(amountText)
  const wordsSize = rupeesWords.length > 34 ? 12 : 14
  const amtSize = amountText.length > 8 ? 38 : 44
  const amtTickX = Math.min(380, Math.max(150, 36 + Math.round(amountText.length * amtSize * 0.63) + 24))
  const toNameSize =
    safeName.length > 23 ? 17 : safeName.length > 18 ? 19 : safeName.length > 14 ? 21 : 24
  const blueBadgeX = Math.min(324, Math.max(140, 36 + Math.round(safeName.length * toNameSize * 0.61) + 18))

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="440" height="620" viewBox="0 0 440 620">
    <!-- Light Paytm-Blue Screen Backdrop matching uploaded screenshot (440x620 = exact 9:16 card aspect) -->
    <rect width="440" height="620" rx="28" fill="#eef4fc" stroke="#cbd5e1" stroke-width="3"/>

    <!-- Top Header Row: Back Arrow + Sent Successfully | Share  Help -->
    <path d="M36 42 L22 42 M22 42 L29 35 M22 42 L29 49" fill="none" stroke="#1e293b" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>
    <text x="50" y="48" font-family="Arial,sans-serif" font-weight="800" font-size="19" fill="#0f172a">Sent Successfully</text>
    <text x="372" y="47" text-anchor="end" font-family="Arial,sans-serif" font-weight="700" font-size="15" fill="#1d4ed8">Share</text>
    <text x="418" y="47" text-anchor="end" font-family="Arial,sans-serif" font-weight="700" font-size="15" fill="#1d4ed8">Help</text>

    <!-- Main Crisp White Rounded Receipt Card -->
    <rect x="16" y="74" width="408" height="528" rx="24" fill="#ffffff" stroke="#e2e8f0" stroke-width="2"/>

    <!-- Section 1: Amount + Green Verified Seal Tick -->
    <text x="36" y="118" font-family="Arial,sans-serif" font-weight="700" font-size="16" fill="#1e293b">Amount</text>
    <text x="36" y="174" font-family="Arial,sans-serif" font-weight="900" font-size="${amtSize}" fill="#0f172a">${amountText}</text>
    <circle cx="${amtTickX}" cy="158" r="19" fill="#10b981"/>
    <path d="M${amtTickX - 8} 158 L${amtTickX - 2} 164 L${amtTickX + 9} 152" fill="none" stroke="#ffffff" stroke-width="3.8" stroke-linecap="round" stroke-linejoin="round"/>

    <!-- Amount in Words -->
    <text x="36" y="212" font-family="Arial,sans-serif" font-weight="600" font-size="${wordsSize}" fill="#334155">${rupeesWords}</text>

    <!-- Money Transfer Green Pill + Edit -->
    <rect x="36" y="236" width="144" height="34" rx="17" fill="#eaf5e6" stroke="#c8e2be" stroke-width="1.3"/>
    <rect x="46" y="246" width="17" height="13" rx="2" fill="#a7f3d0" stroke="#059669" stroke-width="1.3"/>
    <text x="54" y="256" text-anchor="middle" font-family="Arial,sans-serif" font-weight="900" font-size="9" fill="#065f46">₹</text>
    <text x="70" y="257" font-family="Arial,sans-serif" font-weight="700" font-size="13" fill="#1e293b">Money Transfer</text>
    <text x="198" y="258" font-family="Arial,sans-serif" font-weight="700" font-size="14" fill="#1d4ed8">Edit</text>

    <!-- Card Horizontal Divider -->
    <line x1="34" y1="298" x2="406" y2="298" stroke="#e5e7eb" stroke-width="1.6"/>

    <!-- Section 2: To + Winner Name + Blue Tick + Purple Initials Avatar -->
    <text x="36" y="336" font-family="Arial,sans-serif" font-weight="700" font-size="15" fill="#334155">To</text>
    <text x="36" y="372" font-family="Arial,sans-serif" font-weight="900" font-size="${toNameSize}" fill="#0f172a">${safeName}</text>
    <circle cx="${blueBadgeX}" cy="364" r="11" fill="#0ea5e9"/>
    <path d="M${blueBadgeX - 5} 364 L${blueBadgeX - 1} 368 L${blueBadgeX + 5} 360" fill="none" stroke="#ffffff" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>

    <!-- Right Lavender Initials Circle (like KG) -->
    <circle cx="372" cy="374" r="29" fill="#e0e7ff"/>
    <text x="372" y="382" text-anchor="middle" font-family="Arial,sans-serif" font-weight="800" font-size="20" fill="#4f46e5">${initials}</text>

    <!-- UPI ID + SOLID BLACK REDACTION LINE DRAWN OVER UPI ID -->
    <text x="36" y="408" font-family="Arial,sans-serif" font-weight="600" font-size="14" fill="#1e293b">UPI ID:</text>
    <text x="92" y="408" font-family="Arial,sans-serif" font-weight="600" font-size="14" fill="#475569">winner_${last4}@okicici</text>
    <rect x="88" y="393" width="218" height="22" rx="6" fill="#09090b"/>
    <path d="M90 404 L302 403" stroke="#000000" stroke-width="17" stroke-linecap="round"/>

    <!-- on Google Pay Badge Row -->
    <text x="36" y="440" font-family="Arial,sans-serif" font-weight="600" font-size="14" fill="#334155">on</text>
    <circle cx="66" cy="435" r="7" fill="#3b82f6"/>
    <circle cx="72" cy="435" r="5" fill="#10b981"/>
    <text x="84" y="440" font-family="Arial,sans-serif" font-weight="700" font-size="14" fill="#334155">Google Pay</text>

    <!-- Pay Again & View History Pill Buttons -->
    <rect x="36" y="468" width="128" height="38" rx="19" fill="#ffffff" stroke="#1d4ed8" stroke-width="1.6"/>
    <text x="100" y="492" text-anchor="middle" font-family="Arial,sans-serif" font-weight="700" font-size="14" fill="#1d4ed8">Pay Again</text>

    <rect x="176" y="468" width="146" height="38" rx="19" fill="#ffffff" stroke="#1d4ed8" stroke-width="1.6"/>
    <text x="249" y="492" text-anchor="middle" font-family="Arial,sans-serif" font-weight="700" font-size="14" fill="#1d4ed8">View History</text>

    <!-- Subtle Bottom Strip with Live Date & Time + Verified Seal -->
    <line x1="34" y1="530" x2="406" y2="530" stroke="#f1f5f9" stroke-width="1.5"/>
    <text x="220" y="558" text-anchor="middle" font-family="Arial,sans-serif" font-weight="700" font-size="13" fill="#475569">${timeText}</text>
    <text x="220" y="582" text-anchor="middle" font-family="Arial,sans-serif" font-weight="700" font-size="12" fill="#059669">✓ Verified UPI Payment • UPI Privacy Protected</text>
  </svg>`
  return svgToDataUrl(svg)
}

export function createPromoSealLogoDataUrl(): string {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="480" height="480" viewBox="0 0 480 480">
    <defs>
      <radialGradient id="medallion" cx="42%" cy="30%" r="72%">
        <stop offset="0%" stop-color="#8b5cf6"/>
        <stop offset="55%" stop-color="#6d28d9"/>
        <stop offset="100%" stop-color="#3b0764"/>
      </radialGradient>
      <linearGradient id="goldRim" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#fef08a"/>
        <stop offset="45%" stop-color="#f59e0b"/>
        <stop offset="100%" stop-color="#b45309"/>
      </linearGradient>
      <linearGradient id="goldRibbon" x1="0%" y1="0%" x2="100%" y2="0%">
        <stop offset="0%" stop-color="#fde047"/>
        <stop offset="50%" stop-color="#fbbf24"/>
        <stop offset="100%" stop-color="#f59e0b"/>
      </linearGradient>
    </defs>
    <circle cx="240" cy="240" r="232" fill="url(#goldRim)"/>
    <circle cx="240" cy="240" r="214" fill="url(#medallion)" stroke="#ffffff" stroke-width="4" stroke-opacity="0.75"/>
    <circle cx="240" cy="240" r="198" fill="none" stroke="#fde047" stroke-width="3" stroke-dasharray="10 8" stroke-opacity="0.8"/>
    <path d="M90 120 A185 185 0 0 1 390 120" fill="none" stroke="#ffffff" stroke-width="6" stroke-opacity="0.2" stroke-linecap="round"/>

    <!-- Mini Gold Crown Emblem -->
    <path d="M188 108 L182 68 L214 88 L240 54 L266 88 L298 68 L292 108 Z" fill="url(#goldRim)" stroke="#fef08a" stroke-width="2.5"/>
    <rect x="188" y="112" width="104" height="10" rx="5" fill="#fde047"/>

    <!-- Hindi Headline inside Circle Logo -->
    <text x="240" y="178" text-anchor="middle" font-family="'Yatra One','Noto Sans Devanagari','Poppins',Arial,sans-serif" font-weight="900" font-size="42" fill="#ffffff">टास्क पूरा करो</text>
    <text x="240" y="232" text-anchor="middle" font-family="'Yatra One','Noto Sans Devanagari','Poppins',Arial,sans-serif" font-weight="900" font-size="46" fill="#fde047">और जीतो</text>

    <!-- Gold Ribbon Pill for REWARD / CASH PRIZE -->
    <rect x="40" y="262" width="400" height="72" rx="36" fill="url(#goldRibbon)" stroke="#ffffff" stroke-width="4"/>
    <text x="240" y="307" text-anchor="middle" font-family="'Orbitron','Poppins',Arial,sans-serif" font-weight="900" font-size="27" fill="#0f172a">REWARD / CASH PRIZE</text>

    <!-- Bottom Accent Stars -->
    <text x="240" y="388" text-anchor="middle" font-family="Arial,sans-serif" font-weight="900" font-size="28" fill="#fde047">★  ★  ★</text>
  </svg>`
  return svgToDataUrl(svg)
}
