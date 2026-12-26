import { describe, expect, it } from 'vitest'
import { MAX_TITLE_LENGTH, validateNewTask } from './newTask.ts'
import type { NewTask } from './newTask.ts'

const today = '2026-12-26'
const valid: NewTask = {
  title: 'New task',
  assigneeId: null,
  priority: 'medium',
  dueDate: null,
  subtaskTitles: [],
}

describe('validateNewTask', () => {
  it('accepts a task without an assignee or a due date', () => {
    expect(validateNewTask(valid, today)).toEqual({})
  })

  it('rejects an empty or too long title', () => {
    expect(validateNewTask({ ...valid, title: '' }, today).title).toBeDefined()
    const longTitle = 'a'.repeat(MAX_TITLE_LENGTH + 1)
    expect(validateNewTask({ ...valid, title: longTitle }, today).title).toBeDefined()
  })

  it('rejects a past date and accepts today', () => {
    expect(validateNewTask({ ...valid, dueDate: '2026-12-25' }, today).dueDate).toBeDefined()
    expect(validateNewTask({ ...valid, dueDate: today }, today)).toEqual({})
  })
  it('says which subtask is too long', () => {
    const subtaskTitles = ['Draft', 'a'.repeat(MAX_TITLE_LENGTH + 1)]
    expect(validateNewTask({ ...valid, subtaskTitles }, today).subtasks).toContain('subtask 2')
  })
})
