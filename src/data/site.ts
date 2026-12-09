export type VariantKey = 'mint' | 'peach' | 'oat' | 'midnight'

export type Variant = {
  key: VariantKey
  name: string
  blurb: string
  body: string
  bodyShade: string
  bodyLight: string
  cap: string
  capShade: string
}

export const VARIANTS: Variant[] = [
  {
    key: 'mint',
    name: 'Mint Condition',
    blurb: 'Cool-headed, wide awake, impossible to lose in a tote bag.',
    body: '#8FDCCF',
    bodyShade: '#5DBFB0',
    bodyLight: '#B9EFE6',
    cap: '#106B62',
    capShade: '#0B4F49',
  },
  {
    key: 'peach',
    name: 'Peachy Keen',
    blurb: 'Warm, loud, and always first to arrive at the picnic.',
    body: '#F4A28B',
    bodyShade: '#D97E66',
    bodyLight: '#FFC7B4',
    cap: '#C15A43',
    capShade: '#9E4331',
  },
  {
    key: 'oat',
    name: 'Oat Milk',
    blurb: 'The quiet one. Goes with every single thing you own.',
    body: '#EEE1C6',
    bodyShade: '#CBB894',
    bodyLight: '#FBF3E1',
    cap: '#8C7B5E',
    capShade: '#6E5F45',
  },
  {
    key: 'midnight',
    name: 'Midnight Snack',
    blurb: 'For the 2 a.m. water drinkers. No judgment, only ice.',
    body: '#332B3E',
    bodyShade: '#241F2B',
    bodyLight: '#4C4259',
    cap: '#8FDCCF',
    capShade: '#5DBFB0',
  },
]

export function getVariant(key: VariantKey): Variant {
  return VARIANTS.find((v) => v.key === key) ?? VARIANTS[0]
}

export const PRICE = 42

/** Stripe Checkout shipping destinations: the US and Europe only. */
export const CHECKOUT_COPY = {
  unavailable: 'Checkout is not configured yet — please try again later.',
  error: 'Checkout could not start. Your bag is still here.',
  success: 'Order confirmed — thanks for drinking happy.',
  cancelled: 'Checkout was cancelled. Nothing was charged.',
  opening: 'Opening checkout…',
  emptyCart: 'Add a bottle to your bag first.',
  secure: 'Payment is handled securely by Stripe. Card details never touch this site.',
  buttonLabel: (total: number) => `Checkout · $${total}`,
}

export const SHIPPING_COUNTRIES = [
  'US',
  'AT',
  'BE',
  'BG',
  'HR',
  'CY',
  'CZ',
  'DK',
  'EE',
  'FI',
  'FR',
  'DE',
  'GR',
  'HU',
  'IE',
  'IT',
  'LV',
  'LT',
  'LU',
  'MT',
  'NL',
  'PL',
  'PT',
  'RO',
  'SK',
  'SI',
  'ES',
  'SE',
  'GB',
  'NO',
  'CH',
  'IS',
] as const

export const HERO_META = {
  rating: '4.9',
  reviews: '2,148',
  eyebrow: 'HAPI 01 · 750 ml',
  headline: ['Drink', 'happy.'],
  sub: 'The insulated bottle that keeps water cold for 24 hours — and your mood a little lighter.',
}

export const CALLOUTS = [
  {
    title: 'Joy Cap',
    copy: 'One-handed flip, dual silicone seal, zero leaks. Sip mid-sprint without breaking stride.',
    tag: '01',
  },
  {
    title: 'ColdCore™ wall',
    copy: 'Double-wall vacuum steel. Fill it at breakfast, still crisp at bedtime. 24h cold, 12h hot.',
    tag: '02',
  },
  {
    title: '18/8 recycled steel',
    copy: '92% post-consumer stainless. No plastic taste, no lining to peel, no weird aftertaste.',
    tag: '03',
  },
  {
    title: 'SoftGrip base',
    copy: 'Quiet on desks, grippy on trails. Replaceable for life, because gravity is undefeated.',
    tag: '04',
  },
]

export const FEATURES = [
  {
    icon: 'snow' as const,
    title: '24 hours cold',
    copy: 'Fill it at breakfast. It is still crisp at bedtime. Twelve hours hot, if that is your thing.',
    tone: 'mint' as const,
  },
  {
    icon: 'leaf' as const,
    title: '92% recycled',
    copy: 'Reclaimed 18/8 stainless steel. Built to outlive your gym membership and one or two phones.',
    tone: 'butter' as const,
  },
  {
    icon: 'bottle' as const,
    title: 'One-hand cap',
    copy: 'Flip, sip, snap. Leakproof enough to live loose at the bottom of a bag with your keys.',
    tone: 'peach' as const,
  },
  {
    icon: 'shield' as const,
    title: 'Lifetime warranty',
    copy: 'Dents happen. We replace caps, seals, and whole bottles. Forever, no receipt archaeology.',
    tone: 'cream' as const,
  },
]

