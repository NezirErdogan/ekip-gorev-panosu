import type { Task } from './types.ts'

const DAY_MS = 24 * 60 * 60 * 1000

const dateFormat = new Intl.DateTimeFormat('en-GB', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  timeZone: 'UTC',
})

// toISOString() is UTC, so in Türkiye it would return yesterday between 00:00 and 03:00.
export function todayIso(now = new Date()) {
  const month = String(now.getMonth() + 1).padStart(2, '0')
  const day = String(now.getDate()).padStart(2, '0')
  return `${now.getFullYear()}-${month}-${day}`
}

export function daysLate(task: Task, today: string) {
  if (task.status === 'done' || task.dueDate === null) return 0
  return Math.max(0, (Date.parse(today) - Date.parse(task.dueDate)) / DAY_MS)
}

export function formatDueDate(dueDate: string | null) {
  return dueDate === null ? 'No due date' : dateFormat.format(new Date(dueDate))
}

export function compareByDueDate(a: Task, b: Task) {
  if (a.dueDate === b.dueDate) return a.id - b.id
  if (a.dueDate === null) return 1
  if (b.dueDate === null) return -1
  return a.dueDate < b.dueDate ? -1 : 1
}
