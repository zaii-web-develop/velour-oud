export type ScentId =
  | 'noir-oud'
  | 'smoked-amber'
  | 'saffron-eclipse'
  | 'crimson-damask'
export type FlaconSize = 50 | 100
export type NoteCategory = 'top' | 'heart' | 'base'

export interface Fragrance {
  id: ScentId
  index: string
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

export const HERO_IMAGE = '/images/hero-start.jpg'
export const HERO_END_IMAGE = '/images/hero-end.jpg'
export const PYRAMID_IMAGE = '/images/olfactory_pyramid.jpg'

export const BOTANICAL_IMAGES = {
  oud: '/images/botanical_oud.png',
  saffron: '/images/botanical_saffron.jpg',
  rose: '/images/botanical_rose.jpg',
  amber: '/images/botanical_amber.jpg',
}

export const WHATSAPP_URL =
  'https://wa.me/971500000000?text=Hello%20Velour%20Oud%20Concierge%2C%20I%20would%20like%20to%20inquire%20about%20a%20private%20commission.'

export const NOTE_VISUALS: Record<NoteCategory, string> = {
  top: '/images/olfactory_pyramid.jpg',
  heart: '/images/hero-start.jpg',
  base: '/images/hero-end.jpg',
}

export const CATALOG: Record<ScentId, Fragrance> = {
  'noir-oud': {
    id: 'noir-oud',
    index: '01 / 04',
    concentration: '35% EXTRAIT',
    sillage: '24H NOCTURNAL',
    origin: 'CAMBODI & KHORASAN',
    name: 'Noir Oud',
    rollerLines: ['NOIR', 'OUD'],
    storyLine1:
      'Resinous heartwood steeped in midnight smoke and crimson saffron,',
    storyLine2: 'settled over molten labdanum and aged dark amber.',
    notesLine: 'AGED AGARWOOD • SAFFRON • SMOKED AMBER',
    bottleCutout: '/images/bottle_noir_oud.png',
    image: '/images/bottle_noir_oud.png',
    auraHex: '#22170D',
    prices: { 50: 240, 100: 380 },
  },
  'smoked-amber': {
    id: 'smoked-amber',
    index: '02 / 04',
    concentration: '38% EXTRAIT',
    sillage: '26H MINERAL',
    origin: 'ATLAS & OMAN',
    name: 'Smoked Ambergris',
    rollerLines: ['SMOKED', 'AMBER'],
    storyLine1:
      'Mineral sea-aged ambergris veiled in charred Atlas cedar,',
    storyLine2: 'warmed by black frankincense and dry vetiver root.',
    notesLine: 'BLACK AMBERGRIS • CHARRED CEDAR • LABDANUM',
    bottleCutout: '/images/bottle_smoked_amber.png',
    image: '/images/bottle_smoked_amber.png',
    auraHex: '#281C10',
    prices: { 50: 240, 100: 380 },
  },
  'saffron-eclipse': {
    id: 'saffron-eclipse',
    index: '03 / 04',
    concentration: '36% EXTRAIT',
    sillage: '22H RADIANT',
    origin: 'KASHMIR & SIAM',
    name: 'Saffron Eclipse',
    rollerLines: ['SAFFRON', 'ECLIPSE'],
    storyLine1:
      'Hand-harvested Kashmir saffron threads steeped in liquid myrrh,',
    storyLine2: 'glowing against golden Siam benzoin and toasted tonka.',
    notesLine: 'KASHMIR SAFFRON • MYRRH • GOLDEN BENZOIN',
    bottleCutout: '/images/bottle_saffron_eclipse.png',
    image: '/images/bottle_saffron_eclipse.png',
    auraHex: '#331D07',
    prices: { 50: 240, 100: 380 },
  },
  'crimson-damask': {
    id: 'crimson-damask',
    index: '04 / 04',
    concentration: '40% EXTRAIT',
    sillage: '28H VELVET',
    origin: 'TAIF & ASSAM',
    name: 'Crimson Damask',
    rollerLines: ['CRIMSON', 'DAMASK'],
    storyLine1:
      'Nocturnal Damask rose crushed into vintage Assam oud oil,',
    storyLine2: 'anchored by velvet patchouli and dark plum skin.',
    notesLine: 'DAMASK ROSE • ASSAM OUD • VELVET PATCHOULI',
    bottleCutout: '/images/bottle_crimson_damask.png',
    image: '/images/bottle_crimson_damask.png',
    auraHex: '#2E0D13',
    prices: { 50: 240, 100: 380 },
  },
}

export const CATALOG_LIST: Fragrance[] = [
  CATALOG['noir-oud'],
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
    slugline: 'EXT. DUBAI DESERT — DUSK',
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
    title: 'The Bespoke',
    slugline: 'INT. PRIVATE SALON — NIGHT',
  },
  {
    id: 'chapter-04',
    number: '04',
    title: 'Private Concierge',
    slugline: 'INT. PENTHOUSE LOUNGE — NIGHT',
  },
  {
    id: 'chapter-05',
    number: '05',
    title: 'Finale',
    slugline: 'INT. SOUNDSTAGE 01 — END',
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
