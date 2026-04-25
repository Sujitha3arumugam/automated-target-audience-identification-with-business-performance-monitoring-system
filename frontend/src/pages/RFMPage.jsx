/**
 * RFMPage.jsx – RFM analysis: segments, top customers, and distribution.
 */
import { useState } from 'react'
import { fetchRFM } from '../utils/api'
import { useApi } from '../hooks/useApi'
import {
  PageHeader, SectionCard, LoadingSpinner, ErrorBanner, DownloadButton, StatBadge
} from '../components/UI'
import { RFMBarChart, SEGMENT_COLORS } from '../components/Charts'
const REGION_OPTIONS = ['North', 'South', 'East', 'West', 'Central']

export default function RFMPage() {
  const [region, setRegion] = useState('')
  const { data, loading, error, refetch } = useApi(fetchRFM, region ? { region } : {})

  if (loading) return <div className="p-8"><LoadingSpinner message="Computing RFM scores..." /></div>
  if (error)   return <div className="p-8"><ErrorBanner message={error} onRetry={refetch} /></div>

  const { segments = [], top_customers = [], distribution = {} } = data

  return (
    <div className="p-8">
      <PageHeader
        title="RFM Analysis"
        subtitle="Recency · Frequency · Monetary — customer value scoring model"
        action={<DownloadButton data={data} filename="rfm-report.json" />}
      />

      {/* Region filter */}
      <div className="flex items-center gap-3 mb-6 animate-fade-up">
        <label className="label mb-0">Region:</label>
        <div className="flex gap-2 flex-wrap">
          {['All', ...REGION_OPTIONS].map((r) => (
            <button
              key={r}
              onClick={() => setRegion(r === 'All' ? '' : r)}
              className="px-3 py-1.5 rounded-lg text-xs font-semibold transition-all"
              style={{
                background: (r === 'All' && !region) || region === r ? 'var(--accent)' : 'var(--bg-secondary)',
                color: (r === 'All' && !region) || region === r ? 'white' : 'var(--text-secondary)',
                border: '1px solid var(--border)',
              }}
            >
              {r}
            </button>
          ))}
        </div>
      </div>

      {/* Segment badges */}
      <div className="flex flex-wrap gap-3 mb-6 animate-fade-up">
        {Object.entries(distribution).map(([seg, count]) => (
          <StatBadge key={seg} value={count} label={seg} color={SEGMENT_COLORS[seg] || '#0ea5e9'} />
        ))}
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-4 mb-4">
        {/* Bar chart */}
        <SectionCard title="Customer Count by RFM Segment" subtitle="Higher score = more valuable customer">
          <RFMBarChart data={segments} />
        </SectionCard>

        {/* Segment stats table */}
        <SectionCard title="Segment Breakdown" subtitle="Avg RFM dimensions per segment">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr style={{ borderBottom: '1px solid var(--border)' }}>
                  {['Segment','Count','Recency','Frequency','Monetary','Score'].map((h) => (
                    <th key={h} className="text-left pb-3 pr-3 text-xs font-semibold uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {segments.sort((a,b) => b.avg_rfm_score - a.avg_rfm_score).map((s, i) => (
                  <tr key={i} style={{ borderBottom: '1px solid var(--border)' }}>
                    <td className="py-2.5 pr-3 font-semibold text-xs" style={{ color: SEGMENT_COLORS[s.segment] || '#0ea5e9' }}>{s.segment}</td>
                    <td className="py-2.5 pr-3 font-mono text-xs" style={{ color: 'var(--text-primary)' }}>{s.count}</td>
                    <td className="py-2.5 pr-3 text-xs" style={{ color: 'var(--text-secondary)' }}>{s.avg_recency}d</td>
                    <td className="py-2.5 pr-3 text-xs" style={{ color: 'var(--text-secondary)' }}>{s.avg_frequency}x</td>
                    <td className="py-2.5 pr-3 text-xs" style={{ color: 'var(--text-secondary)' }}>${s.avg_monetary?.toLocaleString('en-US', { maximumFractionDigits: 0 })}</td>
                    <td className="py-2.5 font-bold font-mono text-xs" style={{ color: 'var(--accent)' }}>{s.avg_rfm_score}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </SectionCard>
      </div>

      {/* Top customers */}
      <SectionCard title="Top 10 Customers by RFM Score" subtitle="Highest value customers ranked by composite RFM score">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr style={{ borderBottom: '1px solid var(--border)' }}>
                {['#','Customer ID','Recency','Frequency','Monetary','RFM Score','Segment'].map((h) => (
                  <th key={h} className="text-left pb-3 pr-4 text-xs font-semibold uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {top_customers.map((c, i) => (
                <tr key={i} style={{ borderBottom: '1px solid var(--border)' }}>
                  <td className="py-3 pr-4 font-mono text-xs" style={{ color: 'var(--text-muted)' }}>{i + 1}</td>
                  <td className="py-3 pr-4 font-bold font-mono text-xs" style={{ color: 'var(--accent)' }}>{c.customer_id}</td>
                  <td className="py-3 pr-4 text-xs" style={{ color: 'var(--text-secondary)' }}>{c.recency}d</td>
                  <td className="py-3 pr-4 text-xs" style={{ color: 'var(--text-secondary)' }}>{c.frequency}x</td>
                  <td className="py-3 pr-4 text-xs font-mono" style={{ color: 'var(--text-primary)' }}>${Number(c.monetary).toLocaleString('en-US', { maximumFractionDigits: 0 })}</td>
                  <td className="py-3 pr-4 font-bold font-mono text-xs" style={{ color: 'var(--accent)' }}>{c.RFM_score}</td>
                  <td className="py-3">
                    <span className="badge text-xs" style={{ background: `${SEGMENT_COLORS[c.segment] || '#0ea5e9'}20`, color: SEGMENT_COLORS[c.segment] || '#0ea5e9' }}>
                      {c.segment}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </SectionCard>
    </div>
  )
}
