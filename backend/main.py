from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from database.models import init_db
from api import auth_routes, pothole_routes, complaint_routes, prediction_routes, admin_routes, notification_routes

# Initialize Database tables
init_db()

app = FastAPI(
    title="Autonomous Pothole Intelligence API",
    description="Production backend running PostgreSQL Models (simulated via SQLite) and JWT Auth"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Register routers
app.include_router(auth_routes.router)
app.include_router(pothole_routes.router)
app.include_router(complaint_routes.router)
app.include_router(prediction_routes.router)
app.include_router(admin_routes.router)
app.include_router(notification_routes.router)

@app.get("/")
def read_root():
    return {"status": "ok", "message": "Autonomous Pothole Intelligence API Production Mode Active"}
