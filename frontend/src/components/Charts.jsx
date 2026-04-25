/**
 * Charts.jsx – All Recharts chart components used across pages.
 * Includes: SalesLineChart, SegmentPieChart, RevenueBarChart,
 *           ForecastChart, ScatterPlot, FeatureImportanceBar
 */
import {
  LineChart, Line, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
  ScatterChart, Scatter, ReferenceLine, Area, AreaChart, ComposedChart,
} from 'recharts'
import { useTheme } from '../App'

// ─── Color palette ─────────────────────────────────────────────────────────────
export const COLORS = ['#0ea5e9', '#8b5cf6', '#10b981', '#f59e0b', '#ef4444', '#ec4899']
export const SEGMENT_COLORS = {
  'Budget Buyers':     '#f59e0b',
  'Regular Shoppers':  '#10b981',
  'High Potential':    '#8b5cf6',
  'Premium Customers': '#0ea5e9',
  'Champions':         '#0ea5e9',
  'Loyal Customers':   '#10b981',
  'Potential Loyalists':'#8b5cf6',
  'At Risk':           '#f59e0b',
  'Lost':              '#ef4444',
}

// ─── Shared tooltip style ─────────────────────────────────────────────────────
function CustomTooltipBox({ active, payload, label, formatter }) {
  if (!active || !payload?.length) return null
  return (
    <div
      className="px-3 py-2 rounded-xl text-sm shadow-xl"
      style={{
        background: 'var(--bg-card)',
        border: '1px solid var(--border)',
        color: 'var(--text-primary)',
        fontFamily: 'Space Grotesk, sans-serif',
      }}
    >
      {label && <div className="font-semibold mb-1" style={{ color: 'var(--text-secondary)' }}>{label}</div>}
      {payload.map((p, i) => (
        <div key={i} className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full inline-block" style={{ background: p.color }} />
          <span style={{ color: 'var(--text-secondary)' }}>{p.name}:</span>
          <span className="font-semibold">
            {formatter ? formatter(p.value, p.name) : p.value}
          </span>
        </div>
      ))}
    </div>
  )
}

const moneyFmt = (v) => `$${Number(v).toLocaleString('en-US', { maximumFractionDigits: 0 })}`
const numFmt   = (v) => Number(v).toLocaleString()

// ─── 1. Monthly Sales Line Chart ──────────────────────────────────────────────
export function SalesLineChart({ data = [] }) {
  return (
    <ResponsiveContainer width="100%" height={260}>
      <AreaChart data={data} margin={{ top: 10, right: 16, left: 0, bottom: 0 }}>
        <defs>
          <linearGradient id="salesGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%"  stopColor="#0ea5e9" stopOpacity={0.3} />
            <stop offset="95%" stopColor="#0ea5e9" stopOpacity={0} />
          </linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
        <XAxis dataKey="month" tick={{ fontSize: 11, fill: 'var(--text-muted)', fontFamily: 'Space Grotesk' }} tickLine={false} axisLine={false} />
        <YAxis tickFormatter={(v) => `$${(v/1000).toFixed(0)}k`} tick={{ fontSize: 11, fill: 'var(--text-muted)', fontFamily: 'Space Grotesk' }} tickLine={false} axisLine={false} />
        <Tooltip content={<CustomTooltipBox formatter={moneyFmt} />} />
        <Area type="monotone" dataKey="sales" stroke="#0ea5e9" strokeWidth={2.5} fill="url(#salesGrad)" dot={{ fill: '#0ea5e9', r: 3, strokeWidth: 0 }} activeDot={{ r: 5, strokeWidth: 0 }} name="Sales" />
      </AreaChart>
    </ResponsiveContainer>
  )
}

