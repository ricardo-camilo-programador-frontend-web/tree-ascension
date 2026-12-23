import { describe, expect, it } from 'vitest'
import { CANVAS_W, PLANT_X, VISIBLE_H } from '../config/constants'
import { getTrunkX, getViewport } from './viewport'

describe('getViewport', () => {
  it.each([
    ['desktop', 1440, 520],
    ['phone', 390, 390],
    ['exact', CANVAS_W, VISIBLE_H],
  ])('keeps the whole world visible and anchored bottom-right on %s', (_name, width, height) => {
    const { scale, offsetX, offsetY } = getViewport(width, height)
    expect(offsetX).toBeGreaterThanOrEqual(-0.001)
    expect(offsetY).toBeGreaterThanOrEqual(-0.001)
    expect(offsetX + CANVAS_W * scale).toBeCloseTo(width)
    expect(offsetY + VISIBLE_H * scale).toBeCloseTo(height)
  })

  it('stays finite before the canvas has a size', () => {
    expect(getViewport(0, 0).scale).toBeGreaterThan(0)
  })

  it('places the trunk where the plant is drawn', () => {
    const { scale, offsetX } = getViewport(1440, 520)
    expect(getTrunkX(1440, 520)).toBeCloseTo(offsetX + PLANT_X * scale)
  })
})
