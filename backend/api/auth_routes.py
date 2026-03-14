from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from pydantic import BaseModel
from database.models import get_db, User
from auth.jwt_handler import hash_password, verify_password, create_access_token
from auth.dependencies import get_current_user

router = APIRouter(prefix="/api/auth", tags=["auth"])


class UserCreate(BaseModel):
    name: str
    dob: str
    email: str
    phone: str
    password: str

class UserLogin(BaseModel):
    email: str
    password: str

class Token(BaseModel):
    access_token: str
    token_type: str
    redirect: str
    user: dict


@router.post("/signup", response_model=Token)
def signup(user: UserCreate, db: Session = Depends(get_db)):
    db_user = db.query(User).filter(User.email == user.email).first()
    if db_user:
        raise HTTPException(status_code=400, detail="Email already registered")
    
    hashed_pwd = hash_password(user.password)
    new_user = User(
        name=user.name,
        dob=user.dob,
        email=user.email,
        phone=user.phone,
        hashed_password=hashed_pwd,
    )
    db.add(new_user)
    db.commit()
    db.refresh(new_user)
    
    access_token = create_access_token(data={"sub": str(new_user.id), "role": new_user.role.value})
    return {
        "access_token": access_token, 
        "token_type": "bearer",
        "redirect": "/portal/dashboard",
        "user": {"name": new_user.name, "role": new_user.role.value}
    }


@router.post("/login", response_model=Token)
def login(user: UserLogin, db: Session = Depends(get_db)):
    db_user = db.query(User).filter(User.email == user.email).first()
    if not db_user or not verify_password(user.password, db_user.hashed_password):
        raise HTTPException(status_code=401, detail="Invalid email or password")
    
    access_token = create_access_token(data={"sub": str(db_user.id), "role": db_user.role.value})
    
    # Role-based redirect
    if db_user.role.value in ("admin", "superadmin"):
        redirect_url = "/portal/admin"
    else:
        redirect_url = "/portal/dashboard"
    
    return {
        "access_token": access_token, 
        "token_type": "bearer",
        "redirect": redirect_url,
        "user": {"name": db_user.name, "role": db_user.role.value}
    }


@router.get("/me")
def read_users_me(current_user: User = Depends(get_current_user)):
    return {
        "id": current_user.id,
        "name": current_user.name,
        "email": current_user.email,
        "role": current_user.role.value
    }