// ─── 2. Customer Segment Pie Chart ────────────────────────────────────────────
export function SegmentPieChart({ data = [] }) {
  const renderLabel = ({ name, percent }) =>
    percent > 0.05 ? `${(percent * 100).toFixed(0)}%` : ''

  return (
    <ResponsiveContainer width="100%" height={260}>
      <PieChart>
        <Pie
          data={data}
          cx="50%"
          cy="50%"
          innerRadius={60}
          outerRadius={100}
          paddingAngle={3}
          dataKey="value"
          label={renderLabel}
          labelLine={false}
        >
          {data.map((entry, i) => (
            <Cell
              key={entry.name}
              fill={SEGMENT_COLORS[entry.name] || COLORS[i % COLORS.length]}
              stroke="var(--bg-card)"
              strokeWidth={2}
            />
          ))}
        </Pie>
        <Tooltip
          content={({ active, payload }) => {
            if (!active || !payload?.length) return null
            const d = payload[0]
            return (
              <div className="px-3 py-2 rounded-xl text-sm shadow-xl" style={{ background: 'var(--bg-card)', border: '1px solid var(--border)' }}>
                <div className="font-semibold">{d.name}</div>
                <div style={{ color: 'var(--text-secondary)' }}>{d.value} customers</div>
              </div>
            )
          }}
        />
        <Legend
          formatter={(value) => (
            <span style={{ color: 'var(--text-secondary)', fontSize: 12, fontFamily: 'Space Grotesk' }}>
              {value}
            </span>
          )}
        />
      </PieChart>
    </ResponsiveContainer>
  )
}

