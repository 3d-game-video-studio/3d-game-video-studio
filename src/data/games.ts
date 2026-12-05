import type { GameDefinition, ResultOption, StudioSettings } from '../types/studio'

export const COLOR_WHEEL_OPTIONS: ResultOption[] = [
  { value: 'Gold', label: 'Metallic Gold', colorHex: '#D4AF37' },
  { value: 'Crimson', label: 'Ruby Crimson', colorHex: '#C81E3D' },
  { value: 'Emerald', label: 'Royal Emerald', colorHex: '#0F9D58' },
  { value: 'Sapphire', label: 'Sapphire Blue', colorHex: '#1D4ED8' },
  { value: 'Amethyst', label: 'Amethyst Violet', colorHex: '#7C3AED' },
  { value: 'Amber', label: 'Solar Amber', colorHex: '#EA580C' },
  { value: 'Teal', label: 'Obsidian Teal', colorHex: '#0D9488' },
  { value: 'Pearl', label: 'Platinum Silver', colorHex: '#CBD5E1' },
]

export const COLOR_DICE_OPTIONS: ResultOption[] = [
  { value: 'Gold', label: 'Gold', colorHex: '#D4AF37' },
  { value: 'Crimson', label: 'Crimson Red', colorHex: '#DC2626' },
  { value: 'Emerald', label: 'Emerald Green', colorHex: '#16A34A' },
  { value: 'Sapphire', label: 'Sapphire Blue', colorHex: '#2563EB' },
  { value: 'Violet', label: 'Royal Violet', colorHex: '#9333EA' },
  { value: 'Pearl', label: 'Pearl White', colorHex: '#E2E8F0' },
]

export const MYSTERY_WHEEL_OPTIONS: ResultOption[] = [
  { value: 'GOLD 7', label: 'GOLD 7', colorHex: '#D4AF37' },
  { value: 'CROWN', label: 'CROWN', colorHex: '#B45309' },
  { value: 'DIAMOND', label: 'DIAMOND', colorHex: '#0284C7' },
  { value: 'PHOENIX', label: 'PHOENIX', colorHex: '#DC2626' },
  { value: 'EMERALD X', label: 'EMERALD X', colorHex: '#059669' },
  { value: 'NOVA', label: 'NOVA', colorHex: '#7C3AED' },
  { value: 'INFINITY', label: 'INFINITY', colorHex: '#0D9488' },
  { value: 'ROYAL ACE', label: 'ROYAL ACE', colorHex: '#334155' },
]

const rangeOptions = (max: number, prefix = '#'): ResultOption[] =>
  Array.from({ length: max }, (_, idx) => {
    const n = String(idx + 1)
    return {
      value: n,
      label: `${prefix}${n}`,
      colorHex: idx % 2 === 0 ? '#D4AF37' : '#1E293B',
    }
  })

