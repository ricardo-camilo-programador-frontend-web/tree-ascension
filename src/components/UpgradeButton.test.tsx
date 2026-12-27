import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import UpgradeButton from './UpgradeButton'

describe('UpgradeButton', () => {
  it('buys from a button and opens details from the icon button', () => {
    const onClick = vi.fn()
    const onInfo = vi.fn()
    render(
      <UpgradeButton
        icon={<span>sword</span>}
        title="Plant Damage"
        level={2}
        cost={18}
        count={1}
        energy={100}
        canAfford
        effect="x1.15"
        onClick={onClick}
        onInfo={onInfo}
        lang="en"
      />,
    )

    fireEvent.click(screen.getByRole('button', { name: /description/i }))
    expect(onInfo).toHaveBeenCalledOnce()
    fireEvent.click(screen.getByRole('button', { name: /^x1\.15 level 2 plant damage 18/i }))
    expect(onClick).toHaveBeenCalledOnce()
  })

  it('announces how many levels a purchase covers', () => {
    render(
      <UpgradeButton
        icon={<span>sword</span>}
        title="Plant Damage"
        level={2}
        cost={90}
        count={9}
        energy={100}
        canAfford
        effect="x1.15"
        onClick={vi.fn()}
        onInfo={vi.fn()}
        lang="en"
      />,
    )
    expect(screen.getByRole('button', { name: /^x1\.15 level 2 plant damage 90 x9/i })).toBeTruthy()
  })

  it('disables the purchase when the player cannot afford it', () => {
    render(
      <UpgradeButton
        icon={<span>sword</span>}
        title="Plant Damage"
        level={1}
        cost={40}
        count={1}
        energy={10}
        canAfford={false}
        effect="x1"
        onClick={vi.fn()}
        onInfo={vi.fn()}
        lang="en"
      />,
    )
    expect(screen.getByRole('button', { name: /^x1 level 1 plant damage 40/i })).toHaveProperty(
      'disabled',
      true,
    )
  })
})
