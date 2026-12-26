import { describe, expect, it } from 'vitest'
import { EMPTY_FILTERS, UNASSIGNED_FILTER, filterTasks } from './filters.ts'
import type { Priority, Task } from './types.ts'

function makeTask(id: number, title: string, assigneeId: number | null, priority: Priority): Task {
  return { id, title, assigneeId, priority, dueDate: null, status: 'todo', subtasks: [] }
}

const tasks = [
  makeTask(1, 'Ödeme formu: testlerini yaz', 2, 'high'),
  makeTask(2, 'Ödeme formu: metinlerini güncelle', 3, 'high'),
  makeTask(3, 'API sınırlarını belgele', null, 'low'),
]

function ids(filters: Partial<typeof EMPTY_FILTERS>) {
  return filterTasks(tasks, { ...EMPTY_FILTERS, ...filters }).map((task) => task.id)
}

describe('filterTasks', () => {
  it('filtre yokken bütün görevleri döner', () => {
    expect(ids({})).toEqual([1, 2, 3])
  })

  it('aramada büyük-küçük harf ve Türkçe karakter farkını önemsemez', () => {
    expect(ids({ search: 'ODEME' })).toEqual([1, 2])
    expect(ids({ search: 'api' })).toEqual([3])
    expect(ids({ search: 'SINIR' })).toEqual([3])
  })

  it('arama ve filtreleri birlikte uygular', () => {
    expect(ids({ search: 'ödeme', assignee: '2', priority: 'high' })).toEqual([1])
    expect(ids({ search: 'ödeme', priority: 'low' })).toEqual([])
  })

  it('atanmamış görevleri filtreler', () => {
    expect(ids({ assignee: UNASSIGNED_FILTER })).toEqual([3])
  })
})
