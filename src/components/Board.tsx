import { useState } from 'react'
import type { DragEvent } from 'react'
import { compareByDueDate } from '../domain/dueDate.ts'
import { STATUSES, STATUS_LABELS } from '../domain/labels.ts'
import { checkMoveTo } from '../domain/moveRules.ts'
import type { Status, Task, User } from '../domain/types.ts'
import styles from './Board.module.css'
import { cardId } from './cardId.ts'
import { TaskCard } from './TaskCard.tsx'

type Props = {
  tasks: Task[]
  users: User[]
  savingIds: number[]
  today: string
  selectedStatus: Status
  onSelectStatus: (status: Status) => void
  onMove: (task: Task) => boolean
  onDrop: (task: Task, target: Status) => void
  onToggleSubtask: (taskId: number, subtaskId: number) => void
}

export function Board({
  tasks,
  users,
  savingIds,
  today,
  selectedStatus,
  onSelectStatus,
  onMove,
  onDrop,
  onToggleSubtask,
}: Props) {
  const columns = STATUSES.map((status) => ({
    status,
    tasks: tasks.filter((task) => task.status === status).sort(compareByDueDate),
  }))

  const [draggedId, setDraggedId] = useState<number | null>(null)
  const [hoveredStatus, setHoveredStatus] = useState<Status | null>(null)
  const draggedTask = tasks.find((task) => task.id === draggedId)

  function endDrag() {
    setDraggedId(null)
    setHoveredStatus(null)
  }

  // Blocked columns accept the drop too, so that the user gets the reason instead of silence.
  function handleDragOver(event: DragEvent, status: Status) {
    if (!draggedTask) return
    event.preventDefault()
    setHoveredStatus(status)
  }

  function handleDrop(event: DragEvent, status: Status) {
    if (!draggedTask) return
    event.preventDefault()
    if (status !== draggedTask.status) onDrop(draggedTask, status)
    endDrag()
  }

  // The moved card leaves this list; without this, keyboard focus would jump to the page start.
  function moveAndKeepFocus(column: Task[], index: number) {
    if (!onMove(column[index])) return
    const neighbor = column[index + 1] ?? column[index - 1]
    const target = neighbor ? cardId(neighbor.id) : headingId(column[index].status)
    document.getElementById(target)?.focus({ preventScroll: true })
  }

  return (
    <>
      <div className={styles.switcher} role="group" aria-label="Visible column">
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
        {columns.map((column) => {
          const isDropTarget =
            draggedTask !== undefined &&
            hoveredStatus === column.status &&
            draggedTask.status !== column.status
          const drop = isDropTarget ? checkMoveTo(draggedTask, column.status) : null

          return (
            <section
              key={column.status}
              aria-labelledby={headingId(column.status)}
              className={[
                styles.column,
                column.status === selectedStatus && styles.selected,
                drop && (drop.allowed ? styles.dropAllowed : styles.dropBlocked),
              ]
                .filter(Boolean)
                .join(' ')}
              onDragOver={(event) => handleDragOver(event, column.status)}
              onDrop={(event) => handleDrop(event, column.status)}
            >
              <h2 id={headingId(column.status)} tabIndex={-1} className={styles.heading}>
                {STATUS_LABELS[column.status]}{' '}
                <span className={styles.total}>{column.tasks.length}</span>
                {drop && (
                  <span className={styles.dropHint}>
                    {drop.allowed ? 'Drop to move here' : drop.reason}
                  </span>
                )}
              </h2>

              <ul className={styles.list}>
                {column.tasks.length === 0 && (
                  <li className={styles.empty}>No tasks in this column</li>
                )}
                {column.tasks.map((task, index) => (
                  <li key={task.id}>
                    <TaskCard
                      task={task}
                      assigneeName={users.find((user) => user.id === task.assigneeId)?.name}
                      today={today}
                      isSaving={savingIds.includes(task.id)}
                      onMove={() => moveAndKeepFocus(column.tasks, index)}
                      onToggleSubtask={(subtaskId) => onToggleSubtask(task.id, subtaskId)}
                      onDragStart={() => setDraggedId(task.id)}
                      onDragEnd={endDrag}
                    />
                  </li>
                ))}
              </ul>
            </section>
          )
        })}
      </div>
    </>
  )
}

function headingId(status: Status) {
  return `column-${status}`
}
