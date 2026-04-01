import { createContext, useContext, useState, useCallback, useRef } from 'react'
import styles from './Notification.module.css'

const NotifContext = createContext(null)

let notifId = 0

export function NotificationProvider({ children }) {
  const [notifs, setNotifs] = useState([])
  const timers = useRef({})

  const notify = useCallback((message, type = 'success') => {
    const id = ++notifId
    setNotifs(prev => [...prev, { id, message, type }])
    timers.current[id] = setTimeout(() => {
      setNotifs(prev => prev.filter(n => n.id !== id))
    }, 3000)
  }, [])

  const dismiss = useCallback((id) => {
    clearTimeout(timers.current[id])
    setNotifs(prev => prev.filter(n => n.id !== id))
  }, [])

  const ICONS = { success: '✓', error: '✕', warning: '!' }

  return (
    <NotifContext.Provider value={{ notify }}>
      {children}
      <div className={styles.container}>
        {notifs.map(n => (
          <div key={n.id} className={`${styles.notif} ${styles[n.type]}`} onClick={() => dismiss(n.id)}>
            <span className={styles.icon}>{ICONS[n.type] || 'i'}</span>
            <span>{n.message}</span>
          </div>
        ))}
      </div>
    </NotifContext.Provider>
  )
}

export function useNotify() {
  return useContext(NotifContext).notify
}
