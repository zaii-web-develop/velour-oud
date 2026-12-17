export type ScentId =
  | 'noir-oud'
  | 'smoked-amber'
  | 'saffron-eclipse'
  | 'crimson-damask'
  | 'azure-oud'
  | 'emerald-vetiver'
  | 'ruby-rose'
  | 'amber-gold'
  | 'santal-blanc'
export type FlaconSize = 50 | 100
export type NoteCategory = 'top' | 'heart' | 'base'
export type OlfactoryFamily = 'oud' | 'amber' | 'floral'

export interface Fragrance {
  id: ScentId
  index: string
  family: OlfactoryFamily
  concentration: string
  sillage: string
  origin: string
  name: string
  rollerLines: [string, string]
  storyLine1: string
  storyLine2: string
  notesLine: string
  bottleCutout: string
  image: string
  imageFilter?: string
  featherEdges?: boolean
  auraHex: string
  prices: Record<FlaconSize, number>
}

export interface ScentNote {
  name: string
  origin: string
  intensity: number
}

export interface FilmChapter {
  id: string
  number: string
  title: string
  slugline: string
  heroProgress?: number
}

export interface ExtractionBeat {
  id: string
  label: string
  headline: string
  caption: string
  start: number
  end: number
}

export interface BagItem {
  uid: string
  scentId: ScentId
  size: FlaconSize
  engraving: string
  giftNote?: string
  qty: number
}

export const HERO_VIDEO = '/assets/aistudio/hero.mp4_921ee407.mp4'
export const HERO_IMAGE = '/assets/aistudio/start-frame.png_2caf9257.jpeg'
export const HERO_END_IMAGE = '/assets/aistudio/end-frame.png_efd863b0.jpeg'
export const PYRAMID_IMAGE = '/assets/aistudio/end-frame.png_efd863b0.jpeg'

export const BOTANICAL_IMAGES = {
  oud: '/assets/aistudio/Agarwood_Oud_Fragments_in_Flight_d8378853.png',
  saffron: '/assets/aistudio/Agarwood_Oud_Fragments_in_Flight_d8378853.png',
  rose: '/assets/aistudio/Agarwood_Oud_Fragments_in_Flight_d8378853.png',
  amber: '/assets/aistudio/Agarwood_Oud_Fragments_in_Flight_d8378853.png',
}

export const WHATSAPP_URL =
  'https://wa.me/94770000000?text=Hello%20Velour%20Oud%20Sri%20Lanka%20Concierge%2C%20I%20would%20like%20to%20inquire%20about%20a%20private%20commission.'

export function formatLkr(amount: number): string {
  return `LKR ${Math.round(amount).toLocaleString('en-US')}`
}

export const NOTE_VISUALS: Record<NoteCategory, string> = {
  top: '/assets/aistudio/start-frame.png_2caf9257.jpeg',
  heart: '/assets/aistudio/Agarwood_Oud_Fragments_in_Flight_d8378853.png',
  base: '/assets/aistudio/end-frame.png_efd863b0.jpeg',
}

