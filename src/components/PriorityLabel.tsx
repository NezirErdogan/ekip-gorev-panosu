import { PRIORITY_LABELS } from '../domain/labels.ts'
import type { Priority } from '../domain/types.ts'

const FILLED_BARS: Record<Priority, number> = { low: 1, medium: 2, high: 3 }

/** Öncelik yalnızca renkle değil, çubuk sayısı ve yazıyla da anlatılır. */
export function PriorityLabel({ priority }: { priority: Priority }) {
  return (
    <span>
      <svg width="14" height="12" viewBox="0 0 14 12" aria-hidden="true">
        {[1, 2, 3].map((bar) => (
          <rect
            key={bar}
            x={(bar - 1) * 5}
            y={12 - bar * 4}
            width="4"
            height={bar * 4}
            fill="currentColor"
            opacity={bar <= FILLED_BARS[priority] ? 1 : 0.25}
          />
        ))}
      </svg>{' '}
      {PRIORITY_LABELS[priority]}
    </span>
  )
}
