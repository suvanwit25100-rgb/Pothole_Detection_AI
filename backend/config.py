import os
from datetime import timedelta

try:
    from dotenv import load_dotenv
    load_dotenv()
except ImportError:
    pass  # python-dotenv not installed, rely on OS env vars

# --- Database ---
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
DATABASE_URL = os.getenv("DATABASE_URL", f"sqlite:///{os.path.join(BASE_DIR, 'pothole_intelligence.db')}")

# --- JWT ---
JWT_SECRET = os.getenv("JWT_SECRET", "chips-pothole-intelligence-secret-key-2026")
JWT_ALGORITHM = "HS256"
JWT_EXPIRATION = timedelta(hours=24)

# --- File Storage ---
UPLOAD_DIR = os.path.join(BASE_DIR, "uploads")
os.makedirs(UPLOAD_DIR, exist_ok=True)

# --- External APIs ---
MAPILLARY_TOKEN = os.getenv("MAPILLARY_TOKEN", "MLY|26334578672894802|771a08e97e3531be61a22d6f68abf4de")
NOMINATIM_URL = "https://nominatim.openstreetmap.org/reverse"
OPEN_METEO_URL = "https://api.open-meteo.com/v1/forecast"
OVERPASS_URL = "https://overpass-api.de/api/interpreter"

# --- AI Model ---
MODEL_PATH = os.path.join(BASE_DIR, "best.pt")

# --- Complaint Merge Radius (meters) ---
COMPLAINT_MERGE_RADIUS_M = 15

# --- PVI Escalation ---
ESCALATION_DAYS = 7

# --- No external notifications (Using In-App Only) ---

# --- Smart Aggregation & Auto-Escalation ---
AUTO_ESCALATION_THRESHOLD = 3
