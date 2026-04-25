"""
models.py - Pydantic schemas for API request and response validation.
"""

from pydantic import BaseModel, Field
from typing import Optional, List, Dict, Any


class PredictRequest(BaseModel):
    """Input payload for the /predict endpoint."""
    age: float = Field(..., ge=18, le=100, description="Customer age in years")
    income: float = Field(..., ge=0, description="Annual income in USD")
    spending_score: float = Field(..., ge=1, le=100, description="Spending score 1-100")
    frequency: float = Field(..., ge=0, description="Purchase frequency (times/year)")
    recency: float = Field(..., ge=0, description="Days since last purchase")

    class Config:
        json_schema_extra = {
            "example": {
                "age": 35,
                "income": 55000,
                "spending_score": 72,
                "frequency": 12,
                "recency": 30,
            }
        }


class PredictResponse(BaseModel):
    """Prediction result from the Random Forest model."""
    segment: str
    confidence: float
    probabilities: Dict[str, float]
    recommendation: Dict[str, Any]


class ClusterSummary(BaseModel):
    cluster_label: str
    count: int
    avg_age: float
    avg_income: float
    avg_spending: float
    avg_purchase: float
    avg_frequency: float
    avg_recency: float


class ForecastPoint(BaseModel):
    month: str
    sales: float


class RFMSegment(BaseModel):
    segment: str
    count: int
    avg_recency: float
    avg_frequency: float
    avg_monetary: float
    avg_rfm_score: float


class HealthResponse(BaseModel):
    status: str
    model_loaded: bool
    dataset_rows: int
    version: str