// ─── 3. Revenue Bar Chart ─────────────────────────────────────────────────────
export function RevenueBarChart({ data = [] }) {
  return (
    <ResponsiveContainer width="100%" height={260}>
      <BarChart data={data} margin={{ top: 10, right: 16, left: 0, bottom: 0 }} barSize={36}>
        <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
        <XAxis dataKey="segment" tick={{ fontSize: 11, fill: 'var(--text-muted)', fontFamily: 'Space Grotesk' }} tickLine={false} axisLine={false} />
        <YAxis tickFormatter={(v) => `$${(v/1000).toFixed(0)}k`} tick={{ fontSize: 11, fill: 'var(--text-muted)', fontFamily: 'Space Grotesk' }} tickLine={false} axisLine={false} />
        <Tooltip content={<CustomTooltipBox formatter={moneyFmt} />} />
        <Bar dataKey="revenue" name="Revenue" radius={[8, 8, 0, 0]}>
          {data.map((entry, i) => (
            <Cell key={i} fill={SEGMENT_COLORS[entry.segment] || COLORS[i % COLORS.length]} />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  )
}

// ─── 4. ARIMA Forecast Chart ──────────────────────────────────────────────────
export function ForecastChart({ historical = [], forecast = [] }) {
  const combined = [
    ...historical.map((d) => ({ ...d, type: 'historical', historical: d.sales })),
    ...forecast.map((d) => ({ ...d, type: 'forecast', forecasted: d.sales })),
  ]

  return (
    <ResponsiveContainer width="100%" height={320}>
      <ComposedChart data={combined} margin={{ top: 10, right: 24, left: 0, bottom: 0 }}>
        <defs>
          <linearGradient id="histGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%"  stopColor="#0ea5e9" stopOpacity={0.25} />
            <stop offset="95%" stopColor="#0ea5e9" stopOpacity={0} />
          </linearGradient>
          <linearGradient id="foreGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%"  stopColor="#8b5cf6" stopOpacity={0.25} />
            <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0} />
          </linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
        <XAxis dataKey="month" tick={{ fontSize: 10, fill: 'var(--text-muted)', fontFamily: 'Space Grotesk' }} tickLine={false} axisLine={false} />
        <YAxis tickFormatter={(v) => `$${(v/1000).toFixed(0)}k`} tick={{ fontSize: 11, fill: 'var(--text-muted)', fontFamily: 'Space Grotesk' }} tickLine={false} axisLine={false} />
        <Tooltip content={<CustomTooltipBox formatter={moneyFmt} />} />
        <Legend formatter={(v) => <span style={{ color: 'var(--text-secondary)', fontSize: 12 }}>{v}</span>} />
        <Area type="monotone" dataKey="historical" stroke="#0ea5e9" strokeWidth={2.5} fill="url(#histGrad)" dot={false} name="Historical" />
        <Area type="monotone" dataKey="forecasted" stroke="#8b5cf6" strokeWidth={2.5} strokeDasharray="6 3" fill="url(#foreGrad)" dot={{ fill: '#8b5cf6', r: 4, strokeWidth: 0 }} name="Forecast" />
        {/* Divider line at where forecast starts */}
        {historical.length > 0 && (
          <ReferenceLine
            x={historical[historical.length - 1]?.month}
            stroke="var(--border)"
            strokeDasharray="4 4"
            label={{ value: 'Forecast →', position: 'insideTopRight', fontSize: 11, fill: 'var(--text-muted)' }}
          />
        )}
      </ComposedChart>
    </ResponsiveContainer>
  )
}

// ─── 5. Feature Importance Bar Chart ──────────────────────────────────────────
export function FeatureImportanceChart({ data = [] }) {
  const sorted = [...data].sort((a, b) => b.importance - a.importance)
  return (
    <ResponsiveContainer width="100%" height={200}>
      <BarChart data={sorted} layout="vertical" margin={{ top: 0, right: 24, left: 20, bottom: 0 }} barSize={14}>
        <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" horizontal={false} />
        <XAxis type="number" tickFormatter={(v) => `${v}%`} tick={{ fontSize: 10, fill: 'var(--text-muted)', fontFamily: 'Space Grotesk' }} tickLine={false} axisLine={false} domain={[0, 100]} />
        <YAxis type="category" dataKey="feature" width={80} tick={{ fontSize: 11, fill: 'var(--text-secondary)', fontFamily: 'Space Grotesk' }} tickLine={false} axisLine={false} />
        <Tooltip formatter={(v) => [`${v}%`, 'Importance']} contentStyle={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 12, fontFamily: 'Space Grotesk' }} />
        <Bar dataKey="importance" radius={[0, 6, 6, 0]}>
          {sorted.map((_, i) => (
            <Cell key={i} fill={COLORS[i % COLORS.length]} />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  )
}

// ─── 6. RFM Segment Bar Chart ─────────────────────────────────────────────────
export function RFMBarChart({ data = [] }) {
  return (
    <ResponsiveContainer width="100%" height={280}>
      <BarChart data={data} margin={{ top: 10, right: 16, left: 0, bottom: 0 }} barSize={32}>
        <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
        <XAxis dataKey="segment" tick={{ fontSize: 11, fill: 'var(--text-muted)', fontFamily: 'Space Grotesk' }} tickLine={false} axisLine={false} />
        <YAxis tick={{ fontSize: 11, fill: 'var(--text-muted)', fontFamily: 'Space Grotesk' }} tickLine={false} axisLine={false} />
        <Tooltip content={<CustomTooltipBox />} />
        <Legend formatter={(v) => <span style={{ color: 'var(--text-secondary)', fontSize: 12 }}>{v}</span>} />
        <Bar dataKey="count" name="Customers" radius={[8,8,0,0]}>
          {data.map((entry, i) => (
            <Cell key={i} fill={SEGMENT_COLORS[entry.segment] || COLORS[i % COLORS.length]} />
          ))}
        </Bar>
        <Bar dataKey="avg_rfm_score" name="Avg RFM Score" radius={[8,8,0,0]} fill="#8b5cf6" opacity={0.7} />
      </BarChart>
    </ResponsiveContainer>
  )
}

// ─── 7. Region Distribution Bar ───────────────────────────────────────────────
export function RegionBarChart({ data = [] }) {
  return (
    <ResponsiveContainer width="100%" height={200}>
      <BarChart data={data} margin={{ top: 5, right: 16, left: 0, bottom: 0 }} barSize={28}>
        <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
        <XAxis dataKey="region" tick={{ fontSize: 11, fill: 'var(--text-muted)', fontFamily: 'Space Grotesk' }} tickLine={false} axisLine={false} />
        <YAxis tick={{ fontSize: 11, fill: 'var(--text-muted)', fontFamily: 'Space Grotesk' }} tickLine={false} axisLine={false} />
        <Tooltip content={<CustomTooltipBox />} />
        <Bar dataKey="count" name="Customers" radius={[8,8,0,0]}>
          {data.map((_, i) => (
            <Cell key={i} fill={COLORS[i % COLORS.length]} />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  )
}
