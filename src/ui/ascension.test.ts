import { describe, expect, it } from 'vitest'
import { applyTier, getHaloCount, getTier, getTierIndex, TIERS } from './ascension'
import { contrastPairs, contrastRatio } from './tokens'

describe('ascension', () => {
  it.each([
    [1, 'sprout'],
    [4, 'sprout'],
    [5, 'blossom'],
    [9, 'tree'],
    [13, 'spirit'],
    [17, 'divine'],
    [900, 'divine'],
  ])('puts plant level %i in the %s form', (level, id) => {
    expect(getTier(level).id).toBe(id)
  })

  it('survives a corrupted level', () => {
    expect(getTierIndex(Number.NaN)).toBe(0)
    expect(getTierIndex(-3)).toBe(0)
  })

  it.each(TIERS.map(tier => [tier.id, tier] as const))('keeps %s readable', (_id, tier) => {
    for (const [name, foreground, background] of contrastPairs) {
      const ratio = contrastRatio(tier.palette[foreground], tier.palette[background])
      expect(ratio, name).toBeGreaterThanOrEqual(4.5)
    }
  })

  it('multiplies halos only after divinity, within bounds', () => {
    expect(getHaloCount(16)).toBe(0)
    expect(getHaloCount(17)).toBe(1)
    expect(getHaloCount(34)).toBe(2)
    expect(getHaloCount(1e6)).toBe(5)
  })

  it('writes the palette onto the design tokens', () => {
    const root = document.createElement('div')
    applyTier(TIERS[4], root)
    expect(root.style.getPropertyValue('--color-canopy-leaf-btn')).toBe(TIERS[4].palette.leafBtn)
    expect(root.dataset.ascension).toBe('divine')
  })
})
