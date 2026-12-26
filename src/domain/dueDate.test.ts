import { describe, expect, it } from 'vitest'
import { compareByDueDate, daysLate, todayIso } from './dueDate.ts'
import type { Status, Task } from './types.ts'

function makeTask(id: number, dueDate: string | null, status: Status = 'todo'): Task {
  return { id, title: 'Task', assigneeId: null, priority: 'low', dueDate, status, subtasks: [] }
}

const today = '2026-12-26'

describe('due dates', () => {
  it('treats only unfinished tasks with a past date as overdue', () => {
    expect(daysLate(makeTask(1, '2026-12-25'), today)).toBe(1)
    expect(daysLate(makeTask(1, '2026-12-26'), today)).toBe(0)
    expect(daysLate(makeTask(1, '2026-12-25', 'done'), today)).toBe(0)
    expect(daysLate(makeTask(1, null), today)).toBe(0)
  })

  it('counts late days across a year boundary', () => {
    expect(daysLate(makeTask(1, '2026-12-30'), '2027-01-02')).toBe(3)
  })

  it('returns today in local time', () => {
    expect(todayIso(new Date(2027, 0, 5, 0, 30))).toBe('2027-01-05')
  })

  it('sorts tasks without a date last', () => {
    const tasks = [makeTask(1, null), makeTask(2, '2027-01-10'), makeTask(3, '2026-12-01')]
    expect(tasks.sort(compareByDueDate).map((task) => task.id)).toEqual([3, 2, 1])
  })
})
