/**
 * ClustersPage.jsx – KMeans clustering visualization and summary.
 */
import { useState } from 'react'
import { fetchClusters } from '../utils/api'
import { useApi } from '../hooks/useApi'
import { GitBranch } from 'lucide-react'
import {
  PageHeader, SectionCard, LoadingSpinner, ErrorBanner, DownloadButton, StatBadge
} from '../components/UI'
import { SegmentPieChart, RevenueBarChart, SEGMENT_COLORS } from '../components/Charts'

function ClusterTable({ data }) {
  const cols = [
    { key: 'cluster_label', label: 'Segment' },
    { key: 'count',         label: 'Customers', format: (v) => v.toLocaleString() },
    { key: 'avg_age',       label: 'Avg Age',   format: (v) => `${v} yrs` },
    { key: 'avg_income',    label: 'Avg Income',format: (v) => `$${v.toLocaleString()}` },
    { key: 'avg_spending',  label: 'Spending Score', format: (v) => v },
    { key: 'avg_purchase',  label: 'Avg Purchase', format: (v) => `$${v.toLocaleString()}` },
    { key: 'avg_frequency', label: 'Avg Freq', format: (v) => `${v}x/yr` },
    { key: 'avg_recency',   label: 'Avg Recency', format: (v) => `${v} days` },
  ]

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr style={{ borderBottom: '1px solid var(--border)' }}>
            {cols.map((c) => (
              <th key={c.key} className="text-left pb-3 pr-4 text-xs font-semibold uppercase tracking-wider"
                style={{ color: 'var(--text-muted)' }}>
                {c.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {data.map((row, i) => (
            <tr key={i} style={{ borderBottom: '1px solid var(--border)' }}>
              {cols.map((c) => (
                <td key={c.key} className="py-3 pr-4 font-medium"
                  style={{ color: c.key === 'cluster_label'
                    ? (SEGMENT_COLORS[row.cluster_label] || 'var(--accent)')
                    : 'var(--text-primary)' }}>
                  {c.format ? c.format(row[c.key]) : row[c.key]}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

export default function ClustersPage() {
  const [region, setRegion] = useState('')
  const { data, loading, error, refetch } = useApi(fetchClusters, region ? { region } : {})

  if (loading) return <div className="p-8"><LoadingSpinner message="Running KMeans clustering..." /></div>
  if (error)   return <div className="p-8"><ErrorBanner message={error} onRetry={refetch} /></div>

  const { summary = [], pie = [] } = data

  // Build bar chart data from summary
  const barData = summary.map((s) => ({ segment: s.cluster_label, revenue: s.avg_purchase }))

  return (
    <div className="p-8">
      <PageHeader
        title="Customer Clustering"
        subtitle="KMeans algorithm segments customers into 4 behavior-based groups"
        action={<DownloadButton data={data} filename="clusters-report.json" />}
      />

      {/* Summary stat badges */}
      <div className="flex flex-wrap gap-3 mb-6 animate-fade-up">
        {summary.map((s) => (
          <StatBadge
            key={s.cluster_label}
            value={s.count}
            label={s.cluster_label}
            color={SEGMENT_COLORS[s.cluster_label] || '#0ea5e9'}
          />
        ))}
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-4 mb-4">
        <SectionCard title="Segment Distribution" subtitle="Customer count per KMeans cluster">
          <SegmentPieChart data={pie} />
        </SectionCard>
        <SectionCard title="Avg Purchase by Segment" subtitle="Mean purchase amount per cluster">
          <RevenueBarChart data={barData} />
        </SectionCard>
      </div>

      <SectionCard title="Cluster Deep-Dive" subtitle="Aggregated statistics for each customer segment">
        <ClusterTable data={summary} />
      </SectionCard>
    </div>
  )
}