export const DAY = [
  {
    time: '06:40',
    title: 'First sip',
    copy: 'Before coffee, before words. Cold water and one small good decision.',
    tone: 'mint' as const,
    icon: 'sun' as const,
  },
  {
    time: '09:15',
    title: 'Desk duty',
    copy: 'Sits next to the keyboard. Gets opened more often than your inbox.',
    tone: 'cream' as const,
    icon: 'laptop' as const,
  },
  {
    time: '13:00',
    title: 'Lunch loop',
    copy: 'A walk around the block, one bottle, zero plastic cups in the bin.',
    tone: 'butter' as const,
    icon: 'shoe' as const,
  },
  {
    time: '17:30',
    title: 'Gym o’clock',
    copy: 'Still cold from this morning. Still better than the water fountain.',
    tone: 'peach' as const,
    icon: 'dumbbell' as const,
  },
  {
    time: '22:45',
    title: 'Bedside',
    copy: 'Last sip of the day. The cap clicks. Lights out. See you at 06:40.',
    tone: 'mint' as const,
    icon: 'moon' as const,
  },
]

export const REVIEWS = [
  {
    quote:
      'I bought it for the colour. I kept it because my water is still cold after a twelve-hour shift.',
    name: 'Nadia R.',
    meta: 'Nurse · night shift',
    initials: 'NR',
    tone: 'mint' as const,
  },
  {
    quote:
      'Three drops, one toddler, and a very bad bike crash later — the cap still clicks and nothing leaks.',
    name: 'Tom B.',
    meta: 'Dad of one · Berlin',
    initials: 'TB',
    tone: 'peach' as const,
  },
  {
    quote:
      'I used to forget to drink water. Now I finish 750 ml before lunch without even thinking about it.',
    name: 'Priya S.',
    meta: 'Product designer · Austin',
    initials: 'PS',
    tone: 'butter' as const,
  },
]

export const STATS = [
  { value: '4.9', label: 'average rating', suffix: '/5' },
  { value: '2,148', label: 'happy reviews', suffix: '' },
  { value: '97', label: 'would recommend', suffix: '%' },
]

export const FAQS = [
  {
    id: 'leakproof',
    q: 'Is it actually leakproof?',
    a: 'Yes. The Joy Cap uses a double silicone seal and a locking collar. We test every batch upside down in a shaker rig for 24 hours. Toss it in a bag with your laptop. It will not betray you.',
  },
  {
    id: 'cold',
    q: 'How cold does it stay, really?',
    a: '24 hours cold and 12 hours hot, measured with a full bottle at 22°C room temperature. A bottle left in a hot car will be less heroic. Physics remains undefeated.',
  },
  {
    id: 'dishwasher',
    q: 'Can I put it in the dishwasher?',
    a: 'Bottle and cap are top-rack dishwasher safe. Hand-wash the silicone seal if you are precious about it, and leave the cap off to dry so nothing gets musty.',
  },
  {
    id: 'warranty',
    q: 'What happens if I break it?',
    a: 'Caps, seals, and bottles are covered for life. Send us a photo and we ship a replacement. No receipt archaeology, no forms in triplicate, no interrogation about how the dent happened.',
  },
  {
    id: 'shipping',
    q: 'When does it ship?',
    a: 'Orders leave our warehouse in 1–2 business days. Free carbon-neutral shipping over $50 in the US and EU, plastic-free packaging, and a tracking link that actually updates.',
  },
]

export const FOOTER_LINKS = [
  { label: 'The bottle', id: 'bottle' },
  { label: 'Milo’s story', id: 'story' },
  { label: 'Colours', id: 'colors' },
  { label: 'Reviews', id: 'reviews' },
  { label: 'Buy', id: 'buy' },
]

/** Section eyebrows, headings and prose. Functional UI labels stay in components. */
export const SECTION_COPY = {
  anatomy: {
    eyebrow: 'Anatomy of happy',
    heading: 'Small bottle. Big thinking.',
    intro:
      'Every millimetre earns its place. Take it apart and the dull engineering turns out to be the good bit.',
    hint: 'Scroll to take it apart',
  },
  features: {
    eyebrow: 'The short list',
    heading: 'Built like a tool. Feels like a treat.',
    intro:
      'Four things we refused to compromise on, because a bottle you don’t want to carry is a bottle you won’t use.',
  },
  story: {
    eyebrow: 'The human behind the bottle',
  },
  colors: {
    eyebrow: 'Four moods · one bottle',
    heading: 'Pick your mood.',
    intro:
      'Same bottle, same 24-hour cold, same lifetime warranty. Only the colour changes, and somehow that changes everything.',
  },
  day: {
    eyebrow: 'A day with HAPI',
    heading: 'From first sip to lights out.',
    cardTitle: 'That’s the day.',
    cardCopy: 'Same bottle. Every hour of it.',
  },
  reviews: {
    eyebrow: 'Word of mouth',
    heading: 'Loved by people who forget to drink water.',
    footnote:
      'Collected from verified orders between 2024 and 2026. No incentives, no edits, no five-star hostage situations.',
  },
  faq: {
    eyebrow: 'Good questions',
    heading: 'Things people ask before they buy.',
  },
  footer: {
    eyebrow: 'Stay hydrated, stay nosy',
    heading: 'One email a month. Zero thirst traps.',
    intro:
      'New colours, factory notes, and the occasional water fact. Unsubscribe in one click, no hard feelings, no guilt trip.',
  },
}

export const PERKS = [
  'Free carbon-neutral shipping over $50',
  '30-day happy guarantee, no questions',
  'Lifetime warranty on cap and seals',
  'Ships plastic-free from Lisbon in 1–2 days',
]

export const SPECS = [
  { label: 'Weight', value: '340 g' },
  { label: 'Height', value: '26 cm' },
  { label: 'Mouth', value: '5.5 cm' },
  { label: 'Capacity', value: '750 ml' },
]
