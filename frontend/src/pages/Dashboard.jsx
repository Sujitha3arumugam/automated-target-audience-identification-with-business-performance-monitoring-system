/**
 * Dashboard.jsx – Main analytics overview page
 * KPI cards, monthly sales, segment revenue, region distribution, feature importance.
 * Uses requestAnimationFrame for smooth count-up animations on KPI values.
 */
import { useState, useEffect, useRef } from 'react'
import { fetchDashboard } from '../utils/api'
import { useApi } from '../hooks/useApi'
import { DollarSign, Users, ShoppingCart, Activity, BarChart2, TrendingUp, TrendingDown } from 'lucide-react'
import {
  PageHeader, SectionCard, FilterBar,
  LoadingSpinner, ErrorBanner, DownloadButton, ModelSelector
} from '../components/UI'
import {
  SalesLineChart, RevenueBarChart, RegionBarChart, FeatureImportanceChart
} from '../components/Charts'

// ─── Animated count-up hook ───────────────────────────────────────────────────
function useCountUp(target, duration = 1000) {
  const [value, setValue] = useState(0)
  const rafRef = useRef(null)
  const prevTarget = useRef(null)

  useEffect(() => {
    if (target === undefined || target === null) return
    if (prevTarget.current === target) return
    prevTarget.current = target

    cancelAnimationFrame(rafRef.current)
    const startTime = performance.now()
    const startVal  = 0

    const tick = (now) => {
      const t = Math.min((now - startTime) / duration, 1)
      const ease = 1 - Math.pow(1 - t, 3) // ease-out cubic
      setValue(startVal + (target - startVal) * ease)
      if (t < 1) rafRef.current = requestAnimationFrame(tick)
    }
    rafRef.current = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(rafRef.current)
  }, [target, duration])

  return value
}

// ─── Animated KPI Card ────────────────────────────────────────────────────────
function AnimatedKPICard({ title, value, change, icon: Icon, color, format, index }) {
  const animated = useCountUp(parseFloat(value) || 0, 900 + index * 80)

  const fmt = (v) => {
    if (format === 'currency') return `$${Math.round(v).toLocaleString('en-US')}`
    if (format === 'percent')  return `${v.toFixed(1)}%`
    return v.toFixed(1)
  }

  const isPositive = change > 0
  const hasChange  = change !== undefined && change !== 0

  return (
    <div
      className="card p-5"
      style={{
        borderLeft: `3px solid ${color}`,
        animation: `fadeUp 0.45s ease-out ${index * 0.065}s both`,
      }}
    >
      <div className="flex items-start justify-between mb-3">
        <p className="text-xs font-semibold uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>
          {title}
        </p>
        <div className="flex items-center justify-center rounded-lg"
          style={{ width: 36, height: 36, background: `${color}18` }}>
          <Icon size={18} style={{ color }} />
        </div>
      </div>

      <div className="text-2xl font-bold leading-none"
        style={{ color: 'var(--text-primary)', fontFamily: 'JetBrains Mono, monospace' }}>
        {fmt(animated)}
      </div>

      {hasChange && (
        <div className="flex items-center gap-1 mt-2">
          {isPositive
            ? <TrendingUp  size={12} style={{ color: '#10b981' }} />
            : <TrendingDown size={12} style={{ color: '#ef4444' }} />}
          <span className="text-xs font-medium"
            style={{ color: isPositive ? '#10b981' : '#ef4444' }}>
            {isPositive ? '+' : ''}{change}% vs last month
          </span>
        </div>
      )}
    </div>
  )
}

// ─── Health Banner ────────────────────────────────────────────────────────────
function ModelStatusBanner({ accuracy }) {
  return (
    <div
      className="flex flex-wrap items-center gap-x-4 gap-y-2 px-4 py-3 rounded-2xl mb-6 text-xs font-medium"
      style={{
        background: 'linear-gradient(135deg, rgba(14,165,233,0.07), rgba(139,92,246,0.07))',
        border: '1px solid rgba(14,165,233,0.18)',
        animation: 'fadeUp 0.35s ease-out both',
      }}
    >
      <div className="flex items-center gap-2">
        <span className="w-2 h-2 rounded-full bg-emerald-400 inline-block" style={{ animation: 'pulse 2s infinite' }} />
        <span style={{ color: 'var(--text-secondary)' }}>All ML models active</span>
      </div>
      {[
        { label: 'KMeans', color: '#0ea5e9' },
        { label: `Random Forest ${accuracy}%`, color: '#8b5cf6' },
        { label: 'ARIMA', color: '#10b981' },
        { label: 'RFM', color: '#f59e0b' },
        { label: 'Rec Engine', color: '#ec4899' },
      ].map((m) => (
        <span key={m.label}
          className="px-2.5 py-1 rounded-lg"
          style={{ background: `${m.color}15`, color: m.color, border: `1px solid ${m.color}30` }}>
          {m.label}
        </span>
      ))}
    </div>
  )
}

