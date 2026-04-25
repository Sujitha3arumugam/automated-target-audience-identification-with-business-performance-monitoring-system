"""
Script to generate a realistic customer dataset for the ML analytics platform.
Run this once to create the CSV file used by the ML models.
"""
import pandas as pd
import numpy as np
from datetime import datetime, timedelta
import random

np.random.seed(42)
random.seed(42)

N = 300
regions = ["North", "South", "East", "West", "Central"]
region_weights = [0.25, 0.20, 0.20, 0.20, 0.15]

# Generate base features
customer_ids = [f"CUST{str(i).zfill(4)}" for i in range(1, N + 1)]

# Age distribution: mix of young adults, middle-aged, seniors
ages = np.concatenate([
    np.random.normal(28, 5, int(N * 0.3)),   # Younger segment
    np.random.normal(42, 7, int(N * 0.45)),  # Middle segment
    np.random.normal(58, 8, int(N * 0.25)),  # Senior segment
]).astype(int)
ages = np.clip(ages, 18, 75)[:N]

# Income correlated loosely with age
income_base = ages * 800 + np.random.normal(10000, 8000, N)
income = np.clip(income_base, 15000, 200000).astype(int)

# Spending score inversely related to recency, positively to income
spending_score = np.clip(
    (income / 2000) + np.random.normal(30, 15, N), 1, 100
).astype(int)

# Frequency: how often they buy (times per year)
frequency = np.clip(
    np.random.poisson(lam=8, size=N) + (spending_score / 20).astype(int),
    1, 50
).astype(int)

# Recency: days since last purchase (lower = more recent)
recency = np.clip(np.random.exponential(scale=60, size=N), 1, 365).astype(int)

# Region assignment
region_list = np.random.choice(regions, size=N, p=region_weights)

# Purchase amount: correlated with income and spending score
purchase_amount = np.clip(
    (income * 0.05) * (spending_score / 50) + np.random.normal(0, 200, N),
    20, 15000
).round(2)

# Generate dates spread over last 2 years
start_date = datetime(2022, 1, 1)
end_date = datetime(2024, 1, 1)
date_range_days = (end_date - start_date).days
dates = [
    start_date + timedelta(days=random.randint(0, date_range_days))
    for _ in range(N)
]

df = pd.DataFrame({
    "customer_id": customer_ids,
    "age": ages,
    "income": income,
    "spending_score": spending_score,
    "frequency": frequency,
    "recency": recency,
    "region": region_list,
    "purchase_amount": purchase_amount,
    "date": [d.strftime("%Y-%m-%d") for d in dates]
})

output_path = "backend/app/data/customer_data.csv"
df.to_csv(output_path, index=False)
print(f"Dataset created: {output_path}")
print(df.head())
print(f"\nShape: {df.shape}")
print(df.describe())
