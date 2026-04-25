/**
 * PredictPage.jsx – AI-powered customer segment prediction using Random Forest.
 */
import { PageHeader } from '../components/UI'
import PredictionForm from '../components/PredictionForm'

export default function PredictPage() {
  return (
    <div className="p-8">
      <PageHeader
        title="AI Segment Prediction"
        subtitle="Enter customer attributes to predict their segment with the Random Forest classifier"
      />
      <PredictionForm />

      {/* How it works */}
      <div className="mt-6 card p-5 animate-fade-up">
        <h4 className="text-sm font-bold mb-3" style={{ color: 'var(--text-primary)' }}>🧠 How the Model Works</h4>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 text-xs" style={{ color: 'var(--text-secondary)' }}>
          {[
            { step: '1', title: 'KMeans Labels',    desc: 'Customers are first clustered into 4 groups by KMeans using behavior features.' },
            { step: '2', title: 'RF Training',       desc: 'A Random Forest of 100 decision trees learns to classify those KMeans labels.' },
            { step: '3', title: 'Prediction',        desc: 'New customer data is standardized and passed through the trained forest.' },
            { step: '4', title: 'Recommendation',    desc: 'The predicted segment triggers a tailored marketing strategy from the engine.' },
          ].map((item) => (
            <div key={item.step} className="flex gap-3">
              <div
                className="flex-shrink-0 w-6 h-6 rounded-lg flex items-center justify-center text-xs font-bold text-white"
                style={{ background: 'var(--accent)' }}
              >
                {item.step}
              </div>
              <div>
                <p className="font-semibold mb-0.5" style={{ color: 'var(--text-primary)' }}>{item.title}</p>
                <p>{item.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
