/**
 * Procedural sample artwork generators (in-memory SVG data URLs)
 * Fresh bright white & clean studio cards so default Winner & Payment Proof slides look crisp.
 */

function svgToDataUrl(svg: string): string {
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`
}

export function createSampleWinnerAvatar(
  initials: string,
  accentHex: string,
  rankLabel: string,
): string {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="320" height="320" viewBox="0 0 320 320">
    <defs>
      <radialGradient id="bg" cx="50%" cy="35%" r="72%">
        <stop offset="0%" stop-color="#ffffff"/>
        <stop offset="68%" stop-color="#f1f5f9"/>
        <stop offset="100%" stop-color="${accentHex}" stop-opacity="0.24"/>
      </radialGradient>
      <linearGradient id="ring" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#f59e0b"/>
        <stop offset="50%" stop-color="${accentHex}"/>
        <stop offset="100%" stop-color="#0ea5e9"/>
      </linearGradient>
    </defs>
    <rect width="320" height="320" fill="url(#bg)"/>
    <circle cx="160" cy="116" r="56" fill="#e2e8f0"/>
    <path d="M58 296 C58 220 262 220 262 296 Z" fill="#cbd5e1"/>
    <circle cx="160" cy="116" r="48" fill="#ffffff" stroke="${accentHex}" stroke-width="5"/>
    <text x="160" y="133" text-anchor="middle" font-family="Arial,sans-serif" font-weight="900" font-size="42" fill="#0f172a">${initials}</text>
    <circle cx="160" cy="160" r="150" fill="none" stroke="url(#ring)" stroke-width="12"/>
    <rect x="78" y="250" width="164" height="42" rx="21" fill="${accentHex}"/>
    <text x="160" y="277" text-anchor="middle" font-family="Arial,sans-serif" font-weight="900" font-size="19" fill="#ffffff">${rankLabel}</text>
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

export function createSamplePaymentReceipt(
  amountText: string,
  recipientName: string,
  upiRef: string,
  timeText = formatTodayPaymentDateTime(),
): string {
  const safeName = (recipientName.trim() || 'Winner').slice(0, 22)
  const initials = safeName
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() || '')
    .join('') || 'W'
  const last4 = (upiRef.replace(/\D/g, '').slice(-4) || '1038').padStart(4, '0')
  const nameFontSize = safeName.length > 15 ? 22 : 26

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="440" height="680" viewBox="0 0 440 680">
    <defs>
      <linearGradient id="ptmCard" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stop-color="#ffffff"/>
        <stop offset="100%" stop-color="#f0f9ff"/>
      </linearGradient>
      <linearGradient id="ptmTop" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#e0f7ff"/>
        <stop offset="100%" stop-color="#bae6fd"/>
      </linearGradient>
      <filter id="privacyBlur" x="-10%" y="-20%" width="120%" height="140%">
        <feGaussianBlur stdDeviation="2.6"/>
      </filter>
    </defs>

    <!-- Paytm Clean White Card Frame -->
    <rect width="440" height="680" rx="30" fill="url(#ptmCard)" stroke="#00BAF2" stroke-width="5"/>

    <!-- Top Paytm Header Bar -->
    <rect x="18" y="18" width="404" height="106" rx="22" fill="url(#ptmTop)"/>
    <!-- Paytm Two-Tone Wordmark -->
    <text x="172" y="66" text-anchor="end" font-family="Arial,sans-serif" font-weight="900" font-size="30" fill="#002970">Pay</text>
    <text x="172" y="66" text-anchor="start" font-family="Arial,sans-serif" font-weight="900" font-size="30" fill="#00BAF2">tm</text>
    <rect x="228" y="42" width="118" height="30" rx="15" fill="#002970"/>
    <text x="287" y="62" text-anchor="middle" font-family="Arial,sans-serif" font-weight="800" font-size="13" fill="#ffffff">UPI VERIFIED</text>
    <text x="220" y="102" text-anchor="middle" font-family="'Yatra One','Noto Sans Devanagari',Arial,sans-serif" font-weight="900" font-size="22" fill="#002970">पेमेंट सफल हुआ</text>
    <!-- Signature Paytm Two-Tone Divider Strip -->
    <rect x="18" y="116" width="202" height="8" rx="4" fill="#002970"/>
    <rect x="220" y="116" width="202" height="8" rx="4" fill="#00BAF2"/>

    <!-- 1. WINNER NAME SECTION (Top Most Detail) -->
    <rect x="28" y="140" width="384" height="92" rx="18" fill="#ffffff" stroke="#bae6fd" stroke-width="2.5"/>
    <circle cx="72" cy="186" r="26" fill="#002970"/>
    <text x="72" y="195" text-anchor="middle" font-family="Arial,sans-serif" font-weight="900" font-size="20" fill="#ffffff">${initials}</text>
    <text x="112" y="168" font-family="'Laila','Noto Sans Devanagari',Arial,sans-serif" font-weight="800" font-size="13" fill="#0284c7">विजेता (Paid To)</text>
    <text x="112" y="204" font-family="'Poppins','Noto Sans Devanagari',Arial,sans-serif" font-weight="900" font-size="${nameFontSize}" fill="#0f172a">${safeName}</text>

    <!-- 2. AMOUNT SECTION (Directly Below Winner Name with Paytm Green Tick) -->
    <rect x="28" y="246" width="384" height="114" rx="20" fill="#f0fdf4" stroke="#22c55e" stroke-width="2.5"/>
    <text x="196" y="308" text-anchor="middle" font-family="'Poppins',Arial,sans-serif" font-weight="900" font-size="52" fill="#0f172a">${amountText}</text>
    <circle cx="364" cy="292" r="21" fill="#16a34a"/>
    <path d="M354 292 L361 300 L375 284" fill="none" stroke="#ffffff" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/>
    <text x="220" y="344" text-anchor="middle" font-family="'Laila','Noto Sans Devanagari',Arial,sans-serif" font-weight="800" font-size="15" fill="#15803d">राशि सफलतापूर्वक भेजी गई ✓</text>

    <!-- 3. DATE & TIME SECTION (Directly Below Amount) -->
    <rect x="28" y="374" width="384" height="52" rx="14" fill="#f8fafc" stroke="#cbd5e1" stroke-width="2"/>
    <text x="44" y="405" font-family="'Laila','Noto Sans Devanagari',Arial,sans-serif" font-weight="700" font-size="15" fill="#64748b">तारीख व समय</text>
    <text x="396" y="406" text-anchor="end" font-family="'Poppins',Arial,sans-serif" font-weight="800" font-size="15" fill="#0f172a">${timeText}</text>

    <!-- 4. MASKED / HIDDEN UPI NUMBER FOR PRIVACY (Paytm-style hidden/blurred IDs) -->
    <rect x="28" y="440" width="384" height="148" rx="18" fill="#f8fafc" stroke="#cbd5e1" stroke-width="2" stroke-dasharray="6 4"/>
    <text x="44" y="474" font-family="'Laila','Noto Sans Devanagari',Arial,sans-serif" font-weight="700" font-size="15" fill="#64748b">UPI ID (गोपनीय)</text>
    <!-- Masked/Frosted prefix + visible tail so digits stay hidden cleanly -->
    <rect x="196" y="454" width="96" height="25" rx="7" fill="#cbd5e1" stroke="#94a3b8" stroke-width="1"/>
    <text x="244" y="471" text-anchor="middle" font-family="monospace,Arial,sans-serif" font-weight="900" font-size="13" fill="#475569" filter="url(#privacyBlur)">XXXXXX</text>
    <text x="396" y="473" text-anchor="end" font-family="monospace,Arial,sans-serif" font-weight="800" font-size="15" fill="#002970">${last4}@paytm</text>

    <line x1="44" y1="494" x2="396" y2="494" stroke="#e2e8f0" stroke-width="1.5"/>

    <text x="44" y="527" font-family="'Laila','Noto Sans Devanagari',Arial,sans-serif" font-weight="700" font-size="15" fill="#64748b">UPI रेफ नं.</text>
    <!-- Redacted / Blurred Pill hiding first 8 digits + visible last 4 -->
    <rect x="214" y="507" width="132" height="25" rx="7" fill="#cbd5e1" stroke="#94a3b8" stroke-width="1"/>
    <text x="280" y="524" text-anchor="middle" font-family="monospace,Arial,sans-serif" font-weight="900" font-size="13" fill="#475569" filter="url(#privacyBlur)">XXXX XXXX</text>
    <text x="396" y="526" text-anchor="end" font-family="monospace,Arial,sans-serif" font-weight="900" font-size="16" fill="#0f172a">${last4}</text>

    <text x="220" y="568" text-anchor="middle" font-family="'Laila','Noto Sans Devanagari',Arial,sans-serif" font-weight="700" font-size="13" fill="#64748b">🔒 सुरक्षा हेतु UPI नंबर छुपाया गया है</text>

    <!-- Bottom Paytm Footer Strip -->
    <rect x="28" y="604" width="384" height="48" rx="14" fill="#002970"/>
    <text x="220" y="634" text-anchor="middle" font-family="'Yatra One','Noto Sans Devanagari',Arial,sans-serif" font-weight="900" font-size="18" fill="#ffffff">Paytm UPI • वेरीफाइड पेमेंट प्रूफ</text>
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
