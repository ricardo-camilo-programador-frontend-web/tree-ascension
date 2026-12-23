import { render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import AbilityButton, { getRipeness } from './AbilityButton'

describe('AbilityButton', () => {
  it('shows why it is locked instead of a purchase', () => {
    render(
      <AbilityButton
        icon={<span>sun</span>}
        title="Sol Generator"
        ability={{ level: 0, cooldown: 0, maxCooldown: 0 }}
        cost={0}
        count={0}
        energy={0}
        canAfford={false}
        effect="Locked"
        onClick={vi.fn()}
        onInfo={vi.fn()}
        lang="en"
        unlock={{ level: 500, reason: 'Unlocks at plant level 500' }}
      />,
    )
    expect(screen.getByText('Unlocks at plant level 500')).toBeTruthy()
    expect(screen.queryByRole('button', { name: /unlock/i })).toBeNull()
  })

  it('ripens as the cooldown runs out', () => {
    expect(getRipeness({ level: 0, cooldown: 0, maxCooldown: 30 })).toBe(0)
    expect(getRipeness({ level: 1, cooldown: 30, maxCooldown: 30 })).toBe(0)
    expect(getRipeness({ level: 1, cooldown: 7.5, maxCooldown: 30 })).toBe(0.75)
    expect(getRipeness({ level: 1, cooldown: 0, maxCooldown: 0 })).toBe(1)
  })
})
