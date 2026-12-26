import { describe, expect, it } from 'vitest'
import { checkMove } from './moveRules.ts'
import type { Status, Task } from './types.ts'

function makeTask(status: Status, subtaskStates: boolean[] = []): Task {
  return {
    id: 1,
    title: 'Örnek görev',
    assigneeId: 1,
    priority: 'medium',
    dueDate: null,
    status,
    subtasks: subtaskStates.map((isDone, index) => ({
      id: index + 1,
      title: `Alt görev ${index + 1}`,
      isDone,
    })),
  }
}

describe('checkMove', () => {
  it('To Do görevini yalnızca In Progress durumuna ilerletir', () => {
    expect(checkMove(makeTask('todo'))).toEqual({ allowed: true, to: 'in_progress' })
  })

  it('To Do görevinin açık alt görevleri başlamasını engellemez', () => {
    expect(checkMove(makeTask('todo', [false, false])).allowed).toBe(true)
  })

  it('alt görevi olmayan In Progress görevini Done yapar', () => {
    expect(checkMove(makeTask('in_progress'))).toEqual({ allowed: true, to: 'done' })
  })

  it('bütün alt görevleri biten görevi Done yapar', () => {
    expect(checkMove(makeTask('in_progress', [true, true]))).toEqual({ allowed: true, to: 'done' })
  })

  it('tamamlanmamış alt görev varsa Done yapmaz ve sayısını söyler', () => {
    expect(checkMove(makeTask('in_progress', [true, true, false]))).toEqual({
      allowed: false,
      reason: '1 alt görev tamamlanmadı',
    })
  })

  it('Done görevini taşımaz', () => {
    expect(checkMove(makeTask('done')).allowed).toBe(false)
  })
})
