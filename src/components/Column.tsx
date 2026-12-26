import { useState } from 'react'
import type { DragEvent } from 'react'
import { flushSync } from 'react-dom'
import { STATUS_LABELS } from '../domain/labels.ts'
import type { MoveCheck } from '../domain/moveRules.ts'
import type { Status, Task, User } from '../domain/types.ts'
import { cardId } from './cardId.ts'
import styles from './Column.module.css'
import { TaskCard } from './TaskCard.tsx'

const PAGE_SIZE = 30

type Props = {
  status: Status
  tasks: Task[]
  users: User[]
  savingIds: number[]
  today: string
  isSelected: boolean
  lastAddedId: number | null
  /** Set while a card from another column is dragged over this one. */
  drop: MoveCheck | null
  onMove: (task: Task) => boolean
  onToggleSubtask: (taskId: number, subtaskId: number) => void
  onCardDragStart: (taskId: number) => void
  onCardDragEnd: () => void
  onDragOver: (event: DragEvent) => void
  onDrop: (event: DragEvent) => void
}

export function Column({
  status,
  tasks,
  users,
  savingIds,
  today,
  isSelected,
  lastAddedId,
  drop,
  onMove,
  onToggleSubtask,
  onCardDragStart,
  onCardDragEnd,
  onDragOver,
  onDrop,
}: Props) {
  const [limit, setLimit] = useState(PAGE_SIZE)

  // A new task may sort below the limit, and the user should still see it.
  const lastAddedIndex = tasks.findIndex((task) => task.id === lastAddedId)
  if (lastAddedIndex >= limit) setLimit(lastAddedIndex + 1)

  const shownTasks = tasks.slice(0, limit)
  const hiddenCount = tasks.length - shownTasks.length
  const headingId = `column-${status}`

  // The moved card leaves this list; without this, keyboard focus would jump to the page start.
  function moveAndKeepFocus(index: number) {
    if (!onMove(shownTasks[index])) return
    const neighbor = shownTasks[index + 1] ?? shownTasks[index - 1]
    const target = neighbor ? cardId(neighbor.id) : headingId
    document.getElementById(target)?.focus({ preventScroll: true })
  }

  function showMore() {
    const firstNewTask = tasks[shownTasks.length]
    // The card has to be on the page before it can take focus.
    flushSync(() => setLimit(limit + PAGE_SIZE))
    document.getElementById(cardId(firstNewTask.id))?.focus({ preventScroll: true })
  }

  const classNames = [styles.column]
  if (isSelected) classNames.push(styles.selected)
  if (drop) classNames.push(drop.allowed ? styles.dropAllowed : styles.dropBlocked)

  return (
    <section
      aria-labelledby={headingId}
      className={classNames.join(' ')}
      onDragOver={onDragOver}
      onDrop={onDrop}
    >
      <h2 id={headingId} tabIndex={-1} className={styles.heading}>
        {STATUS_LABELS[status]} <span className={styles.total}>{tasks.length}</span>
        {drop && (
          <span className={styles.dropHint}>
            {drop.allowed ? 'Drop to move here' : drop.reason}
          </span>
        )}
      </h2>

      <ul className={styles.list}>
        {tasks.length === 0 && <li className={styles.empty}>No tasks in this column</li>}
        {shownTasks.map((task, index) => (
          <li key={task.id}>
            <TaskCard
              task={task}
              assigneeName={users.find((user) => user.id === task.assigneeId)?.name}
              today={today}
              isSaving={savingIds.includes(task.id)}
              onMove={() => moveAndKeepFocus(index)}
              onToggleSubtask={(subtaskId) => onToggleSubtask(task.id, subtaskId)}
              onDragStart={() => onCardDragStart(task.id)}
              onDragEnd={onCardDragEnd}
            />
          </li>
        ))}
        {hiddenCount > 0 && (
          <li>
            <button type="button" className={`button ${styles.showMore}`} onClick={showMore}>
              Show {Math.min(PAGE_SIZE, hiddenCount)} more ({hiddenCount} hidden)
            </button>
          </li>
        )}
      </ul>
    </section>
  )
}
