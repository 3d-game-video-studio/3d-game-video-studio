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

const cupOptions = (count: number): ResultOption[] =>
  Array.from({ length: count }, (_, idx) => ({
    value: `Cup ${idx + 1}`,
    label: `Cup ${idx + 1}`,
    colorHex: '#D4AF37',
  }))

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
    stageBgCenter: '#0f6b47',
    stageBgEdge: '#064e3b',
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
    stageBgCenter: '#1e40af',
    stageBgEdge: '#172554',
    options: COLOR_WHEEL_OPTIONS,
    defaultResult: 'Gold',
    sfxProfile: 'wheel',
  },
  {
    id: 'two-cup-ball',
    number: 11,
    title: 'Two Cup Ball Game',
    shortTitle: 'Two Cup Shuffle',
    category: 'cup',
    categoryLabel: 'Cup Games',
    description:
      'Fast head-to-head 2-cup duel: shuffle completes, numbers 1–2 appear on the cups, then the target cup lifts.',
    accentColor: '#EF4444',
    stageBgCenter: '#b45309',
    stageBgEdge: '#78350f',
    options: cupOptions(2),
    defaultResult: 'Cup 1',
    sfxProfile: 'cup',
  },
  {
    id: 'three-cup-ball',
    number: 3,
    title: 'Three Cup Ball Game',
    shortTitle: 'Three Cup Shuffle',
    category: 'cup',
    categoryLabel: 'Cup Games',
    description:
      'Three gilded casino cups perform smooth 3D orbital shuffles, display numbers 1–3, then lift to reveal the ball.',
    accentColor: '#F59E0B',
    stageBgCenter: '#0f766e',
    stageBgEdge: '#134e4a',
    options: cupOptions(3),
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
      'High-intensity 4-cup crossover shuffle followed by numbered cup reveal (Cup 1–4).',
    accentColor: '#10B981',
    stageBgCenter: '#6d28d9',
    stageBgEdge: '#4c1d95',
    options: cupOptions(4),
    defaultResult: 'Cup 3',
    sfxProfile: 'cup',
  },
  {
    id: 'six-cup-challenge',
    number: 12,
    title: 'Six Cup Challenge',
    shortTitle: 'Six Cup Challenge',
    category: 'cup',
    categoryLabel: 'Cup Games',
    description:
      'Two-row 6-cup arena with 2D orbital swaps, numbered badges 1–6 after shuffle, and final cup lift.',
    accentColor: '#3B82F6',
    stageBgCenter: '#0369a1',
    stageBgEdge: '#0c4a6e',
    options: cupOptions(6),
    defaultResult: 'Cup 4',
    sfxProfile: 'cup',
  },
  {
    id: 'eight-cup-challenge',
    number: 13,
    title: 'Eight Cup Arena',
    shortTitle: 'Eight Cup Arena',
    category: 'cup',
    categoryLabel: 'Cup Games',
    description:
      'Eight glossy casino cups shuffling across two rows before numbers 1–8 appear and the chosen cup lifts.',
    accentColor: '#8B5CF6',
    stageBgCenter: '#7e22ce',
    stageBgEdge: '#581c87',
    options: cupOptions(8),
    defaultResult: 'Cup 5',
    sfxProfile: 'cup',
  },
  {
    id: 'ten-cup-challenge',
    number: 14,
    title: 'Ten Cup Master',
    shortTitle: 'Ten Cup Master',
    category: 'cup',
    categoryLabel: 'Cup Games',
    description:
      'Ten-cup master challenge in a 2×5 emerald felt arena with numbered reveal (1–10) after shuffling.',
    accentColor: '#EC4899',
    stageBgCenter: '#047857',
    stageBgEdge: '#065f46',
    options: cupOptions(10),
    defaultResult: 'Cup 7',
    sfxProfile: 'cup',
  },
  {
    id: 'fifteen-cup-challenge',
    number: 15,
    title: 'Fifteen Cup Mega',
    shortTitle: 'Fifteen Cup Mega',
    category: 'cup',
    categoryLabel: 'Cup Games',
    description:
      'Grand 15-cup 3×5 mega grid shuffle — numbers 1–15 appear on every cup once stopped, then the winning cup lifts.',
    accentColor: '#D97706',
    stageBgCenter: '#9d174d',
    stageBgEdge: '#500724',
    options: cupOptions(15),
    defaultResult: 'Cup 9',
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
    stageBgCenter: '#15803d',
    stageBgEdge: '#14532d',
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
    stageBgCenter: '#c2410c',
    stageBgEdge: '#7c2d12',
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
    stageBgCenter: '#0284c7',
    stageBgEdge: '#075985',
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
    stageBgCenter: '#4338ca',
    stageBgEdge: '#312e81',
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
    stageBgCenter: '#be123c',
    stageBgEdge: '#881337',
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
    stageBgCenter: '#0e7490',
    stageBgEdge: '#164e63',
    options: MYSTERY_WHEEL_OPTIONS,
    defaultResult: 'GOLD 7',
    sfxProfile: 'wheel',
  },
]

export function getOriginalGameName(title: string): string {
  return title.replace(/^3D\s+/i, '').trim()
}

export const DEFAULT_SETTINGS: StudioSettings = {
  sfxEnabled: true,
  musicEnabled: false,
  masterVolume: 0.85,
  videoQuality: '1080p',
  videoDurationSec: 45,
  animationSpeed: 1,
  preferredFormat: 'auto-mp4',
  telegramUrl: 'https://t.me/your_official_channel',
  sundayLiveTitle: 'SUNDAY LIVE GIFT GAME',
  sundayLiveMessage:
    'Want to win exciting gifts?\n\nJoin our official Telegram Channel and participate in our separate Sunday LIVE Gift Game.\n\nNew Live Game Every Sunday!',
  midPromoBannerText:
    'If you want to play similar games and win gifts, click the link in our page bio and join Telegram!',
  videoBottomCaption:
    'If you want to play similar games and win gifts, click the link in our page bio and join our Telegram channel!',
  logoDataUrl: './youth-games-logo.jpg',
  disclaimerText:
    'Rules: All games on Youth Games are strictly for entertainment purposes only. No improper or unfair activities are conducted here. Daily Reels are for entertainment only.',
  endingHeadline: 'WHAT WAS YOUR GUESS?',
  endingSubheadline: 'COMMENT YOUR ANSWER!',
  endingCta: 'FOLLOW FOR DAILY ENTERTAINMENT GAMES!',
  theme: 'obsidian-gold',
}

export const CATEGORY_META: Array<{
  id: 'all' | 'wheel' | 'number' | 'color' | 'cup' | 'dice' | 'lottery'
  label: string
}> = [
  { id: 'all', label: 'All Games' },
  { id: 'wheel', label: '3D Wheel Games' },
  { id: 'number', label: 'Number Games' },
  { id: 'color', label: 'Color Games' },
  { id: 'cup', label: 'Cup Games' },
  { id: 'dice', label: 'Dice Games' },
  { id: 'lottery', label: 'Lottery Games' },
]
