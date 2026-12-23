/** Laterite soil, sap and moringa leaf — shared color tokens. Keep in sync with src/index.css @theme. */
export const palette = {
  bg: '#24100c',
  panel: '#3a1a13',
  raised: '#54291c',
  line: '#a86f4e',
  text: '#fbeedd',
  muted: '#e4c7ab',
  sap: '#ffd166',
  ink: '#2b1206',
  leaf: '#c3e88d',
  leafBtn: '#3d6b1f',
  onLeaf: '#f7ffe9',
  hp: '#ffb3a3',
  info: '#a8dcec',
  warn: '#ffc78f',
  danger: '#9b2a1f',
  onDanger: '#fff3ef',
} as const

export type PaletteName = keyof typeof palette

/** Foreground/background pairs that must stay at or above WCAG AA for body text. */
export const contrastPairs: ReadonlyArray<readonly [string, string, string]> = [
  ['text on panel', palette.text, palette.panel],
  ['text on bg', palette.text, palette.bg],
  ['muted on panel', palette.muted, palette.panel],
  ['muted on bg', palette.muted, palette.bg],
  ['muted on raised', palette.muted, palette.raised],
  ['sap on panel', palette.sap, palette.panel],
  ['text on raised', palette.text, palette.raised],
  ['sap on raised', palette.sap, palette.raised],
  ['leaf on raised', palette.leaf, palette.raised],
  ['sap on bg', palette.sap, palette.bg],
  ['ink on sap', palette.ink, palette.sap],
  ['onLeaf on leaf button', palette.onLeaf, palette.leafBtn],
  ['leaf on panel', palette.leaf, palette.panel],
  ['hp on panel', palette.hp, palette.panel],
  ['info on panel', palette.info, palette.panel],
  ['warn on panel', palette.warn, palette.panel],
  ['onDanger on danger', palette.onDanger, palette.danger],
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
