import type { Status, Task } from './types.ts'

const NEXT_STATUS: Record<Status, Status | null> = {
  todo: 'in_progress',
  in_progress: 'done',
  done: null,
}

export type MoveCheck = { allowed: true; to: Status } | { allowed: false; reason: string }

export function openSubtaskCount(task: Task) {
  return task.subtasks.filter((subtask) => !subtask.isDone).length
}

export function checkMove(task: Task): MoveCheck {
  const to = NEXT_STATUS[task.status]
  if (to === null) {
    return { allowed: false, reason: 'Done tasks cannot be moved back' }
  }

  const openCount = openSubtaskCount(task)
  if (to === 'done' && openCount > 0) {
    return {
      allowed: false,
      reason: openCount === 1 ? '1 subtask is not done' : `${openCount} subtasks are not done`,
    }
  }

  return { allowed: true, to }
}

/** For drag and drop, where the user can choose any column. */
export function checkMoveTo(task: Task, target: Status): MoveCheck {
  if (target !== NEXT_STATUS[task.status]) {
    return { allowed: false, reason: 'Tasks move one step at a time and never back' }
  }

  return checkMove(task)
}
