import { createContext, useContext, useState, useCallback } from 'react'

const TodoContext = createContext(null)

const STORAGE_KEY = 'tf-todos-v3'

function genId() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 6)
}

function todayStr() {
  return new Date().toISOString().slice(0, 10)
}

function advanceDate(dateStr, recurring) {
  if (!dateStr) return ''
  const d = new Date(dateStr)
  if (recurring === 'daily')   d.setDate(d.getDate() + 1)
  if (recurring === 'weekly')  d.setDate(d.getDate() + 7)
  if (recurring === 'monthly') d.setMonth(d.getMonth() + 1)
  return d.toISOString().slice(0, 10)
}

function seedTodos() {
  const t = todayStr()
  const past = (d) => { const x = new Date(); x.setDate(x.getDate() - d); return x.toISOString().slice(0, 10) }
  const future = (d) => { const x = new Date(); x.setDate(x.getDate() + d); return x.toISOString().slice(0, 10) }
  return [
    { id: genId(), title: 'Design new landing page', description: 'Create mockups for homepage redesign with hero section, CTAs and testimonials', priority: 'High', completed: false, startDate: t, endDate: future(3), tags: ['design', 'ui', 'urgent'], notes: 'Check Figma for latest brand guidelines', recurring: 'none', pinned: true, createdAt: Date.now() - 5 * 86400000, updatedAt: Date.now() },
    { id: genId(), title: 'Fix authentication bug on Safari', description: 'Users on Safari 17 report intermittent login failures with OAuth tokens', priority: 'High', completed: false, startDate: past(3), endDate: past(1), tags: ['bug', 'frontend'], notes: 'Reproduce on Safari 17.2', recurring: 'none', pinned: false, createdAt: Date.now() - 4 * 86400000, updatedAt: Date.now() },
    { id: genId(), title: 'Write Q1 performance report', description: 'Compile quarterly KPIs, growth metrics, and team highlights', priority: 'High', completed: false, startDate: past(2), endDate: past(1), tags: ['report', 'analytics'], notes: '', recurring: 'none', pinned: false, createdAt: Date.now() - 3 * 86400000, updatedAt: Date.now() },
    { id: genId(), title: 'Update npm dependencies', description: 'Run npm audit and upgrade outdated packages', priority: 'Medium', completed: false, startDate: t, endDate: future(5), tags: ['dev', 'maintenance'], notes: 'Watch for breaking changes', recurring: 'weekly', pinned: false, createdAt: Date.now() - 2 * 86400000, updatedAt: Date.now() },
    { id: genId(), title: 'Team standup prep', description: 'Prepare talking points for morning sync', priority: 'Low', completed: true, startDate: t, endDate: t, tags: ['meeting'], notes: '', recurring: 'daily', pinned: false, createdAt: Date.now() - 86400000, updatedAt: Date.now() },
    { id: genId(), title: 'Code review — PR #142', description: 'Review feature branch for the notification system', priority: 'Medium', completed: true, startDate: past(1), endDate: t, tags: ['dev', 'review'], notes: '', recurring: 'none', pinned: false, createdAt: Date.now() - 86400000, updatedAt: Date.now() },
    { id: genId(), title: 'Setup CI/CD pipeline', description: 'Configure GitHub Actions for automated testing and deployment', priority: 'Medium', completed: false, startDate: future(1), endDate: future(7), tags: ['devops', 'automation'], notes: '', recurring: 'none', pinned: false, createdAt: Date.now(), updatedAt: Date.now() },
    { id: genId(), title: 'User research interviews', description: 'Conduct 5 user interviews for the new onboarding flow redesign', priority: 'Medium', completed: false, startDate: future(2), endDate: future(9), tags: ['research', 'ux'], notes: 'Prepare discussion guide', recurring: 'none', pinned: false, createdAt: Date.now(), updatedAt: Date.now() },
  ]
}

function loadTodos() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) return JSON.parse(raw)
  } catch {}
  const seeded = seedTodos()
  localStorage.setItem(STORAGE_KEY, JSON.stringify(seeded))
  return seeded
}

export function TodoProvider({ children }) {
  const [todos, setTodos] = useState(loadTodos)

  const persist = useCallback((updated) => {
    setTodos(updated)
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated))
  }, [])

  const createTodo = useCallback((data) => {
    const todo = { ...data, id: genId(), createdAt: Date.now(), updatedAt: Date.now() }
    persist(prev => [todo, ...prev])
  }, [persist])

  const updateTodo = useCallback((id, data) => {
    persist(prev => prev.map(t => t.id === id ? { ...t, ...data, updatedAt: Date.now() } : t))
  }, [persist])

  const deleteTodo = useCallback((id) => {
    persist(prev => prev.filter(t => t.id !== id))
  }, [persist])

  const toggleComplete = useCallback((id) => {
    persist(prev => {
      const updated = prev.map(t => {
        if (t.id !== id) return t
        const completed = !t.completed
        const next = { ...t, completed, updatedAt: Date.now() }
        if (completed && t.recurring && t.recurring !== 'none') {
          // Schedule recurrence handled separately
          next._scheduleRecur = true
        }
        return next
      })
      // Create recurrence if needed
      const changed = updated.find(t => t.id === id)
      if (changed?._scheduleRecur) {
        const { _scheduleRecur, ...clean } = changed
        const recurred = {
          ...clean,
          id: genId(),
          completed: false,
          startDate: advanceDate(clean.startDate, clean.recurring),
          endDate: advanceDate(clean.endDate, clean.recurring),
          createdAt: Date.now(),
          updatedAt: Date.now(),
        }
        return [recurred, ...updated.map(t => t.id === id ? { ...t, _scheduleRecur: undefined } : t)]
      }
      return updated
    })
  }, [persist])

  const togglePin = useCallback((id) => {
    persist(prev => prev.map(t => t.id === id ? { ...t, pinned: !t.pinned, updatedAt: Date.now() } : t))
  }, [persist])

  const bulkComplete = useCallback((ids) => {
    persist(prev => prev.map(t => ids.has(t.id) ? { ...t, completed: true, updatedAt: Date.now() } : t))
  }, [persist])

  const bulkDelete = useCallback((ids) => {
    persist(prev => prev.filter(t => !ids.has(t.id)))
  }, [persist])

  const importTodos = useCallback((newTodos) => {
    persist(prev => [...newTodos, ...prev])
  }, [persist])

  return (
    <TodoContext.Provider value={{
      todos,
      createTodo,
      updateTodo,
      deleteTodo,
      toggleComplete,
      togglePin,
      bulkComplete,
      bulkDelete,
      importTodos,
      todayStr,
      isOverdue: (t) => !t.completed && t.endDate && t.endDate < todayStr(),
    }}>
      {children}
    </TodoContext.Provider>
  )
}

export function useTodos() {
  const ctx = useContext(TodoContext)
  if (!ctx) throw new Error('useTodos must be used within TodoProvider')
  return ctx
}
