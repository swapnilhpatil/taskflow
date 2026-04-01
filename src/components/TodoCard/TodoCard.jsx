import { useState } from 'react'
import { useTodos } from '../../context/TodoContext'
import { useNotify } from '../../context/NotificationContext'
import styles from './TodoCard.module.css'

const PRIORITY_CLASS = { Low: 'pLow', Medium: 'pMedium', High: 'pHigh' }
const RECUR_LABEL = { daily: 'Daily', weekly: 'Weekly', monthly: 'Monthly' }

export default function TodoCard({ todo: t, selected, onCardClick, onEdit }) {
  const { toggleComplete, togglePin, deleteTodo, updateTodo, isOverdue } = useTodos()
  const notify = useNotify()
  const [inlineEditing, setInlineEditing] = useState(false)
  const [inlineVal, setInlineVal] = useState(t.title)
  const overdue = isOverdue(t)

  const handleToggle = (e) => {
    e.stopPropagation()
    toggleComplete(t.id)
    notify(t.completed ? 'Task reopened' : 'Task completed! ✓', t.completed ? 'warning' : 'success')
  }

  const handlePin = (e) => {
    e.stopPropagation()
    togglePin(t.id)
  }

  const handleDelete = (e) => {
    e.stopPropagation()
    deleteTodo(t.id)
    notify('Task deleted', 'error')
  }

  const handleEdit = (e) => {
    e.stopPropagation()
    onEdit()
  }

  const handleDblClick = (e) => {
    e.stopPropagation()
    setInlineEditing(true)
    setInlineVal(t.title)
  }

  const saveInline = () => {
    if (inlineVal.trim()) {
      updateTodo(t.id, { title: inlineVal.trim() })
      notify('Title updated', 'success')
    }
    setInlineEditing(false)
  }

  const cls = [
    styles.card,
    t.completed ? styles.completed : '',
    overdue ? styles.overdue : '',
    t.pinned ? styles.pinned : '',
    selected ? styles.selected : '',
    styles[`p${t.priority}Card`]
  ].filter(Boolean).join(' ')

  return (
    <div className={cls} onClick={(e) => onCardClick(t.id, e)}>
      {/* Checkbox */}
      <div
        className={`${styles.checkbox} ${t.completed ? styles.checked : ''}`}
        onClick={handleToggle}
        title="Toggle complete"
      >
        {t.completed && (
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" style={{width:11,height:11}}>
            <polyline points="20 6 9 17 4 12"/>
          </svg>
        )}
      </div>

      {/* Body */}
      <div className={styles.body}>
        <div className={styles.top}>
          {inlineEditing ? (
            <input
              className={styles.inlineInput}
              value={inlineVal}
              autoFocus
              onChange={e => setInlineVal(e.target.value)}
              onBlur={saveInline}
              onKeyDown={e => {
                if (e.key === 'Enter') saveInline()
                if (e.key === 'Escape') setInlineEditing(false)
              }}
              onClick={e => e.stopPropagation()}
            />
          ) : (
            <span
              className={`${styles.title} ${t.completed ? styles.titleDone : ''}`}
              onDoubleClick={handleDblClick}
              title="Double-click to edit title"
            >
              {t.title}
            </span>
          )}
          {t.pinned && <span className={styles.pinIcon}>📌</span>}
        </div>

        {t.description && <p className={styles.desc}>{t.description}</p>}

        <div className={styles.meta}>
          <span className={`${styles.priority} ${styles[PRIORITY_CLASS[t.priority]]}`}>
            {t.priority}
          </span>

          {t.endDate && (
            <span className={`${styles.dateChip} ${overdue ? styles.dateOverdue : ''}`}>
              📅 {t.endDate}{overdue ? ' ⚠️' : ''}
            </span>
          )}

          {(t.tags || []).map(tag => (
            <span key={tag} className={styles.tag}>{tag}</span>
          ))}

          {t.recurring && t.recurring !== 'none' && (
            <span className={styles.recurChip}>↻ {RECUR_LABEL[t.recurring]}</span>
          )}
        </div>
      </div>

      {/* Actions */}
      <div className={styles.actions}>
        <button
          className={`${styles.actionBtn} ${t.pinned ? styles.actionActive : ''}`}
          onClick={handlePin}
          title={t.pinned ? 'Unpin' : 'Pin'}
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{width:14,height:14}}>
            <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/>
          </svg>
        </button>
        <button className={styles.actionBtn} onClick={handleEdit} title="Edit">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{width:14,height:14}}>
            <path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7"/>
            <path d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z"/>
          </svg>
        </button>
        <button className={`${styles.actionBtn} ${styles.actionDel}`} onClick={handleDelete} title="Delete">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{width:14,height:14}}>
            <polyline points="3 6 5 6 21 6"/>
            <path d="M19 6l-1 14H6L5 6"/>
            <path d="M10 11v6M14 11v6"/>
          </svg>
        </button>
      </div>
    </div>
  )
}