// ─── Dashboard Page ───────────────────────────────────────────────────────────
export default function Dashboard() {
  const [filters, setFilters]         = useState({})
  const [activeModel, setActiveModel] = useState('kmeans')

  const { data, loading, error, refetch } = useApi(fetchDashboard, filters)

  if (loading) return (
    <div className="p-8">
      <LoadingSpinner message="Loading dashboard · fitting ML models on dataset..." />
    </div>
  )
  if (error) return (
    <div className="p-8">
      <ErrorBanner message={error} onRetry={refetch} />
    </div>
  )

  const {
    kpis,
    monthly_sales       = [],
    segment_revenue     = [],
    region_distribution = [],
    feature_importance  = [],
    available_months    = [],
    available_regions   = [],
  } = data

  const kpiDefs = [
    {
      title: 'Total Revenue', value: kpis.total_revenue, format: 'currency',
      icon: DollarSign, color: '#0ea5e9', change: kpis.mom_revenue_change,
    },
    {
      title: 'Total Customers', value: kpis.total_customers, format: 'number',
      icon: Users, color: '#10b981',
    },
    {
      title: 'Avg Order Value', value: kpis.avg_order_value, format: 'currency',
      icon: ShoppingCart, color: '#8b5cf6',
    },
    {
      title: 'Avg Frequency', value: kpis.avg_frequency, format: 'number',
      icon: Activity, color: '#f59e0b',
    },
    {
      title: 'MoM Revenue Δ', value: Math.abs(kpis.mom_revenue_change || 0), format: 'percent',
      icon: kpis.mom_revenue_change >= 0 ? TrendingUp : TrendingDown,
      color: kpis.mom_revenue_change >= 0 ? '#10b981' : '#ef4444',
      change: kpis.mom_revenue_change,
    },
    {
      title: 'RF Accuracy', value: kpis.rf_model_accuracy, format: 'percent',
      icon: BarChart2, color: '#ec4899',
    },
  ]

  return (
    <div className="p-8">
      {/* Header */}
      <PageHeader
        title="Business Analytics"
        subtitle="Real-time performance monitoring powered by machine learning"
        action={
          <div className="flex items-center gap-3 flex-wrap">
            <ModelSelector value={activeModel} onChange={setActiveModel} />
            <DownloadButton data={data} filename="dashboard-report.json" />
          </div>
        }
      />

      {/* Model Status */}
      <ModelStatusBanner accuracy={kpis.rf_model_accuracy} />

      {/* Filters */}
      <FilterBar
        months={available_months}
        regions={available_regions}
        filters={filters}
        setFilters={setFilters}
      />

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4 mb-6">
        {kpiDefs.map((k, i) => (
          <AnimatedKPICard key={k.title} {...k} index={i} />
        ))}
      </div>

      {/* Row 1 */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-4 mb-4">
        <div className="xl:col-span-2">
          <SectionCard
            title="Monthly Sales Trend"
            subtitle="Aggregated purchase amounts over time"
          >
            <SalesLineChart data={monthly_sales} />
          </SectionCard>
        </div>
        <SectionCard
          title="Revenue by Segment"
          subtitle="KMeans cluster performance"
        >
          <RevenueBarChart data={segment_revenue} />
        </SectionCard>
      </div>

      {/* Row 2 */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-4 mb-4">
        <SectionCard
          title="Customers by Region"
          subtitle="Geographic breakdown"
        >
          <RegionBarChart data={region_distribution} />
        </SectionCard>
        <SectionCard
          title="RF Feature Importance"
          subtitle="Which inputs drive segment predictions"
        >
          <FeatureImportanceChart data={feature_importance} />
        </SectionCard>
      </div>

      {/* ML Model Info Strip */}
      <div
        className="grid grid-cols-2 md:grid-cols-4 gap-3"
        style={{ animation: 'fadeUp 0.5s 0.35s ease-out both' }}
      >
        {[
          { label: 'KMeans Clusters',  value: '4',     color: '#0ea5e9', desc: 'customer segments' },
          { label: 'RF Estimators',    value: '100',   color: '#8b5cf6', desc: 'decision trees' },
          { label: 'ARIMA Order',      value: '1,1,1', color: '#10b981', desc: 'p, d, q params' },
          { label: 'RFM Quintiles',    value: '1–5',   color: '#f59e0b', desc: 'scoring scale' },
        ].map((m) => (
          <div key={m.label} className="card px-4 py-3 flex items-center gap-3">
            <div className="rounded-lg flex items-center justify-center font-bold font-mono text-xs flex-shrink-0"
              style={{ width: 42, height: 42, background: `${m.color}14`, color: m.color }}>
              {m.value}
            </div>
            <div>
              <p className="text-xs font-bold" style={{ color: 'var(--text-primary)' }}>{m.label}</p>
              <p className="text-xs" style={{ color: 'var(--text-muted)' }}>{m.desc}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
