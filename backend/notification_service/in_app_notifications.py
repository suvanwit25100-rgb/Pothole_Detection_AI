"""
In-App Notification Service for R.A.A.H.
Creates persistent alerts in the database for citizens.
"""
from sqlalchemy.orm import Session
from database.models import Notification

def create_in_app_notification(db: Session, user_id: int, title: str, message: str, type: str = "info") -> Notification:
    """Creates a persistent in-app notification entry."""
    notification = Notification(
        user_id=user_id,
        title=title,
        message=message,
        type=type,
        is_read=0
    )
    db.add(notification)
    db.commit()
    db.refresh(notification)
    return notification

def notify_resolution(db: Session, user_id: int, complaint_id: int, road_name: str):
    """Specific helper for resolution in-app alerts."""
    return create_in_app_notification(
        db, user_id, 
        "Complaint Resolved ✅", 
        f"Your complaint PG-COMP-2026-{complaint_id} for {road_name} has been marked as resolved.",
        "success"
    )

def notify_escalation(db: Session, user_id: int, complaint_id: int, road_name: str):
    """Specific helper for escalation in-app alerts."""
    return create_in_app_notification(
        db, user_id, 
        "Complaint Escalated ⚠", 
        f"Your complaint PG-COMP-2026-{complaint_id} for {road_name} has been escalated for priority repair.",
        "warning"
    )
def notify_auto_escalation(db: Session, user_id: int, complaint_id: int, road_name: str):
    """Specific helper for automated community-driven escalation."""
    return create_in_app_notification(
        db, user_id, 
        "Community Priority Alert 🔴", 
        f"Multiple reports received for {road_name}. Your complaint PG-COMP-2026-{complaint_id} has been automatically escalated for urgent repair.",
        "error"
    )
