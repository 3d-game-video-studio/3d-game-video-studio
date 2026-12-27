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
import {
  createSamplePaymentReceipt,
  createSampleWinnerAvatar,
  formatTodayPaymentDateTime,
} from '../utils/sampleAssets'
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
  commentWord: string
  backgrounds: [BackgroundPresetId, BackgroundPresetId, BackgroundPresetId, BackgroundPresetId, BackgroundPresetId]
  slideAnimations: [SlideAnimationType, SlideAnimationType, SlideAnimationType, SlideAnimationType, SlideAnimationType]
  transitions: [TransitionType, TransitionType, TransitionType, TransitionType, TransitionType]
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
      title: 'Curiosity Hook 🏆',
      badge: 'HOOK 1 – CURIOSITY 🔥',
      headline: 'कल रात एक खिलाड़ी ने\nजीते ₹500! 🏆',
      question: 'आज किसकी बारी है? 🔥',
    },
    commentWord: 'GAME',
    backgrounds: ['gold-particle', 'gold-particle', 'gold-particle', 'gold-particle', 'gold-particle'],
    slideAnimations: ['bounce', 'zoom-in', 'scale', 'slide-up', 'zoom-in'],
    transitions: ['zoom', 'push', 'dissolve', 'swipe', 'fade'],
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
      headlineBg: '#0f172a',
      headlineBorder: '#f59e0b',
      bodyText: '#0f172a',
      bodyBg: '#ffffff',
      bodyBorder: '#d97706',
      calloutText: '#0f172a',
      calloutBg: '#fbbf24',
      calloutBorder: '#b45309',
      ctaText: '#ffffff',
      ctaBg: '#5b21b6',
      ctaBorder: '#f59e0b',
      rowBorders: ['#f59e0b', '#0f172a', '#7c3aed', '#0ea5e9', '#10b981'],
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
      title: 'Challenge Hook 🎯',
      badge: 'HOOK 2 – CHALLENGE 🎯',
      headline: 'सिर्फ एक TASK\nपूरा करो! 🎯',
      question: '₹500 का REWARD तुम्हारा हो सकता है!',
    },
    commentWord: 'PLAY',
    backgrounds: ['gaming-neon', 'gaming-neon', 'abstract-motion', 'gaming-neon', 'abstract-motion'],
    slideAnimations: ['slide-left', 'slide-right', 'zoom-in', 'slide-up', 'slide-down'],
    transitions: ['swipe', 'slide-left', 'push', 'zoom', 'slide-right'],
    textAnimations: {
      headline: 'slide',
      sub: 'typewriter',
      cta: 'pop-up',
    },
    fonts: {
      display: 'hindi-yatra',
      accent: 'hindi-eczar',
      body: 'hindi-laila',
      badge: 'hindi-arya',
    },
    colors: {
      headlineText: '#ffffff',
      headlineBg: '#0c4a6e',
      headlineBorder: '#38bdf8',
      bodyText: '#0c4a6e',
      bodyBg: '#ffffff',
      bodyBorder: '#0284c7',
      calloutText: '#ffffff',
      calloutBg: '#0f172a',
      calloutBorder: '#06b6d4',
      ctaText: '#ffffff',
      ctaBg: '#0369a1',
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
      title: 'Suspense Hook 👀',
      badge: 'HOOK 3 – SUSPENSE 👀',
      headline: 'आज रात खुलेगा किस्मत नहीं,\nWINNER का नाम! 👀',
      question: 'क्या आप होंगे अगले WINNER?',
    },
    commentWord: 'MONEY',
    backgrounds: ['purple-cinematic', 'black-luxury', 'purple-cinematic', 'black-luxury', 'purple-cinematic'],
    slideAnimations: ['scale', 'fade-in', 'zoom-out', 'rotate', 'scale'],
    transitions: ['dissolve', 'fade', 'dissolve', 'push', 'zoom'],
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
      headlineBg: '#4c1d95',
      headlineBorder: '#f472b6',
      bodyText: '#3b0764',
      bodyBg: '#ffffff',
      bodyBorder: '#7c3aed',
      calloutText: '#ffffff',
      calloutBg: '#9d174d',
      calloutBorder: '#f9a8d4',
      ctaText: '#ffffff',
      ctaBg: '#5b21b6',
      ctaBorder: '#fbbf24',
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
      title: 'Urgency Hook ⚡',
      badge: 'HOOK 4 – URGENCY ⚡',
      headline: 'आज रात 9 बजे\nहोने वाला है धमाका! ⚡',
      question: 'तैयार हो ₹500 जीतने के TASK के लिए?',
    },
    commentWord: 'WIN',
    backgrounds: ['cash-celebration', 'cash-celebration', 'cash-celebration', 'cash-celebration', 'cash-celebration'],
    slideAnimations: ['zoom-in', 'slide-up', 'bounce', 'scale', 'zoom-in'],
    transitions: ['push', 'swipe', 'zoom', 'fade', 'slide-left'],
    textAnimations: {
      headline: 'zoom',
      sub: 'slide',
      cta: 'pop-up',
    },
    fonts: {
      display: 'hindi-yatra',
      accent: 'hindi-modak',
      body: 'hindi-laila',
      badge: 'hindi-arya',
    },
    colors: {
      headlineText: '#ffffff',
      headlineBg: '#022c22',
      headlineBorder: '#34d399',
      bodyText: '#022c22',
      bodyBg: '#ffffff',
      bodyBorder: '#059669',
      calloutText: '#022c22',
      calloutBg: '#fde047',
      calloutBorder: '#047857',
      ctaText: '#ffffff',
      ctaBg: '#065f46',
      ctaBorder: '#fde047',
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
      title: 'Social Proof Hook 🏆',
      badge: 'HOOK 5 – SOCIAL PROOF 🏆',
      headline: 'एक TASK, एक WINNER और\n₹500 का REWARD! 🏆',
      question: 'अगला नाम आपका भी हो सकता है!',
    },
    commentWord: 'CASH',
    backgrounds: ['trophy-background', 'trophy-background', 'trophy-background', 'trophy-background', 'trophy-background'],
    slideAnimations: ['rotate', 'bounce', 'slide-right', 'zoom-in', 'rotate'],
    transitions: ['slide-right', 'zoom', 'push', 'dissolve', 'swipe'],
    textAnimations: {
      headline: 'pop-up',
      sub: 'typewriter',
      cta: 'slide',
    },
    fonts: {
      display: 'hindi-yatra',
      accent: 'hindi-kalam',
      body: 'hindi-arya',
      badge: 'hindi-laila',
    },
    colors: {
      headlineText: '#ffffff',
      headlineBg: '#7c2d12',
      headlineBorder: '#fbbf24',
      bodyText: '#431407',
      bodyBg: '#ffffff',
      bodyBorder: '#ea580c',
      calloutText: '#ffffff',
      calloutBg: '#b91c1c',
      calloutBorder: '#fde047',
      ctaText: '#0f172a',
      ctaBg: '#fbbf24',
      ctaBorder: '#9a3412',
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
      title: 'Direct Challenge Hook 💥',
      badge: 'HOOK 6 – DIRECT CHALLENGE 💥',
      headline: 'देखते हैं कितना दम है\nआपमें! 💥',
      question: 'TASK पूरा करो और WINNER बनने का मौका पाओ!',
    },
    commentWord: 'JOIN',
    backgrounds: ['winner-celebration', 'winner-celebration', 'abstract-motion', 'winner-celebration', 'abstract-motion'],
    slideAnimations: ['zoom-out', 'scale', 'rotate', 'slide-up', 'bounce'],
    transitions: ['zoom', 'dissolve', 'slide-left', 'push', 'fade'],
    textAnimations: {
      headline: 'zoom',
      sub: 'fade',
      cta: 'pop-up',
    },
    fonts: {
      display: 'hindi-amita',
      accent: 'hindi-tillana',
      body: 'hindi-laila',
      badge: 'hindi-yatra',
    },
    colors: {
      headlineText: '#ffffff',
      headlineBg: '#831843',
      headlineBorder: '#f472b6',
      bodyText: '#1e1b4b',
      bodyBg: '#ffffff',
      bodyBorder: '#4338ca',
      calloutText: '#ffffff',
      calloutBg: '#115e59',
      calloutBorder: '#5eead4',
      ctaText: '#ffffff',
      ctaBg: '#312e81',
      ctaBorder: '#f472b6',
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
  const winnerName = 'Pooja Amol Patil'
  const winnerAmt = '₹500'
  const winnerPhoto = createSampleWinnerAvatar(winnerName, cfg.accentHex, `WINNER ${winnerAmt}`)
  const proof1 = createSamplePaymentReceipt(winnerAmt, winnerName, 'UPI-48291038', formatTodayPaymentDateTime(2))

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
          fontSize: 68,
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
          y: 67,
          fontSize: 50,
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

    // SLIDE 2 – कल के विनर की तस्वीर / विजेता का पूरा नाम
    {
      id: nextId('slide'),
      title: '2. कल के विनर की तस्वीर',
      durationSec: 3.5,
      backgroundPreset: cfg.backgrounds[1],
      customBackgroundUrl: null,
      backgroundOverlayOpacity: 0,
      slideAnimation: cfg.slideAnimations[1],
      slideAnimDuration: 0.6,
      slideAnimDelay: 0,
      transition: cfg.transitions[1],
      transitionDuration: 0.45,
      decors: [
        { id: nextId('dec'), kind: cfg.decors.s2Top, x: 16, y: 16, size: 88, rotation: -8, opacity: 0.94, color: cfg.colors.headlineBorder },
        { id: nextId('dec'), kind: cfg.decors.s2Side, x: 16, y: 52, size: 78, rotation: -12, opacity: 0.9, color: cfg.accentHex },
        { id: nextId('dec'), kind: cfg.decors.s2Side, x: 84, y: 52, size: 78, rotation: 12, opacity: 0.9, color: cfg.colors.ctaBg },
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
          kind: 'winner',
          src: winnerPhoto,
          label: winnerName,
          subLabel: `${winnerAmt} WINNER`,
          x: 50,
          y: 44,
          width: 35,
          height: 19.7,
          borderRadius: 'circle',
          borderColor: cfg.colors.headlineBorder,
          animDelay: 0.15,
        },
      ],
      texts: [
        {
          id: nextId('txt'),
          text: '🎉 कल के विनर की तस्वीर',
          x: 50,
          y: 21,
          fontSize: 58,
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
          text: 'विजेता का पूरा नाम',
          x: 50,
          y: 67,
          fontSize: 38,
          color: cfg.colors.calloutText,
          fontWeight: 900,
          fontFamily: cfg.fonts.badge,
          align: 'center',
          bgColor: cfg.colors.calloutBg,
          borderColor: cfg.colors.calloutBorder,
          glow: false,
          animation: cfg.textAnimations.cta,
          animDuration: 0.4,
          animDelay: 0.3,
        },
        {
          id: nextId('txt'),
          text: `1. ${winnerName}  —  ${winnerAmt}`,
          x: 50,
          y: 80,
          fontSize: 46,
          color: cfg.colors.bodyText,
          fontWeight: 900,
          fontFamily: cfg.fonts.badge,
          align: 'center',
          bgColor: cfg.colors.bodyBg,
          borderColor: cfg.colors.rowBorders[0],
          glow: false,
          animation: cfg.textAnimations.sub,
          animDuration: 0.45,
          animDelay: 0.5,
        },
      ],
    },

    // SLIDE 3 – पेमेंट का पक्का सबूत / कल के विजेता का पेमेंट प्रूफ
    {
      id: nextId('slide'),
      title: '3. पेमेंट का पक्का सबूत (Payment Proof)',
      durationSec: 4,
      backgroundPreset: cfg.backgrounds[2],
      customBackgroundUrl: null,
      backgroundOverlayOpacity: 0,
      slideAnimation: cfg.slideAnimations[2],
      slideAnimDuration: 0.6,
      slideAnimDelay: 0,
      transition: cfg.transitions[2],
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
          label: winnerName,
          subLabel: `${winnerAmt} • Paytm UPI ✓`,
          x: 50,
          y: 63,
          width: 54,
          height: 40,
          borderRadius: 'rounded',
          borderColor: cfg.colors.rowBorders[0],
          animDelay: 0.25,
          rotationDeg: 0,
        },
      ],
      texts: [
        {
          id: nextId('txt'),
          text: '💰 पेमेंट का पक्का सबूत!',
          x: 50,
          y: 20,
          fontSize: 56,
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
          text: 'कल के विजेता का पेमेंट प्रूफ।',
          x: 50,
          y: 31,
          fontSize: 40,
          color: cfg.colors.bodyText,
          fontWeight: 900,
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
          text: `आज कुल पेमेंट: ${winnerAmt}+`,
          x: 50,
          y: 93,
          fontSize: 40,
          color: cfg.colors.ctaText,
          fontWeight: 900,
          fontFamily: cfg.fonts.body,
          align: 'center',
          bgColor: cfg.colors.ctaBg,
          borderColor: cfg.colors.ctaBorder,
          glow: false,
          animation: cfg.textAnimations.sub,
          animDuration: 0.45,
          animDelay: 0.7,
        },
      ],
    },

    // SLIDE 4 – यह गेम आप खुद भी खेल सकते हैं! (A, B, C या D)
    {
      id: nextId('slide'),
      title: '4. गेम कैसे खेलें (Teams A-D)',
      durationSec: 4.5,
      backgroundPreset: cfg.backgrounds[3],
      customBackgroundUrl: null,
      backgroundOverlayOpacity: 0,
      slideAnimation: cfg.slideAnimations[3],
      slideAnimDuration: 0.6,
      slideAnimDelay: 0,
      transition: cfg.transitions[3],
      transitionDuration: 0.45,
      decors: [
        { id: nextId('dec'), kind: cfg.decors.s3Top, x: 14, y: 12, size: 78, rotation: -10, opacity: 0.94, color: cfg.accentHex },
        { id: nextId('dec'), kind: cfg.decors.s3Side, x: 14, y: 89, size: 72, rotation: -12, opacity: 0.9, color: cfg.colors.headlineBorder },
        { id: nextId('dec'), kind: cfg.decors.s3Side, x: 86, y: 89, size: 72, rotation: 12, opacity: 0.9, color: cfg.colors.ctaBg },
      ],
      images: [
        {
          ...createCornerPromoLogo(),
          x: 82,
          y: 9,
          width: 15,
          height: 8.5,
        },
      ],
      texts: [
        {
          id: nextId('txt'),
          text: '🎮 यह गेम आप खुद भी\nखेल सकते हैं!',
          x: 50,
          y: 20,
          fontSize: 52,
          color: cfg.colors.headlineText,
          fontWeight: 900,
          fontFamily: cfg.fonts.display,
          align: 'center',
          bgColor: cfg.colors.headlineBg,
          borderColor: cfg.colors.headlineBorder,
          glow: false,
          animation: cfg.textAnimations.headline,
          animDuration: 0.45,
          animDelay: 0.08,
        },
        {
          id: nextId('txt'),
          text: 'यह बहुत आसान है।',
          x: 50,
          y: 34,
          fontSize: 42,
          color: cfg.colors.calloutText,
          fontWeight: 900,
          fontFamily: cfg.fonts.accent,
          align: 'center',
          bgColor: cfg.colors.calloutBg,
          borderColor: cfg.colors.calloutBorder,
          glow: false,
          animation: cfg.textAnimations.cta,
          animDuration: 0.4,
          animDelay: 0.28,
        },
        {
          id: nextId('txt'),
          text: '1. सबसे पहले अपनी टीम चुनें –\nA, B, C या D।',
          x: 50,
          y: 49,
          fontSize: 40,
          color: cfg.colors.bodyText,
          fontWeight: 900,
          fontFamily: cfg.fonts.body,
          align: 'center',
          bgColor: cfg.colors.bodyBg,
          borderColor: cfg.colors.rowBorders[0],
          glow: false,
          animation: cfg.textAnimations.sub,
          animDuration: 0.45,
          animDelay: 0.55,
        },
        {
          id: nextId('txt'),
          text: '2. टीम चुनने के बाद लाइव सेशन\nमें उपस्थित रहें।',
          x: 50,
          y: 64,
          fontSize: 40,
          color: cfg.colors.bodyText,
          fontWeight: 900,
          fontFamily: cfg.fonts.body,
          align: 'center',
          bgColor: cfg.colors.bodyBg,
          borderColor: cfg.colors.rowBorders[1],
          glow: false,
          animation: cfg.textAnimations.sub,
          animDuration: 0.45,
          animDelay: 0.85,
        },
        {
          id: nextId('txt'),
          text: '3. गेम खेलें और अपनी किस्मत\nआजमाएँ!',
          x: 50,
          y: 80,
          fontSize: 42,
          color: cfg.colors.ctaText,
          fontWeight: 900,
          fontFamily: cfg.fonts.badge,
          align: 'center',
          bgColor: cfg.colors.ctaBg,
          borderColor: cfg.colors.ctaBorder,
          glow: false,
          animation: cfg.textAnimations.cta,
          animDuration: 0.45,
          animDelay: 1.15,
        },
      ],
    },

    // SLIDE 5 – अधिक जानकारी के लिए कमेंट करें – (GAME / PLAY / MONEY / WIN / CASH / JOIN)
    {
      id: nextId('slide'),
      title: `5. कमेंट करें ${cfg.commentWord}`,
      durationSec: 3,
      backgroundPreset: cfg.backgrounds[4],
      customBackgroundUrl: null,
      backgroundOverlayOpacity: 0,
      slideAnimation: cfg.slideAnimations[4],
      slideAnimDuration: 0.6,
      slideAnimDelay: 0,
      transition: cfg.transitions[4],
      transitionDuration: 0.4,
      decors: [
        { id: nextId('dec'), kind: cfg.decors.s4Top, x: 20, y: 15, size: 112, rotation: -8, opacity: 0.95, color: cfg.colors.headlineBorder },
        { id: nextId('dec'), kind: cfg.decors.s4Left, x: 16, y: 85, size: 88, rotation: -12, opacity: 0.9, color: cfg.accentHex },
        { id: nextId('dec'), kind: cfg.decors.s4Right, x: 84, y: 85, size: 84, rotation: 8, opacity: 0.92, color: '#10b981' },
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
          text: `📢 अधिक जानकारी के लिए\nकमेंट करें – ${cfg.commentWord}`,
          x: 50,
          y: 30,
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
          animDelay: 0.08,
        },
        {
          id: nextId('txt'),
          text: 'आपको गेम की पूरी जानकारी\nदे दी जाएगी।',
          x: 50,
          y: 55,
          fontSize: 44,
          color: cfg.colors.bodyText,
          fontWeight: 900,
          fontFamily: cfg.fonts.body,
          align: 'center',
          bgColor: cfg.colors.bodyBg,
          borderColor: cfg.colors.bodyBorder,
          glow: false,
          animation: cfg.textAnimations.sub,
          animDuration: 0.5,
          animDelay: 0.35,
        },
        {
          id: nextId('txt'),
          text: 'तो तैयार हैं? 🔥',
          x: 50,
          y: 77,
          fontSize: 60,
          color: cfg.colors.calloutText,
          fontWeight: 900,
          fontFamily: cfg.fonts.accent,
          align: 'center',
          bgColor: cfg.colors.calloutBg,
          borderColor: cfg.colors.calloutBorder,
          glow: false,
          animation: cfg.textAnimations.cta,
          animDuration: 0.45,
          animDelay: 0.68,
        },
      ],
    },
  ]

  if (targetDurationSec !== 18) {
    return syncWinnerNamesToPaymentSlides(rescaleSlidesToDuration(baseSlides, targetDurationSec))
  }
  return baseSlides
}
