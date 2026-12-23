/** Laterite soil, sap and moringa leaf — shared color tokens of the first form. Keep in sync with src/index.css @theme. */
export const palette = {
  bg: '#24100c',
  panel: '#3a1a13',
  raised: '#54291c',
  line: '#a86f4e',
  text: '#fbeedd',
  muted: '#e4c7ab',
  /** Sap as text or icon */
  sap: '#ffd166',
  /** Sap as a filled surface, under `ink` */
  sapFill: '#ffd166',
  ink: '#2b1206',
  leaf: '#c3e88d',
  leafBtn: '#3d6b1f',
  onLeaf: '#f7ffe9',
  hp: '#ffb3a3',
  info: '#a8dcec',
  warn: '#ffc78f',
  danger: '#9b2a1f',
  onDanger: '#fff3ef',
  root: '#c08a5e',
  bark: '#5b3420',
  foliage: '#6f9c3d',
}

export type Palette = Readonly<typeof palette>

/** Foreground/background pairs that must stay at or above WCAG AA for body text. */
export const contrastPairs: ReadonlyArray<readonly [string, keyof Palette, keyof Palette]> = [
  ['text on panel', 'text', 'panel'],
  ['text on bg', 'text', 'bg'],
  ['muted on panel', 'muted', 'panel'],
  ['muted on bg', 'muted', 'bg'],
  ['muted on raised', 'muted', 'raised'],
  ['sap on panel', 'sap', 'panel'],
  ['text on raised', 'text', 'raised'],
  ['sap on raised', 'sap', 'raised'],
  ['leaf on raised', 'leaf', 'raised'],
  ['sap on bg', 'sap', 'bg'],
  ['hp on bg', 'hp', 'bg'],
  ['info on bg', 'info', 'bg'],
  ['leaf on bg', 'leaf', 'bg'],
  ['ink on sap', 'ink', 'sapFill'],
  ['onLeaf on leaf button', 'onLeaf', 'leafBtn'],
  ['leaf on panel', 'leaf', 'panel'],
  ['hp on panel', 'hp', 'panel'],
  ['info on panel', 'info', 'panel'],
  ['warn on panel', 'warn', 'panel'],
  ['onDanger on danger', 'onDanger', 'danger'],
]

export function relativeLuminance(hex: string): number {
  const value = hex.replace('#', '')
  const channels = [0, 2, 4].map(offset => {
    const channel = Number.parseInt(value.slice(offset, offset + 2), 16) / 255
    return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4
  })
  return 0.2126 * channels[0] + 0.7152 * channels[1] + 0.0722 * channels[2]
}

export function contrastRatio(foreground: string, background: string): number {
  const lighter = Math.max(relativeLuminance(foreground), relativeLuminance(background))
  const darker = Math.min(relativeLuminance(foreground), relativeLuminance(background))
  return (lighter + 0.05) / (darker + 0.05)
}
