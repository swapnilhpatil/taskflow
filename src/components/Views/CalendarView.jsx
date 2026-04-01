import { useState } from 'react'
import { useTodos } from '../../context/TodoContext'
import TodoModal from '../TodoModal/TodoModal'
import styles from './CalendarView.module.css'

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']

export default function CalendarView() {
  const { todos, isOverdue, todayStr } = useTodos()
  const today = new Date()
  const [year, setYear]   = useState(today.getFullYear())
  const [month, setMonth] = useState(today.getMonth())
  const [editId, setEditId] = useState(null)

  const navigate = (dir) => {
    if (dir === 0) { setYear(today.getFullYear()); setMonth(today.getMonth()); return }
    let m = month + dir, y = year
    if (m > 11) { m = 0; y++ }
    if (m < 0)  { m = 11; y-- }
    setMonth(m); setYear(y)
  }

  const monthName = new Date(year, month).toLocaleString('default', { month: 'long' })
  const firstDay  = new Date(year, month, 1).getDay()
  const daysInMonth = new Date(year, month + 1, 0).getDate()
  const prevMonthDays = new Date(year, month, 0).getDate()
  const tStr = todayStr()

  const getTodayTasks = (dateStr) =>
    todos.filter(t => t.endDate === dateStr || t.startDate === dateStr)

  const totalCells = firstDay + daysInMonth
  const trailingDays = totalCells <= 35 ? 35 - totalCells : 42 - totalCells

  return (
    <div>
      <div className={styles.header}>
        <div>
          <h1 className={styles.title}>Calendar</h1>
          <p className={styles.sub}>{monthName} {year}</p>
        </div>
        <div className={styles.navBtns}>
          <button className={styles.navBtn} onClick={() => navigate(-1)}>◀ Prev</button>
          <button className={styles.navBtn} onClick={() => navigate(0)}>Today</button>
          <button className={styles.navBtn} onClick={() => navigate(1)}>Next ▶</button>
        </div>
      </div>

      {/* Weekday headers */}
      <div className={styles.weekdays}>
        {WEEKDAYS.map(d => <div key={d} className={styles.weekday}>{d}</div>)}
      </div>

      {/* Calendar Grid */}
      <div className={styles.grid}>
        {/* Previous month trailing days */}
        {Array.from({ length: firstDay }, (_, i) => (
          <div key={`prev-${i}`} className={`${styles.cell} ${styles.otherMonth}`}>
            <div className={styles.dayNum}>{prevMonthDays - firstDay + 1 + i}</div>
          </div>
        ))}

        {/* Current month days */}
        {Array.from({ length: daysInMonth }, (_, i) => {
          const d = i + 1
          const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`
          const dayTasks = getTodayTasks(dateStr)
          const isToday = dateStr === tStr

          return (
            <div key={d} className={`${styles.cell} ${isToday ? styles.today : ''}`}>
              <div className={`${styles.dayNum} ${isToday ? styles.todayNum : ''}`}>{d}</div>
              {dayTasks.slice(0, 3).map(t => {
                const cls = t.completed ? styles.evDone : isOverdue(t) ? styles.evOver : styles.evOpen
                return (
                  <div
                    key={t.id}
                    className={`${styles.event} ${cls}`}
                    title={t.title}
                    onClick={() => setEditId(t.id)}
                  >
                    {t.title}
                  </div>
                )
              })}
              {dayTasks.length > 3 && (
                <div className={styles.more}>+{dayTasks.length - 3} more</div>
              )}
            </div>
          )
        })}

        {/* Next month leading days */}
        {Array.from({ length: trailingDays }, (_, i) => (
          <div key={`next-${i}`} className={`${styles.cell} ${styles.otherMonth}`}>
            <div className={styles.dayNum}>{i + 1}</div>
          </div>
        ))}
      </div>

      {/* Legend */}
      <div className={styles.legend}>
        <span className={`${styles.legendItem} ${styles.evOpen}`}>■ Open</span>
        <span className={`${styles.legendItem} ${styles.evDone}`}>■ Completed</span>
        <span className={`${styles.legendItem} ${styles.evOver}`}>■ Overdue</span>
      </div>

      {editId && <TodoModal todoId={editId} onClose={() => setEditId(null)} />}
    </div>
  )
}
