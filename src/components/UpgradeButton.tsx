import type { ReactNode } from 'react'
import { type Language, t } from '../i18n'
import { cn } from '../ui/cn'
import { formatNumber } from '../utils/number'
import { CostTag } from './CostTag'

export interface UpgradeButtonProps {
  icon: ReactNode
  title: string
  level: number
  cost: number
  count: number
  energy: number
  canAfford: boolean
  effect: string
  onClick: () => void
  onInfo: () => void
  lang: Language
}

/** A tuber at the end of a root: the whole body buys, the icon explains. */
export default function UpgradeButton({
  icon,
  title,
  level,
  cost,
  count,
  energy,
  canAfford,
  effect,
  onClick,
  onInfo,
  lang,
}: UpgradeButtonProps) {
  const copy = t[lang]
  return (
    <article className="relative h-full">
      <button
        type="button"
        onClick={onClick}
        disabled={!canAfford}
        aria-label={`${copy.upgrades}${count > 1 ? ` x${count}` : ''}: ${title}, ${copy.level} ${level}, ${effect}, ${copy.cost} ${formatNumber(cost)}`}
        className={cn(
          'tuber flex h-full w-full flex-col gap-1.5 border-2 bg-canopy-raised px-2.5 pt-2.5 pb-2 text-left transition active:scale-[0.97] disabled:cursor-not-allowed disabled:active:scale-100 md:px-3.5 md:pb-3',
          canAfford ? 'border-canopy-sap-fill hover:brightness-110' : 'border-canopy-line',
        )}
      >
        <span className="flex min-h-9 flex-col justify-center pl-10 text-xs leading-snug md:pl-12">
          <span className="truncate font-bold text-canopy-leaf md:text-sm">{effect}</span>
          <span className="truncate tabular-nums text-canopy-muted">
            <span className="hidden min-[380px]:inline">{copy.level} </span>
            {level}
          </span>
        </span>
        <span className="line-clamp-2 flex-1 text-xs leading-tight font-semibold text-canopy-text md:text-sm">
          {title}
        </span>
        <CostTag cost={cost} count={count} energy={energy} canAfford={canAfford} />
      </button>
      <button
        type="button"
        onClick={onInfo}
        className="absolute top-2 left-2 inline-flex h-10 w-10 items-center justify-center rounded-full bg-canopy-bg hover:brightness-125 md:left-3"
        aria-label={`${title} — ${copy.description}`}
      >
        {icon}
      </button>
    </article>
  )
}
