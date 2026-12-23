import { fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { getRootWidth, RootSystem } from './RootSystem'

const baseProps = {
  lang: 'en' as const,
  trunkX: 100,
  energy: 0,
  entries: [],
  buyMultiplier: 1 as const,
  onSave: vi.fn(),
  resets: 0,
  animate: false,
}

describe('RootSystem', () => {
  beforeEach(() => {
    vi.stubGlobal(
      'ResizeObserver',
      class {
        observe() {}
        disconnect() {}
      },
    )
  })
  afterEach(() => vi.unstubAllGlobals())

  it('offers prestige only once it is available', () => {
    const onReset = vi.fn()
    const props = { ...baseProps, onReset, onBuyMultiplier: vi.fn() }
    const { rerender } = render(<RootSystem {...props} canReset={false} />)
    expect(screen.queryByRole('button', { name: /reset/i })).toBeNull()

    rerender(<RootSystem {...props} canReset />)
    fireEvent.click(screen.getByRole('button', { name: /reset/i }))
    expect(onReset).toHaveBeenCalledOnce()
  })

  it('reports the chosen multiplier', () => {
    const onBuyMultiplier = vi.fn()
    render(
      <RootSystem
        {...baseProps}
        onReset={vi.fn()}
        canReset={false}
        onBuyMultiplier={onBuyMultiplier}
      />,
    )
    fireEvent.click(screen.getByRole('button', { name: 'xMAX' }))
    expect(onBuyMultiplier).toHaveBeenCalledWith('MAX')
  })

  it('thickens roots with level, within bounds', () => {
    expect(getRootWidth(10)).toBeGreaterThan(getRootWidth(1))
    expect(getRootWidth(1e9)).toBe(16)
    expect(getRootWidth(0)).toBe(3)
  })
})
