import { useState } from 'react'
import { useTodos } from '../../context/TodoContext'
import { useNotify } from '../../context/NotificationContext'
import TodoModal from '../TodoModal/TodoModal'
import styles from './Topbar.module.css'

export default function Topbar({ view }) {
  const { todos } = useTodos()
  const notify = useNotify()
  const [modalOpen, setModalOpen] = useState(false)

  const handleExport = () => {
    if (!todos.length) { notify('No tasks to export', 'warning'); return }
    // trigger CSV export
    import('../../utils/exportUtils').then(({ exportCSV }) => {
      exportCSV(todos)
      notify('CSV exported!', 'success')
    })
  }

  return (
    <>
      <header className={styles.topbar}>
        <div className={styles.searchWrap}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={styles.searchIcon}>
            <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
          </svg>
          <input
            className={styles.searchInput}
            id="global-search"
            placeholder="Search tasks, tags, notes..."
          />
        </div>

        <div className={styles.actions}>
          <button className={`${styles.btn} ${styles.btnGhost}`} onClick={handleExport}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{width:14,height:14}}>
              <path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/>
            </svg>
            Export
          </button>
          <button className={`${styles.btn} ${styles.btnPrimary}`} onClick={() => setModalOpen(true)}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{width:14,height:14}}>
              <line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>
            </svg>
            New Task
          </button>
        </div>
      </header>

      {modalOpen && <TodoModal onClose={() => setModalOpen(false)} />}
    </>
  )
}
