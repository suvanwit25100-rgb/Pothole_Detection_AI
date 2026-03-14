from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from sqlalchemy import func, desc
from pydantic import BaseModel
from typing import Optional
from database.models import get_db, User, UserRole, Complaint, Pothole, AdminAction, Report, Prediction, Severity, ComplaintStatus
from auth.dependencies import require_admin

router = APIRouter(prefix="/api/admin", tags=["admin"])


class RoleUpdate(BaseModel):
    role: str


# ── Users ──────────────────────────────────────────────
@router.get("/users")
def list_users(db: Session = Depends(get_db), admin=Depends(require_admin)):
    users = db.query(User).order_by(User.created_at.desc()).all()
    return [{
        "id": u.id,
        "name": u.name,
        "email": u.email,
        "role": u.role.value,
        "phone": u.phone,
        "created_at": u.created_at.strftime("%Y-%m-%d %H:%M") if u.created_at else None,
    } for u in users]


@router.patch("/users/{user_id}/role")
def update_user_role(user_id: int, update: RoleUpdate, db: Session = Depends(get_db), admin=Depends(require_admin)):
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    try:
        user.role = UserRole(update.role)
    except ValueError:
        raise HTTPException(status_code=400, detail="Invalid role")
    db.commit()
    return {"message": f"User {user.name} role updated to {update.role}"}


@router.delete("/users/{user_id}")
def delete_user(user_id: int, db: Session = Depends(get_db), admin=Depends(require_admin)):
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    db.delete(user)
    db.commit()
    return {"message": "User removed"}


# ── Analytics ──────────────────────────────────────────
@router.get("/analytics")
def get_analytics(db: Session = Depends(get_db), admin=Depends(require_admin)):
    total_potholes = db.query(func.count(Pothole.id)).scalar()
    total_complaints = db.query(func.count(Complaint.id)).scalar()
    total_users = db.query(func.count(User.id)).scalar()
    total_reports = db.query(func.count(Report.id)).scalar()

    # Severity breakdown
    severity_counts = {}
    for sev in Severity:
        severity_counts[sev.value] = db.query(func.count(Complaint.id)).filter(Complaint.severity == sev).scalar()

    # Status breakdown
    status_counts = {}
    for st in ComplaintStatus:
        status_counts[st.value] = db.query(func.count(Complaint.id)).filter(Complaint.status == st).scalar()

    # Top affected roads
    top_roads_q = db.query(
        Pothole.road_name, func.count(Pothole.id).label("count")
    ).filter(Pothole.road_name.isnot(None)).group_by(Pothole.road_name).order_by(desc("count")).limit(5).all()
    top_roads = [{"road": r[0], "count": r[1]} for r in top_roads_q]

    # Average response time (simplified: avg days from created_at to updated_at for resolved)
    resolved = db.query(Complaint).filter(Complaint.status == ComplaintStatus.resolved).all()
    if resolved:
        total_days = sum([(c.updated_at - c.created_at).days for c in resolved])
        avg_response = round(total_days / len(resolved), 1)
    else:
        avg_response = 0

    return {
        "total_potholes": total_potholes,
        "total_complaints": total_complaints,
        "total_users": total_users,
        "total_reports": total_reports,
        "severity_breakdown": severity_counts,
        "status_breakdown": status_counts,
        "top_roads": top_roads,
        "avg_response_days": avg_response,
    }


# ── Activity Log ──────────────────────────────────────
@router.get("/activity-log")
def get_activity_log(db: Session = Depends(get_db), admin=Depends(require_admin)):
    actions = db.query(AdminAction).order_by(AdminAction.created_at.desc()).limit(50).all()
    results = []
    for a in actions:
        admin_user = db.query(User).filter(User.id == a.admin_id).first()
        results.append({
            "id": a.id,
            "complaint_id": a.complaint_id,
            "admin_name": admin_user.name if admin_user else "System",
            "action": a.action,
            "notes": a.notes,
            "timestamp": a.created_at.strftime("%Y-%m-%d %H:%M") if a.created_at else None,
        })
    return results


# ── Complaint Timeline ─────────────────────────────────
@router.get("/complaints/{complaint_id}/timeline")
def get_complaint_timeline(complaint_id: int, db: Session = Depends(get_db), admin=Depends(require_admin)):
    complaint = db.query(Complaint).filter(Complaint.id == complaint_id).first()
    if not complaint:
        raise HTTPException(status_code=404, detail="Complaint not found")

    actions = db.query(AdminAction).filter(
        AdminAction.complaint_id == complaint_id
    ).order_by(AdminAction.created_at.asc()).all()

    timeline = [{
        "type": "created",
        "description": f"Complaint filed — Severity: {complaint.severity.value.upper()}",
        "timestamp": complaint.created_at.strftime("%Y-%m-%d %H:%M"),
    }]

    for a in actions:
        admin_user = db.query(User).filter(User.id == a.admin_id).first()
        timeline.append({
            "type": "action",
            "description": a.action,
            "notes": a.notes,
            "admin": admin_user.name if admin_user else "System",
            "timestamp": a.created_at.strftime("%Y-%m-%d %H:%M") if a.created_at else None,
        })

    return timeline


# ── Map Data (Unified) ─────────────────────────────────
@router.get("/map-data")
def get_map_data(db: Session = Depends(get_db), admin=Depends(require_admin)):
    """Returns all potholes, citizen reports, and predictions for the admin map"""
    # Potholes
    potholes = db.query(Pothole).all()
    pothole_list = [{
        "id": p.id,
        "lat": p.latitude,
        "lng": p.longitude,
        "severity": p.severity.value,
        "confidence": p.confidence,
        "road": p.road_name,
        "city": p.city,
        "status": p.complaint.status.value if p.complaint else "unknown",
        "date": p.detected_at.strftime("%Y-%m-%d %H:%M") if p.detected_at else None,
    } for p in potholes]

    # Citizen Reports
    reports = db.query(Report).all()
    report_list = []
    for r in reports:
        user = db.query(User).filter(User.id == r.user_id).first()
        report_list.append({
            "id": r.id,
            "lat": r.latitude,
            "lng": r.longitude,
            "source": r.source.value if r.source else "upload",
            "user_name": user.name if user else "Anonymous",
            "date": r.created_at.strftime("%Y-%m-%d %H:%M") if r.created_at else None,
        })

    # Predictions
    predictions = db.query(Prediction).all()
    prediction_list = [{
        "id": p.id,
        "lat": p.latitude,
        "lng": p.longitude,
        "pvi_score": p.pvi_score,
        "risk_level": p.risk_level.value,
        "rainfall_mm": p.rainfall_mm,
        "temperature_c": p.temperature_c,
        "road_type": p.road_type,
    } for p in predictions]

    return {
        "potholes": pothole_list,
        "reports": report_list,
        "predictions": prediction_list,
    }
