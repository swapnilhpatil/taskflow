import styles from './EmptyState.module.css'

export default function EmptyState({ message = 'Nothing here yet', hint = '' }) {
  return (
    <div className={styles.wrap}>
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1" className={styles.icon}>
        <rect x="3" y="3" width="18" height="18" rx="2"/>
        <line x1="9" y1="9" x2="15" y2="9"/>
        <line x1="9" y1="13" x2="13" y2="13"/>
      </svg>
      <h3 className={styles.msg}>{message}</h3>
      {hint && <p className={styles.hint}>{hint}</p>}
    </div>
  )
}