export const GAMES: GameDefinition[] = [
  {
    id: 'number-roulette',
    number: 1,
    title: '3D Number Roulette',
    shortTitle: 'Number Roulette',
    category: 'wheel',
    categoryLabel: '3D Wheel Games',
    description:
      'Precision 20-pocket metallic gold & obsidian roulette wheel with orbiting ball drop and exact target lock.',
    accentColor: '#D4AF37',
    options: rangeOptions(20),
    defaultResult: '7',
    sfxProfile: 'wheel',
  },
  {
    id: 'color-wheel',
    number: 2,
    title: '3D Color Wheel',
    shortTitle: 'Color Wheel',
    category: 'color',
    categoryLabel: 'Color Games',
    description:
      'Grand bevelled 8-color studio prize wheel with gleaming rim pegs, realistic inertia, and fixed gold pointer.',
    accentColor: '#E11D48',
    options: COLOR_WHEEL_OPTIONS,
    defaultResult: 'Gold',
    sfxProfile: 'wheel',
  },
  {
    id: 'three-cup-ball',
    number: 3,
    title: 'Three Cup Ball Game',
    shortTitle: 'Three Cup Shuffle',
    category: 'cup',
    categoryLabel: 'Cup Games',
    description:
      'Three gilded casino cups perform smooth 3D orbital shuffles over a glowing sphere before the dramatic reveal.',
    accentColor: '#F59E0B',
    options: [
      { value: 'Cup 1', label: 'Cup 1 (Left)', colorHex: '#D4AF37' },
      { value: 'Cup 2', label: 'Cup 2 (Center)', colorHex: '#D4AF37' },
      { value: 'Cup 3', label: 'Cup 3 (Right)', colorHex: '#D4AF37' },
    ],
    defaultResult: 'Cup 2',
    sfxProfile: 'cup',
  },
  {
    id: 'four-cup-challenge',
    number: 4,
    title: 'Four Cup Challenge',
    shortTitle: 'Four Cup Challenge',
    category: 'cup',
    categoryLabel: 'Cup Games',
    description:
      'High-intensity 4-cup crossover and figure-eight shuffle choreography designed to test viewer focus.',
    accentColor: '#10B981',
    options: [
      { value: 'Cup 1', label: 'Cup 1', colorHex: '#D4AF37' },
      { value: 'Cup 2', label: 'Cup 2', colorHex: '#D4AF37' },
      { value: 'Cup 3', label: 'Cup 3', colorHex: '#D4AF37' },
      { value: 'Cup 4', label: 'Cup 4', colorHex: '#D4AF37' },
    ],
    defaultResult: 'Cup 3',
    sfxProfile: 'cup',
  },
  {
    id: 'dice-roll',
    number: 5,
    title: '3D Dice Roll',
    shortTitle: '3D Dice Roll',
    category: 'dice',
    categoryLabel: 'Dice Games',
    description:
      'Weighted metallic-pip luxury die tumbling across a dark velvet arena with multi-axis spin and exact face lock.',
    accentColor: '#F8FAFC',
    options: rangeOptions(6, 'Face '),
    defaultResult: '6',
    sfxProfile: 'dice',
  },
  {
    id: 'lucky-number-wheel',
    number: 6,
    title: '3D Lucky Number Wheel',
    shortTitle: 'Lucky Number Wheel',
    category: 'number',
    categoryLabel: 'Number Games',
    description:
      'Vertical 10-number golden spoke wheel with spring-loaded pointer ticks and suspense slow-motion crawl.',
    accentColor: '#FBBF24',
    options: rangeOptions(10),
    defaultResult: '8',
    sfxProfile: 'wheel',
  },
  {
    id: 'ball-lottery-machine',
    number: 7,
    title: '3D Ball Lottery Machine',
    shortTitle: 'Ball Lottery Machine',
    category: 'lottery',
    categoryLabel: 'Lottery Games',
    description:
      'Transparent glass blower chamber swirling 15 numbered spheres before extracting the target ball onto the pedestal.',
    accentColor: '#38BDF8',
    options: rangeOptions(15, 'Ball '),
    defaultResult: '9',
    sfxProfile: 'lottery',
  },
  {
    id: 'number-pointer',
    number: 8,
    title: '3D Number Pointer',
    shortTitle: 'Number Pointer',
    category: 'number',
    categoryLabel: 'Number Games',
    description:
      'Sculpted metallic arrow rotating above an illuminated 1–12 luxury dial board with crisp angular deceleration.',
    accentColor: '#A855F7',
    options: rangeOptions(12),
    defaultResult: '5',
    sfxProfile: 'wheel',
  },
  {
    id: 'color-dice',
    number: 9,
    title: '3D Color Dice',
    shortTitle: 'Color Dice',
    category: 'dice',
    categoryLabel: 'Dice Games',
    description:
      'Jewel-toned 6-color beveled 3D die tumbling under studio spotlights before landing cleanly on the chosen color.',
    accentColor: '#EC4899',
    options: COLOR_DICE_OPTIONS,
    defaultResult: 'Emerald',
    sfxProfile: 'dice',
  },
  {
    id: 'mystery-wheel',
    number: 10,
    title: '3D Mystery Wheel',
    shortTitle: 'Mystery Wheel',
    category: 'wheel',
    categoryLabel: '3D Wheel Games',
    description:
      'Eight signature entertainment emblems arranged on a dramatic rotating obsidian-and-gold wheel with theatrical reveal.',
    accentColor: '#D4AF37',
    options: MYSTERY_WHEEL_OPTIONS,
    defaultResult: 'GOLD 7',
    sfxProfile: 'wheel',
  },
]

