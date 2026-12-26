import { UNASSIGNED_FILTER, hasActiveFilter } from '../domain/filters.ts'
import type { Filters } from '../domain/filters.ts'
import { PRIORITIES, PRIORITY_LABELS, UNASSIGNED_LABEL } from '../domain/labels.ts'
import type { User } from '../domain/types.ts'
import styles from './FilterBar.module.css'

type Props = {
  filters: Filters
  users: User[]
  onChange: (filters: Filters) => void
  onClear: () => void
}

export function FilterBar({ filters, users, onChange, onClear }: Props) {
  return (
    <div className={styles.bar} role="search">
      <label className={`field ${styles.search}`}>
        Başlıkta ara
        <input
          type="search"
          value={filters.search}
          onChange={(event) => onChange({ ...filters, search: event.target.value })}
        />
      </label>

      <label className="field">
        Atanan kişi
        <select
          value={filters.assignee}
          onChange={(event) => onChange({ ...filters, assignee: event.target.value })}
        >
          <option value="">Herkes</option>
          {users.map((user) => (
            <option key={user.id} value={user.id}>
              {user.name}
            </option>
          ))}
          <option value={UNASSIGNED_FILTER}>{UNASSIGNED_LABEL}</option>
        </select>
      </label>

      <label className="field">
        Öncelik
        <select
          value={filters.priority}
          onChange={(event) => onChange({ ...filters, priority: event.target.value })}
        >
          <option value="">Hepsi</option>
          {PRIORITIES.map((priority) => (
            <option key={priority} value={priority}>
              {PRIORITY_LABELS[priority]}
            </option>
          ))}
        </select>
      </label>

      {hasActiveFilter(filters) && (
        <button type="button" className="button" onClick={onClear}>
          Temizle
        </button>
      )}
    </div>
  )
}
