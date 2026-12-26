import { describe, expect, it } from 'vitest'
import { MAX_TITLE_LENGTH, validateNewTask } from './newTask.ts'
import type { NewTask } from './newTask.ts'

const today = '2026-12-26'
const valid: NewTask = { title: 'Yeni görev', assigneeId: null, priority: 'medium', dueDate: null }

describe('validateNewTask', () => {
  it('atanan kişi ve tarih olmadan da geçerlidir', () => {
    expect(validateNewTask(valid, today)).toEqual({})
  })

  it('boş ve çok uzun başlığı reddeder', () => {
    expect(validateNewTask({ ...valid, title: '' }, today).title).toBeDefined()
    const longTitle = 'a'.repeat(MAX_TITLE_LENGTH + 1)
    expect(validateNewTask({ ...valid, title: longTitle }, today).title).toBeDefined()
  })

  it('geçmiş tarihi reddeder, bugünü kabul eder', () => {
    expect(validateNewTask({ ...valid, dueDate: '2026-12-25' }, today).dueDate).toBeDefined()
    expect(validateNewTask({ ...valid, dueDate: today }, today)).toEqual({})
  })
})
