import { useState, useEffect, useCallback } from 'react'
import { useTodos } from '../../context/TodoContext'
import { useNotify } from '../../context/NotificationContext'
import styles from './TodoModal.module.css'

const DEFAULT_FORM = {
  title: '', description: '', priority: 'Low', completed: false,
  startDate: '', endDate: '', tags: [], notes: '', recurring: 'none', pinned: false,
}

export default function TodoModal({ todoId, onClose }) {
  const { todos, createTodo, updateTodo } = useTodos()
  const notify = useNotify()
  const existing = todoId ? todos.find(t => t.id === todoId) : null
  const isEdit = !!existing

  const [form, setForm] = useState(() => existing ? {
    title: existing.title || '',
    description: existing.description || '',
    priority: existing.priority || 'Low',
    completed: existing.completed || false,
    startDate: existing.startDate || '',
    endDate: existing.endDate || '',
    tags: [...(existing.tags || [])],
    notes: existing.notes || '',
    recurring: existing.recurring || 'none',
    pinned: existing.pinned || false,
  } : { ...DEFAULT_FORM, tags: [] })

  const [tagInput, setTagInput] = useState('')
  const [errors, setErrors] = useState({})

  // Close on Escape
  useEffect(() => {
    const handler = (e) => { if (e.key === 'Escape') onClose() }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [onClose])

  // Prevent body scroll
  useEffect(() => {
    document.body.style.overflow = 'hidden'
    return () => { document.body.style.overflow = '' }
  }, [])

  const set = (key, val) => {
    setForm(prev => ({ ...prev, [key]: val }))
    if (errors[key]) setErrors(prev => ({ ...prev, [key]: '' }))
  }

  const addTag = () => {
    const v = tagInput.trim()
    if (v && !form.tags.includes(v)) {
      set('tags', [...form.tags, v])
      setTagInput('')
    }
  }

  const removeTag = (tag) => set('tags', form.tags.filter(t => t !== tag))

  const validate = () => {
    const errs = {}
    if (!form.title.trim()) errs.title = 'Title is required'
    if (form.startDate && form.endDate && form.endDate < form.startDate) {
      errs.endDate = 'End date must be after start date'
    }
    setErrors(errs)
    return Object.keys(errs).length === 0
  }

  const handleSubmit = () => {
    if (!validate()) return
    const data = { ...form, title: form.title.trim(), description: form.description.trim(), notes: form.notes.trim() }
    if (isEdit) {
      updateTodo(todoId, data)
      notify('Task updated ✓', 'success')
    } else {
      createTodo(data)
      notify('Task created! ✓', 'success')
    }
    onClose()
  }

  return (
    <div className={styles.overlay} onClick={(e) => { if (e.target === e.currentTarget) onClose() }}>
      <div className={styles.modal} role="dialog" aria-modal="true">
        {/* Header */}
        <div className={styles.header}>
          <h2 className={styles.title}>{isEdit ? 'Edit Task' : 'New Task'}</h2>
          <button className={styles.closeBtn} onClick={onClose} aria-label="Close">✕</button>
        </div>

        {/* Body */}
        <div className={styles.body}>
          {/* Title */}
          <div className={styles.formGroup}>
            <label className={styles.label}>
              Title <span className={styles.required}>*</span>
            </label>
            <input
              className={`${styles.input} ${errors.title ? styles.inputError : ''}`}
              placeholder="What needs to be done?"
              value={form.title}
              onChange={e => set('title', e.target.value)}
              autoFocus
            />
            {errors.title && <span className={styles.errMsg}>{errors.title}</span>}
          </div>

          {/* Description */}
          <div className={styles.formGroup}>
            <label className={styles.label}>Description</label>
            <textarea
              className={styles.input}
              placeholder="Add details, context..."
              rows={3}
              value={form.description}
              onChange={e => set('description', e.target.value)}
            />
          </div>

          {/* Priority + Status row */}
          <div className={styles.row}>
            <div className={styles.formGroup}>
              <label className={styles.label}>Priority</label>
              <select className={styles.input} value={form.priority} onChange={e => set('priority', e.target.value)}>
                <option value="Low">🔵 Low</option>
                <option value="Medium">🟡 Medium</option>
                <option value="High">🔴 High</option>
              </select>
            </div>
            <div className={styles.formGroup}>
              <label className={styles.label}>Status</label>
              <select className={styles.input} value={form.completed ? 'done' : 'open'} onChange={e => set('completed', e.target.value === 'done')}>
                <option value="open">📋 Open</option>
                <option value="done">✅ Completed</option>
              </select>
            </div>
          </div>

          {/* Dates row */}
          <div className={styles.row}>
            <div className={styles.formGroup}>
              <label className={styles.label}>Start Date</label>
              <input
                type="date"
                className={styles.input}
                value={form.startDate}
                onChange={e => set('startDate', e.target.value)}
              />
            </div>
            <div className={styles.formGroup}>
              <label className={styles.label}>Due Date</label>
              <input
                type="date"
                className={`${styles.input} ${errors.endDate ? styles.inputError : ''}`}
                value={form.endDate}
                onChange={e => set('endDate', e.target.value)}
              />
              {errors.endDate && <span className={styles.errMsg}>{errors.endDate}</span>}
            </div>
          </div>

          {/* Tags */}
          <div className={styles.formGroup}>
            <label className={styles.label}>Tags / Labels</label>
            <div className={styles.tagRow}>
              <input
                className={styles.input}
                placeholder="Type tag and press Enter or click Add"
                value={tagInput}
                onChange={e => setTagInput(e.target.value)}
                onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); addTag() } }}
                style={{ flex: 1 }}
              />
              <button className={styles.addTagBtn} onClick={addTag} type="button">+ Add</button>
            </div>
            {form.tags.length > 0 && (
              <div className={styles.tagsWrap}>
                {form.tags.map(tag => (
                  <button key={tag} className={styles.tagChip} onClick={() => removeTag(tag)} type="button">
                    {tag} ×
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Recurring + Pinned row */}
          <div className={styles.row}>
            <div className={styles.formGroup}>
              <label className={styles.label}>Recurring</label>
              <select className={styles.input} value={form.recurring} onChange={e => set('recurring', e.target.value)}>
                <option value="none">None</option>
                <option value="daily">Daily</option>
                <option value="weekly">Weekly</option>
                <option value="monthly">Monthly</option>
              </select>
            </div>
            <div className={styles.formGroup}>
              <label className={styles.label}>Pin to Top</label>
              <select className={styles.input} value={form.pinned ? '1' : '0'} onChange={e => set('pinned', e.target.value === '1')}>
                <option value="0">No</option>
                <option value="1">📌 Yes — Pin to top</option>
              </select>
            </div>
          </div>

          {/* Notes */}
          <div className={styles.formGroup}>
            <label className={styles.label}>Notes</label>
            <textarea
              className={styles.input}
              placeholder="Additional notes or context..."
              rows={2}
              value={form.notes}
              onChange={e => set('notes', e.target.value)}
            />
          </div>
        </div>

        {/* Footer */}
        <div className={styles.footer}>
          <button className={`${styles.btn} ${styles.btnGhost}`} onClick={onClose}>Cancel</button>
          <button className={`${styles.btn} ${styles.btnPrimary}`} onClick={handleSubmit}>
            {isEdit ? 'Save Changes' : 'Create Task'}
          </button>
        </div>
      </div>
    </div>
  )
}
