/**
 * ForecastPage.jsx – ARIMA sales forecasting with period control.
 */
import { useState } from 'react'
import { fetchForecast } from '../utils/api'
import { useApi } from '../hooks/useApi'
import { TrendingUp } from 'lucide-react'
import {
  PageHeader, SectionCard, LoadingSpinner, ErrorBanner, DownloadButton
} from '../components/UI'
import { ForecastChart } from '../components/Charts'

export default function ForecastPage() {
  const [periods, setPeriods] = useState(6)
  const { data, loading, error, refetch } = useApi(fetchForecast, periods)

  const lastHistorical = data?.historical?.slice(-1)[0]
  const firstForecast  = data?.forecast?.[0]
  const growthPct = lastHistorical && firstForecast
    ? (((firstForecast.sales - lastHistorical.sales) / lastHistorical.sales) * 100).toFixed(1)
    : null

  return (
    <div className="p-8">
      <PageHeader
        title="Sales Forecasting"
        subtitle="ARIMA time-series model predicts future revenue"
        action={data && <DownloadButton data={data} filename="forecast-report.json" />}
      />

      {/* Period Selector */}
      <div
        className="flex flex-wrap items-center gap-4 mb-6 p-4 rounded-2xl animate-fade-up"
        style={{ background: 'var(--bg-secondary)', border: '1px solid var(--border)' }}
      >
        <div>
          <label className="label">Forecast Horizon</label>
          <div className="flex gap-2">
            {[3, 6, 12].map((p) => (
              <button
                key={p}
                onClick={() => setPeriods(p)}
                className={`px-4 py-2 rounded-lg text-sm font-semibold transition-all ${
                  periods === p ? 'text-white' : 'text-secondary'
                }`}
                style={{
                  background: periods === p ? 'var(--accent)' : 'var(--bg-card)',
                  border: '1px solid var(--border)',
                  color: periods === p ? 'white' : 'var(--text-secondary)',
                }}
              >
                {p} months
              </button>
            ))}
          </div>
        </div>

        {data && (
          <div className="flex gap-6 ml-auto">
            <div>
              <p className="text-xs" style={{ color: 'var(--text-muted)' }}>Method</p>
              <p className="text-sm font-bold font-mono" style={{ color: 'var(--accent)' }}>{data.method}</p>
            </div>
            {growthPct && (
              <div>
                <p className="text-xs" style={{ color: 'var(--text-muted)' }}>Projected MoM Growth</p>
                <p className="text-sm font-bold" style={{ color: Number(growthPct) >= 0 ? '#10b981' : '#ef4444' }}>
                  {Number(growthPct) >= 0 ? '+' : ''}{growthPct}%
                </p>
              </div>
            )}
            {firstForecast && (
              <div>
                <p className="text-xs" style={{ color: 'var(--text-muted)' }}>Next Month Forecast</p>
                <p className="text-sm font-bold font-mono" style={{ color: 'var(--text-primary)' }}>
                  ${firstForecast.sales.toLocaleString('en-US', { maximumFractionDigits: 0 })}
                </p>
              </div>
            )}
          </div>
        )}
      </div>

      {loading && <LoadingSpinner message="Running ARIMA forecast model..." />}
      {error   && <ErrorBanner message={error} onRetry={refetch} />}

      {data && (
        <>
          <SectionCard
            title={`${periods}-Month Revenue Forecast`}
            subtitle="Blue = historical sales · Purple dashed = ARIMA prediction"
          >
            <ForecastChart historical={data.historical} forecast={data.forecast} />
          </SectionCard>

          {/* Forecast table */}
          <div className="mt-4">
            <SectionCard title="Forecast Detail" subtitle="Month-by-month projected sales figures">
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr style={{ borderBottom: '1px solid var(--border)' }}>
                      {['Month', 'Projected Sales', 'Type'].map((h) => (
                        <th key={h} className="text-left pb-3 pr-6 text-xs font-semibold uppercase tracking-wider"
                          style={{ color: 'var(--text-muted)' }}>{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {data.forecast.map((row, i) => (
                      <tr key={i} style={{ borderBottom: '1px solid var(--border)' }}>
                        <td className="py-2.5 pr-6 font-mono text-xs" style={{ color: 'var(--text-secondary)' }}>{row.month}</td>
                        <td className="py-2.5 pr-6 font-bold font-mono" style={{ color: '#8b5cf6' }}>
                          ${row.sales.toLocaleString('en-US', { maximumFractionDigits: 0 })}
                        </td>
                        <td className="py-2.5">
                          <span className="badge" style={{ background: 'rgba(139,92,246,0.15)', color: '#8b5cf6' }}>Forecast</span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </SectionCard>
          </div>
        </>
      )}
    </div>
  )
}
