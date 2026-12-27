import type {
  BackgroundPresetId,
  DecorKind,
  Slide,
  SlideAnimationType,
  TextAnimationType,
  TextElement,
  TransitionType,
} from '../types/editor'
import { createCornerPromoLogo, nextId, rescaleSlidesToDuration } from './defaultTemplate'
import { createSamplePaymentReceipt, formatTodayPaymentDateTime } from '../utils/sampleAssets'
import { syncWinnerNamesToPaymentSlides } from '../utils/winnerPaymentSync'

export type DesignThemeId =
  | 'golden-crown'
  | 'sky-cyber'
  | 'pearl-lavender'
  | 'mint-cash'
  | 'sunset-trophy'
  | 'confetti-jackpot'

export interface DesignThemeConfig {
  id: DesignThemeId
  numberBadge: string
  name: string
  hindiTagline: string
  animStyleBadge: string
  description: string
  previewGradient: string
  accentHex: string
  paletteDots: [string, string, string]
  hook: {
    title: string
    badge: string
    headline: string
    question: string
  }
  backgrounds: [BackgroundPresetId, BackgroundPresetId, BackgroundPresetId, BackgroundPresetId]
  slideAnimations: [SlideAnimationType, SlideAnimationType, SlideAnimationType, SlideAnimationType]
  transitions: [TransitionType, TransitionType, TransitionType, TransitionType]
  textAnimations: {
    headline: TextAnimationType
    sub: TextAnimationType
    cta: TextAnimationType
  }
  fonts: {
    display: TextElement['fontFamily']
    accent: TextElement['fontFamily']
    body: TextElement['fontFamily']
    badge: TextElement['fontFamily']
  }
  colors: {
    headlineText: string
    headlineBg: string
    headlineBorder: string
    bodyText: string
    bodyBg: string
    bodyBorder: string
    calloutText: string
    calloutBg: string
    calloutBorder: string
    ctaText: string
    ctaBg: string
    ctaBorder: string
    rowBorders: [string, string, string, string, string]
  }
  decors: {
    s1Left: DecorKind
    s1Right: DecorKind
    s2Top: DecorKind
    s2Side: DecorKind
    s3Top: DecorKind
    s3Side: DecorKind
    s4Top: DecorKind
    s4Left: DecorKind
    s4Right: DecorKind
  }
}

