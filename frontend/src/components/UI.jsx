/**
 * UI.jsx – Shared reusable UI components.
 */
import { AlertCircle, RefreshCw, TrendingUp, TrendingDown, Minus, Download } from 'lucide-react'

// ─── Loading Skeleton ─────────────────────────────────────────────────────────
export function LoadingSkeleton({ height = 120, className = '' }) {
  return (
    <div
      className={`rounded-2xl shimmer ${className}`}
      style={{ height, background: 'var(--bg-secondary)' }}
    />
  )
}

// ─── Full-page loading spinner ────────────────────────────────────────────────
export function LoadingSpinner({ message = 'Loading data...' }) {
  return (
    <div className="flex flex-col items-center justify-center py-20 gap-4">
      <div className="relative w-12 h-12">
        <div
          className="absolute inset-0 rounded-full border-2 border-transparent animate-spin"
          style={{ borderTopColor: 'var(--accent)', borderRightColor: 'var(--accent)' }}
        />
        <div
          className="absolute inset-2 rounded-full border-2 border-transparent animate-spin"
          style={{
            borderTopColor: '#8b5cf6',
            borderRightColor: '#8b5cf6',
            animationDirection: 'reverse',
            animationDuration: '0.6s',
          }}
        />
      </div>
      <p className="text-sm font-medium animate-pulse" style={{ color: 'var(--text-muted)' }}>
        {message}
      </p>
    </div>
  )
}

// ─── Error Banner ─────────────────────────────────────────────────────────────
export function ErrorBanner({ message, onRetry }) {
  return (
    <div
      className="flex items-center gap-3 p-4 rounded-2xl mb-6"
      style={{
        background: 'rgba(239,68,68,0.1)',
        border: '1px solid rgba(239,68,68,0.3)',
      }}
    >
      <AlertCircle size={18} style={{ color: '#ef4444', flexShrink: 0 }} />
      <div className="flex-1">
        <p className="text-sm font-semibold" style={{ color: '#ef4444' }}>Failed to load data</p>
        <p className="text-xs mt-0.5" style={{ color: 'var(--text-secondary)' }}>{message}</p>
      </div>
      {onRetry && (
        <button
          onClick={onRetry}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all"
          style={{
            background: 'rgba(239,68,68,0.15)',
            color: '#ef4444',
            border: '1px solid rgba(239,68,68,0.3)',
          }}
        >
          <RefreshCw size={12} />
          Retry
        </button>
      )}
    </div>
  )
}

// ─── KPI Card ─────────────────────────────────────────────────────────────────
export function KPICard({ title, value, change, icon: Icon, color = '#0ea5e9', format = 'number', delay = 0 }) {
  const isPositive = change > 0
  const isNeutral  = change === 0 || change === undefined

  const formattedValue = () => {
    if (format === 'currency') return `$${Number(value).toLocaleString('en-US', { maximumFractionDigits: 0 })}`
    if (format === 'percent') return `${value}%`
    return Number(value).toLocaleString()
  }

  return (
    <div
      className={`card p-5 animate-fade-up stagger-${delay}`}
      style={{ borderLeft: `3px solid ${color}` }}
    >
      <div className="flex items-start justify-between mb-3">
        <p className="text-xs font-semibold uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>
          {title}
        </p>
        <div
          className="flex items-center justify-center rounded-lg"
          style={{ width: 36, height: 36, background: `${color}18` }}
        >
          <Icon size={18} style={{ color }} />
        </div>
      </div>
      <div className="flex items-end gap-2">
        <span className="text-2xl font-bold" style={{ color: 'var(--text-primary)', fontFamily: 'JetBrains Mono, monospace' }}>
          {formattedValue()}
        </span>
      </div>
      {!isNeutral && (
        <div className="flex items-center gap-1 mt-2">
          {isPositive
            ? <TrendingUp size={12} style={{ color: '#10b981' }} />
            : <TrendingDown size={12} style={{ color: '#ef4444' }} />
          }
          <span className="text-xs font-medium" style={{ color: isPositive ? '#10b981' : '#ef4444' }}>
            {isPositive ? '+' : ''}{change}% vs last month
          </span>
        </div>
      )}
    </div>
  )
}

