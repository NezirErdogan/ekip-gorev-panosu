import { compareByDueDate } from '../domain/dueDate.ts'
import { STATUSES, STATUS_LABELS } from '../domain/labels.ts'
import type { Status, Task, User } from '../domain/types.ts'
import styles from './Board.module.css'
import { cardId } from './cardId.ts'
import { TaskCard } from './TaskCard.tsx'

type Props = {
  tasks: Task[]
  users: User[]
  savingIds: number[]
  today: string
  /** Telefonda görünen sütun. Geniş ekranda üç sütun da görünür. */
  selectedStatus: Status
  onSelectStatus: (status: Status) => void
  lastAddedId: number | null
  /** Görev gerçekten taşındıysa true döner. */
  onMove: (task: Task) => boolean
  onToggleSubtask: (taskId: number, subtaskId: number) => void
}

export function Board({
  tasks,
  users,
  savingIds,
  today,
  selectedStatus,
  onSelectStatus,
  lastAddedId,
  onMove,
  onToggleSubtask,
}: Props) {
  const columns = STATUSES.map((status) => ({
    status,
    tasks: tasks.filter((task) => task.status === status).sort(compareByDueDate),
  }))

  /** Taşınan kart listeden çıkınca klavye odağı sayfanın başına düşmesin diye komşu karta geçer. */
  function moveAndKeepFocus(column: Task[], index: number) {
    if (!onMove(column[index])) return
    const neighbor = column[index + 1] ?? column[index - 1]
    const target = neighbor ? cardId(neighbor.id) : headingId(column[index].status)
    document.getElementById(target)?.focus({ preventScroll: true })
  }

  return (
    <>
      <div className={styles.switcher} role="group" aria-label="Gösterilen sütun">
        {columns.map((column) => (
          <button
            key={column.status}
            type="button"
            aria-pressed={column.status === selectedStatus}
            onClick={() => onSelectStatus(column.status)}
          >
            {STATUS_LABELS[column.status]}{' '}
            <span className={styles.total}>{column.tasks.length}</span>
          </button>
        ))}
      </div>

      <div className={styles.board}>
        {columns.map((column) => (
          <section
            key={column.status}
            aria-labelledby={headingId(column.status)}
            className={
              column.status === selectedStatus
                ? `${styles.column} ${styles.selected}`
                : styles.column
            }
          >
            <h2 id={headingId(column.status)} tabIndex={-1} className={styles.heading}>
              {STATUS_LABELS[column.status]}{' '}
              <span className={styles.total}>{column.tasks.length} görev</span>
            </h2>

            <ul className={styles.list}>
              {column.tasks.length === 0 && <li className={styles.empty}>Bu sütunda görev yok</li>}
              {column.tasks.map((task, index) => (
                <li key={task.id}>
                  <TaskCard
                    task={task}
                    assigneeName={users.find((user) => user.id === task.assigneeId)?.name}
                    today={today}
                    isSaving={savingIds.includes(task.id)}
                    focusOnMount={task.id === lastAddedId}
                    onMove={() => moveAndKeepFocus(column.tasks, index)}
                    onToggleSubtask={(subtaskId) => onToggleSubtask(task.id, subtaskId)}
                  />
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </>
  )
}

function headingId(status: Status) {
  return `sutun-${status}`
}
