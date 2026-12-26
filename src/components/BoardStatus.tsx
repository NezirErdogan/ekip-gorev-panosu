import styles from './BoardStatus.module.css'

export function LoadingMessage() {
  return (
    <div className={styles.message} role="status">
      <div className={styles.spinner} aria-hidden="true" />
      <p>Görevler yükleniyor…</p>
    </div>
  )
}

export function LoadErrorMessage({ onRetry }: { onRetry: () => void }) {
  return (
    <div className={styles.message} role="alert">
      <h2>Görevler yüklenemedi</h2>
      <p>Sunucudan cevap alınamadı. Bağlantını kontrol edip yeniden dene.</p>
      <button type="button" className="button buttonPrimary" onClick={onRetry}>
        Tekrar dene
      </button>
    </div>
  )
}

export function NoResultsMessage({ onClear }: { onClear: () => void }) {
  return (
    <div className={styles.message}>
      <h2>Eşleşen görev yok</h2>
      <p>Aramayı kısaltabilir ya da filtreleri kaldırabilirsin.</p>
      <button type="button" className="button" onClick={onClear}>
        Arama ve filtreleri temizle
      </button>
    </div>
  )
}
