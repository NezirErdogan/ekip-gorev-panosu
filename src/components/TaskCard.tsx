import { useEffect, useRef } from 'react'
import { daysLate, formatDueDate, isOverdue } from '../domain/dueDate.ts'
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
  /** Yeni eklenen kart: uzun listede kaybolmasın diye odağı alır. */
  focusOnMount: boolean
  onMove: () => void
  onToggleSubtask: (subtaskId: number) => void
}

export function TaskCard({
  task,
  assigneeName,
  today,
  isSaving,
  focusOnMount,
  onMove,
  onToggleSubtask,
}: Props) {
  const cardRef = useRef<HTMLElement>(null)

  useEffect(() => {
    if (focusOnMount) cardRef.current?.focus()
  }, [focusOnMount])

  const overdue = isOverdue(task, today)

  return (
    <article
      ref={cardRef}
      id={cardId(task.id)}
      tabIndex={-1}
      aria-labelledby={`${cardId(task.id)}-title`}
      className={overdue ? `${styles.card} ${styles.overdue}` : styles.card}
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
        {overdue && task.dueDate && (
          <span className={styles.late}>{daysLate(task.dueDate, today)} gün gecikti</span>
        )}
      </div>

      <SubtaskList task={task} onToggle={onToggleSubtask} />

      {isSaving && <p className={styles.reason}>Kaydediliyor…</p>}
      {!isSaving && task.status !== 'done' && <MoveFooter task={task} onMove={onMove} />}
    </article>
  )
}

/**
 * Taşınamayan görevin düğmesi `disabled` değil `aria-disabled`: klavyeyle
 * üzerine gelinebilir ve ekran okuyucu nedenini okur.
 */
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
        aria-disabled={!move.allowed}
        aria-describedby={move.allowed ? undefined : reasonId}
        onClick={onMove}
      >
        {task.status === 'todo' ? 'In Progress’e taşı' : 'Done’a taşı'}
        <span className="visuallyHidden">: {task.title}</span>
      </button>
    </div>
  )
}