export const DEFAULT_SETTINGS: StudioSettings = {
  language: 'en',
  selectedVoiceURI: '',
  voiceEnabled: true,
  sfxEnabled: true,
  musicEnabled: true,
  masterVolume: 0.85,
  videoQuality: '1080p',
  videoDurationSec: 45,
  animationSpeed: 1,
  preferredFormat: 'auto-mp4',
  telegramUrl: 'https://t.me/your_official_channel',
  sundayLiveTitle: 'SUNDAY LIVE GIFT GAME',
  sundayLiveMessage:
    'Want to win exciting gifts?\n\nJoin our official Telegram Channel and participate in our separate Sunday LIVE Gift Game.\n\nNew Live Game Every Sunday!',
  disclaimerText:
    'This game is created purely for entertainment purposes only. No gifts, prizes, or monetary rewards are offered through these daily games.',
  endingHeadline: 'WHAT WAS YOUR GUESS?',
  endingSubheadline: 'COMMENT YOUR ANSWER!',
  endingCta: 'FOLLOW FOR DAILY ENTERTAINMENT GAMES!',
  theme: 'obsidian-gold',
  scripts: {
    intro: {
      en: 'Welcome to {game}! Choose one number or color right now before we begin!',
      hi: '{game} में आपका स्वागत है! शुरू होने से पहले एक नंबर या कलर चुनिए!',
      mr: '{game} मध्ये आपले स्वागत आहे! खेळ सुरू होण्यापूर्वी एक नंबर किंवा कलर निवडा!',
    },
    countdown: {
      en: 'Three, Two, One, Go!',
      hi: 'तीन, दो, एक, गो!',
      mr: 'तीन, दोन, एक, गो!',
    },
    midPromo: {
      en: 'Want to play games like this and win gifts? Go to the bio right now and join our Telegram channel!',
      hi: 'ऐसे ही गेम खेलकर गिफ्ट जीतने के लिए, अभी बायो में जाकर हमारा टेलीग्राम चैनल जॉइन करें!',
      mr: 'असाच गेम खेळून गिफ्ट जिंकायचे असतील, तर आत्ताच बायोमध्ये जाऊन टेलिग्राम चॅनल जॉईन करा!',
    },
    suspense: {
      en: 'Slowing down now! Can you feel the suspense? Comment your guess before the final reveal!',
      hi: 'अब गति धीमी हो रही है! क्या आप अंदाजा लगा सकते हैं? फाइनल रिजल्ट से पहले कमेंट करें!',
      mr: 'आता वेग कमी होत आहे! तुमचा अंदाज काय आहे? अंतिम निकालापूर्वी कमेंट करा!',
    },
    reveal: {
      en: 'And the final result is {result}! Did you guess it right? Follow for daily entertainment games!',
      hi: 'और अंतिम परिणाम है {result}! क्या आपका अनुमान सही था? रोजाना मनोरंजन गेम्स के लिए फॉलो करें!',
      mr: 'आणि अंतिम निकाल आहे {result}! तुमचा अंदाज बरोबर होता का? दररोजच्या मनोरंजन खेळांसाठी फॉलो करा!',
    },
  },
}

export const CATEGORY_META: Array<{
  id: 'all' | 'wheel' | 'number' | 'color' | 'cup' | 'dice' | 'lottery'
  label: string
}> = [
  { id: 'all', label: 'All 10 Games' },
  { id: 'wheel', label: '3D Wheel Games' },
  { id: 'number', label: 'Number Games' },
  { id: 'color', label: 'Color Games' },
  { id: 'cup', label: 'Cup Games' },
  { id: 'dice', label: 'Dice Games' },
  { id: 'lottery', label: 'Lottery Games' },
]
