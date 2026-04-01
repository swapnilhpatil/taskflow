import { useMemo } from 'react'
import { useTodos } from '../../context/TodoContext'
import { useTheme } from '../../context/ThemeContext'
import styles from './Sidebar.module.css'

const NAV_ITEMS = [
  { id: 'todos',     label: 'All Tasks',  icon: 'check-square', badge: 'all' },
  { id: 'today',     label: 'Today',      icon: 'calendar',     badge: 'today' },
  { id: 'overdue',   label: 'Overdue',    icon: 'alert-circle', badge: 'overdue', danger: true },
  { id: 'pinned',    label: 'Pinned',     icon: 'star',         badge: 'pinned' },
]

const TOOL_ITEMS = [
  { id: 'analytics', label: 'Analytics',      icon: 'bar-chart' },
  { id: 'calendar',  label: 'Calendar',       icon: 'calendar-days' },
  { id: 'import',    label: 'Import / Export', icon: 'arrow-down-up' },
]

function NavIcon({ name }) {
  const icons = {
    'check-square': <path d="M9 11l3 3L22 4M21 12v7a2 2 0 01-2 2H5a2 2 0 01-2-2V5a2 2 0 012-2h11"/>,
    'calendar': <><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></>,
    'alert-circle': <><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></>,
    'star': <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/>,
    'bar-chart': <><line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/></>,
    'calendar-days': <><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/><line x1="8" y1="14" x2="8.01" y2="14"/><line x1="12" y1="14" x2="12.01" y2="14"/></>,
    'arrow-down-up': <><path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></>,
    'sun': <><circle cx="12" cy="12" r="5"/><line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/><line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/></>,
    'moon': <path d="M21 12.79A9 9 0 1111.21 3 7 7 0 0021 12.79z"/>,
  }
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{ width: 16, height: 16, flexShrink: 0 }}>
      {icons[name]}
    </svg>
  )
}

export default function Sidebar({ currentView, onViewChange }) {
  const { todos, isOverdue, todayStr } = useTodos()
  const { isDark, toggleTheme } = useTheme()

  const badges = useMemo(() => {
    const t = todayStr()
    return {
      all:     todos.filter(x => !x.completed).length,
      today:   todos.filter(x => !x.completed && (x.startDate === t || x.endDate === t)).length,
      overdue: todos.filter(isOverdue).length,
      pinned:  todos.filter(x => x.pinned && !x.completed).length,
    }
  }, [todos, isOverdue, todayStr])

  return (
    <aside className={styles.sidebar}>
      <div className={styles.logo}>
        <div className={styles.logoText}>Task<span className={styles.logoDot}>flow</span></div>
        <div className={styles.logoSub}>Your productivity hub</div>
      </div>

      <div className={styles.section}>Views</div>
      {NAV_ITEMS.map(item => (
        <button
          key={item.id}
          className={`${styles.navItem} ${currentView === item.id ? styles.active : ''}`}
          onClick={() => onViewChange(item.id)}
        >
          <NavIcon name={item.icon} />
          <span>{item.label}</span>
          {item.badge && badges[item.badge] > 0 && (
            <span className={`${styles.badge} ${item.danger ? styles.badgeDanger : ''}`}>
              {badges[item.badge]}
            </span>
          )}
        </button>
      ))}

      <div className={styles.section}>Tools</div>
      {TOOL_ITEMS.map(item => (
        <button
          key={item.id}
          className={`${styles.navItem} ${currentView === item.id ? styles.active : ''}`}
          onClick={() => onViewChange(item.id)}
        >
          <NavIcon name={item.icon} />
          <span>{item.label}</span>
        </button>
      ))}

      <div className={styles.footer}>
        <button className={styles.themeToggle} onClick={toggleTheme}>
          <NavIcon name={isDark ? 'sun' : 'moon'} />
          <span>{isDark ? 'Light Mode' : 'Dark Mode'}</span>
        </button>
      </div>
    </aside>
  )
}
