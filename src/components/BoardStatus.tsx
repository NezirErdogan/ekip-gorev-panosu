import styles from './BoardStatus.module.css'

export function LoadingMessage() {
  return (
    <div className={styles.message} role="status">
      <div className={styles.spinner} aria-hidden="true" />
      <p>Loading tasks…</p>
    </div>
  )
}

export function LoadErrorMessage({ onRetry }: { onRetry: () => void }) {
  return (
    <div className={styles.message} role="alert">
      <h2>Tasks could not be loaded</h2>
      <p>The server did not respond. Check your connection and try again.</p>
      <button type="button" className="button buttonPrimary" onClick={onRetry}>
        Try again
      </button>
    </div>
  )
}

export function NoResultsMessage({ onClear }: { onClear: () => void }) {
  return (
    <div className={styles.message}>
      <h2>No matching tasks</h2>
      <p>Try a shorter search or remove the filters.</p>
      <button type="button" className="button" onClick={onClear}>
        Clear search and filters
      </button>
    </div>
  )
}
