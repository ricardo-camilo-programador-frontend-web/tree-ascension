import { palette as earth, type Palette } from './tokens'

/** Plant levels spent in each form before it ascends to the next. */
export const LEVELS_PER_TIER = 4

export type TierId = 'sprout' | 'blossom' | 'tree' | 'spirit' | 'divine'

export interface Tier {
  id: TierId
  /** First plant level of this form */
  level: number
  scheme: 'dark' | 'light'
  palette: Palette
  /** Ground from surface downward; it ends on `palette.panel` */
  ground: readonly [string, string]
  grass: string
}

const PALETTES: ReadonlyArray<Omit<Tier, 'level'>> = [
  // Bare laterite: clay, bark, the plainest things
  {
    id: 'sprout',
    scheme: 'dark',
    palette: earth,
    ground: ['#8a4326', '#64301e'],
    grass: '#7fae45',
  },
  // Humus and petals: the ground turns fertile
  {
    id: 'blossom',
    scheme: 'dark',
    palette: {
      bg: '#280f17',
      panel: '#431a28',
      raised: '#612a3b',
      line: '#c07a86',
      text: '#fff1ee',
      muted: '#efcaca',
      sap: '#ffd27d',
      sapFill: '#ffd27d',
      ink: '#2c0f16',
      leaf: '#d3ec9a',
      leafBtn: '#4b6b26',
      onLeaf: '#f8ffe9',
      hp: '#ffb9b0',
      info: '#b4dcf0',
      warn: '#ffcb96',
      danger: '#9b2a34',
      onDanger: '#fff3f1',
      root: '#d3969a',
      bark: '#6b3a35',
      foliage: '#8fb04c',
    },
    ground: ['#8d3f4a', '#672c39'],
    grass: '#a3bf55',
  },
  // Old forest: moss over everything, amber sap
  {
    id: 'tree',
    scheme: 'dark',
    palette: {
      bg: '#0f1e14',
      panel: '#1a3323',
      raised: '#284a34',
      line: '#76a37c',
      text: '#f3f7e6',
      muted: '#c9d9ba',
      sap: '#ffc95c',
      sapFill: '#ffc95c',
      ink: '#1f1503',
      leaf: '#bdee90',
      leafBtn: '#2f6b35',
      onLeaf: '#f4ffe9',
      hp: '#ffb3a3',
      info: '#aee0e6',
      warn: '#ffc78f',
      danger: '#96301f',
      onDanger: '#fff3ef',
      root: '#a98a5c',
      bark: '#6a4a2a',
      foliage: '#5fa04a',
    },
    ground: ['#4d5f2c', '#2e4a2a'],
    grass: '#86c04f',
  },
  // Matter turns to crystal, sap turns to light
  {
    id: 'spirit',
    scheme: 'dark',
    palette: {
      bg: '#0f0f30',
      panel: '#1b1a4c',
      raised: '#2c2a6c',
      line: '#7f82da',
      text: '#eff0ff',
      muted: '#c8caf3',
      sap: '#83f2ea',
      sapFill: '#83f2ea',
      ink: '#05202b',
      leaf: '#d0bcff',
      leafBtn: '#4d40b0',
      onLeaf: '#f7f4ff',
      hp: '#ffb0cd',
      info: '#a9e4ff',
      warn: '#ffcfa0',
      danger: '#98256a',
      onDanger: '#fff2f9',
      root: '#8587f2',
      bark: '#4a3f9c',
      foliage: '#5fd6d2',
    },
    ground: ['#4a3fa6', '#2d2a78'],
    grass: '#67dcd6',
  },
  // No soil left: the ground is cloud and the interface itself becomes light, sky and gold
  {
    id: 'divine',
    scheme: 'light',
    palette: {
      bg: '#e6ecfc',
      panel: '#f8f8ff',
      raised: '#ffffff',
      line: '#8d9bd0',
      text: '#1d2350',
      muted: '#474f80',
      sap: '#7a5000',
      sapFill: '#ffd257',
      ink: '#3a2606',
      leaf: '#2d549c',
      leafBtn: '#3f63b8',
      onLeaf: '#ffffff',
      hp: '#9c2a24',
      info: '#1f5673',
      warn: '#8a4300',
      danger: '#9b2a1f',
      onDanger: '#fff3ef',
      root: '#d19a2c',
      bark: '#d9a63c',
      foliage: '#f0c95e',
    },
    ground: ['#ffffff', '#fdf6ff'],
    grass: '#e9c25a',
  },
]

export const TIERS: readonly Tier[] = PALETTES.map((tier, index) => ({
  ...tier,
  level: index * LEVELS_PER_TIER + 1,
}))

/** Zero-based form of the plant; the divine form has no upper bound. */
export function getTierIndex(plantLevel: number): number {
  const level = Number.isFinite(plantLevel) ? Math.max(1, plantLevel) : 1
  return Math.min(TIERS.length - 1, Math.floor((level - 1) / LEVELS_PER_TIER))
}

export function getTier(plantLevel: number): Tier {
  return TIERS[getTierIndex(plantLevel)]
}

/** Halos keep multiplying past the last form, so transcendence never quite ends. */
export function getHaloCount(plantLevel: number): number {
  const divineLevel = TIERS[TIERS.length - 1].level
  if (plantLevel < divineLevel) return 0
  return Math.min(5, 1 + Math.floor(Math.log2(plantLevel / divineLevel)))
}

/** Re-themes every `canopy-*` utility and the dialogs with them. */
export function applyTier(tier: Tier, root: HTMLElement = document.documentElement): void {
  for (const [name, value] of Object.entries(tier.palette)) {
    const token = name.replace(/[A-Z]/g, letter => `-${letter.toLowerCase()}`)
    root.style.setProperty(`--color-canopy-${token}`, value)
  }
  root.style.colorScheme = tier.scheme
  root.dataset.ascension = tier.id
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', tier.palette.bg)
}
