import styles from './BulkBar.module.css'

export default function BulkBar({ count, onComplete, onDelete, onDeselect }) {
  return (
    <div className={styles.bar}>
      <span className={styles.count}>{count} selected</span>
      <button className={styles.btn} onClick={onComplete}>
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" style={{ width: 13, height: 13 }}>
          <polyline points="20 6 9 17 4 12" />
        </svg>
        Complete
      </button>
      <button className={`${styles.btn} ${styles.btnDanger}`} onClick={onDelete}>
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{ width: 13, height: 13 }}>
          <polyline points="3 6 5 6 21 6" />
          <path d="M19 6l-1 14H6L5 6" />
        </svg>
        Delete
      </button>
      <button className={`${styles.btn} ${styles.btnDeselect}`} onClick={onDeselect}>
        ✕ Deselect
      </button>
    </div>
  )
}
