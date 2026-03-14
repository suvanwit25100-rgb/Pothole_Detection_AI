"""
Complaint Manager — creates, merges, and escalates complaints.
Uses Haversine distance for 15m radius merge (no PostGIS needed).
"""
import math
from datetime import datetime
from sqlalchemy.orm import Session
from database.models import Complaint, Pothole, ComplaintStatus, Severity
from config import COMPLAINT_MERGE_RADIUS_M, AUTO_ESCALATION_THRESHOLD
from notification_service.in_app_notifications import notify_auto_escalation


def haversine_distance(lat1, lon1, lat2, lon2):
    """Calculate distance in meters between two coordinates."""
    R = 6371000  # Earth radius in meters
    phi1 = math.radians(lat1)
    phi2 = math.radians(lat2)
    dphi = math.radians(lat2 - lat1)
    dlambda = math.radians(lon2 - lon1)

    a = math.sin(dphi / 2) ** 2 + math.cos(phi1) * math.cos(phi2) * math.sin(dlambda / 2) ** 2
    c = 2 * math.atan2(math.sqrt(a), math.sqrt(1 - a))

    return R * c


def find_nearby_complaint(db: Session, lat: float, lng: float, radius_m: float = COMPLAINT_MERGE_RADIUS_M):
    """Find an existing complaint within radius of given coordinates."""
    complaints = db.query(Complaint).join(Pothole).filter(
        Complaint.status.in_([ComplaintStatus.reported, ComplaintStatus.in_review, ComplaintStatus.escalated])
    ).all()

    for complaint in complaints:
        pothole = complaint.pothole
        if pothole:
            dist = haversine_distance(lat, lng, pothole.latitude, pothole.longitude)
            if dist <= radius_m:
                return complaint
    return None


def create_or_merge_complaint(
    db: Session,
    pothole: Pothole,
    user_id: int | None = None,
) -> Complaint:
    """
    Create a new complaint or merge into existing one within 15m radius.
    """
    existing = find_nearby_complaint(db, pothole.latitude, pothole.longitude)

    if existing:
        # Merge: increment reports, upgrade severity if new is higher
        existing.num_reports += 1
        existing.updated_at = datetime.utcnow()

        severity_order = {"low": 0, "medium": 1, "high": 2}
        if severity_order.get(pothole.severity.value, 0) > severity_order.get(existing.severity.value, 0):
            existing.severity = pothole.severity

        # --- Smart Auto-Escalation ---
        if existing.num_reports >= AUTO_ESCALATION_THRESHOLD and existing.status != ComplaintStatus.escalated:
            print(f"🔥 AUTO-ESCALATION: Complaint {existing.id} reached {existing.num_reports} reports. Upgrading priority.")
            existing.severity = Severity.high
            existing.status = ComplaintStatus.escalated
            
            # Notify the original reporter (if they exist)
            if existing.reported_by:
                notify_auto_escalation(
                    db=db,
                    user_id=existing.reported_by,
                    complaint_id=existing.id,
                    road_name=existing.road_name or existing.location
                )

        db.commit()
        db.refresh(existing)
        return existing
    else:
        # Create new complaint
        location_str = f"{pothole.latitude:.6f}, {pothole.longitude:.6f}"
        complaint = Complaint(
            pothole_id=pothole.id,
            location=location_str,
            road_name=pothole.road_name or "Unknown Road",
            image_proof=pothole.image_path,
            severity=pothole.severity,
            status=ComplaintStatus.reported,
            reported_by=user_id,
            num_reports=1,
        )
        db.add(complaint)
        db.commit()
        db.refresh(complaint)
        return complaint
