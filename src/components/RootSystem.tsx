import { RotateCcw, Save } from 'lucide-react'
import { type ReactNode, useLayoutEffect, useRef, useState } from 'react'
import { type Language, t } from '../i18n'
import { cn } from '../ui/cn'
import { formatNumber } from '../utils/number'
import UpgradeButton from './UpgradeButton'
import { Button } from './ui/Button'
import { IconButton } from './ui/IconButton'
import { SegmentedControl } from './ui/SegmentedControl'

export type BuyMultiplier = 1 | 10 | 'MAX'

export interface ShopEntry {
  id: string
  title: string
  icon: ReactNode
  level: number
  cost: number
  count: number
  canAfford: boolean
  effect: string
  onBuy: () => void
  onInfo: () => void
}

interface Point {
  x: number
  y: number
}

const MULTIPLIERS: Array<{ value: BuyMultiplier; label: string }> = [
  { value: 1, label: 'x1' },
  { value: 10, label: 'x10' },
  { value: 'MAX', label: 'xMAX' },
]

/** Roots thicken with level: quickly at first, then ever more slowly. */
export function getRootWidth(level: number): number {
  return Math.min(16, 3 + Math.log2(Math.max(0, level) + 1) * 1.8)
}

function rootPath(trunkX: number, tip: Point): string {
  return `M${trunkX} -4C${trunkX} ${tip.y * 0.75} ${tip.x} ${tip.y * 0.15} ${tip.x} ${tip.y + 8}`
}

export function RootSystem({
  lang,
  trunkX,
  energy,
  entries,
  buyMultiplier,
  onBuyMultiplier,
  onSave,
  onReset,
  canReset,
  resets,
  animate,
}: {
  lang: Language
  trunkX: number
  energy: number
  entries: ShopEntry[]
  buyMultiplier: BuyMultiplier
  onBuyMultiplier: (value: BuyMultiplier) => void
  onSave: () => void
  onReset: () => void
  canReset: boolean
  resets: number
  animate: boolean
}) {
  const copy = t[lang]
  const listRef = useRef<HTMLUListElement>(null)
  const [tips, setTips] = useState<Point[]>([])

  useLayoutEffect(() => {
    const list = listRef.current
    if (!list) return
    const measure = () => {
      setTips(
        Array.from(list.children, child => {
          const node = child as HTMLElement
          return {
            x: list.offsetLeft + node.offsetLeft + node.offsetWidth / 2,
            y: list.offsetTop + node.offsetTop,
          }
        }),
      )
    }
    const observer = new ResizeObserver(measure)
    observer.observe(list)
    if (list.parentElement) observer.observe(list.parentElement)
    return () => observer.disconnect()
  }, [])

  return (
    <section className="relative shrink-0 bg-linear-to-b from-canopy-panel to-canopy-bg pt-8 pb-2 md:pt-14 md:pb-3">
      <h2 className="sr-only">{copy.upgrades}</h2>
      <svg className="absolute inset-0 h-full w-full overflow-hidden" aria-hidden="true">
        <g fill="none" strokeLinecap="round">
          {entries.map((entry, index) => {
            const tip = tips[index]
            if (!tip) return null
            const path = rootPath(trunkX, tip)
            const width = getRootWidth(entry.level)
            return (
              <g key={entry.id}>
                <path d={path} strokeWidth={width} className="stroke-canopy-root" />
                {entry.canAfford && (
                  <path
                    d={path}
                    strokeWidth={Math.max(2, width * 0.4)}
                    className={cn('stroke-canopy-sap-fill', animate && 'animate-sap')}
                  />
                )}
              </g>
            )
          })}
        </g>
      </svg>

      <ul
        ref={listRef}
        className="relative mx-2 grid max-w-6xl grid-cols-3 gap-2 md:mx-5 lg:grid-cols-6 lg:gap-3 min-[73.5rem]:mx-auto"
      >
        {entries.map(entry => (
          <li key={entry.id}>
            <UpgradeButton
              icon={entry.icon}
              title={entry.title}
              level={entry.level}
              cost={entry.cost}
              count={entry.count}
              energy={energy}
              canAfford={entry.canAfford}
              effect={entry.effect}
              onClick={entry.onBuy}
              onInfo={entry.onInfo}
              lang={lang}
            />
          </li>
        ))}
      </ul>

      <div className="relative mx-2 mt-2 flex max-w-6xl items-center gap-2 md:mx-5 md:mt-3 min-[73.5rem]:mx-auto">
        <div className="w-44 shrink-0 md:w-60">
          <SegmentedControl
            label={copy.upgrades}
            value={buyMultiplier}
            onChange={onBuyMultiplier}
            options={MULTIPLIERS}
          />
        </div>
        <div className="flex min-w-0 flex-1 items-center justify-end gap-2">
          {canReset ? (
            <Button variant="sap" onClick={onReset} className="min-w-0 px-3">
              <RotateCcw className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span className="truncate">{copy.reset}</span>
              <span className="tabular-nums">+{formatNumber((resets + 1) * 1000)}</span>
            </Button>
          ) : (
            <p className="text-right text-xs leading-tight text-canopy-muted">
              {copy.reset}: {copy.milestoneFirstResetDesc}
            </p>
          )}
          <IconButton label={copy.saveGame} onClick={onSave}>
            <Save className="h-4 w-4" />
          </IconButton>
        </div>
      </div>
    </section>
  )
}