// ─── Page Header ─────────────────────────────────────────────────────────────
export function PageHeader({ title, subtitle, action }) {
  return (
    <div className="flex items-center justify-between mb-8 animate-fade-up">
      <div>
        <h1 className="text-2xl font-bold" style={{ color: 'var(--text-primary)' }}>{title}</h1>
        {subtitle && (
          <p className="text-sm mt-1" style={{ color: 'var(--text-muted)' }}>{subtitle}</p>
        )}
      </div>
      {action}
    </div>
  )
}

// ─── Section Card ─────────────────────────────────────────────────────────────
export function SectionCard({ title, subtitle, children, className = '', action }) {
  return (
    <div className={`card p-6 animate-fade-up ${className}`}>
      <div className="flex items-center justify-between mb-5">
        <div>
          <h3 className="text-sm font-bold" style={{ color: 'var(--text-primary)' }}>{title}</h3>
          {subtitle && <p className="text-xs mt-0.5" style={{ color: 'var(--text-muted)' }}>{subtitle}</p>}
        </div>
        {action}
      </div>
      {children}
    </div>
  )
}

// ─── Filter Bar ───────────────────────────────────────────────────────────────
export function FilterBar({ months = [], regions = [], filters, setFilters }) {
  return (
    <div className="flex flex-wrap gap-3 mb-6 animate-fade-up p-4 rounded-2xl" style={{ background: 'var(--bg-secondary)', border: '1px solid var(--border)' }}>
      <div>
        <label className="label">Month</label>
        <select
          className="input-field"
          style={{ width: 160 }}
          value={filters.month || ''}
          onChange={(e) => setFilters((f) => ({ ...f, month: e.target.value || undefined }))}
        >
          <option value="">All Months</option>
          {months.map((m) => <option key={m} value={m}>{m}</option>)}
        </select>
      </div>
      <div>
        <label className="label">Region</label>
        <select
          className="input-field"
          style={{ width: 160 }}
          value={filters.region || ''}
          onChange={(e) => setFilters((f) => ({ ...f, region: e.target.value || undefined }))}
        >
          <option value="">All Regions</option>
          {regions.map((r) => <option key={r} value={r}>{r}</option>)}
        </select>
      </div>
      {(filters.month || filters.region) && (
        <div className="flex items-end">
          <button
            className="btn-secondary text-xs"
            onClick={() => setFilters({})}
          >
            Clear filters
          </button>
        </div>
      )}
    </div>
  )
}

// ─── Download Report Button ───────────────────────────────────────────────────
export function DownloadButton({ data, filename = 'report.json', label = 'Download Report' }) {
  const handleDownload = () => {
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
    const url  = URL.createObjectURL(blob)
    const a    = document.createElement('a')
    a.href = url
    a.download = filename
    a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <button className="btn-primary text-sm" onClick={handleDownload}>
      <Download size={14} />
      {label}
    </button>
  )
}

// ─── Stat Badge ───────────────────────────────────────────────────────────────
export function StatBadge({ value, label, color = '#0ea5e9' }) {
  return (
    <div className="flex flex-col items-center gap-1 p-3 rounded-xl" style={{ background: `${color}10`, border: `1px solid ${color}30` }}>
      <span className="text-lg font-bold" style={{ color, fontFamily: 'JetBrains Mono' }}>{value}</span>
      <span className="text-xs" style={{ color: 'var(--text-muted)' }}>{label}</span>
    </div>
  )
}

// ─── Model Selector Dropdown ──────────────────────────────────────────────────
export function ModelSelector({ value, onChange }) {
  const models = [
    { id: 'kmeans',  label: 'KMeans Clustering' },
    { id: 'rf',      label: 'Random Forest' },
    { id: 'arima',   label: 'ARIMA Forecast' },
    { id: 'rfm',     label: 'RFM Analysis' },
  ]
  return (
    <div className="flex items-center gap-2">
      <label className="text-xs font-semibold uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>
        ML Model:
      </label>
      <select
        className="input-field"
        style={{ width: 180 }}
        value={value}
        onChange={(e) => onChange(e.target.value)}
      >
        {models.map((m) => (
          <option key={m.id} value={m.id}>{m.label}</option>
        ))}
      </select>
    </div>
  )
}
