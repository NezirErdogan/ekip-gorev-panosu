import type { Priority } from './types.ts'

export type NewTask = {
  title: string
  assigneeId: number | null
  priority: Priority
  dueDate: string | null
}

export type NewTaskErrors = {
  title?: string
  dueDate?: string
}

export const MAX_TITLE_LENGTH = 120

export function validateNewTask(task: NewTask, today: string): NewTaskErrors {
  const errors: NewTaskErrors = {}

  if (task.title === '') {
    errors.title = 'Enter a title so the team can recognise the task.'
  } else if (task.title.length > MAX_TITLE_LENGTH) {
    errors.title = `Shorten the title: it has ${task.title.length} characters, the limit is ${MAX_TITLE_LENGTH}.`
  }

  if (task.dueDate !== null && task.dueDate < today) {
    errors.dueDate = 'This date is in the past. Choose today or a later date.'
  }

  return errors
}
