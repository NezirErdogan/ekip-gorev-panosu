import { useEffect } from 'react'
import type { Notice } from '../state/useNotices.ts'
import styles from './Notices.module.css'

const INFO_DURATION_MS = 6000

type Props = {
  notices: Notice[]
  onDismiss: (id: number) => void
}

/** Ekran okuyucunun değişikliği duyurabilmesi için bölge boşken de sayfada durur. */
export function Notices({ notices, onDismiss }: Props) {
  const infoId = notices.find((notice) => notice.kind === 'info')?.id

  useEffect(() => {
    if (infoId === undefined) return
    const timer = setTimeout(() => onDismiss(infoId), INFO_DURATION_MS)
    return () => clearTimeout(timer)
    // onDismiss her çizimde yenilenir; süre yalnızca yeni mesajla baştan başlamalı.
    // oxlint-disable-next-line react/exhaustive-deps
  }, [infoId])

  return (
    <div className={styles.region} role="status">
      {notices.map((notice) => (
        <div
          key={notice.id}
          className={notice.kind === 'error' ? `${styles.notice} ${styles.error}` : styles.notice}
        >
          <p className={styles.text}>{notice.text}</p>
          <button type="button" onClick={() => onDismiss(notice.id)}>
            Kapat
          </button>
        </div>
      ))}
    </div>
  )
}