export const CATALOG: Record<ScentId, Fragrance> = {
  'noir-oud': {
    id: 'noir-oud',
    index: '01 / 09',
    family: 'oud',
    concentration: '35% EXTRAIT',
    sillage: '24H NOCTURNAL',
    origin: 'CAMBODI & KHORASAN',
    name: 'Noir Oud',
    rollerLines: ['NOIR', 'OUD'],
    storyLine1:
      'Resinous heartwood steeped in midnight smoke and crimson saffron,',
    storyLine2: 'settled over molten labdanum and aged dark amber.',
    notesLine: 'AGED AGARWOOD • SAFFRON • SMOKED AMBER',
    bottleCutout: '/assets/aistudio/Velour_Oud_Luxury_Perfume_Bottle_19a351fa.png',
    image: '/assets/aistudio/Velour_Oud_Luxury_Perfume_Bottle_19a351fa.png',
    auraHex: '#2B200F',
    prices: { 50: 24500, 100: 38500 },
  },
  'smoked-amber': {
    id: 'smoked-amber',
    index: '02 / 09',
    family: 'amber',
    concentration: '38% EXTRAIT',
    sillage: '26H MINERAL',
    origin: 'ATLAS & OMAN',
    name: 'Smoked Ambergris',
    rollerLines: ['SMOKED', 'AMBER'],
    storyLine1:
      'Mineral sea-aged ambergris veiled in charred Atlas cedar,',
    storyLine2: 'warmed by black frankincense and dry vetiver root.',
    notesLine: 'BLACK AMBERGRIS • CHARRED CEDAR • LABDANUM',
    bottleCutout:
      '/assets/aistudio/98c1eb1f-fe1a-4a04-8096-a54b38e18e85_2781c141.webp',
    image:
      '/assets/aistudio/98c1eb1f-fe1a-4a04-8096-a54b38e18e85_2781c141.webp',
    featherEdges: true,
    auraHex: '#332714',
    prices: { 50: 24500, 100: 38500 },
  },
  'saffron-eclipse': {
    id: 'saffron-eclipse',
    index: '03 / 09',
    family: 'amber',
    concentration: '36% EXTRAIT',
    sillage: '22H RADIANT',
    origin: 'KASHMIR & SIAM',
    name: 'Saffron Eclipse',
    rollerLines: ['SAFFRON', 'ECLIPSE'],
    storyLine1:
      'Hand-harvested Kashmir saffron threads steeped in liquid myrrh,',
    storyLine2: 'glowing against golden Siam benzoin and toasted tonka.',
    notesLine: 'KASHMIR SAFFRON • MYRRH • GOLDEN BENZOIN',
    bottleCutout: '/assets/aistudio/Velour_Oud_Luxury_Perfume_Bottle_19a351fa.png',
    image: '/assets/aistudio/Velour_Oud_Luxury_Perfume_Bottle_19a351fa.png',
    imageFilter: 'sepia(0.24) saturate(1.45) hue-rotate(-6deg) brightness(1.06)',
    auraHex: '#433115',
    prices: { 50: 24500, 100: 38500 },
  },
  'crimson-damask': {
    id: 'crimson-damask',
    index: '04 / 09',
    family: 'floral',
    concentration: '40% EXTRAIT',
    sillage: '28H VELVET',
    origin: 'TAIF & ASSAM',
    name: 'Crimson Damask',
    rollerLines: ['CRIMSON', 'DAMASK'],
    storyLine1:
      'Nocturnal Damask rose crushed into vintage Assam oud oil,',
    storyLine2: 'anchored by velvet patchouli and dark plum skin.',
    notesLine: 'DAMASK ROSE • ASSAM OUD • VELVET PATCHOULI',
    bottleCutout: '/assets/aistudio/Velour_Oud_Luxury_Perfume_Bottle_19a351fa.png',
    image: '/assets/aistudio/Velour_Oud_Luxury_Perfume_Bottle_19a351fa.png',
    imageFilter: 'sepia(0.32) saturate(1.42) hue-rotate(-34deg) contrast(1.05)',
    auraHex: '#362313',
    prices: { 50: 24500, 100: 38500 },
  },
  'azure-oud': {
    id: 'azure-oud',
    index: '05 / 09',
    family: 'floral',
    concentration: '36% EXTRAIT',
    sillage: '24H COBALT',
    origin: 'CALABRIA & ASSAM',
    name: 'Velour Azure',
    rollerLines: ['VELOUR', 'AZURE'],
    storyLine1:
      'Midnight Calabrian bergamot and crushed Florentine iris,',
    storyLine2: 'suspended over marine ambergris and smoked agarwood.',
    notesLine: 'CALABRIAN BERGAMOT • COBALT IRIS • MARINE AMBERGRIS',
    bottleCutout: '/assets/aistudio/5_50fee9b5.png',
    image: '/assets/aistudio/5_50fee9b5.png',
    auraHex: '#252118',
    prices: { 50: 26500, 100: 41500 },
  },
  'emerald-vetiver': {
    id: 'emerald-vetiver',
    index: '06 / 09',
    family: 'oud',
    concentration: '36% EXTRAIT',
    sillage: '24H BOTANICAL',
    origin: 'CEYLON & JAVA',
    name: 'Velour Emerald',
    rollerLines: ['VELOUR', 'EMERALD'],
    storyLine1:
      'Rain-washed Ceylon vetiver root and crushed green cardamom,',
    storyLine2: 'resting over smoked oakmoss and dark Burmese oud.',
    notesLine: 'CEYLON VETIVER • GREEN CARDAMOM • SMOKED OAKMOSS',
    bottleCutout: '/assets/bottles/velour-emerald.png',
    image: '/assets/bottles/velour-emerald.png',
    auraHex: '#18291E',
    prices: { 50: 25500, 100: 39500 },
  },
  'ruby-rose': {
    id: 'ruby-rose',
    index: '07 / 09',
    family: 'floral',
    concentration: '40% EXTRAIT',
    sillage: '26H OPULENT',
    origin: 'TAIF & KANDY',
    name: 'Ruby Rose Oud',
    rollerLines: ['RUBY', 'ROSE'],
    storyLine1:
      'Velvety Taif ruby rose petals infused with pink peppercorn,',
    storyLine2: 'deepened by vintage agarwood resin and dark berry oud.',
    notesLine: 'TAIF RUBY ROSE • PINK PEPPER • AGED AGARWOOD',
    bottleCutout: '/assets/bottles/velour-ruby-rose.png',
    image: '/assets/bottles/velour-ruby-rose.png',
    auraHex: '#331419',
    prices: { 50: 27500, 100: 42500 },
  },
  'amber-gold': {
    id: 'amber-gold',
    index: '08 / 09',
    family: 'amber',
    concentration: '38% EXTRAIT',
    sillage: '25H RADIANT',
    origin: 'CEYLON & OMAN',
    name: 'Amber Honey Gold',
    rollerLines: ['AMBER', 'GOLD'],
    storyLine1:
      'Warm Ceylon cinnamon bark folded into wild golden honey,',
    storyLine2: 'illuminated by molten labdanum and toasted tonka bean.',
    notesLine: 'CEYLON CINNAMON • WILD HONEY • GOLDEN LABDANUM',
    bottleCutout: '/assets/bottles/velour-amber-gold.png',
    image: '/assets/bottles/velour-amber-gold.png',
    auraHex: '#3D2A10',
    prices: { 50: 26000, 100: 40500 },
  },
  'santal-blanc': {
    id: 'santal-blanc',
    index: '09 / 09',
    family: 'oud',
    concentration: '35% EXTRAIT',
    sillage: '22H VELVET',
    origin: 'MYSORE & COLOMBO',
    name: 'Santal Blanc',
    rollerLines: ['SANTAL', 'BLANC'],
    storyLine1:
      'Creamy Mysore sandalwood wrapped in pale white suede,',
    storyLine2: 'lingering softly with cashmere musk and smoked cedar.',
    notesLine: 'MYSORE SANDALWOOD • WHITE SUEDE • CASHMERE MUSK',
    bottleCutout: '/assets/bottles/velour-santal-blanc.png',
    image: '/assets/bottles/velour-santal-blanc.png',
    auraHex: '#2C251D',
    prices: { 50: 25000, 100: 39000 },
  },
}

