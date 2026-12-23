import { Zap } from 'lucide-react'
import { cn } from '../ui/cn'
import { formatNumber } from '../utils/number'

/** Price that fills with sap as the player's energy approaches it. */
export function CostTag({
  cost,
  count,
  energy,
  canAfford,
}: {
  cost: number
  count: number
  energy: number
  canAfford: boolean
}) {
  const saved = cost > 0 ? Math.max(0, Math.min(1, energy / cost)) : 0
  return (
    <span
      className={cn(
        'relative flex min-h-7 w-full items-center justify-center gap-1 overflow-hidden rounded-full px-2 text-sm font-bold tabular-nums',
        canAfford ? 'bg-canopy-sap-fill text-canopy-ink' : 'bg-canopy-bg text-canopy-sap',
      )}
    >
      {!canAfford && (
        <span
          className="absolute inset-y-0 left-0 bg-canopy-line/45"
          style={{ width: `${saved * 100}%` }}
        />
      )}
      <Zap className="relative h-3.5 w-3.5 shrink-0" aria-hidden="true" />
      <span className="relative">{formatNumber(cost)}</span>
      {count > 1 && <span className="relative font-medium">x{count}</span>}
    </span>
  )
}
