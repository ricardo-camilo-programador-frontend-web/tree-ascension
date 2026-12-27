import { describe, expect, it } from 'vitest'
import { MAX_DT } from './config/constants'
import { createInitialState, getOfflineSeconds, growOffline } from './game'

describe('getOfflineSeconds', () => {
  const now = 1_000_000_000_000

  it('returns the seconds elapsed since the save', () => {
    expect(getOfflineSeconds(now - 300_000, now)).toBe(300)
  })

  it('caps long absences at MAX_DT', () => {
    expect(getOfflineSeconds(now - 2 * 3600 * 1000, now)).toBe(MAX_DT)
  })

  it('returns 0 for a future or invalid timestamp', () => {
    expect(getOfflineSeconds(now + 5_000, now)).toBe(0)
    expect(getOfflineSeconds(Number.NaN, now)).toBe(0)
  })
})

describe('growOffline', () => {
  it('grows the plant but leaves health and wave untouched', () => {
    const state = createInitialState()
    const before = {
      stage: state.plant.stage,
      level: state.plant.level,
      hp: state.playerHealth,
      wave: state.wave,
    }
    growOffline(state, 120)
    expect(state.plant.level * 10 + state.plant.stage).toBeGreaterThan(
      before.level * 10 + before.stage,
    )
    expect(state.playerHealth).toBe(before.hp)
    expect(state.wave).toBe(before.wave)
  })
})