export const DESIGN_THEMES: DesignThemeConfig[] = [
  {
    id: 'golden-crown',
    numberBadge: 'Design 1',
    name: 'Golden Royal Crown',
    hindiTagline: 'सोनेरी शाही ताज डिझाइन',
    animStyleBadge: 'Bounce • Zoom • Pop-Up',
    description: 'Royal gold & deep navy cards, Bounce & Zoom motion, Yatra One & Amita fonts.',
    previewGradient: 'linear-gradient(135deg, #fffbeb 0%, #fef3c7 50%, #fde68a 100%)',
    accentHex: '#d97706',
    paletteDots: ['#f59e0b', '#1e1b4b', '#7c3aed'],
    hook: {
      title: 'Hook: Curiosity 🔥',
      badge: 'HOOK 1 – CURIOSITY 🔥',
      headline: '😱 कल रात एक खिलाड़ी ने\nजीते ₹500!',
      question: 'आज किसकी बारी है?',
    },
    backgrounds: ['gold-particle', 'trophy-background', 'winner-celebration', 'abstract-motion'],
    slideAnimations: ['bounce', 'zoom-in', 'scale', 'zoom-in'],
    transitions: ['zoom', 'push', 'dissolve', 'fade'],
    textAnimations: {
      headline: 'pop-up',
      sub: 'fade',
      cta: 'zoom',
    },
    fonts: {
      display: 'hindi-yatra',
      accent: 'hindi-amita',
      body: 'hindi-laila',
      badge: 'hindi-arya',
    },
    colors: {
      headlineText: '#ffffff',
      headlineBg: '#1e1b4b',
      headlineBorder: '#f59e0b',
      bodyText: '#0f172a',
      bodyBg: 'rgba(255, 251, 235, 0.96)',
      bodyBorder: '#f59e0b',
      calloutText: '#0f172a',
      calloutBg: '#fbbf24',
      calloutBorder: '#d97706',
      ctaText: '#ffffff',
      ctaBg: '#7c3aed',
      ctaBorder: '#c084fc',
      rowBorders: ['#f59e0b', '#1e1b4b', '#7c3aed', '#0ea5e9', '#10b981'],
    },
    decors: {
      s1Left: 'cash',
      s1Right: 'verified',
      s2Top: 'trophy',
      s2Side: 'sparkle',
      s3Top: 'flame',
      s3Side: 'star',
      s4Top: 'crown',
      s4Left: 'sparkle',
      s4Right: 'verified',
    },
  },
  {
    id: 'sky-cyber',
    numberBadge: 'Design 2',
    name: 'Fresh Sky Cyber Arena',
    hindiTagline: 'आकाशी सायबर अरेना डिझाइन',
    animStyleBadge: 'Slide • Swipe • Typewriter',
    description: 'Electric cyan & cobalt blue banners, crisp Swipe transitions, Typewriter + Slide text.',
    previewGradient: 'linear-gradient(135deg, #e0f2fe 0%, #bae6fd 55%, #7dd3fc 100%)',
    accentHex: '#0284c7',
    paletteDots: ['#0284c7', '#06b6d4', '#0f172a'],
    hook: {
      title: 'Hook: Challenge 🎯',
      badge: 'HOOK 2 – CHALLENGE 🎯',
      headline: 'सिर्फ एक TASK\nपूरा करो!',
      question: '₹500 का REWARD तुम्हारा हो सकता है!',
    },
    backgrounds: ['gaming-neon', 'abstract-motion', 'gaming-neon', 'winner-celebration'],
    slideAnimations: ['slide-left', 'slide-right', 'slide-up', 'slide-down'],
    transitions: ['swipe', 'slide-left', 'push', 'slide-right'],
    textAnimations: {
      headline: 'slide',
      sub: 'typewriter',
      cta: 'pop-up',
    },
    fonts: {
      display: 'hindi-yatra',
      accent: 'hindi-eczar',
      body: 'hindi-gotu',
      badge: 'hindi-arya',
    },
    colors: {
      headlineText: '#ffffff',
      headlineBg: '#0369a1',
      headlineBorder: '#38bdf8',
      bodyText: '#0c4a6e',
      bodyBg: '#f0f9ff',
      bodyBorder: '#0284c7',
      calloutText: '#ffffff',
      calloutBg: '#0f172a',
      calloutBorder: '#06b6d4',
      ctaText: '#ffffff',
      ctaBg: '#0284c7',
      ctaBorder: '#7dd3fc',
      rowBorders: ['#0284c7', '#06b6d4', '#0f172a', '#3b82f6', '#10b981'],
    },
    decors: {
      s1Left: 'star',
      s1Right: 'verified',
      s2Top: 'crown',
      s2Side: 'star',
      s3Top: 'star',
      s3Side: 'sparkle',
      s4Top: 'star',
      s4Left: 'flame',
      s4Right: 'verified',
    },
  },
  {
    id: 'pearl-lavender',
    numberBadge: 'Design 3',
    name: 'Pearl Lavender Luxe',
    hindiTagline: 'पर्ल लॅव्हेंडर लक्स डिझाइन',
    animStyleBadge: 'Scale • Dissolve • Fade',
    description: 'Deep purple & magenta luxury cards, smooth Scale + Dissolve transitions, Rozha One font.',
    previewGradient: 'linear-gradient(135deg, #f3e8ff 0%, #e9d5ff 55%, #fbcfe8 100%)',
    accentHex: '#7c3aed',
    paletteDots: ['#6d28d9', '#db2777', '#f59e0b'],
    hook: {
      title: 'Hook: Suspense 👀',
      badge: 'HOOK 3 – SUSPENSE 👀',
      headline: 'आज रात खुलेगा किस्मत नहीं,\nWINNER का नाम!',
      question: 'क्या आप होंगे अगले WINNER?',
    },
    backgrounds: ['purple-cinematic', 'black-luxury', 'purple-cinematic', 'gold-particle'],
    slideAnimations: ['scale', 'fade-in', 'zoom-out', 'scale'],
    transitions: ['dissolve', 'fade', 'dissolve', 'zoom'],
    textAnimations: {
      headline: 'fade',
      sub: 'pop-up',
      cta: 'zoom',
    },
    fonts: {
      display: 'hindi-rozha',
      accent: 'hindi-amita',
      body: 'hindi-laila',
      badge: 'hindi-tillana',
    },
    colors: {
      headlineText: '#ffffff',
      headlineBg: '#6d28d9',
      headlineBorder: '#f472b6',
      bodyText: '#4c1d95',
      bodyBg: '#fdf2f8',
      bodyBorder: '#db2777',
      calloutText: '#ffffff',
      calloutBg: '#be185d',
      calloutBorder: '#f9a8d4',
      ctaText: '#ffffff',
      ctaBg: '#4c1d95',
      ctaBorder: '#a855f7',
      rowBorders: ['#7c3aed', '#db2777', '#a855f7', '#f59e0b', '#4c1d95'],
    },
    decors: {
      s1Left: 'sparkle',
      s1Right: 'crown',
      s2Top: 'ribbon',
      s2Side: 'sparkle',
      s3Top: 'crown',
      s3Side: 'sparkle',
      s4Top: 'crown',
      s4Left: 'verified',
      s4Right: 'sparkle',
    },
  },
  {
    id: 'mint-cash',
    numberBadge: 'Design 4',
    name: 'Mint Cash Blast',
    hindiTagline: 'फ्रेश मिंट कॅश धमाका',
    animStyleBadge: 'Zoom-In • Push • Slide',
    description: 'Forest emerald & bright gold cash theme, Modak display typography, Zoom-In motion.',
    previewGradient: 'linear-gradient(135deg, #d1fae5 0%, #a7f3d0 55%, #fde68a 100%)',
    accentHex: '#059669',
    paletteDots: ['#047857', '#10b981', '#fbbf24'],
    hook: {
      title: 'Hook: Urgency ⚡',
      badge: 'HOOK 4 – URGENCY ⚡',
      headline: 'आज रात 9 बजे\nहोने वाला है धमाका!',
      question: 'तैयार हो ₹500 जीतने के TASK के लिए?',
    },
    backgrounds: ['cash-celebration', 'gold-particle', 'cash-celebration', 'winner-celebration'],
    slideAnimations: ['zoom-in', 'slide-up', 'bounce', 'zoom-in'],
    transitions: ['push', 'swipe', 'zoom', 'slide-left'],
    textAnimations: {
      headline: 'zoom',
      sub: 'slide',
      cta: 'pop-up',
    },
    fonts: {
      display: 'hindi-modak',
      accent: 'hindi-yatra',
      body: 'hindi-laila',
      badge: 'hindi-arya',
    },
    colors: {
      headlineText: '#ffffff',
      headlineBg: '#065f46',
      headlineBorder: '#34d399',
      bodyText: '#064e3b',
      bodyBg: '#ecfdf5',
      bodyBorder: '#10b981',
      calloutText: '#064e3b',
      calloutBg: '#fde047',
      calloutBorder: '#059669',
      ctaText: '#ffffff',
      ctaBg: '#047857',
      ctaBorder: '#6ee7b7',
      rowBorders: ['#059669', '#10b981', '#f59e0b', '#065f46', '#0ea5e9'],
    },
    decors: {
      s1Left: 'cash',
      s1Right: 'verified',
      s2Top: 'cash',
      s2Side: 'verified',
      s3Top: 'cash',
      s3Side: 'flame',
      s4Top: 'verified',
      s4Left: 'cash',
      s4Right: 'sparkle',
    },
  },
  {
    id: 'sunset-trophy',
    numberBadge: 'Design 5',
    name: 'Sunlit Champion Trophy',
    hindiTagline: 'सनलिट चॅम्पियन ट्रॉफी डिझाइन',
    animStyleBadge: 'Rotate • Bounce • Typewriter',
    description: 'Fiery orange & crimson champion palette, Rotate & Bounce animations, Teko + Kalam fonts.',
    previewGradient: 'linear-gradient(135deg, #ffedd5 0%, #fed7aa 50%, #fecaca 100%)',
    accentHex: '#ea580c',
    paletteDots: ['#ea580c', '#dc2626', '#f59e0b'],
    hook: {
      title: 'Hook: Social Proof 🏆',
      badge: 'HOOK 5 – SOCIAL PROOF 🏆',
      headline: 'एक TASK, एक WINNER और\n₹500 का REWARD!',
      question: 'अगला नाम आपका भी हो सकता है!',
    },
    backgrounds: ['trophy-background', 'gold-particle', 'black-luxury', 'trophy-background'],
    slideAnimations: ['rotate', 'bounce', 'slide-right', 'rotate'],
    transitions: ['slide-right', 'zoom', 'push', 'swipe'],
    textAnimations: {
      headline: 'pop-up',
      sub: 'typewriter',
      cta: 'slide',
    },
    fonts: {
      display: 'hindi-teko',
      accent: 'hindi-kalam',
      body: 'hindi-kalam',
      badge: 'hindi-yatra',
    },
    colors: {
      headlineText: '#ffffff',
      headlineBg: '#c2410c',
      headlineBorder: '#fdba74',
      bodyText: '#7c2d12',
      bodyBg: '#fff7ed',
      bodyBorder: '#ea580c',
      calloutText: '#ffffff',
      calloutBg: '#dc2626',
      calloutBorder: '#f59e0b',
      ctaText: '#0f172a',
      ctaBg: '#fbbf24',
      ctaBorder: '#ea580c',
      rowBorders: ['#ea580c', '#dc2626', '#f59e0b', '#c2410c', '#7c2d12'],
    },
    decors: {
      s1Left: 'trophy',
      s1Right: 'flame',
      s2Top: 'trophy',
      s2Side: 'flame',
      s3Top: 'flame',
      s3Side: 'trophy',
      s4Top: 'flame',
      s4Left: 'trophy',
      s4Right: 'star',
    },
  },
  {
    id: 'confetti-jackpot',
    numberBadge: 'Design 6',
    name: 'Confetti Mega Jackpot',
    hindiTagline: 'रंगीत मेगा जॅकपॉट डिझाइन',
    animStyleBadge: 'Zoom-Out • Spin • Pop-Up',
    description: 'Festive magenta, indigo & teal party colors, Zoom-Out + Rotate effects, Tillana & Modak.',
    previewGradient: 'linear-gradient(135deg, #fae8ff 0%, #f5d0fe 45%, #bae6fd 100%)',
    accentHex: '#db2777',
    paletteDots: ['#db2777', '#4338ca', '#0d9488'],
    hook: {
      title: 'Hook: Direct Challenge 💥',
      badge: 'HOOK 6 – DIRECT CHALLENGE 💥',
      headline: 'देखते हैं कितना दम है\nआपमें!',
      question: 'TASK पूरा करो और WINNER बनने का मौका पाओ!',
    },
    backgrounds: ['winner-celebration', 'purple-cinematic', 'abstract-motion', 'winner-celebration'],
    slideAnimations: ['zoom-out', 'scale', 'rotate', 'bounce'],
    transitions: ['zoom', 'dissolve', 'slide-left', 'fade'],
    textAnimations: {
      headline: 'zoom',
      sub: 'fade',
      cta: 'pop-up',
    },
    fonts: {
      display: 'hindi-amita',
      accent: 'hindi-tillana',
      body: 'hindi-ranga',
      badge: 'hindi-modak',
    },
    colors: {
      headlineText: '#ffffff',
      headlineBg: '#be185d',
      headlineBorder: '#f9a8d4',
      bodyText: '#312e81',
      bodyBg: '#fdf4ff',
      bodyBorder: '#4338ca',
      calloutText: '#ffffff',
      calloutBg: '#0d9488',
      calloutBorder: '#5eead4',
      ctaText: '#ffffff',
      ctaBg: '#4338ca',
      ctaBorder: '#db2777',
      rowBorders: ['#db2777', '#4338ca', '#0d9488', '#f59e0b', '#7c3aed'],
    },
    decors: {
      s1Left: 'sparkle',
      s1Right: 'flame',
      s2Top: 'crown',
      s2Side: 'sparkle',
      s3Top: 'sparkle',
      s3Side: 'crown',
      s4Top: 'sparkle',
      s4Left: 'crown',
      s4Right: 'verified',
    },
  },
]