export const CATALOG_LIST: Fragrance[] = [
  CATALOG['noir-oud'],
  CATALOG['smoked-amber'],
  CATALOG['saffron-eclipse'],
  CATALOG['crimson-damask'],
  CATALOG['azure-oud'],
]

export const ALL_FRAGRANCES: Fragrance[] = [
  CATALOG['noir-oud'],
  CATALOG['azure-oud'],
  CATALOG['emerald-vetiver'],
  CATALOG['ruby-rose'],
  CATALOG['amber-gold'],
  CATALOG['santal-blanc'],
  CATALOG['smoked-amber'],
  CATALOG['saffron-eclipse'],
  CATALOG['crimson-damask'],
]

export const OLFACTORY_NOTES: Record<NoteCategory, ScentNote[]> = {
  top: [
    {
      name: 'Saffron',
      origin: 'Khorasan Crimson Stigma',
      intensity: 92,
    },
    {
      name: 'Bergamot',
      origin: 'Calabrian Rind',
      intensity: 68,
    },
  ],
  heart: [
    {
      name: 'Aged Cambodi Oud',
      origin: '12-Year Copper Alembic',
      intensity: 98,
    },
    {
      name: 'Damask Rose',
      origin: 'Taif & Isparta Petals',
      intensity: 84,
    },
  ],
  base: [
    {
      name: 'Black Amber',
      origin: 'Fossilized Labdanum',
      intensity: 94,
    },
    {
      name: 'Smoked Suede',
      origin: 'Charred Birch & Myrrh',
      intensity: 86,
    },
  ],
}

export const FILM_CHAPTERS: FilmChapter[] = [
  {
    id: 'chapter-01',
    number: '01',
    title: 'The Arrival',
    slugline: 'COLOMBO · SRI LANKA — DUSK',
    heroProgress: 0.0,
  },
  {
    id: 'chapter-02',
    number: '02',
    title: 'The Collection',
    slugline: 'EXT. OBSIDIAN GALLERY — NIGHT',
  },
  {
    id: 'chapter-03',
    number: '03',
    title: 'Private Archive',
    slugline: 'INT. PRIVATE VAULT — NIGHT',
  },
  {
    id: 'chapter-04',
    number: '04',
    title: 'Reserve Collection',
    slugline: 'INT. ARCHIVE ROTUNDA — NIGHT',
  },
  {
    id: 'chapter-products',
    number: '05',
    title: 'All Fragrances',
    slugline: 'ATELIER PRODUCT GALLERY',
  },
  {
    id: 'chapter-05',
    number: '06',
    title: 'Finale',
    slugline: 'COLOMBO FLAGSHIP — END',
  },
]

export const EXTRACTION_BEATS: ExtractionBeat[] = [
  {
    id: 'beat-01',
    label: 'BEAT 01 · MACERATION',
    headline: 'Ninety nights in basalt.',
    caption: 'Volcanic stone amphorae held in pitch darkness.',
    start: 0.42,
    end: 0.62,
  },
  {
    id: 'beat-02',
    label: 'BEAT 02 · HEARTWOOD',
    headline: 'Cold-filtered Cambodi oud.',
    caption: 'Twelve-year aged agarwood distilled in copper alembics.',
    start: 0.62,
    end: 0.81,
  },
  {
    id: 'beat-03',
    label: 'BEAT 03 · CONCENTRATION',
    headline: 'Thirty-five percent extrait.',
    caption: 'Liquid obsidian. Twenty-four hours on skin.',
    start: 0.81,
    end: 1.0,
  },
]
