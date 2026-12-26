import type { Task } from './types.ts'

/** Boş metin "filtre yok" demektir. */
export type Filters = {
  search: string
  /** Kullanıcı id'si ya da UNASSIGNED_FILTER. */
  assignee: string
  priority: string
}

export const UNASSIGNED_FILTER = 'yok'
export const EMPTY_FILTERS: Filters = { search: '', assignee: '', priority: '' }

export function hasActiveFilter(filters: Filters) {
  return filters.search.trim() !== '' || filters.assignee !== '' || filters.priority !== ''
}

/**
 * "ödeme", "ODEME" ve "Ödeme" aynı sayılsın diye harfleri küçültür,
 * aksanları ve ı/i farkını kaldırır.
 */
function normalize(text: string) {
  return text
    .toLocaleLowerCase('tr')
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .replaceAll('ı', 'i')
    .trim()
}

export function filterTasks(tasks: Task[], filters: Filters) {
  const search = normalize(filters.search)
  return tasks.filter(
    (task) =>
      normalize(task.title).includes(search) &&
      (filters.assignee === '' ||
        String(task.assigneeId ?? UNASSIGNED_FILTER) === filters.assignee) &&
      (filters.priority === '' || task.priority === filters.priority),
  )
}
