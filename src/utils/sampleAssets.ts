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
      <!-- Soft Studio Back-Hair Volume with 3D Gradient & Rim Sheen -->
      <path d="M74 176 C68 92 108 46 160 46 C212 46 252 92 246 176 L262 272 C232 288 196 292 160 292 C124 292 88 288 58 272 Z" fill="url(#hair3d)" filter="url(#softDrop)"/>
      <path d="M84 168 C82 100 116 58 160 58 C204 58 238 100 236 168" fill="none" stroke="#6d4c7d" stroke-width="5" stroke-opacity="0.32" stroke-linecap="round"/>

      <!-- 3D Shaded Outfit (Top + Collar Trim + Shoulder Depth) -->
      <path d="M56 320 C62 232 104 206 160 206 C216 206 258 232 264 320 Z" fill="url(#outfitGrad)" filter="url(#softDrop)"/>
      <path d="M126 208 Q160 250 194 208" fill="none" stroke="#fde047" stroke-width="4.5" stroke-linecap="round"/>
      <path d="M132 210 Q160 242 188 210" fill="url(#skinShadow)" opacity="0.25"/>

      <!-- Neck + Cast Chin Shadow -->
      <rect x="142" y="176" width="36" height="42" rx="16" fill="url(#neckGrad)"/>
      <ellipse cx="160" cy="192" rx="22" ry="9" fill="#9a5b3c" fill-opacity="0.38"/>

      <!-- Ears + Gold Pearl Studs -->
      <ellipse cx="108" cy="144" rx="8" ry="13" fill="url(#skinShadow)"/>
      <ellipse cx="212" cy="144" rx="8" ry="13" fill="url(#skinShadow)"/>
      <circle cx="108" cy="155" r="4.5" fill="url(#goldGrad)"/>
      <circle cx="212" cy="155" r="4.5" fill="url(#goldGrad)"/>

      <!-- 3D Sculpted Face -->
      <path d="M110 132 C110 86 132 70 160 70 C188 70 210 86 210 132 C210 166 188 192 160 194 C132 192 110 166 110 132 Z" fill="url(#skin3d)" filter="url(#headGlow)"/>

      <!-- Soft 3D Cheek Blush -->
      <ellipse cx="129" cy="150" rx="12" ry="7" fill="url(#blushGrad)"/>
      <ellipse cx="191" cy="150" rx="12" ry="7" fill="url(#blushGrad)"/>

      <!-- Front Parted Voluminous Hair + Highlight Strand -->
      <path d="M107 136 C106 78 134 56 160 56 C186 56 214 78 213 136 C203 108 184 94 164 98 C144 92 120 108 107 136 Z" fill="url(#hair3d)"/>
      <path d="M116 98 Q144 74 176 82" fill="none" stroke="#9d7bb0" stroke-width="4" stroke-opacity="0.45" stroke-linecap="round"/>

      <!-- Expressive Eyebrows & Upper Eyelashes -->
      <path d="M126 121 Q138 114 150 120" fill="none" stroke="#24192c" stroke-width="3.2" stroke-linecap="round"/>
      <path d="M170 120 Q182 114 194 121" fill="none" stroke="#24192c" stroke-width="3.2" stroke-linecap="round"/>

      <!-- Realistic Glossy 3D Eyes (Sclera + Brown Iris + Pupil + Specular Glint) -->
      <ellipse cx="139" cy="134" rx="10" ry="7.5" fill="#ffffff"/>
      <ellipse cx="181" cy="134" rx="10" ry="7.5" fill="#ffffff"/>
      <circle cx="139" cy="134" r="6" fill="url(#irisGrad)"/>
      <circle cx="181" cy="134" r="6" fill="url(#irisGrad)"/>
      <circle cx="139" cy="134" r="3.1" fill="#09090b"/>
      <circle cx="181" cy="134" r="3.1" fill="#09090b"/>
      <circle cx="141.3" cy="131.6" r="2.1" fill="#ffffff"/>
      <circle cx="183.3" cy="131.6" r="2.1" fill="#ffffff"/>
      <circle cx="137" cy="136" r="0.9" fill="#ffffff" fill-opacity="0.8"/>
      <circle cx="179" cy="136" r="0.9" fill="#ffffff" fill-opacity="0.8"/>
      <path d="M128 131 Q139 124 150 132" fill="none" stroke="#1a1426" stroke-width="2.6" stroke-linecap="round"/>
      <path d="M170 132 Q181 124 192 131" fill="none" stroke="#1a1426" stroke-width="2.6" stroke-linecap="round"/>

      <!-- Subtle Bindi + Soft 3D Nose Shading -->
      <circle cx="160" cy="121" r="2.5" fill="#e11d48"/>
      <path d="M160 132 L158 148 Q160 151 164 148" fill="none" stroke="#c88562" stroke-width="2.2" stroke-linecap="round"/>
      <ellipse cx="160" cy="147" rx="4" ry="2.2" fill="#ffe2cc" fill-opacity="0.65"/>

      <!-- Warm 3D Smile with Subtle Lip & Teeth Highlight -->
      <path d="M145 162 Q160 176 175 162 Q160 165 145 162 Z" fill="#ffffff"/>
      <path d="M143 161 Q160 156 177 161" fill="none" stroke="#be123c" stroke-width="2.6" stroke-linecap="round"/>
      <path d="M144 162 Q160 178 176 162" fill="none" stroke="#be123c" stroke-width="3" stroke-linecap="round"/>`
      : `
      <!-- 3D Shaded Hoodie / Layered Casual Jacket -->
      <path d="M54 320 C60 228 104 202 160 202 C216 202 260 228 266 320 Z" fill="url(#outfitGrad)" filter="url(#softDrop)"/>
      <path d="M120 204 L160 258 L200 204 Z" fill="#f8fafc"/>
      <path d="M112 204 Q160 248 208 204" fill="none" stroke="#0f172a" stroke-opacity="0.16" stroke-width="5"/>
      <path d="M146 218 L146 266 M174 218 L174 266" stroke="#cbd5e1" stroke-width="2.8" stroke-linecap="round"/>

      <!-- Neck + Cast Chin Shadow -->
      <rect x="140" y="176" width="40" height="42" rx="16" fill="url(#neckGrad)"/>
      <ellipse cx="160" cy="193" rx="24" ry="10" fill="#8f5133" fill-opacity="0.42"/>

      <!-- 3D Ears -->
      <ellipse cx="106" cy="142" rx="8.5" ry="14" fill="url(#skinShadow)"/>
      <ellipse cx="214" cy="142" rx="8.5" ry="14" fill="url(#skinShadow)"/>
      <path d="M106 136 Q103 142 106 149" fill="none" stroke="#b97553" stroke-width="2"/>
      <path d="M214 136 Q217 142 214 149" fill="none" stroke="#b97553" stroke-width="2"/>

      <!-- 3D Sculpted Male Face -->
      <path d="M108 130 C108 82 132 66 160 66 C188 66 212 82 212 130 C212 168 188 194 160 196 C132 194 108 168 108 130 Z" fill="url(#skin3d)" filter="url(#headGlow)"/>

      <!-- Subtle Jaw / Cheekbone Shading -->
      <ellipse cx="127" cy="152" rx="11" ry="6.5" fill="url(#blushGrad)" opacity="0.55"/>
      <ellipse cx="193" cy="152" rx="11" ry="6.5" fill="url(#blushGrad)" opacity="0.55"/>

      <!-- 3D Textured Modern Quiff Hair with Volume & Sheen -->
      <path d="M106 134 C102 74 130 44 168 46 C202 48 218 76 214 134 C208 106 194 92 172 90 C146 88 122 100 106 134 Z" fill="url(#hair3d)" filter="url(#softDrop)"/>
      <path d="M126 68 Q166 44 198 76" fill="none" stroke="#64748b" stroke-width="5" stroke-opacity="0.4" stroke-linecap="round"/>
      <path d="M138 78 Q166 64 192 84" fill="none" stroke="#94a3b8" stroke-width="2.5" stroke-opacity="0.32" stroke-linecap="round"/>

      <!-- Confident Expressive Eyebrows -->
      <path d="M124 119 Q138 112 151 118" fill="none" stroke="#1e293b" stroke-width="4" stroke-linecap="round"/>
      <path d="M169 118 Q182 112 196 119" fill="none" stroke="#1e293b" stroke-width="4" stroke-linecap="round"/>

      <!-- Realistic Glossy 3D Eyes -->
      <ellipse cx="139" cy="133" rx="10" ry="7.4" fill="#ffffff"/>
      <ellipse cx="181" cy="133" rx="10" ry="7.4" fill="#ffffff"/>
      <circle cx="139" cy="133" r="5.9" fill="url(#irisGrad)"/>
      <circle cx="181" cy="133" r="5.9" fill="url(#irisGrad)"/>
      <circle cx="139" cy="133" r="3" fill="#09090b"/>
      <circle cx="181" cy="133" r="3" fill="#09090b"/>
      <circle cx="141.4" cy="130.6" r="2.1" fill="#ffffff"/>
      <circle cx="183.4" cy="130.6" r="2.1" fill="#ffffff"/>
      <circle cx="137" cy="135" r="0.9" fill="#ffffff" fill-opacity="0.75"/>
      <circle cx="179" cy="135" r="0.9" fill="#ffffff" fill-opacity="0.75"/>
      <path d="M128 130 Q139 124 150 130" fill="none" stroke="#0f172a" stroke-width="2.2" stroke-linecap="round"/>
      <path d="M170 130 Q181 124 192 130" fill="none" stroke="#0f172a" stroke-width="2.2" stroke-linecap="round"/>

      <!-- Soft 3D Nose Bridge & Tip -->
      <path d="M160 128 L158 147 Q160 151 165 147" fill="none" stroke="#bd7a56" stroke-width="2.4" stroke-linecap="round"/>
      <ellipse cx="160" cy="146" rx="4.5" ry="2.4" fill="#ffe2cc" fill-opacity="0.6"/>

      <!-- Warm Confident Smile with Teeth Highlight -->
      <path d="M143 162 Q160 177 177 162 Q160 165 143 162 Z" fill="#ffffff"/>
      <path d="M142 162 Q160 158 178 162" fill="none" stroke="#9a3412" stroke-width="2.4" stroke-linecap="round"/>
      <path d="M143 162 Q160 179 177 162" fill="none" stroke="#9a3412" stroke-width="2.8" stroke-linecap="round"/>`

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="320" height="320" viewBox="0 0 320 320">
    <defs>
      <radialGradient id="bg" cx="50%" cy="34%" r="74%">
        <stop offset="0%" stop-color="#ffffff"/>
        <stop offset="52%" stop-color="#e0f2fe"/>
        <stop offset="100%" stop-color="${accentHex}" stop-opacity="0.42"/>
      </radialGradient>
      <linearGradient id="ring" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#f59e0b"/>
        <stop offset="50%" stop-color="${accentHex}"/>
        <stop offset="100%" stop-color="#0ea5e9"/>
      </linearGradient>
      <radialGradient id="skin3d" cx="42%" cy="32%" r="68%">
        <stop offset="0%" stop-color="#ffe1c9"/>
        <stop offset="52%" stop-color="#f3bc96"/>
        <stop offset="100%" stop-color="#cf875e"/>
      </radialGradient>
      <linearGradient id="skinShadow" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stop-color="#ebad84"/>
        <stop offset="100%" stop-color="#c47b52"/>
      </linearGradient>
      <linearGradient id="neckGrad" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stop-color="#d58e66"/>
        <stop offset="100%" stop-color="#ecae85"/>
      </linearGradient>
      <radialGradient id="blushGrad" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stop-color="#fb7185" stop-opacity="0.45"/>
        <stop offset="100%" stop-color="#fb7185" stop-opacity="0"/>
      </radialGradient>
      <radialGradient id="irisGrad" cx="40%" cy="35%" r="65%">
        <stop offset="0%" stop-color="#6b3f24"/>
        <stop offset="100%" stop-color="#1e1108"/>
      </radialGradient>
      <linearGradient id="hair3d" x1="20%" y1="0%" x2="80%" y2="100%">
        <stop offset="0%" stop-color="#33263e"/>
        <stop offset="55%" stop-color="#191321"/>
        <stop offset="100%" stop-color="#0b0810"/>
      </linearGradient>
      <linearGradient id="outfitGrad" x1="25%" y1="0%" x2="75%" y2="100%">
        <stop offset="0%" stop-color="${accentHex}"/>
        <stop offset="100%" stop-color="#0f172a"/>
      </linearGradient>
      <linearGradient id="goldGrad" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#fef08a"/>
        <stop offset="100%" stop-color="#d97706"/>
      </linearGradient>
      <filter id="softDrop" x="-12%" y="-12%" width="124%" height="124%">
        <feDropShadow dx="0" dy="5" stdDeviation="5" flood-color="#0f172a" flood-opacity="0.22"/>
      </filter>
      <filter id="headGlow" x="-10%" y="-10%" width="120%" height="120%">
        <feDropShadow dx="0" dy="4" stdDeviation="4" flood-color="#7c2d12" flood-opacity="0.18"/>
      </filter>
    </defs>

    <!-- Soft Studio Bokeh Circular Backdrop -->
    <rect width="320" height="320" fill="url(#bg)"/>
    <circle cx="72" cy="78" r="34" fill="#ffffff" fill-opacity="0.45"/>
    <circle cx="252" cy="96" r="24" fill="#ffffff" fill-opacity="0.38"/>
    <circle cx="236" cy="212" r="28" fill="#fef08a" fill-opacity="0.26"/>

    ${avatarArtwork}

    <circle cx="160" cy="160" r="150" fill="none" stroke="url(#ring)" stroke-width="12"/>
    <rect x="64" y="256" width="192" height="40" rx="20" fill="${accentHex}" stroke="#ffffff" stroke-width="2.5"/>
    <text x="160" y="282" text-anchor="middle" font-family="Arial,sans-serif" font-weight="900" font-size="17" fill="#ffffff">${rankLabel}</text>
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
