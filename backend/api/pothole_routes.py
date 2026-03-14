import os
import shutil
import json
from datetime import datetime
from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, Form
from sqlalchemy.orm import Session
from database.models import get_db, User, Pothole, Report, ReportSource
from auth.dependencies import get_current_user
from ai_service.detector import detect_potholes, detect_potholes_video
from map_service.exif_extractor import extract_gps_from_image, extract_gps_from_video
from map_service.geocoder import reverse_geocode
from complaint_service.complaint_manager import create_or_merge_complaint
from config import UPLOAD_DIR

router = APIRouter(prefix="/api/potholes", tags=["potholes"])


@router.post("/upload")
async def upload_pothole(
    file: UploadFile = File(...),
    latitude: float = Form(None),
    longitude: float = Form(None),
    source: str = Form("upload"),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """
    Handles image upload, AI detection, GPS extraction, and Complaint generation.
    """
    contents = await file.read()
    
    # 1. Store File
    timestamp = datetime.now().strftime("%Y%m%d_%H%M%S")
    file_path = os.path.join(UPLOAD_DIR, f"{timestamp}_{file.filename}")
    with open(file_path, "wb") as f:
        f.write(contents)
    
    # 2. Extract GPS (EXIF fallback)
    lat = latitude
    lng = longitude
    gps_info = extract_gps_from_image(contents)
    if gps_info and not lat:
        lat = gps_info["latitude"]
        lng = gps_info["longitude"]
        
    location_warning = None
    if lat is None or lng is None:
        # Fallback to Default Demo Location (Raipur, Chhattisgarh) if no GPS found
        lat = 21.2514
        lng = 81.6296
        location_warning = "No GPS telemetry found in file or device. Using default demo coordinates (Raipur)."
        
    # 3. AI Detection
    is_video = file.content_type.startswith("video/") or file.filename.lower().endswith((".mp4", ".mov", ".avi"))
    
    if is_video:
        ai_result = detect_potholes_video(file_path)
        # For video GPS, we try extract_gps_from_video
        if latitude is None:
            video_gps = extract_gps_from_video(file_path)
            if video_gps:
                lat, lng = video_gps["latitude"], video_gps["longitude"]
                location_warning = None
    else:
        ai_result = detect_potholes(contents)
        
    if not ai_result["potholes"]:
        return {"status": "NO_POTHOLE_DETECTED", "message": "No sever anomalies detected.", "ai_result": ai_result}
        
    # 4. Reverse Geocoding
    geo_info = reverse_geocode(lat, lng)
    
    # Process the most severe pothole detected in the image for the main complaint record
    best_pothole = max(ai_result["potholes"], key=lambda x: x["confidence"])
    
    # 6. Save Pothole
    new_pothole = Pothole(
        latitude=lat,
        longitude=lng,
        severity=best_pothole["severity"],
        confidence=best_pothole["confidence"],
        bbox=json.dumps(best_pothole["bbox_xyxy"]),
        image_path=file_path,
        road_name=geo_info["road_name"],
        city=geo_info["city"],
        state=geo_info["state"]
    )
    db.add(new_pothole)
    db.commit()
    db.refresh(new_pothole)
    
    # 7. Generate / Merge Complaint
    complaint = create_or_merge_complaint(db, new_pothole, current_user.id)
    
    # 8. Log Report
    report = Report(
        user_id=current_user.id,
        pothole_id=new_pothole.id,
        complaint_id=complaint.id,
        image_path=file_path,
        source=ReportSource(source),
        latitude=lat,
        longitude=lng
    )
    db.add(report)
    db.commit()
    
    return {
        "status": "SUCCESS",
        "complaint_id": complaint.id,
        "pothole_id": new_pothole.id,
        "ai_result": ai_result,
        "location": geo_info,
        "location_warning": location_warning
    }


@router.get("/")
def get_potholes(db: Session = Depends(get_db)):
    """Return all potholes for map dashboard"""
    potholes = db.query(Pothole).all()
    # Serialize for frontend map
    return [{
        "id": f"PH-2026-{p.id}",
        "db_id": p.id,
        "lat": p.latitude,
        "lng": p.longitude,
        "severity": p.severity.value,
        "status": p.complaint.status.value if p.complaint else "unknown",
        "date": p.detected_at.strftime("%Y-%m-%d %H:%M"),
        "road": p.road_name,
        "confidence": p.confidence
    } for p in potholes]
