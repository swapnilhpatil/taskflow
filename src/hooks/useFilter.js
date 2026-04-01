import { useState, useMemo } from 'react'
import { useTodos } from '../context/TodoContext'

const PRIORITY_ORDER = { High: 0, Medium: 1, Low: 2 }

export function useFilter(view) {
  const { todos, isOverdue, todayStr } = useTodos()
  const [search, setSearch] = useState('')
  const [priority, setPriority] = useState('all')
  const [status, setStatus] = useState('all')
  const [dateFrom, setDateFrom] = useState('')
  const [dateTo, setDateTo] = useState('')
  const [sort, setSort] = useState('created')

  const filtered = useMemo(() => {
    const t = todayStr()
    let list = [...todos]

    if (view === 'today')   list = list.filter(x => x.startDate === t || x.endDate === t)
    if (view === 'overdue') list = list.filter(isOverdue)
    if (view === 'pinned')  list = list.filter(x => x.pinned)

    if (search) {
      const q = search.toLowerCase()
      list = list.filter(x =>
        (x.title + ' ' + (x.description || '') + ' ' + (x.tags || []).join(' ') + ' ' + (x.notes || '')).toLowerCase().includes(q)
      )
    }
    if (priority !== 'all') list = list.filter(x => x.priority === priority)
    if (status === 'open')  list = list.filter(x => !x.completed)
    if (status === 'done')  list = list.filter(x => x.completed)
    if (dateFrom) list = list.filter(x => !x.endDate || x.endDate >= dateFrom)
    if (dateTo)   list = list.filter(x => !x.endDate || x.endDate <= dateTo)

    if (sort === 'priority') list.sort((a, b) => (PRIORITY_ORDER[a.priority] || 1) - (PRIORITY_ORDER[b.priority] || 1))
    else if (sort === 'start') list.sort((a, b) => (a.startDate || '').localeCompare(b.startDate || ''))
    else if (sort === 'end')   list.sort((a, b) => (a.endDate || '').localeCompare(b.endDate || ''))
    else list.sort((a, b) => b.createdAt - a.createdAt)

    list.sort((a, b) => (b.pinned ? 1 : 0) - (a.pinned ? 1 : 0))
    return list
  }, [todos, view, search, priority, status, dateFrom, dateTo, sort, isOverdue, todayStr])

  const clearFilters = () => {
    setSearch('')
    setPriority('all')
    setStatus('all')
    setDateFrom('')
    setDateTo('')
  }

  return {
    filtered,
    search, setSearch,
    priority, setPriority,
    status, setStatus,
    dateFrom, setDateFrom,
    dateTo, setDateTo,
    sort, setSort,
    clearFilters,
  }
}
