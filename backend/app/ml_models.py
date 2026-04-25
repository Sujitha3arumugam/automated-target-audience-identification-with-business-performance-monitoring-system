"""
ml_models.py - Core Machine Learning Models
Implements: KMeans Clustering, Random Forest, ARIMA Forecasting,
            RFM Analysis, and Recommendation Engine
"""

import pandas as pd
import numpy as np
from sklearn.cluster import KMeans
from sklearn.ensemble import RandomForestClassifier
from sklearn.preprocessing import StandardScaler, LabelEncoder
from sklearn.model_selection import train_test_split
from sklearn.metrics import accuracy_score
import joblib
import warnings
warnings.filterwarnings("ignore")

# ─── Load Dataset ─────────────────────────────────────────────────────────────

def load_data(path: str = "app/data/customer_data.csv") -> pd.DataFrame:
    """Load and preprocess the customer dataset."""
    df = pd.read_csv(path)
    df["date"] = pd.to_datetime(df["date"])
    df["month"] = df["date"].dt.to_period("M").astype(str)
    df["year"] = df["date"].dt.year
    return df


# ─── 1. KMeans Clustering ─────────────────────────────────────────────────────

def run_kmeans(df: pd.DataFrame, n_clusters: int = 4) -> pd.DataFrame:
    """
    Segment customers into n_clusters groups using KMeans.
    Features: age, income, spending_score, frequency, recency
    """
    features = ["age", "income", "spending_score", "frequency", "recency"]
    X = df[features].copy()

    scaler = StandardScaler()
    X_scaled = scaler.fit_transform(X)

    kmeans = KMeans(n_clusters=n_clusters, random_state=42, n_init=10)
    df = df.copy()
    df["cluster"] = kmeans.fit_predict(X_scaled)

    # Label clusters by average purchase amount
    cluster_means = df.groupby("cluster")["purchase_amount"].mean().sort_values()
    label_map = {
        cluster_means.index[0]: "Budget Buyers",
        cluster_means.index[1]: "Regular Shoppers",
        cluster_means.index[2]: "High Potential",
        cluster_means.index[3]: "Premium Customers",
    }
    df["cluster_label"] = df["cluster"].map(label_map)
    return df, kmeans, scaler


def get_cluster_summary(df_clustered: pd.DataFrame) -> list:
    """Return per-cluster aggregated statistics."""
    summary = (
        df_clustered.groupby("cluster_label")
        .agg(
            count=("customer_id", "count"),
            avg_age=("age", "mean"),
            avg_income=("income", "mean"),
            avg_spending=("spending_score", "mean"),
            avg_purchase=("purchase_amount", "mean"),
            avg_frequency=("frequency", "mean"),
            avg_recency=("recency", "mean"),
        )
        .reset_index()
        .round(2)
    )
    return summary.to_dict(orient="records")


# ─── 2. Random Forest Classifier ──────────────────────────────────────────────

def train_random_forest(df_clustered: pd.DataFrame):
    """
    Train a Random Forest to predict customer cluster/segment.
    Returns trained model, scaler, label encoder, and accuracy score.
    """
    features = ["age", "income", "spending_score", "frequency", "recency"]
    target = "cluster_label"

    le = LabelEncoder()
    y = le.fit_transform(df_clustered[target])
    X = df_clustered[features]

    scaler = StandardScaler()
    X_scaled = scaler.fit_transform(X)

    X_train, X_test, y_train, y_test = train_test_split(
        X_scaled, y, test_size=0.2, random_state=42
    )

    rf = RandomForestClassifier(n_estimators=100, random_state=42)
    rf.fit(X_train, y_train)

    accuracy = accuracy_score(y_test, rf.predict(X_test))
    importances = dict(zip(features, rf.feature_importances_.round(4).tolist()))

    return rf, scaler, le, round(accuracy, 4), importances


