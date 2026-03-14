from sqlalchemy import create_engine, Column, Integer, String, Float, DateTime, Text, ForeignKey, Enum as SAEnum
from sqlalchemy.orm import declarative_base, sessionmaker, relationship
from datetime import datetime
import enum
from config import DATABASE_URL

engine = create_engine(DATABASE_URL, connect_args={"check_same_thread": False} if "sqlite" in DATABASE_URL else {})
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
Base = declarative_base()


# --- Enums ---
class UserRole(str, enum.Enum):
    citizen = "citizen"
    admin = "admin"
    superadmin = "superadmin"

class Severity(str, enum.Enum):
    low = "low"
    medium = "medium"
    high = "high"

class ComplaintStatus(str, enum.Enum):
    reported = "reported"
    in_review = "in_review"
    resolved = "resolved"
    escalated = "escalated"

class ReportSource(str, enum.Enum):
    upload = "upload"
    dashcam = "dashcam"
    mapillary = "mapillary"
    camera = "camera"

class RiskLevel(str, enum.Enum):
    low = "low"
    medium = "medium"
    high = "high"


# --- Models ---
class User(Base):
    __tablename__ = "users"
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(255), nullable=False)
    dob = Column(String(20), nullable=True)
    email = Column(String(255), unique=True, index=True, nullable=False)
    phone = Column(String(20), nullable=True)
    hashed_password = Column(String(255), nullable=False)
    role = Column(SAEnum(UserRole), default=UserRole.citizen, nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow)

    reports = relationship("Report", back_populates="user")


class Pothole(Base):
    __tablename__ = "potholes"
    id = Column(Integer, primary_key=True, index=True)
    latitude = Column(Float, nullable=False)
    longitude = Column(Float, nullable=False)
    severity = Column(SAEnum(Severity), nullable=False)
    confidence = Column(Float, nullable=True)
    bbox = Column(String(255), nullable=True)  # JSON string "[x,y,w,h]"
    image_path = Column(String(500), nullable=True)
    road_name = Column(String(500), nullable=True)
    city = Column(String(255), nullable=True)
    state = Column(String(255), nullable=True)
    detected_at = Column(DateTime, default=datetime.utcnow)

    complaint = relationship("Complaint", back_populates="pothole", uselist=False)
    reports = relationship("Report", back_populates="pothole")


class Complaint(Base):
    __tablename__ = "complaints"
    id = Column(Integer, primary_key=True, index=True)
    pothole_id = Column(Integer, ForeignKey("potholes.id"), nullable=False)
    location = Column(String(500), nullable=True)
    road_name = Column(String(500), nullable=True)
    image_proof = Column(String(500), nullable=True)
    severity = Column(SAEnum(Severity), nullable=False)
    status = Column(SAEnum(ComplaintStatus), default=ComplaintStatus.reported)
    reported_by = Column(Integer, ForeignKey("users.id"), nullable=True)
    num_reports = Column(Integer, default=1)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    pothole = relationship("Pothole", back_populates="complaint")
    admin_actions = relationship("AdminAction", back_populates="complaint")


class Report(Base):
    __tablename__ = "reports"
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=True)
    pothole_id = Column(Integer, ForeignKey("potholes.id"), nullable=True)
    complaint_id = Column(Integer, ForeignKey("complaints.id"), nullable=True)
    image_path = Column(String(500), nullable=True)
    source = Column(SAEnum(ReportSource), default=ReportSource.upload)
    latitude = Column(Float, nullable=True)
    longitude = Column(Float, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)

    user = relationship("User", back_populates="reports")
    pothole = relationship("Pothole", back_populates="reports")


class Prediction(Base):
    __tablename__ = "predictions"
    id = Column(Integer, primary_key=True, index=True)
    latitude = Column(Float, nullable=False)
    longitude = Column(Float, nullable=False)
    pvi_score = Column(Float, nullable=False)  # 0-100
    risk_level = Column(SAEnum(RiskLevel), nullable=False)
    rainfall_mm = Column(Float, nullable=True)
    temperature_c = Column(Float, nullable=True)
    road_type = Column(String(50), nullable=True)
    calculated_at = Column(DateTime, default=datetime.utcnow)


class AdminAction(Base):
    __tablename__ = "admin_actions"
    id = Column(Integer, primary_key=True, index=True)
    complaint_id = Column(Integer, ForeignKey("complaints.id"), nullable=False)
    admin_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    action = Column(String(50), nullable=False)  # mark_repaired, escalate, add_note
    notes = Column(Text, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)

    complaint = relationship("Complaint", back_populates="admin_actions")


class Notification(Base):
    __tablename__ = "notifications"
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    title = Column(String(255), nullable=False)
    message = Column(Text, nullable=False)
    type = Column(String(50), default="info")  # info, success, warning, error
    is_read = Column(Integer, default=0) # 0 for unread, 1 for read
    created_at = Column(DateTime, default=datetime.utcnow)

    user = relationship("User", back_populates="notifications")


# --- Relationships Update ---
User.notifications = relationship("Notification", back_populates="user")


# --- DB Dependency ---
def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


def init_db():
    """Create all tables."""
    Base.metadata.create_all(bind=engine)
