/**
 * Sidebar.jsx – Navigation sidebar with dark mode toggle and route links.
 */
import { NavLink, useLocation } from 'react-router-dom'
import { useTheme } from '../App'
import {
  LayoutDashboard, GitBranch, TrendingUp, Users,
  Brain, Sun, Moon, ChevronLeft, ChevronRight, Activity, Zap
} from 'lucide-react'

const NAV = [
  { to: '/dashboard',  icon: LayoutDashboard, label: 'Dashboard',   badge: null },
  { to: '/clusters',   icon: GitBranch,       label: 'Clustering',  badge: 'KMeans' },
  { to: '/forecast',   icon: TrendingUp,      label: 'Forecast',    badge: 'ARIMA' },
  { to: '/rfm',        icon: Users,           label: 'RFM Analysis',badge: 'RFM' },
  { to: '/predict',    icon: Brain,           label: 'AI Predict',  badge: 'RF' },
]

export default function Sidebar({ open, setOpen }) {
  const { dark, toggle } = useTheme()

  return (
    <aside
      className="flex flex-col transition-all duration-300 relative z-20 flex-shrink-0"
      style={{
        width: open ? 240 : 72,
        background: 'var(--bg-sidebar)',
        borderRight: '1px solid rgba(255,255,255,0.06)',
      }}
    >
      {/* Logo */}
      <div className="flex items-center gap-3 p-4 mb-2" style={{ minHeight: 64 }}>
        <div
          className="flex-shrink-0 flex items-center justify-center rounded-xl"
          style={{
            width: 40, height: 40,
            background: 'linear-gradient(135deg, #0ea5e9, #8b5cf6)',
          }}
        >
          <Zap size={20} color="white" />
        </div>
        {open && (
          <div className="overflow-hidden">
            <div className="font-bold text-sm leading-tight" style={{ color: '#f1f5f9' }}>
              AnalyticsAI
            </div>
            <div className="text-xs" style={{ color: '#475569' }}>ML Platform</div>
          </div>
        )}
      </div>

      {/* Nav Items */}
      <nav className="flex-1 px-2 space-y-1">
        {NAV.map(({ to, icon: Icon, label, badge }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-200 group relative ${
                isActive
                  ? 'text-white'
                  : 'text-slate-400 hover:text-white hover:bg-white/5'
              }`
            }
            style={({ isActive }) =>
              isActive
                ? {
                    background: 'linear-gradient(135deg, rgba(14,165,233,0.2), rgba(139,92,246,0.2))',
                    border: '1px solid rgba(14,165,233,0.3)',
                  }
                : { border: '1px solid transparent' }
            }
          >
            <Icon size={18} className="flex-shrink-0" />
            {open && (
              <>
                <span className="text-sm font-medium flex-1">{label}</span>
                {badge && (
                  <span
                    className="text-xs px-1.5 py-0.5 rounded font-mono"
                    style={{
                      background: 'rgba(14,165,233,0.15)',
                      color: '#38bdf8',
                      fontSize: 10,
                    }}
                  >
                    {badge}
                  </span>
                )}
              </>
            )}
            {/* Tooltip when collapsed */}
            {!open && (
              <div
                className="absolute left-full ml-3 px-2 py-1 rounded-lg text-sm font-medium pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap z-50"
                style={{ background: '#1e293b', color: '#f1f5f9', border: '1px solid #334155' }}
              >
                {label}
              </div>
            )}
          </NavLink>
        ))}
      </nav>

      {/* Bottom Controls */}
      <div className="p-3 space-y-2" style={{ borderTop: '1px solid rgba(255,255,255,0.06)' }}>
        {/* Health indicator */}
        {open && (
          <div
            className="flex items-center gap-2 px-3 py-2 rounded-xl"
            style={{ background: 'rgba(16,185,129,0.1)', border: '1px solid rgba(16,185,129,0.2)' }}
          >
            <Activity size={14} style={{ color: '#10b981' }} />
            <span className="text-xs font-medium" style={{ color: '#10b981' }}>System Online</span>
          </div>
        )}

        {/* Dark mode toggle */}
        <button
          onClick={toggle}
          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-200 text-slate-400 hover:text-white hover:bg-white/5"
        >
          {dark ? <Sun size={18} /> : <Moon size={18} />}
          {open && <span className="text-sm font-medium">{dark ? 'Light Mode' : 'Dark Mode'}</span>}
        </button>

        {/* Collapse toggle */}
        <button
          onClick={() => setOpen((o) => !o)}
          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-200 text-slate-400 hover:text-white hover:bg-white/5"
        >
          {open ? <ChevronLeft size={18} /> : <ChevronRight size={18} />}
          {open && <span className="text-sm font-medium">Collapse</span>}
        </button>
      </div>
    </aside>
  )
}
