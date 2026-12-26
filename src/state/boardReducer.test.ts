import { describe, expect, it } from 'vitest'
import type { Status, Task } from '../domain/types.ts'
import { boardReducer, initialState } from './boardReducer.ts'
import type { BoardAction, BoardState } from './boardReducer.ts'

function makeTask(id: number, status: Status, subtaskDone?: boolean): Task {
  return {
    id,
    title: `Görev ${id}`,
    assigneeId: 1,
    priority: 'low',
    dueDate: null,
    status,
    subtasks:
      subtaskDone === undefined ? [] : [{ id: 10, title: 'Alt görev', isDone: subtaskDone }],
  }
}

function run(tasks: Task[], ...actions: BoardAction[]): BoardState {
  return actions.reduce(boardReducer, { ...initialState, phase: 'ready', tasks })
}

describe('boardReducer', () => {
  it('kuralın izin vermediği taşımayı arayüz istese de uygulamaz', () => {
    const state = run([makeTask(1, 'in_progress', false)], { type: 'taskMoved', taskId: 1 })
    expect(state.tasks[0].status).toBe('in_progress')
    expect(state.savingIds).toEqual([])
  })

  it('kaydedilemeyen taşımayı geri alırken diğer görevlerdeki değişikliği korur', () => {
    const state = run(
      [makeTask(1, 'in_progress'), makeTask(2, 'todo')],
      { type: 'taskMoved', taskId: 1 },
      { type: 'taskMoved', taskId: 2 },
      { type: 'moveReverted', taskId: 1, previousStatus: 'in_progress' },
    )
    expect(state.tasks.map((task) => task.status)).toEqual(['in_progress', 'in_progress'])
    expect(state.savingIds).toEqual([2])
  })

  it('Done görevinin alt görevini geri açmaz', () => {
    const state = run([makeTask(1, 'done', true)], {
      type: 'subtaskToggled',
      taskId: 1,
      subtaskId: 10,
    })
    expect(state.tasks[0].subtasks[0].isDone).toBe(true)
  })
})
