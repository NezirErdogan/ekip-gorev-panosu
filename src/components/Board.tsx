import { useState } from 'react'
import type { DragEvent } from 'react'
import { compareByDueDate } from '../domain/dueDate.ts'
import { STATUSES, STATUS_LABELS } from '../domain/labels.ts'
import { checkMoveTo } from '../domain/moveRules.ts'
import type { Status, Task, User } from '../domain/types.ts'
import styles from './Board.module.css'
import { Column } from './Column.tsx'

type Props = {
  tasks: Task[]
  users: User[]
  savingIds: number[]
  today: string
  selectedStatus: Status
  onSelectStatus: (status: Status) => void
  lastAddedId: number | null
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
  lastAddedId,
  onMove,
  onDrop,
  onToggleSubtask,
}: Props) {
  const [draggedId, setDraggedId] = useState<number | null>(null)
  const [hoveredStatus, setHoveredStatus] = useState<Status | null>(null)
  const draggedTask = tasks.find((task) => task.id === draggedId)

  const columns = STATUSES.map((status) => ({
    status,
    tasks: tasks.filter((task) => task.status === status).sort(compareByDueDate),
  }))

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

  function checkDrop(status: Status) {
    if (!draggedTask || status !== hoveredStatus || status === draggedTask.status) return null
    return checkMoveTo(draggedTask, status)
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
        {columns.map((column) => (
          <Column
            key={column.status}
            status={column.status}
            tasks={column.tasks}
            users={users}
            savingIds={savingIds}
            today={today}
            isSelected={column.status === selectedStatus}
            lastAddedId={lastAddedId}
            drop={checkDrop(column.status)}
            onMove={onMove}
            onToggleSubtask={onToggleSubtask}
            onCardDragStart={setDraggedId}
            onCardDragEnd={endDrag}
            onDragOver={(event) => handleDragOver(event, column.status)}
            onDrop={(event) => handleDrop(event, column.status)}
          />
        ))}
      </div>
    </>
  )
}
