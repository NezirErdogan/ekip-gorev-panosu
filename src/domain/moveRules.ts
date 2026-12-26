import type { Status, Task } from './types.ts'

const NEXT_STATUS: Record<Status, Status | null> = {
  todo: 'in_progress',
  in_progress: 'done',
  done: null,
}

export type MoveCheck =
  | { allowed: true; to: Status }
  | { allowed: false; reason: string }

export function openSubtaskCount(task: Task) {
  return task.subtasks.filter((subtask) => !subtask.isDone).length
}

/**
 * Taşıma kurallarının tek yeri. Hedef durum parametre olarak alınmaz;
 * böylece adım atlamak ya da geri taşımak ifade bile edilemez.
 */
export function checkMove(task: Task): MoveCheck {
  const to = NEXT_STATUS[task.status]
  if (to === null) {
    return { allowed: false, reason: 'Görev tamamlandı; geri taşınamaz' }
  }

  const openCount = openSubtaskCount(task)
  if (to === 'done' && openCount > 0) {
    return { allowed: false, reason: `${openCount} alt görev tamamlanmadı` }
  }

  return { allowed: true, to }
}
