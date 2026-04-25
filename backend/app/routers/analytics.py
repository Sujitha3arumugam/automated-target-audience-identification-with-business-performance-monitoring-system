"""
analytics.py - FastAPI Router
Exposes all analytics and ML endpoints for the dashboard frontend.
"""

from fastapi import APIRouter, HTTPException, Query
from typing import Optional
import pandas as pd
import numpy as np
from app.models import PredictRequest, PredictResponse, HealthResponse
from app import ml_models as ml
import logging

logger = logging.getLogger("analytics")
router = APIRouter()

# ─── Module-level state: load once on startup ──────────────────────────────────
_df: pd.DataFrame = None
_df_clustered: pd.DataFrame = None
_rf_model = None
_rf_scaler = None
_rf_le = None
_rf_accuracy: float = 0.0
_rf_importances: dict = {}
_kmeans_model = None
_km_scaler = None


def initialize_models():
    """Load data and train all ML models. Called once at app startup."""
    global _df, _df_clustered, _rf_model, _rf_scaler, _rf_le
    global _rf_accuracy, _rf_importances, _kmeans_model, _km_scaler

    logger.info("Loading dataset and training models...")
    _df = ml.load_data()

    # KMeans clustering
    _df_clustered, _kmeans_model, _km_scaler = ml.run_kmeans(_df)

    # Random Forest on clustered labels
    _rf_model, _rf_scaler, _rf_le, _rf_accuracy, _rf_importances = ml.train_random_forest(_df_clustered)

    logger.info(f"Models ready. RF accuracy: {_rf_accuracy:.2%}")


# ─── GET /health ───────────────────────────────────────────────────────────────

@router.get("/health", response_model=HealthResponse, tags=["System"])
def health_check():
    """Return system health and model status."""
    return {
        "status": "ok",
        "model_loaded": _rf_model is not None,
        "dataset_rows": len(_df) if _df is not None else 0,
        "version": "1.0.0",
    }


# ─── GET /dashboard ───────────────────────────────────────────────────────────

@router.get("/dashboard", tags=["Analytics"])
def get_dashboard(
    month: Optional[str] = Query(None, description="Filter by month (YYYY-MM)"),
    region: Optional[str] = Query(None, description="Filter by region"),
):
    """
    Returns KPI metrics, monthly sales trend, revenue by segment,
    and customer distribution. Supports optional month and region filters.
    """
    df = _df_clustered.copy()

    # Apply filters
    if month:
        df = df[df["month"] == month]
    if region:
        df = df[df["region"].str.lower() == region.lower()]

    if df.empty:
        raise HTTPException(status_code=404, detail="No data found for the given filters.")

    # KPI Metrics
    total_revenue = round(df["purchase_amount"].sum(), 2)
    total_customers = df["customer_id"].nunique()
    avg_order_value = round(df["purchase_amount"].mean(), 2)
    avg_frequency = round(df["frequency"].mean(), 2)

    # Month-over-month change (compare to full dataset)
    full_monthly = _df.groupby("month")["purchase_amount"].sum()
    sorted_months = sorted(full_monthly.index)
    if len(sorted_months) >= 2:
        last = full_monthly[sorted_months[-1]]
        prev = full_monthly[sorted_months[-2]]
        mom_change = round(((last - prev) / prev) * 100, 2) if prev > 0 else 0
    else:
        mom_change = 0

    kpis = {
        "total_revenue": total_revenue,
        "total_customers": total_customers,
        "avg_order_value": avg_order_value,
        "avg_frequency": avg_frequency,
        "mom_revenue_change": mom_change,
        "rf_model_accuracy": round(_rf_accuracy * 100, 2),
    }

    # Monthly sales trend
    monthly_sales = (
        df.groupby("month")["purchase_amount"]
        .sum()
        .reset_index()
        .sort_values("month")
        .rename(columns={"purchase_amount": "sales"})
    )
    monthly_sales["sales"] = monthly_sales["sales"].round(2)

    # Revenue by cluster segment
    segment_revenue = (
        df.groupby("cluster_label")["purchase_amount"]
        .sum()
        .reset_index()
        .rename(columns={"purchase_amount": "revenue", "cluster_label": "segment"})
    )
    segment_revenue["revenue"] = segment_revenue["revenue"].round(2)

    # Customer distribution by region
    region_dist = (
        df.groupby("region")["customer_id"]
        .nunique()
        .reset_index()
        .rename(columns={"customer_id": "count"})
    )

    # Feature importance from Random Forest
    feature_importance = [
        {"feature": k, "importance": round(v * 100, 2)}
        for k, v in _rf_importances.items()
    ]

    return {
        "kpis": kpis,
        "monthly_sales": monthly_sales.to_dict(orient="records"),
        "segment_revenue": segment_revenue.to_dict(orient="records"),
        "region_distribution": region_dist.to_dict(orient="records"),
        "feature_importance": feature_importance,
        "available_months": sorted(list(_df["month"].unique())),
        "available_regions": sorted(list(_df["region"].unique())),
    }


# ─── GET /clusters ────────────────────────────────────────────────────────────

@router.get("/clusters", tags=["ML Models"])
def get_clusters(region: Optional[str] = Query(None)):
    """Return KMeans cluster summaries and scatter plot data."""
    df = _df_clustered.copy()
    if region:
        df = df[df["region"].str.lower() == region.lower()]

    summary = ml.get_cluster_summary(df)

    # Scatter data: income vs spending_score colored by cluster
    scatter_data = df[["customer_id", "income", "spending_score", "cluster_label", "purchase_amount", "age"]].copy()
    scatter_data = scatter_data.rename(columns={"cluster_label": "segment"})
    scatter_data["purchase_amount"] = scatter_data["purchase_amount"].round(2)

    # Pie data
    pie_data = (
        df.groupby("cluster_label")["customer_id"]
        .count()
        .reset_index()
        .rename(columns={"customer_id": "value", "cluster_label": "name"})
    )

    return {
        "summary": summary,
        "scatter": scatter_data.to_dict(orient="records"),
        "pie": pie_data.to_dict(orient="records"),
    }


# ─── GET /forecast ────────────────────────────────────────────────────────────

@router.get("/forecast", tags=["ML Models"])
def get_forecast(periods: int = Query(6, ge=1, le=24, description="Forecast horizon in months")):
    """Run ARIMA forecasting and return historical + predicted sales."""
    result = ml.run_arima_forecast(_df, periods=periods)
    return result


# ─── POST /predict ────────────────────────────────────────────────────────────

@router.post("/predict", response_model=PredictResponse, tags=["ML Models"])
def predict_customer(payload: PredictRequest):
    """
    Classify a new customer into a segment using the trained Random Forest.
    Also returns marketing strategy recommendations.
    """
    if _rf_model is None:
        raise HTTPException(status_code=503, detail="Model not yet loaded.")

    result = ml.predict_segment(
        _rf_model, _rf_scaler, _rf_le,
        payload.age, payload.income,
        payload.spending_score, payload.frequency, payload.recency,
    )
    recommendation = ml.get_recommendations(result["segment"])

    return {**result, "recommendation": recommendation}


# ─── GET /rfm ─────────────────────────────────────────────────────────────────

@router.get("/rfm", tags=["ML Models"])
def get_rfm(region: Optional[str] = Query(None)):
    """Return RFM analysis: segments, top customers, and distribution."""
    df = _df.copy()
    if region:
        df = df[df["region"].str.lower() == region.lower()]

    result = ml.run_rfm_analysis(df)
    return result
