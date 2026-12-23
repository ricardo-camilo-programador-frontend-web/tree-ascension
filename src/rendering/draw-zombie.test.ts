import { describe, expect, it, vi } from 'vitest'
import type { Zombie, ZombieType } from '../game'
import { TIERS } from '../ui/ascension'
import { drawZombie } from './draw-zombie'

const KINDS: ZombieType[] = ['basic', 'fast', 'tank', 'shield', 'mutant', 'boss']

function makeZombie(type: ZombieType): Zombie {
  return {
    id: '1',
    type,
    level: 1,
    x: 500,
    y: 476,
    hp: 5,
    maxHp: 10,
    speed: 10,
    damage: 1,
    reward: 1,
    color: '#22c55e',
    size: 40,
    wobbleOffset: 0,
  }
}

describe('drawZombie', () => {
  it.each(KINDS)('leaves the canvas state as it found it for %s', kind => {
    for (const tier of TIERS) {
      const ctx = document.createElement('canvas').getContext('2d') as CanvasRenderingContext2D
      const save = vi.spyOn(ctx, 'save')
      const restore = vi.spyOn(ctx, 'restore')

      drawZombie(ctx, makeZombie(kind), 1, tier.level)

      expect(restore).toHaveBeenCalledTimes(save.mock.calls.length)
      expect(ctx.globalAlpha).toBe(1)
    }
  })

  it('never draws a health bar wider than full', () => {
    const ctx = document.createElement('canvas').getContext('2d') as CanvasRenderingContext2D
    const fillRect = vi.spyOn(ctx, 'fillRect')
    drawZombie(ctx, { ...makeZombie('basic'), hp: 99 }, 1, 1)
    const widths = fillRect.mock.calls.map(call => call[2])
    expect(Math.max(...widths)).toBeLessThanOrEqual(40 * 1.2 + 2)
  })
})
