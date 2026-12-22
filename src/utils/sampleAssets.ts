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
  const bannerNameSize = safeName.length > 15 ? 24 : 30
  const detailNameSize = safeName.length > 15 ? 15 : 18
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="440" height="680" viewBox="0 0 440 680">
    <defs>
      <linearGradient id="card" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stop-color="#ffffff"/>
        <stop offset="100%" stop-color="#f0fdf4"/>
      </linearGradient>
      <linearGradient id="hdr" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#10b981"/>
        <stop offset="100%" stop-color="#059669"/>
      </linearGradient>
    </defs>
    <rect width="440" height="680" rx="30" fill="url(#card)" stroke="#10b981" stroke-width="5"/>
    <rect x="20" y="20" width="400" height="146" rx="22" fill="url(#hdr)"/>
    <circle cx="220" cy="70" r="28" fill="#ffffff" fill-opacity="0.25"/>
    <path d="M206 70 L216 80 L238 56" fill="none" stroke="#ffffff" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>
    <text x="220" y="132" text-anchor="middle" font-family="'Yatra One','Noto Sans Devanagari',Arial,sans-serif" font-weight="900" font-size="25" fill="#ffffff">पेमेंट सफल</text>

    <!-- Prominent Winner Name Banner right on the Receipt -->
    <rect x="28" y="182" width="384" height="68" rx="16" fill="#fef3c7" stroke="#f59e0b" stroke-width="3"/>
    <text x="220" y="202" text-anchor="middle" font-family="'Laila','Noto Sans Devanagari',Arial,sans-serif" font-weight="800" font-size="14" fill="#b45309">विजेता का नाम</text>
    <text x="220" y="234" text-anchor="middle" font-family="'Poppins','Noto Sans Devanagari',Arial,sans-serif" font-weight="900" font-size="${bannerNameSize}" fill="#0f172a">${safeName}</text>

    <!-- Huge Prize Amount -->
    <text x="220" y="324" text-anchor="middle" font-family="'Orbitron','Poppins',Arial,sans-serif" font-weight="900" font-size="56" fill="#059669">${amountText}</text>
    <text x="220" y="358" text-anchor="middle" font-family="'Laila','Noto Sans Devanagari',Arial,sans-serif" font-weight="800" font-size="16" fill="#0f172a">इनाम राशि • तुरंत UPI वेरीफाइड</text>

    <line x1="34" y1="382" x2="406" y2="382" stroke="#cbd5e1" stroke-width="2.5"/>
    <text x="36" y="424" font-family="'Laila','Noto Sans Devanagari',Arial,sans-serif" font-weight="700" font-size="16" fill="#64748b">विजेता</text>
    <text x="404" y="424" text-anchor="end" font-family="'Poppins','Noto Sans Devanagari',Arial,sans-serif" font-weight="800" font-size="${detailNameSize}" fill="#0f172a">${safeName}</text>
    <text x="36" y="468" font-family="'Laila','Noto Sans Devanagari',Arial,sans-serif" font-weight="700" font-size="16" fill="#64748b">इनाम राशि</text>
    <text x="404" y="468" text-anchor="end" font-family="'Poppins',Arial,sans-serif" font-weight="900" font-size="19" fill="#059669">${amountText}</text>
    <text x="36" y="512" font-family="'Laila','Noto Sans Devanagari',Arial,sans-serif" font-weight="700" font-size="16" fill="#64748b">UPI रेफ</text>
    <text x="404" y="512" text-anchor="end" font-family="'Poppins',Arial,sans-serif" font-weight="800" font-size="16" fill="#0284c7">${upiRef}</text>
    <text x="36" y="556" font-family="'Laila','Noto Sans Devanagari',Arial,sans-serif" font-weight="700" font-size="16" fill="#64748b">तारीख व समय</text>
    <text x="404" y="556" text-anchor="end" font-family="'Poppins',Arial,sans-serif" font-weight="800" font-size="15" fill="#0f172a">${timeText}</text>
    <rect x="34" y="582" width="372" height="48" rx="14" fill="#dcfce7" stroke="#10b981" stroke-width="2.5"/>
    <text x="220" y="612" text-anchor="middle" font-family="'Yatra One','Noto Sans Devanagari',Arial,sans-serif" font-weight="900" font-size="19" fill="#065f46">वेरीफाइड पेमेंट प्रूफ</text>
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
