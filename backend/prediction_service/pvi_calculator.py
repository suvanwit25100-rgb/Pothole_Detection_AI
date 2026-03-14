"""
Pothole Vulnerability Index (PVI) Calculator.
Now powered by RAAH-Predict AI Engine.
"""
from sqlalchemy.orm import Session
from database.models import Prediction, RiskLevel
from ai_service.prediction_engine import RAAHPredictAI


def calculate_and_store_pvi(db: Session, lat: float, lng: float) -> dict:
    """Calculate PVI using AI Engine, store in database, and return full metadata."""
    ai_engine = RAAHPredictAI(db)
    result = ai_engine.predict(lat, lng)

    prediction = Prediction(
        latitude=lat,
        longitude=lng,
        pvi_score=result["pvi_score"],
        risk_level=result["risk_level"],
        rainfall_mm=result["metrics"]["weather"]["daily_rain"],
        temperature_c=result["metrics"]["weather"]["temp_curr"],
        road_type=result["metrics"]["road_type"],
    )
    db.add(prediction)
    db.commit()
    db.refresh(prediction)
    
    # Merge DB ID into results for frontend context
    result["id"] = prediction.id
    return result
