import { useEffect } from 'react'
import { TodoProvider } from './context/TodoContext'
import { ThemeProvider, useTheme } from './context/ThemeContext'
import { NotificationProvider } from './context/NotificationContext'
import Layout from './components/Layout/Layout'
import './styles/globals.css'

function AppInner() {
  const { isDark } = useTheme()
  useEffect(() => {
    document.documentElement.className = isDark ? '' : 'light'
  }, [isDark])
  return <Layout />
}

export default function App() {
  return (
    <ThemeProvider>
      <NotificationProvider>
        <TodoProvider>
          <AppInner />
        </TodoProvider>
      </NotificationProvider>
    </ThemeProvider>
  )
}
