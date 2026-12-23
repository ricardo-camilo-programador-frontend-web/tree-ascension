import { STAGES_PER_LEVEL } from '../config/constants'

const RING_GAP = 3.9
const RING_WIDTH = 2.6
const FIRST_RADIUS = 3.2

/** Tree-ring gauge: one ring per stage, the current one closing as the plant evolves. */
export function GrowthRings({
  stage,
  progress,
  label,
}: {
  stage: number
  /** 0–100 */
  progress: number
  label: string
}) {
  const percent = Math.max(0, Math.min(100, progress))
  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(percent)}
      title={`${label}: ${percent.toFixed(1)}%`}
      className="h-11 w-11 shrink-0"
    >
      <svg viewBox="-22 -22 44 44" className="h-full w-full -rotate-90" aria-hidden="true">
        <circle r="21.5" className="fill-canopy-panel" />
        {Array.from({ length: STAGES_PER_LEVEL }, (_, index) => {
          const radius = FIRST_RADIUS + index * RING_GAP
          const ringStage = index + 1
          const filled = ringStage < stage ? 100 : ringStage === stage ? percent : 0
          return (
            <g key={ringStage} fill="none" strokeWidth={RING_WIDTH}>
              <circle r={radius} className="stroke-canopy-line/40" />
              {filled > 0 && (
                <circle
                  r={radius}
                  pathLength={100}
                  strokeDasharray={`${filled} 100`}
                  className={ringStage === stage ? 'stroke-canopy-sap-fill' : 'stroke-canopy-leaf'}
                />
              )}
            </g>
          )
        })}
      </svg>
    </div>
  )
}
