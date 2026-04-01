import { useState } from 'react'
import Sidebar from '../Sidebar/Sidebar'
import Topbar from '../Topbar/Topbar'
import TodosView from '../Views/TodosView'
import AnalyticsView from '../Views/AnalyticsView'
import CalendarView from '../Views/CalendarView'
import ImportExportView from '../Views/ImportExportView'
import styles from './Layout.module.css'

export default function Layout() {
  const [view, setView] = useState('todos')

  const renderView = () => {
    if (['todos', 'today', 'overdue', 'pinned'].includes(view)) return <TodosView view={view} />
    if (view === 'analytics') return <AnalyticsView />
    if (view === 'calendar')  return <CalendarView />
    if (view === 'import')    return <ImportExportView />
    return null
  }

  return (
    <div className={styles.app}>
      <Sidebar currentView={view} onViewChange={setView} />
      <div className={styles.main}>
        <Topbar view={view} />
        <main className={styles.content}>
          {renderView()}
        </main>
      </div>
    </div>
  )
}