def predict_segment(
    rf_model,
    scaler,
    le,
    age: float,
    income: float,
    spending_score: float,
    frequency: float,
    recency: float,
) -> dict:
    """Predict the customer segment for new input data."""
    X = np.array([[age, income, spending_score, frequency, recency]])
    X_scaled = scaler.transform(X)
    pred_encoded = rf_model.predict(X_scaled)[0]
    pred_proba = rf_model.predict_proba(X_scaled)[0]

    segment = le.inverse_transform([pred_encoded])[0]
    confidence = round(float(max(pred_proba)) * 100, 2)

    all_classes = le.inverse_transform(range(len(le.classes_)))
    probabilities = {cls: round(float(p) * 100, 2) for cls, p in zip(all_classes, pred_proba)}

    return {
        "segment": segment,
        "confidence": confidence,
        "probabilities": probabilities,
    }


# ─── 3. ARIMA Sales Forecasting ───────────────────────────────────────────────

def run_arima_forecast(df: pd.DataFrame, periods: int = 6) -> dict:
    """
    Aggregate monthly sales, fit ARIMA(1,1,1), and forecast next `periods` months.
    Falls back to simple linear trend if statsmodels unavailable.
    """
    monthly = (
        df.groupby("month")["purchase_amount"]
        .sum()
        .reset_index()
        .sort_values("month")
    )
    monthly.columns = ["month", "sales"]

    historical = monthly.to_dict(orient="records")

    try:
        from statsmodels.tsa.arima.model import ARIMA

        series = monthly["sales"].values
        model = ARIMA(series, order=(1, 1, 1))
        fitted = model.fit()
        forecast_values = fitted.forecast(steps=periods)

        # Generate future month labels
        last_month = pd.Period(monthly["month"].iloc[-1], freq="M")
        future_months = [str(last_month + i) for i in range(1, periods + 1)]

        forecast = [
            {"month": m, "sales": round(float(v), 2)}
            for m, v in zip(future_months, forecast_values)
        ]
        method = "ARIMA(1,1,1)"
    except Exception:
        # Fallback: linear trend extrapolation
        y = monthly["sales"].values
        x = np.arange(len(y))
        coeffs = np.polyfit(x, y, 1)
        last_month = pd.Period(monthly["month"].iloc[-1], freq="M")
        future_months = [str(last_month + i) for i in range(1, periods + 1)]
        forecast = [
            {"month": m, "sales": round(float(np.polyval(coeffs, len(y) + i)), 2)}
            for i, m in enumerate(future_months)
        ]
        method = "Linear Trend (fallback)"

    return {"historical": historical, "forecast": forecast, "method": method}


# ─── 4. RFM Analysis ──────────────────────────────────────────────────────────

def run_rfm_analysis(df: pd.DataFrame) -> dict:
    """
    Compute RFM scores per customer:
      R = Recency (lower is better → inverted score)
      F = Frequency (higher = better)
      M = Monetary / purchase_amount (higher = better)
    Score scale: 1–5 per dimension, combined into RFM segment labels.
    """
    rfm = df.groupby("customer_id").agg(
        recency=("recency", "min"),       # Most recent purchase
        frequency=("frequency", "sum"),   # Total purchase frequency
        monetary=("purchase_amount", "sum"),  # Total spend
    ).reset_index()

    # Score using quintiles (1=worst, 5=best)
    rfm["R_score"] = pd.qcut(rfm["recency"], q=5, labels=[5, 4, 3, 2, 1]).astype(int)
    rfm["F_score"] = pd.qcut(rfm["frequency"].rank(method="first"), q=5, labels=[1, 2, 3, 4, 5]).astype(int)
    rfm["M_score"] = pd.qcut(rfm["monetary"].rank(method="first"), q=5, labels=[1, 2, 3, 4, 5]).astype(int)

    rfm["RFM_score"] = rfm["R_score"] + rfm["F_score"] + rfm["M_score"]

    # Segment based on RFM composite score
    def label_segment(score):
        if score >= 13:
            return "Champions"
        elif score >= 10:
            return "Loyal Customers"
        elif score >= 7:
            return "Potential Loyalists"
        elif score >= 5:
            return "At Risk"
        else:
            return "Lost"

    rfm["segment"] = rfm["RFM_score"].apply(label_segment)

    segment_summary = (
        rfm.groupby("segment")
        .agg(
            count=("customer_id", "count"),
            avg_recency=("recency", "mean"),
            avg_frequency=("frequency", "mean"),
            avg_monetary=("monetary", "mean"),
            avg_rfm_score=("RFM_score", "mean"),
        )
        .reset_index()
        .round(2)
    )

    return {
        "segments": segment_summary.to_dict(orient="records"),
        "top_customers": rfm.nlargest(10, "RFM_score")[
            ["customer_id", "recency", "frequency", "monetary", "RFM_score", "segment"]
        ].round(2).to_dict(orient="records"),
        "distribution": rfm["segment"].value_counts().to_dict(),
    }


