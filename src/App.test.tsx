import { cleanup, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { App } from './App.tsx'
import { fetchBoard, saveTaskStatus } from './api/boardApi.ts'
import type { BoardData } from './domain/types.ts'

vi.mock('./api/boardApi.ts')

const data: BoardData = {
  users: [{ id: 1, name: 'Ayşe', role: 'Yönetici' }],
  tasks: [
    {
      id: 1,
      title: 'Prepare the report',
      assigneeId: 1,
      priority: 'high',
      dueDate: null,
      status: 'in_progress',
      subtasks: [{ id: 101, title: 'Write the draft', isDone: false }],
    },
  ],
}

// jsdom does not implement showModal and close on <dialog>.
HTMLDialogElement.prototype.showModal ??= function (this: HTMLDialogElement) {
  this.open = true
}
HTMLDialogElement.prototype.close ??= function (this: HTMLDialogElement) {
  this.open = false
  this.dispatchEvent(new Event('close'))
}

beforeEach(() => {
  window.history.replaceState(null, '', '/')
  vi.mocked(fetchBoard).mockResolvedValue(data)
  vi.mocked(saveTaskStatus).mockResolvedValue()
})
afterEach(cleanup)

function column(name: string) {
  return within(screen.getByRole('region', { name: new RegExp(`^${name}`) }))
}

describe('Board', () => {
  it('shows a load error and opens the board after "Try again"', async () => {
    vi.mocked(fetchBoard).mockRejectedValueOnce(new Error())
    render(<App />)
    await userEvent.click(await screen.findByRole('button', { name: 'Try again' }))
    expect(await screen.findByText('Prepare the report')).toBeTruthy()
  })

  it('allows Done only after the open subtask is finished', async () => {
    render(<App />)
    const moveButton = await screen.findByRole('button', { name: /Move to Done/ })

    await userEvent.click(moveButton)
    expect(screen.getByText('Cannot move: 1 subtask is not done')).toBeTruthy()
    expect(column('In Progress').getByText('Prepare the report')).toBeTruthy()

    await userEvent.click(screen.getByRole('checkbox', { name: 'Write the draft', hidden: true }))
    await userEvent.click(moveButton)
    expect(column('Done').getByText('Prepare the report')).toBeTruthy()
  })

  it('returns the card to its column and says so when a move is not saved', async () => {
    vi.mocked(saveTaskStatus).mockRejectedValueOnce(new Error())
    render(<App />)
    await screen.findByText('Prepare the report')
    await userEvent.click(screen.getByRole('checkbox', { name: 'Write the draft', hidden: true }))
    await userEvent.click(screen.getByRole('button', { name: /Move to Done/ }))

    expect(await screen.findByText(/Not saved, returned to In Progress/)).toBeTruthy()
    expect(column('In Progress').getByText('Prepare the report')).toBeTruthy()
  })

  it('shows 10 cards per column and the rest on request', async () => {
    const tasks = Array.from({ length: 15 }, (_, index) => ({
      ...data.tasks[0],
      id: index + 1,
      title: `Task ${index + 1}`,
    }))
    vi.mocked(fetchBoard).mockResolvedValue({ ...data, tasks })
    render(<App />)

    const showMore = await screen.findByRole('button', { name: 'Show 5 more (5 hidden)' })
    expect(screen.getAllByRole('article')).toHaveLength(10)

    await userEvent.click(showMore)
    expect(screen.getAllByRole('article')).toHaveLength(15)
    expect(document.activeElement).toBe(screen.getByRole('article', { name: 'Task 11' }))
  })

  it('adds a task with the keyboard only and explains a missing title', async () => {
    render(<App />)
    const openButton = await screen.findByRole('button', { name: 'New task' })
    openButton.focus()
    await userEvent.keyboard('{Enter}')

    const title = screen.getByRole('textbox', { name: 'Title' })
    title.focus()
    await userEvent.keyboard('{Enter}')
    expect(screen.getByText(/Enter a title/)).toBeTruthy()

    await userEvent.keyboard('Finish the slides')
    await userEvent.type(screen.getByRole('textbox', { name: /Subtasks/ }), 'Outline\n\nPictures')
    title.focus()
    await userEvent.keyboard('{Enter}')
    expect(column('To Do').getByText('Finish the slides')).toBeTruthy()
    expect(column('To Do').getByText('0 / 2')).toBeTruthy()
  })
})
