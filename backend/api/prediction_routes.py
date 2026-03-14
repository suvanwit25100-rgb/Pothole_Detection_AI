from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from pydantic import BaseModel
from database.models import get_db, Prediction
from auth.dependencies import require_admin
from prediction_service.pvi_calculator import calculate_and_store_pvi

router = APIRouter(prefix="/api/predictions", tags=["predictions"])

class PVILocation(BaseModel):
    latitude: float
    longitude: float


@router.get("/")
def get_predictions(db: Session = Depends(get_db)):
    """Fetch all PVI data for the risk heatmap"""
    preds = db.query(Prediction).all()
    return [{
        "id": p.id,
        "lat": p.latitude,
        "lng": p.longitude,
        "pvi_score": p.pvi_score,
        "risk_level": p.risk_level.value,
        "rainfall_mm": p.rainfall_mm,
        "temperature_c": p.temperature_c,
        "road_type": p.road_type,
        "date": p.calculated_at.strftime("%Y-%m-%d")
    } for p in preds]


@router.post("/calculate")
def calculate_pvi(location: PVILocation, db: Session = Depends(get_db)):
    """Trigger PVI calculation and return full metadata"""
    result = calculate_and_store_pvi(db, location.latitude, location.longitude)
    return result
