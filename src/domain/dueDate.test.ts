import { describe, expect, it } from 'vitest'
import { compareByDueDate, daysLate, isOverdue, todayIso } from './dueDate.ts'
import type { Status, Task } from './types.ts'

function makeTask(id: number, dueDate: string | null, status: Status = 'todo'): Task {
  return { id, title: 'Görev', assigneeId: null, priority: 'low', dueDate, status, subtasks: [] }
}

const today = '2026-12-26'

describe('son tarih', () => {
  it('yalnızca tarihi geçmiş ve Done olmayan görev gecikmiştir', () => {
    expect(isOverdue(makeTask(1, '2026-12-25'), today)).toBe(true)
    expect(isOverdue(makeTask(1, '2026-12-26'), today)).toBe(false)
    expect(isOverdue(makeTask(1, '2026-12-25', 'done'), today)).toBe(false)
    expect(isOverdue(makeTask(1, null), today)).toBe(false)
  })

  it('gecikmeyi yıl sınırında da gün olarak sayar', () => {
    expect(daysLate('2026-12-30', '2027-01-02')).toBe(3)
  })

  it('bugünü yerel saate göre verir', () => {
    expect(todayIso(new Date(2027, 0, 5, 0, 30))).toBe('2027-01-05')
  })

  it('tarihsiz görevleri sona sıralar', () => {
    const tasks = [makeTask(1, null), makeTask(2, '2027-01-10'), makeTask(3, '2026-12-01')]
    expect(tasks.sort(compareByDueDate).map((task) => task.id)).toEqual([3, 2, 1])
  })
})
