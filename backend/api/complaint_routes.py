from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from sqlalchemy import func
from pydantic import BaseModel
from typing import Optional
from database.models import get_db, Complaint, ComplaintStatus, UserRole, AdminAction, User, Report
from auth.dependencies import get_current_user, require_admin
from notification_service.in_app_notifications import notify_resolution, notify_escalation

router = APIRouter(prefix="/api/complaints", tags=["complaints"])

class ComplaintUpdate(BaseModel):
    status: Optional[str] = None
    note: Optional[str] = None


@router.get("/stats")
def get_complaint_stats(db: Session = Depends(get_db)):
    """Aggregation for Dashboard KPI Cards"""
    total = db.query(func.count(Complaint.id)).scalar()
    high_severity = db.query(func.count(Complaint.id)).filter(Complaint.severity == "high").scalar()
    awaiting = db.query(func.count(Complaint.id)).filter(Complaint.status.in_(["reported", "in_review", "escalated"])).scalar()
    resolved = db.query(func.count(Complaint.id)).filter(Complaint.status == "resolved").scalar()
    
    return {
        "total_detections": total,
        "high_severity": high_severity,
        "awaiting_repair": awaiting,
        "resolved_30d": resolved  # Simplified for the moment
    }


@router.get("/")
def list_complaints(db: Session = Depends(get_db), current_user = Depends(get_current_user)):
    """Roles: Admin sees all. Citizens see their own."""
    if current_user.role in (UserRole.admin, UserRole.superadmin):
        complaints = db.query(Complaint).order_by(Complaint.created_at.desc()).all()
    else:
        # Citizen should see any complaint they have contributed a report to
        complaints = db.query(Complaint).join(Report).filter(
            Report.user_id == current_user.id
        ).distinct().order_by(Complaint.created_at.desc()).all()
        
    return [{
        "id": f"PG-COMP-2026-{c.id}",
        "db_id": c.id,
        "location": c.location,
        "road_name": c.road_name,
        "severity": c.severity.value,
        "status": c.status.value,
        "num_reports": c.num_reports,
        "date": c.created_at.strftime("%Y-%m-%d %H:%M")
    } for c in complaints]


@router.patch("/{complaint_id}")
def update_complaint(complaint_id: int, update: ComplaintUpdate, db: Session = Depends(get_db), admin = Depends(require_admin)):
    """Admin action to update status or add notes"""
    complaint = db.query(Complaint).filter(Complaint.id == complaint_id).first()
    if not complaint:
        raise HTTPException(status_code=404, detail="Complaint not found")
        
    if update.status:
        try:
            complaint.status = ComplaintStatus(update.status)
        except ValueError:
            raise HTTPException(status_code=400, detail="Invalid status")
            
    if update.note or update.status:
        action = AdminAction(
            complaint_id=complaint.id,
            admin_id=admin.id,
            action=f"Changed status to {update.status}" if update.status else "add_note",
            notes=update.note
        )
        db.add(action)
        
    db.commit()

    # --- Send alerts on status change ---
    print(f"DEBUG: Status changed to {update.status}. Reported by: {complaint.reported_by}")
    if update.status in ("resolved", "escalated") and complaint.reported_by:
        reporter = db.query(User).filter(User.id == complaint.reported_by).first()
        if reporter:
            print(f"DEBUG: Attempting to notify {reporter.name}")
            
            if update.status == "resolved":
                # In-App Notification
                notify_resolution(
                    db=db,
                    user_id=reporter.id,
                    complaint_id=complaint.id,
                    road_name=complaint.road_name or complaint.location
                )

            elif update.status == "escalated":
                # In-App Notification
                notify_escalation(
                    db=db,
                    user_id=reporter.id,
                    complaint_id=complaint.id,
                    road_name=complaint.road_name or complaint.location
                )
        else:
            print(f"DEBUG: No reporter found for ID {complaint.reported_by}")

    return {"message": "Complaint updated successfully, citizen notified in-portal"}
