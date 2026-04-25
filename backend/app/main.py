"""
main.py - FastAPI Application Entry Point
Automated Target Audience Identification with Business Performance Monitoring System
"""

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager
from app.routers.analytics import router, initialize_models
import logging

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger("main")


@asynccontextmanager
async def lifespan(app: FastAPI):
    """Load ML models on startup."""
    logger.info("🚀 Starting up — training ML models...")
    initialize_models()
    logger.info("✅ All models ready.")
    yield
    logger.info("🛑 Shutting down.")


app = FastAPI(
    title="Target Audience Identification & Business Performance Monitor",
    description=(
        "ML-powered business analytics platform featuring KMeans clustering, "
        "Random Forest classification, ARIMA forecasting, RFM analysis, "
        "and a marketing recommendation engine."
    ),
    version="1.0.0",
    lifespan=lifespan,
)

# Allow all origins for local dev; tighten in production
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(router, prefix="/api")


@app.get("/", tags=["Root"])
def root():
    return {
        "message": "Business Analytics API is running",
        "docs": "/docs",
        "health": "/api/health",
    }