# ─── 5. Recommendation Engine ─────────────────────────────────────────────────

MARKETING_STRATEGIES = {
    "Champions": {
        "strategy": "Reward & Retain",
        "actions": [
            "Offer exclusive loyalty rewards and VIP perks",
            "Early access to new products and beta features",
            "Personalized thank-you campaigns",
            "Referral program with premium incentives",
        ],
        "channel": "Email + In-app + Direct mail",
        "priority": "High",
    },
    "Loyal Customers": {
        "strategy": "Upsell & Cross-sell",
        "actions": [
            "Introduce premium product tiers",
            "Bundle deals on frequently purchased items",
            "Loyalty milestone rewards",
            "Personalized product recommendations",
        ],
        "channel": "Email + Push notifications",
        "priority": "High",
    },
    "Potential Loyalists": {
        "strategy": "Engagement & Conversion",
        "actions": [
            "Targeted promotions based on browsing behavior",
            "Limited-time offers to increase purchase urgency",
            "Community engagement and social proof campaigns",
            "Educational content about premium features",
        ],
        "channel": "Social media + Email",
        "priority": "Medium",
    },
    "At Risk": {
        "strategy": "Re-engagement",
        "actions": [
            "Win-back email sequences with special discounts",
            "Survey to understand churn reasons",
            "Personalized product recommendations based on history",
            "Free trial of premium features",
        ],
        "channel": "Email + SMS",
        "priority": "High",
    },
    "Lost": {
        "strategy": "Reactivation or Sunset",
        "actions": [
            "One-time aggressive discount offer",
            "Re-introduction email with new features",
            "Feedback request for product improvement",
            "Consider removing from active marketing budget",
        ],
        "channel": "Email (low frequency)",
        "priority": "Low",
    },
    "Budget Buyers": {
        "strategy": "Value Proposition",
        "actions": [
            "Highlight budget-friendly product lines",
            "Flash sales and clearance promotions",
            "Gamified loyalty points for small purchases",
            "Bundle deals for cost savings",
        ],
        "channel": "Email + Retargeting ads",
        "priority": "Medium",
    },
    "Regular Shoppers": {
        "strategy": "Habit Reinforcement",
        "actions": [
            "Subscription and auto-replenishment offers",
            "Personalized weekly deals",
            "Reward consistency with milestone bonuses",
            "Cross-sell complementary products",
        ],
        "channel": "Push notifications + Email",
        "priority": "Medium",
    },
    "High Potential": {
        "strategy": "Accelerate Growth",
        "actions": [
            "Premium upgrade incentives",
            "Showcase ROI of higher-tier products",
            "Personal account manager outreach",
            "Exclusive preview events",
        ],
        "channel": "Direct + Email + LinkedIn",
        "priority": "High",
    },
    "Premium Customers": {
        "strategy": "White Glove Treatment",
        "actions": [
            "Dedicated account management",
            "Co-creation opportunities (beta programs)",
            "Executive briefings and strategic reviews",
            "Bespoke product customization options",
        ],
        "channel": "Direct + Phone + Events",
        "priority": "Critical",
    },
}


def get_recommendations(segment: str) -> dict:
    """Return marketing strategy recommendations for a given customer segment."""
    return MARKETING_STRATEGIES.get(
        segment,
        {
            "strategy": "General Engagement",
            "actions": ["Run standard nurture campaign", "Monitor behavior"],
            "channel": "Email",
            "priority": "Low",
        },
    )
