import { daysLate, formatDueDate } from '../domain/dueDate.ts'
import { UNASSIGNED_LABEL } from '../domain/labels.ts'
import { checkMove } from '../domain/moveRules.ts'
import type { Task } from '../domain/types.ts'
import { cardId } from './cardId.ts'
import { PriorityLabel } from './PriorityLabel.tsx'
import { SubtaskList } from './SubtaskList.tsx'
import styles from './TaskCard.module.css'

type Props = {
  task: Task
  assigneeName: string | undefined
  today: string
  isSaving: boolean
  onMove: () => void
  onToggleSubtask: (subtaskId: number) => void
  onDragStart: () => void
  onDragEnd: () => void
}

export function TaskCard({
  task,
  assigneeName,
  today,
  isSaving,
  onMove,
  onToggleSubtask,
  onDragStart,
  onDragEnd,
}: Props) {
  const late = daysLate(task, today)

  return (
    <article
      id={cardId(task.id)}
      tabIndex={-1}
      draggable={!isSaving}
      onDragStart={(event) => {
        // Firefox starts a drag only when it carries data.
        event.dataTransfer.setData('text/plain', task.title)
        event.dataTransfer.effectAllowed = 'move'
        onDragStart()
      }}
      onDragEnd={onDragEnd}
      aria-labelledby={`${cardId(task.id)}-title`}
      className={late > 0 ? `${styles.card} ${styles.overdue}` : styles.card}
    >
      <h3 id={`${cardId(task.id)}-title`} className={styles.title}>
        {task.title}
      </h3>

      <div className={styles.meta}>
        <span className={assigneeName ? styles.assignee : styles.unassigned}>
          {assigneeName ?? UNASSIGNED_LABEL}
        </span>
        <PriorityLabel priority={task.priority} />
        <span>{formatDueDate(task.dueDate)}</span>
        {late > 0 && (
          <span className={styles.late}>
            {late} {late === 1 ? 'day' : 'days'} late
          </span>
        )}
      </div>

      <SubtaskList task={task} onToggle={onToggleSubtask} />

      {isSaving && <p className={styles.reason}>Saving…</p>}
      {!isSaving && task.status !== 'done' && <MoveFooter task={task} onMove={onMove} />}
    </article>
  )
}

function MoveFooter({ task, onMove }: { task: Task; onMove: () => void }) {
  const move = checkMove(task)
  const reasonId = `${cardId(task.id)}-reason`

  return (
    <div className={styles.footer}>
      {!move.allowed && (
        <p id={reasonId} className={styles.reason}>
          {move.reason}
        </p>
      )}
      <button
        type="button"
        className={styles.move}
        // With disabled, keyboard users could not reach the button and hear the reason.
        aria-disabled={!move.allowed}
        aria-describedby={move.allowed ? undefined : reasonId}
        onClick={onMove}
      >
        {task.status === 'todo' ? 'Move to In Progress' : 'Move to Done'}
        <span className="visuallyHidden">: {task.title}</span>
      </button>
    </div>
  )
}
