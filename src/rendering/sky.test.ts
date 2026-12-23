import { describe, expect, it } from 'vitest'
import { BOSS_INTERVAL } from '../config/constants'
import { getSky } from './sky'

describe('getSky', () => {
  it('repeats once per boss cycle', () => {
    expect(getSky(1, 0)).toEqual(getSky(1 + BOSS_INTERVAL, 0))
    expect(getSky(BOSS_INTERVAL, 0)).toEqual(getSky(BOSS_INTERVAL * 2, 0))
  })

  it('arrives at the next sky when a regular wave ends', () => {
    expect(getSky(1, 1)).toEqual(getSky(2, 0))
  })

  it('keeps the eclipse for the boss alone', () => {
    const eclipse = getSky(BOSS_INTERVAL, 0)
    expect(getSky(BOSS_INTERVAL, 1)).toEqual(eclipse)
    expect(getSky(BOSS_INTERVAL - 1, 1)).not.toEqual(eclipse)
  })

  it('keeps the boss eclipse distinct in every form', () => {
    for (const tier of ['spirit', 'divine'] as const) {
      expect(getSky(BOSS_INTERVAL, 0, tier).horizon).not.toEqual(getSky(1, 0, tier).horizon)
      expect(getSky(1, 0, tier)).not.toEqual(getSky(1, 0))
    }
  })

  it('survives a corrupted wave number', () => {
    expect(getSky(0, 0)).toEqual(getSky(1, 0))
  })
})
