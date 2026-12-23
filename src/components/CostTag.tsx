import { Zap } from 'lucide-react'
import { cn } from '../ui/cn'
import { formatNumber } from '../utils/number'

/** Price that fills with sap as the player's energy approaches it. */
export function CostTag({
  cost,
  count,
  energy,
  canAfford,
  compact = false,
}: {
  cost: number
  count: number
  energy: number
  canAfford: boolean
  /** Tighter pill for the one-row abilities */
  compact?: boolean
}) {
  const saved = cost > 0 ? Math.max(0, Math.min(1, energy / cost)) : 0
  return (
    <span
      className={cn(
        'relative flex w-full items-center justify-center overflow-hidden rounded-full font-bold tabular-nums',
        compact ? 'min-h-6 gap-0.5 px-0.5 text-[11px] sm:text-xs' : 'min-h-7 gap-1 px-2 text-sm',
        canAfford ? 'bg-canopy-sap-fill text-canopy-ink' : 'bg-canopy-bg text-canopy-sap',
      )}
    >
      {!canAfford && (
        <span
          className="absolute inset-y-0 left-0 bg-canopy-line/45"
          style={{ width: `${saved * 100}%` }}
        />
      )}
      <Zap
        className={cn('relative shrink-0', compact ? 'hidden h-3 w-3 sm:block' : 'h-3.5 w-3.5')}
        aria-hidden="true"
      />
      <span className="relative">{formatNumber(cost)}</span>
      {count > 1 && !compact && <span className="relative font-medium">x{count}</span>}
    </span>
  )
}
