import type { Task } from './types.ts'

export type Filters = {
  search: string
  assignee: string
  priority: string
}

export const UNASSIGNED_FILTER = 'none'
export const EMPTY_FILTERS: Filters = { search: '', assignee: '', priority: '' }

export function hasActiveFilter(filters: Filters) {
  return filters.search.trim() !== '' || filters.assignee !== '' || filters.priority !== ''
}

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
