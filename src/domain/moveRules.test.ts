import { describe, expect, it } from 'vitest'
import { checkMove, checkMoveTo } from './moveRules.ts'
import type { Status, Task } from './types.ts'

function makeTask(status: Status, subtaskStates: boolean[] = []): Task {
  return {
    id: 1,
    title: 'Sample task',
    assigneeId: 1,
    priority: 'medium',
    dueDate: null,
    status,
    subtasks: subtaskStates.map((isDone, index) => ({
      id: index + 1,
      title: `Subtask ${index + 1}`,
      isDone,
    })),
  }
}

describe('checkMove', () => {
  it('moves a To Do task only to In Progress', () => {
    expect(checkMove(makeTask('todo'))).toEqual({ allowed: true, to: 'in_progress' })
  })

  it('lets a To Do task start with open subtasks', () => {
    expect(checkMove(makeTask('todo', [false, false])).allowed).toBe(true)
  })

  it('completes an In Progress task without subtasks', () => {
    expect(checkMove(makeTask('in_progress'))).toEqual({ allowed: true, to: 'done' })
  })

  it('completes a task when all subtasks are done', () => {
    expect(checkMove(makeTask('in_progress', [true, true]))).toEqual({ allowed: true, to: 'done' })
  })

  it('blocks Done and reports how many subtasks are open', () => {
    expect(checkMove(makeTask('in_progress', [true, true, false]))).toEqual({
      allowed: false,
      reason: '1 subtask is not done',
    })
  })

  it('does not move a Done task', () => {
    expect(checkMove(makeTask('done')).allowed).toBe(false)
  })
})

describe('checkMoveTo', () => {
  it('accepts only the next column', () => {
    expect(checkMoveTo(makeTask('todo'), 'in_progress')).toEqual({
      allowed: true,
      to: 'in_progress',
    })
    expect(checkMoveTo(makeTask('todo'), 'done').allowed).toBe(false)
    expect(checkMoveTo(makeTask('done'), 'in_progress').allowed).toBe(false)
  })

  it('gives the direction as the reason when a task with open subtasks is dragged back', () => {
    expect(checkMoveTo(makeTask('in_progress', [false]), 'todo')).toEqual({
      allowed: false,
      reason: 'Tasks move one step at a time and never back',
    })
  })

  it('still requires finished subtasks for Done', () => {
    expect(checkMoveTo(makeTask('in_progress', [false]), 'done')).toEqual({
      allowed: false,
      reason: '1 subtask is not done',
    })
  })
})
