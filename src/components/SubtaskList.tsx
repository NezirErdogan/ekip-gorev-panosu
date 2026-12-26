import { openSubtaskCount } from '../domain/moveRules.ts'
import type { Task } from '../domain/types.ts'
import styles from './SubtaskList.module.css'

type Props = {
  task: Task
  onToggle: (subtaskId: number) => void
}

export function SubtaskList({ task, onToggle }: Props) {
  const total = task.subtasks.length
  if (total === 0) return <p className={styles.none}>Alt görev yok</p>

  const doneCount = total - openSubtaskCount(task)

  return (
    <details className={styles.details}>
      <summary className={styles.summary}>
        <span>
          Alt görevler{' '}
          <span className={styles.count}>
            {doneCount} / {total}
          </span>
        </span>
        <span className={styles.bar} aria-hidden="true">
          <span
            className={styles.barFill}
            style={{ display: 'block', width: `${(doneCount / total) * 100}%` }}
          />
        </span>
      </summary>
      <ul>
        {task.subtasks.map((subtask) => (
          <li key={subtask.id}>
            <label className={styles.item}>
              <input
                type="checkbox"
                checked={subtask.isDone}
                disabled={task.status === 'done'}
                onChange={() => onToggle(subtask.id)}
              />
              {subtask.title}
            </label>
          </li>
        ))}
      </ul>
    </details>
  )
}
