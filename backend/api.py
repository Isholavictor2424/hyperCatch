# backend/api.py
from fastapi import FastAPI, Query
from pydantic import BaseModel
from fastapi.middleware.cors import CORSMiddleware
import pandas as pd
import joblib

# Load trained model
model = joblib.load("hypertension_model.pkl")

# FastAPI app
app = FastAPI()

# Allow React frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# -----------------------------
# Data schema
# -----------------------------
class Patient(BaseModel):
    Age: int
    BMI: float
    Salt_Intake: float
    Stress_Score: float
    BP_History: str
    Sleep_Duration: float
    Medication: str
    Family_History: str
    Exercise_Level: str
    Smoking_Status: str
    Diabetes: str
    Sex: str
    Residence: str


# -----------------------------
# Prediction endpoint
# -----------------------------
@app.post("/predict")
def predict(patient: Patient):
    data = pd.DataFrame([patient.model_dump()])  # use .dict() if pydantic v1

    categorical_cols = [
        "BP_History",
        "Medication",
        "Family_History",
        "Exercise_Level",
        "Smoking_Status",
        "Diabetes",
        "Sex",
        "Residence",
    ]

    data = pd.get_dummies(data, columns=categorical_cols, drop_first=True)

    # Align with training features
    for col in model.feature_names_in_:
        if col not in data.columns:
            data[col] = 0

    data = data[model.feature_names_in_]

    prediction = model.predict(data)[0]
    return {"risk": int(prediction)}


# -----------------------------
# Feature importance helpers
# -----------------------------
def _aggregate_importances(feature_names, importances):
    agg = {}
    for name, imp in zip(feature_names, importances):
        base = name.split("_")[0]
        agg[base] = agg.get(base, 0) + float(imp)
    return agg


# -----------------------------
# Feature importance endpoint
# -----------------------------
@app.get("/feature-importance")
def feature_importance(
    top_k: int = Query(10, ge=3, le=30),
    mode: str = Query("aggregated", pattern="^(raw|aggregated)$"),
):
    feature_names = list(model.feature_names_in_)
    importances = list(model.feature_importances_)

    if mode == "raw":
        pairs = sorted(
            zip(feature_names, importances),
            key=lambda x: x[1],
            reverse=True,
        )[:top_k]

        total = sum(i for _, i in pairs) or 1.0
        return {
            "mode": "raw",
            "items": [
                {"feature": f, "importance": imp, "pct": imp / total}
                for f, imp in pairs
            ],
        }

    # Aggregated
    agg = _aggregate_importances(feature_names, importances)
    pairs = sorted(agg.items(), key=lambda x: x[1], reverse=True)[:top_k]

    total = sum(i for _, i in pairs) or 1.0
    return {
        "mode": "aggregated",
        "items": [
            {"feature": f, "importance": imp, "pct": imp / total}
            for f, imp in pairs
        ],
    }
