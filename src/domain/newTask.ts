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

/** Yalnızca başlık zorunludur; verideki görevlerde de atanan kişi ve tarih boş olabiliyor. */
export function validateNewTask(task: NewTask, today: string): NewTaskErrors {
  const errors: NewTaskErrors = {}

  if (task.title === '') {
    errors.title = 'Başlık yaz. Görevin panoda görünmesi için gerekli.'
  } else if (task.title.length > MAX_TITLE_LENGTH) {
    errors.title = `Başlığı kısalt: ${task.title.length} karakter, en fazla ${MAX_TITLE_LENGTH} olabilir.`
  }

  if (task.dueDate !== null && task.dueDate < today) {
    errors.dueDate = 'Son tarih geçmişte kalmış. Bugünü ya da ileri bir tarihi seç.'
  }

  return errors
}
