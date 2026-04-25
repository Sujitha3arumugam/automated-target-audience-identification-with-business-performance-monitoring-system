# 🚀 Automated Target Audience Identification & Business Performance Monitoring System

A production-ready ML-powered business analytics platform built with FastAPI + React.

---

## 📦 Tech Stack

| Layer    | Technology |
|----------|------------|
| Backend  | Python · FastAPI · scikit-learn · pandas · numpy · statsmodels · joblib |
| Frontend | React (Vite) · Tailwind CSS · Recharts · Framer Motion · Axios |
| ML Models | KMeans · Random Forest · ARIMA · RFM Analysis · Recommendation Engine |

---

## 🗂 Project Structure

```
project/
├── backend/
│   ├── app/
│   │   ├── main.py              # FastAPI app + lifespan model loading
│   │   ├── models.py            # Pydantic request/response schemas
│   │   ├── ml_models.py         # All ML logic (KMeans, RF, ARIMA, RFM, Reco)
│   │   ├── routers/
│   │   │   └── analytics.py     # All API route handlers
│   │   └── data/
│   │       └── customer_data.csv
│   ├── generate_data.py         # Run once to regenerate the dataset
│   └── requirements.txt
│
└── frontend/
    ├── src/
    │   ├── App.jsx              # Root with routing + dark mode context
    │   ├── main.jsx
    │   ├── index.css            # Tailwind + CSS variables
    │   ├── pages/
    │   │   ├── Dashboard.jsx    # KPIs + sales + region charts
    │   │   ├── ClustersPage.jsx # KMeans clustering UI
    │   │   ├── ForecastPage.jsx # ARIMA forecast chart
    │   │   ├── RFMPage.jsx      # RFM segment analysis
    │   │   └── PredictPage.jsx  # AI prediction form
    │   ├── components/
    │   │   ├── Sidebar.jsx      # Collapsible navigation
    │   │   ├── Charts.jsx       # All Recharts chart components
    │   │   ├── UI.jsx           # KPI cards, filters, buttons etc.
    │   │   └── PredictionForm.jsx
    │   ├── hooks/
    │   │   └── useApi.js        # Generic data-fetching hook
    │   └── utils/
    │       └── api.js           # Axios API client
    ├── package.json
    ├── vite.config.js
    └── tailwind.config.js
```

---

## ⚙️ Installation & Setup

### Prerequisites
- Python 3.9+
- Node.js 18+
- npm or yarn

---

### Backend Setup

```bash
# 1. Navigate to backend
cd project/backend

# 2. Create and activate virtual environment
python -m venv venv
source venv/bin/activate        # macOS/Linux
# venv\Scripts\activate         # Windows

# 3. Install dependencies
pip install -r requirements.txt

# 4. (Optional) Regenerate dataset
python generate_data.py

# 5. Start the FastAPI server
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

The API will be available at: **http://localhost:8000**
Interactive API docs: **http://localhost:8000/docs**

---

### Frontend Setup

```bash
# In a new terminal, navigate to frontend
cd project/frontend

# 1. Install Node dependencies
npm install

# 2. Start the Vite dev server
npm run dev
```

The dashboard will be available at: **http://localhost:5173**

---

## 🔌 API Reference

| Method | Endpoint           | Description |
|--------|--------------------|-------------|
| GET    | `/api/health`      | System health + model status |
| GET    | `/api/dashboard`   | KPIs, monthly sales, segment revenue, region distribution |
| GET    | `/api/clusters`    | KMeans cluster summary + pie/scatter data |
| GET    | `/api/forecast`    | ARIMA sales forecast (supports `?periods=6`) |
| GET    | `/api/rfm`         | RFM analysis: segments, top customers, distribution |
| POST   | `/api/predict`     | Predict customer segment (Random Forest) |

### Query Parameters
- `/api/dashboard?month=2023-06&region=North`
- `/api/clusters?region=South`
- `/api/forecast?periods=12`
- `/api/rfm?region=East`

### POST /api/predict Body
```json
{
  "age": 35,
  "income": 55000,
  "spending_score": 72,
  "frequency": 12,
  "recency": 30
}
```

---

## 🤖 ML Models

### 1. KMeans Clustering
- Features: `age`, `income`, `spending_score`, `frequency`, `recency`
- 4 clusters: Budget Buyers, Regular Shoppers, High Potential, Premium Customers
- Labels assigned by average purchase amount

### 2. Random Forest Classifier
- Target: KMeans-derived cluster labels
- 100 estimators, 80/20 train-test split
- Returns segment, confidence %, and per-class probabilities

### 3. ARIMA Forecasting
- Order: (1, 1, 1)
- Aggregates monthly sales and forecasts N periods ahead
- Falls back to linear trend if statsmodels unavailable

### 4. RFM Analysis
- R (Recency): days since last purchase — lower = better
- F (Frequency): total purchase frequency
- M (Monetary): total spend
- Quintile scoring (1–5) → composite RFM score → 5 segments

### 5. Recommendation Engine
- Rule-based strategy mapper keyed on segment label
- Returns: strategy name, action list, marketing channel, priority

---

## 📊 Dataset Schema

| Column           | Type    | Description |
|------------------|---------|-------------|
| `customer_id`    | string  | Unique customer ID (CUST0001…) |
| `age`            | int     | Customer age (18–75) |
| `income`         | int     | Annual income (USD) |
| `spending_score` | int     | Spending propensity score (1–100) |
| `frequency`      | int     | Purchase frequency (times/year) |
| `recency`        | int     | Days since last purchase |
| `region`         | string  | North / South / East / West / Central |
| `purchase_amount`| float   | Total purchase value (USD) |
| `date`           | date    | Purchase date (YYYY-MM-DD) |

300 records spanning Jan 2022 – Jan 2024.

---

## 🎨 Dashboard Features

- ✅ Sidebar navigation (collapsible)
- ✅ Dark / Light theme toggle (persisted to localStorage)
- ✅ Animated charts (Recharts + CSS animations)
- ✅ Month + Region filters
- ✅ AI Prediction form with confidence bars
- ✅ Download Report button (JSON export)
- ✅ ML Model selector dropdown
- ✅ Responsive layout
- ✅ Loading skeletons + error states with retry
- ✅ Feature importance chart
- ✅ ARIMA forecast with historical overlay

---

## 🐛 Troubleshooting

**Backend won't start:**
- Ensure you're in the `backend/` directory when running uvicorn
- Check Python version: `python --version` (need 3.9+)
- If statsmodels fails to install: ARIMA will fall back to linear trend automatically

**Frontend can't reach backend:**
- Verify backend is running on port 8000
- Vite proxies `/api` → `http://localhost:8000` automatically
- Check CORS: the backend allows all origins by default

**"Module not found" errors:**
- Backend: run `pip install -r requirements.txt` inside your virtualenv
- Frontend: run `npm install` inside the `frontend/` directory
