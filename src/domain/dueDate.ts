import type { Task } from './types.ts'

const DAY_MS = 24 * 60 * 60 * 1000

const dateFormat = new Intl.DateTimeFormat('tr-TR', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  timeZone: 'UTC',
})

/**
 * Kullanıcının saat dilimindeki bugün, YYYY-AA-GG.
 * toISOString() UTC verdiği için Türkiye'de gece 00:00-03:00 arasında dünü gösterirdi.
 */
export function todayIso(now = new Date()) {
  const month = String(now.getMonth() + 1).padStart(2, '0')
  const day = String(now.getDate()).padStart(2, '0')
  return `${now.getFullYear()}-${month}-${day}`
}

export function isOverdue(task: Task, today: string) {
  return task.status !== 'done' && task.dueDate !== null && task.dueDate < today
}

export function daysLate(dueDate: string, today: string) {
  return Math.round((Date.parse(today) - Date.parse(dueDate)) / DAY_MS)
}

export function formatDueDate(dueDate: string | null) {
  return dueDate === null ? 'Tarih yok' : dateFormat.format(new Date(dueDate))
}

/** En yakın tarih önce, tarihsiz görevler sonda. */
export function compareByDueDate(a: Task, b: Task) {
  if (a.dueDate === b.dueDate) return a.id - b.id
  if (a.dueDate === null) return 1
  if (b.dueDate === null) return -1
  return a.dueDate < b.dueDate ? -1 : 1
}
