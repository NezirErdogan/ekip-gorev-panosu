import { useState } from 'react'

export type Notice = {
  id: number
  kind: 'info' | 'error'
  text: string
}

/** Bilgi mesajı öncekinin yerini alır; hatalar kullanıcı kapatana kadar kalır. */
export function useNotices() {
  const [notices, setNotices] = useState<Notice[]>([])

  function notify(notice: Omit<Notice, 'id'>) {
    setNotices((current) => [
      ...current.filter((existing) => existing.kind === 'error' && existing.text !== notice.text),
      { ...notice, id: Math.max(0, ...current.map((existing) => existing.id)) + 1 },
    ])
  }

  function dismiss(id: number) {
    setNotices((current) => current.filter((notice) => notice.id !== id))
  }

  return { notices, notify, dismiss }
}