export function getDesignThemeById(id: DesignThemeId): DesignThemeConfig {
  return DESIGN_THEMES.find((d) => d.id === id) ?? DESIGN_THEMES[0]
}

export function createSlidesForDesign(
  themeId: DesignThemeId,
  targetDurationSec = 18,
): Slide[] {
  const cfg = getDesignThemeById(themeId)
  const proof1 = createSamplePaymentReceipt('₹500', 'Pooja Amol Patil', 'UPI-48291038', formatTodayPaymentDateTime(8))
  const proof2 = createSamplePaymentReceipt('₹500', 'Aarav Rajesh Sharma', 'UPI-48291044', formatTodayPaymentDateTime(6))
  const proof3 = createSamplePaymentReceipt('₹500', 'Sneha Pravin Kulkarni', 'UPI-48291051', formatTodayPaymentDateTime(4))
  const proof4 = createSamplePaymentReceipt('₹500', 'Kiran Raju Ganjave', 'UPI-48291058', formatTodayPaymentDateTime(2))
  const proof5 = createSamplePaymentReceipt('₹500', 'Priya Mahesh Deshmukh', 'UPI-48291065', formatTodayPaymentDateTime(0))

  const baseSlides: Slide[] = [
    // SLIDE 1 – UNIQUE HOOK PER DESIGN (HOOK 1..6)
    {
      id: nextId('slide'),
      title: `1. ${cfg.hook.title}`,
      durationSec: 3,
      backgroundPreset: cfg.backgrounds[0],
      customBackgroundUrl: null,
      backgroundOverlayOpacity: 0,
      slideAnimation: cfg.slideAnimations[0],
      slideAnimDuration: 0.6,
      slideAnimDelay: 0,
      transition: cfg.transitions[0],
      transitionDuration: 0.45,
      decors: [
        { id: nextId('dec'), kind: cfg.decors.s1Left, x: 50, y: 21, size: 140, rotation: 0, opacity: 0.96, color: cfg.colors.headlineBorder },
        { id: nextId('dec'), kind: cfg.decors.s1Right, x: 16, y: 83, size: 84, rotation: -8, opacity: 0.92, color: '#10b981' },
        { id: nextId('dec'), kind: cfg.decors.s2Side, x: 84, y: 83, size: 84, rotation: 10, opacity: 0.92, color: cfg.accentHex },
      ],
      images: [
        {
          ...createCornerPromoLogo(),
          x: 82,
          y: 10,
          width: 15,
          height: 8.5,
        },
      ],
      texts: [
        {
          id: nextId('txt'),
          text: cfg.hook.headline,
          x: 50,
          y: 41,
          fontSize: 58,
          color: cfg.colors.headlineText,
          fontWeight: 900,
          fontFamily: cfg.fonts.display,
          align: 'center',
          bgColor: cfg.colors.headlineBg,
          borderColor: cfg.colors.headlineBorder,
          glow: false,
          animation: cfg.textAnimations.headline,
          animDuration: 0.5,
          animDelay: 0.1,
        },
        {
          id: nextId('txt'),
          text: cfg.hook.question,
          x: 50,
          y: 66,
          fontSize: 44,
          color: cfg.colors.bodyText,
          fontWeight: 900,
          fontFamily: cfg.fonts.accent,
          align: 'center',
          bgColor: cfg.colors.bodyBg,
          borderColor: cfg.colors.bodyBorder,
          glow: false,
          animation: cfg.textAnimations.sub,
          animDuration: 0.5,
          animDelay: 0.45,
        },
      ],
    },

    // SLIDE 2 – TODAY’S PAYMENT PROOF (with stacked Sent Successfully cards)
    {
      id: nextId('slide'),
      title: '2. Today’s Payment Proof',
      durationSec: 5,
      backgroundPreset: cfg.backgrounds[1],
      customBackgroundUrl: null,
      backgroundOverlayOpacity: 0,
      slideAnimation: cfg.slideAnimations[1],
      slideAnimDuration: 0.6,
      slideAnimDelay: 0,
      transition: cfg.transitions[1],
      transitionDuration: 0.45,
      decors: [
        { id: nextId('dec'), kind: cfg.decors.s1Left, x: 14, y: 11, size: 78, rotation: -10, opacity: 0.95, color: cfg.colors.headlineBorder },
        { id: nextId('dec'), kind: cfg.decors.s1Right, x: 14, y: 84, size: 68, rotation: 8, opacity: 0.92, color: '#10b981' },
      ],
      images: [
        {
          ...createCornerPromoLogo(),
          x: 82,
          y: 9,
          width: 15,
          height: 8.5,
        },
        {
          id: nextId('img'),
          kind: 'payment',
          src: proof1,
          label: 'Pooja Amol Patil',
          subLabel: '₹500 • Paytm UPI ✓',
          x: 48,
          y: 59,
          width: 52,
          height: 38,
          borderRadius: 'rounded',
          borderColor: cfg.colors.rowBorders[0],
          animDelay: 0.3,
          rotationDeg: -3.0,
        },
        {
          id: nextId('img'),
          kind: 'payment',
          src: proof2,
          label: 'Aarav Rajesh Sharma',
          subLabel: '₹500 • Paytm UPI ✓',
          x: 52,
          y: 60,
          width: 52,
          height: 38,
          borderRadius: 'rounded',
          borderColor: cfg.colors.rowBorders[1],
          animDelay: 1.05,
          rotationDeg: 2.6,
        },
        {
          id: nextId('img'),
          kind: 'payment',
          src: proof3,
          label: 'Sneha Pravin Kulkarni',
          subLabel: '₹500 • Paytm UPI ✓',
          x: 49,
          y: 61,
          width: 52,
          height: 38,
          borderRadius: 'rounded',
          borderColor: cfg.colors.rowBorders[2],
          animDelay: 1.8,
          rotationDeg: -1.8,
        },
        {
          id: nextId('img'),
          kind: 'payment',
          src: proof4,
          label: 'Kiran Raju Ganjave',
          subLabel: '₹500 • Paytm UPI ✓',
          x: 51,
          y: 61.5,
          width: 52,
          height: 38,
          borderRadius: 'rounded',
          borderColor: cfg.colors.rowBorders[3],
          animDelay: 2.55,
          rotationDeg: 1.6,
        },
        {
          id: nextId('img'),
          kind: 'payment',
          src: proof5,
          label: 'Priya Mahesh Deshmukh',
          subLabel: '₹500 • Paytm UPI ✓',
          x: 50,
          y: 62,
          width: 52,
          height: 38,
          borderRadius: 'rounded',
          borderColor: cfg.colors.rowBorders[4],
          animDelay: 3.3,
          rotationDeg: -1.2,
        },
      ],
      texts: [
        {
          id: nextId('txt'),
          text: '💰 आज के विजेताओं को मिली CASH PRIZE!',
          x: 50,
          y: 20,
          fontSize: 44,
          color: cfg.colors.headlineText,
          fontWeight: 900,
          fontFamily: cfg.fonts.display,
          align: 'center',
          bgColor: cfg.colors.headlineBg,
          borderColor: cfg.colors.headlineBorder,
          glow: false,
          animation: cfg.textAnimations.headline,
          animDuration: 0.45,
          animDelay: 0.05,
        },
        {
          id: nextId('txt'),
          text: 'आज टास्क पूरा करके जीतने वाले सभी\nविजेताओं को उनकी कैश प्राइज मिल चुकी है!',
          x: 50,
          y: 31,
          fontSize: 30,
          color: cfg.colors.bodyText,
          fontWeight: 800,
          fontFamily: cfg.fonts.body,
          align: 'center',
          bgColor: cfg.colors.bodyBg,
          borderColor: cfg.colors.bodyBorder,
          glow: false,
          animation: cfg.textAnimations.sub,
          animDuration: 0.5,
          animDelay: 0.25,
        },
        {
          id: nextId('txt'),
          text: 'आज कुल पेमेंट: ₹2,500+',
          x: 50,
          y: 93,
          fontSize: 36,
          color: cfg.colors.ctaText,
          fontWeight: 900,
          fontFamily: cfg.fonts.body,
          align: 'center',
          bgColor: cfg.colors.ctaBg,
          borderColor: cfg.colors.ctaBorder,
          glow: false,
          animation: cfg.textAnimations.sub,
          animDuration: 0.45,
          animDelay: 0.8,
        },
      ],
    },

    // SLIDE 3 – CONGRATULATIONS WINNERS
    {
      id: nextId('slide'),
      title: '3. Congratulations Winners',
      durationSec: 3,
      backgroundPreset: cfg.backgrounds[1],
      customBackgroundUrl: null,
      backgroundOverlayOpacity: 0,
      slideAnimation: cfg.slideAnimations[1],
      slideAnimDuration: 0.65,
      slideAnimDelay: 0,
      transition: cfg.transitions[1],
      transitionDuration: 0.45,
      decors: [
        { id: nextId('dec'), kind: cfg.decors.s2Top, x: 50, y: 23, size: 170, rotation: 0, opacity: 0.96, color: cfg.colors.headlineBorder },
        { id: nextId('dec'), kind: cfg.decors.s2Side, x: 18, y: 31, size: 95, rotation: -12, opacity: 0.9, color: cfg.accentHex },
        { id: nextId('dec'), kind: cfg.decors.s2Side, x: 82, y: 31, size: 95, rotation: 12, opacity: 0.9, color: cfg.colors.ctaBg },
      ],
      images: [createCornerPromoLogo()],
      texts: [
        {
          id: nextId('txt'),
          text: '🎉 आज के सभी विजेताओं को\nबहुत-बहुत बधाई!',
          x: 50,
          y: 44,
          fontSize: 56,
          color: cfg.colors.headlineText,
          fontWeight: 900,
          fontFamily: cfg.fonts.accent,
          align: 'center',
          bgColor: cfg.colors.headlineBg,
          borderColor: cfg.colors.headlineBorder,
          glow: false,
          animation: cfg.textAnimations.headline,
          animDuration: 0.5,
          animDelay: 0.08,
        },
        {
          id: nextId('txt'),
          text: 'आप सभी ने शानदार प्रदर्शन किया\nऔर जीत हासिल की!',
          x: 50,
          y: 63,
          fontSize: 38,
          color: cfg.colors.bodyText,
          fontWeight: 800,
          fontFamily: cfg.fonts.body,
          align: 'center',
          bgColor: cfg.colors.bodyBg,
          borderColor: cfg.colors.bodyBorder,
          glow: false,
          animation: cfg.textAnimations.sub,
          animDuration: 0.55,
          animDelay: 0.38,
        },
        {
          id: nextId('txt'),
          text: '🏆 CONGRATULATIONS WINNERS!',
          x: 50,
          y: 80,
          fontSize: 42,
          color: cfg.colors.calloutText,
          fontWeight: 900,
          fontFamily: cfg.fonts.display,
          align: 'center',
          bgColor: cfg.colors.calloutBg,
          borderColor: cfg.colors.calloutBorder,
          glow: false,
          animation: cfg.textAnimations.cta,
          animDuration: 0.5,
          animDelay: 0.72,
        },
      ],
    },

    // SLIDE 4 – YOUR CHANCE TO WIN
    {
      id: nextId('slide'),
      title: '4. Your Chance to Win',
      durationSec: 3,
      backgroundPreset: cfg.backgrounds[2],
      customBackgroundUrl: null,
      backgroundOverlayOpacity: 0,
      slideAnimation: cfg.slideAnimations[2],
      slideAnimDuration: 0.6,
      slideAnimDelay: 0,
      transition: cfg.transitions[2],
      transitionDuration: 0.45,
      decors: [
        { id: nextId('dec'), kind: cfg.decors.s3Top, x: 50, y: 22, size: 150, rotation: 0, opacity: 0.96, color: cfg.accentHex },
        { id: nextId('dec'), kind: cfg.decors.s3Side, x: 16, y: 74, size: 92, rotation: -12, opacity: 0.9, color: cfg.colors.headlineBorder },
        { id: nextId('dec'), kind: cfg.decors.s3Side, x: 84, y: 74, size: 92, rotation: 12, opacity: 0.9, color: cfg.colors.ctaBg },
      ],
      images: [createCornerPromoLogo()],
      texts: [
        {
          id: nextId('txt'),
          text: 'अब आपकी बारी है! 🔥',
          x: 50,
          y: 39,
          fontSize: 64,
          color: cfg.colors.headlineText,
          fontWeight: 900,
          fontFamily: cfg.fonts.display,
          align: 'center',
          bgColor: cfg.colors.headlineBg,
          borderColor: cfg.colors.headlineBorder,
          glow: false,
          animation: cfg.textAnimations.headline,
          animDuration: 0.5,
          animDelay: 0.08,
        },
        {
          id: nextId('txt'),
          text: 'आपको भी इन मजेदार टास्क में हिस्सा लेने\nऔर CASH PRIZE जीतने का मौका\nमिल सकता है!',
          x: 50,
          y: 59,
          fontSize: 38,
          color: cfg.colors.bodyText,
          fontWeight: 800,
          fontFamily: cfg.fonts.body,
          align: 'center',
          bgColor: cfg.colors.bodyBg,
          borderColor: cfg.colors.bodyBorder,
          glow: false,
          animation: cfg.textAnimations.sub,
          animDuration: 0.55,
          animDelay: 0.35,
        },
        {
          id: nextId('txt'),
          text: 'JOIN  •  PLAY  •  WIN',
          x: 50,
          y: 80,
          fontSize: 48,
          color: cfg.colors.calloutText,
          fontWeight: 900,
          fontFamily: cfg.fonts.badge,
          align: 'center',
          bgColor: cfg.colors.calloutBg,
          borderColor: cfg.colors.calloutBorder,
          glow: false,
          animation: cfg.textAnimations.cta,
          animDuration: 0.5,
          animDelay: 0.72,
        },
      ],
    },

    // SLIDE 5 – JOIN TASKWINNERS
    {
      id: nextId('slide'),
      title: '5. Join TaskWinners',
      durationSec: 4,
      backgroundPreset: cfg.backgrounds[3],
      customBackgroundUrl: null,
      backgroundOverlayOpacity: 0,
      slideAnimation: cfg.slideAnimations[3],
      slideAnimDuration: 0.6,
      slideAnimDelay: 0,
      transition: cfg.transitions[3],
      transitionDuration: 0.4,
      decors: [
        { id: nextId('dec'), kind: cfg.decors.s4Top, x: 20, y: 15, size: 112, rotation: -8, opacity: 0.95, color: cfg.colors.headlineBorder },
        { id: nextId('dec'), kind: cfg.decors.s4Left, x: 16, y: 84, size: 88, rotation: -12, opacity: 0.9, color: cfg.accentHex },
        { id: nextId('dec'), kind: cfg.decors.s4Right, x: 84, y: 84, size: 84, rotation: 8, opacity: 0.92, color: '#10b981' },
      ],
      images: [createCornerPromoLogo()],
      texts: [
        {
          id: nextId('txt'),
          text: '🚀 अभी हमारा Instagram Page\nFOLLOW करें!',
          x: 50,
          y: 28,
          fontSize: 50,
          color: cfg.colors.headlineText,
          fontWeight: 900,
          fontFamily: cfg.fonts.display,
          align: 'center',
          bgColor: cfg.colors.headlineBg,
          borderColor: cfg.colors.headlineBorder,
          glow: false,
          animation: cfg.textAnimations.headline,
          animDuration: 0.5,
          animDelay: 0.08,
        },
        {
          id: nextId('txt'),
          text: 'हमारे Page की BIO में दिए गए LINK पर\nक्लिक करके Telegram Channel JOIN करें।\nऔर आज ही टास्क में हिस्सा लें!',
          x: 50,
          y: 53,
          fontSize: 36,
          color: cfg.colors.bodyText,
          fontWeight: 800,
          fontFamily: cfg.fonts.body,
          align: 'center',
          bgColor: cfg.colors.bodyBg,
          borderColor: cfg.colors.bodyBorder,
          glow: false,
          animation: cfg.textAnimations.sub,
          animDuration: 0.55,
          animDelay: 0.35,
        },
        {
          id: nextId('txt'),
          text: '🏆 TASKWINNERS\nJOIN • PLAY • WIN',
          x: 50,
          y: 78,
          fontSize: 44,
          color: cfg.colors.ctaText,
          fontWeight: 900,
          fontFamily: cfg.fonts.display,
          align: 'center',
          bgColor: cfg.colors.ctaBg,
          borderColor: cfg.colors.ctaBorder,
          glow: false,
          animation: cfg.textAnimations.cta,
          animDuration: 0.5,
          animDelay: 0.72,
        },
      ],
    },
  ]

  if (targetDurationSec !== 18) {
    return syncWinnerNamesToPaymentSlides(rescaleSlidesToDuration(baseSlides, targetDurationSec))
  }
  return baseSlides
}
