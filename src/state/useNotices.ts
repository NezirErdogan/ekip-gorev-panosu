import { useState } from 'react'

export type Notice = {
  id: number
  /** error: taşıma kaydedilemedi, yeniden denenebilir. */
  kind: 'info' | 'error'
  taskId: number
  text: string
}

/**
 * Yeni bildirim önceki bilgi mesajının ve aynı görevin eski bildiriminin yerini alır.
 * Diğer görevlerin hataları kullanıcı kapatana kadar kalır.
 */
export function useNotices() {
  const [notices, setNotices] = useState<Notice[]>([])

  function notify(notice: Omit<Notice, 'id'>) {
    setNotices((current) => [
      ...current.filter(
        (existing) => existing.kind === 'error' && existing.taskId !== notice.taskId,
      ),
      { ...notice, id: Math.max(0, ...current.map((existing) => existing.id)) + 1 },
    ])
  }

  function dismiss(id: number) {
    setNotices((current) => current.filter((notice) => notice.id !== id))
  }

  return { notices, notify, dismiss }
}
