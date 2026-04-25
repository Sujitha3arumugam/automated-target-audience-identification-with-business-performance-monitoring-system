/**
 * App.jsx – Root component
 * Sets up routing, dark mode state, and global layout.
 */
import { useState, useEffect, createContext, useContext } from 'react'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import Sidebar from './components/Sidebar'
import Dashboard from './pages/Dashboard'
import ClustersPage from './pages/ClustersPage'
import ForecastPage from './pages/ForecastPage'
import RFMPage from './pages/RFMPage'
import PredictPage from './pages/PredictPage'

// ─── Theme Context ────────────────────────────────────────────────────────────
export const ThemeContext = createContext({ dark: false, toggle: () => {} })
export const useTheme = () => useContext(ThemeContext)

export default function App() {
  const [dark, setDark] = useState(() => {
    return localStorage.getItem('theme') === 'dark' ||
      window.matchMedia('(prefers-color-scheme: dark)').matches
  })
  const [sidebarOpen, setSidebarOpen] = useState(true)

  useEffect(() => {
    document.documentElement.classList.toggle('dark', dark)
    localStorage.setItem('theme', dark ? 'dark' : 'light')
  }, [dark])

  return (
    <ThemeContext.Provider value={{ dark, toggle: () => setDark((d) => !d) }}>
      <BrowserRouter>
        <div className="flex h-screen overflow-hidden" style={{ background: 'var(--bg-primary)' }}>
          <Sidebar open={sidebarOpen} setOpen={setSidebarOpen} />

          {/* Main content area */}
          <main
            className="flex-1 overflow-y-auto transition-all duration-300"
            style={{ background: 'var(--bg-primary)' }}
          >
            <Routes>
              <Route path="/" element={<Navigate to="/dashboard" replace />} />
              <Route path="/dashboard" element={<Dashboard />} />
              <Route path="/clusters" element={<ClustersPage />} />
              <Route path="/forecast" element={<ForecastPage />} />
              <Route path="/rfm" element={<RFMPage />} />
              <Route path="/predict" element={<PredictPage />} />
            </Routes>
          </main>
        </div>
      </BrowserRouter>
    </ThemeContext.Provider>
  )
}
