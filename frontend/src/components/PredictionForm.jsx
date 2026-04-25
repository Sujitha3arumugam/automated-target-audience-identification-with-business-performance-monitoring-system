/**
 * PredictionForm.jsx – Customer segment prediction form
 * Sends POST /predict with customer attributes, displays result with recommendations.
 */
import { useState } from 'react'
import { predictSegment } from '../utils/api'
import { AlertCircle, Brain, ChevronRight, Loader2, Sparkles } from 'lucide-react'
import { SEGMENT_COLORS } from './Charts'

const FIELDS = [
  { key: 'age',            label: 'Age',             min: 18,   max: 100,    step: 1,    placeholder: '35',   unit: 'yrs' },
  { key: 'income',         label: 'Annual Income',   min: 0,    max: 500000, step: 1000, placeholder: '55000',unit: '$' },
  { key: 'spending_score', label: 'Spending Score',  min: 1,    max: 100,    step: 1,    placeholder: '72',   unit: '/100' },
  { key: 'frequency',      label: 'Buy Frequency',   min: 0,    max: 100,    step: 1,    placeholder: '12',   unit: '/yr' },
  { key: 'recency',        label: 'Days Since Purchase', min: 0, max: 365,  step: 1,    placeholder: '30',   unit: 'days' },
]

const PRIORITY_COLOR = {
  Critical: '#ef4444',
  High:     '#f59e0b',
  Medium:   '#0ea5e9',
  Low:      '#10b981',
}

export default function PredictionForm() {
  const [form, setForm] = useState({
    age: '', income: '', spending_score: '', frequency: '', recency: '',
  })
  const [result, setResult]   = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError]     = useState(null)

  const handleChange = (key, value) => {
    setForm((f) => ({ ...f, [key]: value }))
    setError(null)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError(null)
    setResult(null)

    // Validate
    for (const field of FIELDS) {
      if (form[field.key] === '' || isNaN(Number(form[field.key]))) {
        setError(`Please enter a valid value for "${field.label}".`)
        return
      }
    }

    setLoading(true)
    try {
      const payload = Object.fromEntries(
        Object.entries(form).map(([k, v]) => [k, Number(v)])
      )
      const data = await predictSegment(payload)
      setResult(data)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  const handleReset = () => {
    setForm({ age: '', income: '', spending_score: '', frequency: '', recency: '' })
    setResult(null)
    setError(null)
  }

  const segmentColor = result ? (SEGMENT_COLORS[result.segment] || '#0ea5e9') : '#0ea5e9'

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {/* ── Form ── */}
      <div className="card p-6">
        <div className="flex items-center gap-3 mb-6">
          <div className="flex items-center justify-center rounded-xl" style={{ width: 40, height: 40, background: 'linear-gradient(135deg, #0ea5e9, #8b5cf6)' }}>
            <Brain size={18} color="white" />
          </div>
          <div>
            <h3 className="text-sm font-bold" style={{ color: 'var(--text-primary)' }}>Predict Customer Segment</h3>
            <p className="text-xs mt-0.5" style={{ color: 'var(--text-muted)' }}>Random Forest Classifier · 88%+ accuracy</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {FIELDS.map((f) => (
            <div key={f.key}>
              <label className="label">{f.label}</label>
              <div className="relative">
                <input
                  type="number"
                  className="input-field pr-16"
                  placeholder={f.placeholder}
                  min={f.min}
                  max={f.max}
                  step={f.step}
                  value={form[f.key]}
                  onChange={(e) => handleChange(f.key, e.target.value)}
                />
                <span
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-medium font-mono"
                  style={{ color: 'var(--text-muted)' }}
                >
                  {f.unit}
                </span>
              </div>
            </div>
          ))}

          {error && (
            <div className="flex items-center gap-2 p-3 rounded-xl text-xs"
              style={{ background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.25)', color: '#ef4444' }}>
              <AlertCircle size={14} />
              {error}
            </div>
          )}

          <div className="flex gap-3 pt-2">
            <button type="submit" className="btn-primary flex-1 justify-center" disabled={loading}>
              {loading ? <Loader2 size={16} className="animate-spin" /> : <Sparkles size={16} />}
              {loading ? 'Analyzing...' : 'Predict Segment'}
            </button>
            {result && (
              <button type="button" className="btn-secondary" onClick={handleReset}>
                Reset
              </button>
            )}
          </div>
        </form>
      </div>

      {/* ── Result Panel ── */}
      <div>
        {!result && !loading && (
          <div
            className="card h-full flex flex-col items-center justify-center p-8 text-center"
            style={{ minHeight: 300, border: '2px dashed var(--border)' }}
          >
            <Brain size={48} style={{ color: 'var(--text-muted)', marginBottom: 16, opacity: 0.4 }} />
            <p className="text-sm font-medium" style={{ color: 'var(--text-muted)' }}>
              Fill in the form and click Predict to see results
            </p>
          </div>
        )}

        {result && (
          <div className="space-y-4 animate-scale-in">
            {/* Segment result */}
            <div
              className="card p-5 gradient-border"
              style={{ borderLeft: `4px solid ${segmentColor}` }}
            >
              <div className="flex items-center justify-between mb-3">
                <p className="text-xs font-semibold uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>
                  Predicted Segment
                </p>
                <span className="badge" style={{ background: `${segmentColor}20`, color: segmentColor }}>
                  {result.confidence}% confidence
                </span>
              </div>
              <div className="text-2xl font-bold mb-4" style={{ color: segmentColor }}>
                {result.segment}
              </div>
              {/* Probability bars */}
              <div className="space-y-2">
                {Object.entries(result.probabilities)
                  .sort((a, b) => b[1] - a[1])
                  .map(([seg, prob]) => (
                    <div key={seg}>
                      <div className="flex justify-between text-xs mb-1" style={{ color: 'var(--text-secondary)' }}>
                        <span>{seg}</span>
                        <span className="font-mono">{prob}%</span>
                      </div>
                      <div className="rounded-full overflow-hidden" style={{ height: 4, background: 'var(--bg-secondary)' }}>
                        <div
                          className="h-full rounded-full transition-all duration-700"
                          style={{
                            width: `${prob}%`,
                            background: SEGMENT_COLORS[seg] || '#0ea5e9',
                          }}
                        />
                      </div>
                    </div>
                  ))}
              </div>
            </div>

            {/* Recommendation */}
            {result.recommendation && (
              <div className="card p-5">
                <div className="flex items-center justify-between mb-3">
                  <h4 className="text-sm font-bold" style={{ color: 'var(--text-primary)' }}>
                    🎯 Recommended Strategy
                  </h4>
                  <span
                    className="badge text-xs"
                    style={{
                      background: `${PRIORITY_COLOR[result.recommendation.priority] || '#0ea5e9'}20`,
                      color: PRIORITY_COLOR[result.recommendation.priority] || '#0ea5e9',
                    }}
                  >
                    {result.recommendation.priority} Priority
                  </span>
                </div>
                <p className="text-sm font-semibold mb-1" style={{ color: 'var(--accent)' }}>
                  {result.recommendation.strategy}
                </p>
                <p className="text-xs mb-3" style={{ color: 'var(--text-muted)' }}>
                  📡 Channel: {result.recommendation.channel}
                </p>
                <ul className="space-y-2">
                  {result.recommendation.actions?.map((action, i) => (
                    <li key={i} className="flex items-start gap-2 text-xs" style={{ color: 'var(--text-secondary)' }}>
                      <ChevronRight size={12} className="mt-0.5 flex-shrink-0" style={{ color: 'var(--accent)' }} />
                      {action}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
