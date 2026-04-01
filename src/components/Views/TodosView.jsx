import { useState, useEffect } from 'react'
import { useFilter } from '../../hooks/useFilter'
import { useTodos } from '../../context/TodoContext'
import { useNotify } from '../../context/NotificationContext'
import TodoCard from '../TodoCard/TodoCard'
import TodoModal from '../TodoModal/TodoModal'
import FilterBar from '../FilterBar/FilterBar'
import BulkBar from '../BulkBar/BulkBar'
import EmptyState from '../UI/EmptyState'
import styles from './TodosView.module.css'

const VIEW_TITLES = {
  todos:   'All Tasks',
  today:   "Today's Tasks",
  overdue: 'Overdue Tasks',
  pinned:  'Pinned Tasks',
}

export default function TodosView({ view }) {
  const { bulkComplete, bulkDelete, isOverdue } = useTodos()
  const notify = useNotify()
  const filter = useFilter(view)
  const [selected, setSelected] = useState(new Set())
  const [editId, setEditId] = useState(null)

  // Reset selection when view changes
  useEffect(() => { setSelected(new Set()) }, [view])

  const open = filter.filtered.filter(x => !x.completed)
  const done = filter.filtered.filter(x => x.completed)

  const toggleSelect = (id, e) => {
    if (!e.ctrlKey && !e.metaKey && !e.shiftKey) return
    setSelected(prev => {
      const next = new Set(prev)
      next.has(id) ? next.delete(id) : next.add(id)
      return next
    })
  }

  const handleBulkComplete = () => {
    bulkComplete(selected)
    notify(`${selected.size} task${selected.size !== 1 ? 's' : ''} completed`, 'success')
    setSelected(new Set())
  }

  const handleBulkDelete = () => {
    const count = selected.size
    bulkDelete(selected)
    notify(`${count} task${count !== 1 ? 's' : ''} deleted`, 'error')
    setSelected(new Set())
  }

  return (
    <div>
      <div className={styles.header}>
        <div>
          <h1 className={styles.title}>{VIEW_TITLES[view]}</h1>
          <p className={styles.sub}>{filter.filtered.length} task{filter.filtered.length !== 1 ? 's' : ''} · {open.length} open</p>
        </div>
        <div className={styles.sortWrap}>
          <select className={styles.sortSelect} value={filter.sort} onChange={e => filter.setSort(e.target.value)}>
            <option value="created">↓ Created</option>
            <option value="priority">↓ Priority</option>
            <option value="start">↓ Start Date</option>
            <option value="end">↓ Due Date</option>
          </select>
        </div>
      </div>

      <FilterBar filter={filter} />

      {selected.size > 0 && (
        <BulkBar
          count={selected.size}
          onComplete={handleBulkComplete}
          onDelete={handleBulkDelete}
          onDeselect={() => setSelected(new Set())}
        />
      )}

      {filter.filtered.length === 0 ? (
        <EmptyState message="No tasks found" hint="Try adjusting filters or create a new task" />
      ) : (
        <>
          {open.length > 0 && (
            <section>
              <div className={styles.sectionHead}>
                <span className={styles.sectionLabel}>Open</span>
                <span className={styles.sectionCount}>{open.length}</span>
              </div>
              <div className={styles.list}>
                {open.map(t => (
                  <TodoCard
                    key={t.id}
                    todo={t}
                    selected={selected.has(t.id)}
                    onCardClick={toggleSelect}
                    onEdit={() => setEditId(t.id)}
                  />
                ))}
              </div>
            </section>
          )}

          {done.length > 0 && (
            <section>
              <div className={styles.sectionHead}>
                <span className={`${styles.sectionLabel} ${styles.done}`}>Completed</span>
                <span className={styles.sectionCount}>{done.length}</span>
              </div>
              <div className={styles.list}>
                {done.map(t => (
                  <TodoCard
                    key={t.id}
                    todo={t}
                    selected={selected.has(t.id)}
                    onCardClick={toggleSelect}
                    onEdit={() => setEditId(t.id)}
                  />
                ))}
              </div>
            </section>
          )}
        </>
      )}

      {editId && <TodoModal todoId={editId} onClose={() => setEditId(null)} />}
    </div>
  )
}
