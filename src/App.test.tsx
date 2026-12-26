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
      title: 'Raporu hazırla',
      assigneeId: 1,
      priority: 'high',
      dueDate: null,
      status: 'in_progress',
      subtasks: [{ id: 101, title: 'Taslağı yaz', isDone: false }],
    },
  ],
}

// jsdom <dialog> öğesinin showModal/close metotlarını desteklemiyor.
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

describe('Pano', () => {
  it('yükleme hatasını gösterir, "Tekrar dene" ile panoyu açar', async () => {
    vi.mocked(fetchBoard).mockRejectedValueOnce(new Error())
    render(<App />)
    await userEvent.click(await screen.findByRole('button', { name: 'Tekrar dene' }))
    expect(await screen.findByText('Raporu hazırla')).toBeTruthy()
  })

  it('açık alt görev bitmeden Done yapmaz, bitince yapar', async () => {
    render(<App />)
    const moveButton = await screen.findByRole('button', { name: /Done’a taşı/ })

    await userEvent.click(moveButton)
    expect(screen.getByText('Taşınamadı: 1 alt görev tamamlanmadı')).toBeTruthy()
    expect(column('In Progress').getByText('Raporu hazırla')).toBeTruthy()

    await userEvent.click(screen.getByRole('checkbox', { name: 'Taslağı yaz', hidden: true }))
    await userEvent.click(moveButton)
    expect(column('Done').getByText('Raporu hazırla')).toBeTruthy()
  })

  it('taşıma kaydedilemezse kartı eski sütununa döndürür ve bunu söyler', async () => {
    vi.mocked(saveTaskStatus).mockRejectedValueOnce(new Error())
    render(<App />)
    await screen.findByText('Raporu hazırla')
    await userEvent.click(screen.getByRole('checkbox', { name: 'Taslağı yaz', hidden: true }))
    await userEvent.click(screen.getByRole('button', { name: /Done’a taşı/ }))

    expect(await screen.findByText(/Kaydedilemedi, In Progress sütununa geri alındı/)).toBeTruthy()
    expect(column('In Progress').getByText('Raporu hazırla')).toBeTruthy()
  })

  it('yalnızca klavyeyle görev ekler; başlık boşsa neyin eksik olduğunu söyler', async () => {
    render(<App />)
    const openButton = await screen.findByRole('button', { name: 'Yeni görev' })
    openButton.focus()
    await userEvent.keyboard('{Enter}')

    const title = screen.getByRole('textbox', { name: 'Başlık' })
    title.focus()
    await userEvent.keyboard('{Enter}')
    expect(screen.getByText(/Başlık yaz/)).toBeTruthy()

    await userEvent.keyboard('Sunumu bitir{Enter}')
    expect(column('To Do').getByText('Sunumu bitir')).toBeTruthy()
  })
})
