from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.security import OAuth2PasswordRequestForm
from sqlalchemy.orm import Session
from datetime import timedelta
import models, schemas, auth_utils
from database import get_db

router = APIRouter(prefix="/auth", tags=["Authentication"])

@router.post("/register", response_model=schemas.UserOut)
def register(user_in: schemas.UserCreate, db: Session = Depends(get_db)):
    db_user = db.query(models.User).filter(models.User.email == user_in.email).first()
    if db_user:
        raise HTTPException(status_code=400, detail="Email already registered")
    
    hashed_password = auth_utils.get_password_hash(user_in.password)
    
    new_user = models.User(
        email=user_in.email,
        hashed_password=hashed_password,
        role=user_in.role
    )
    db.add(new_user)
    db.commit()
    db.refresh(new_user)

    # Optional: Create associated Patient or Doctor record
    if user_in.role == "PATIENT":
        new_patient = models.Patient(
            user_id=new_user.id,
            full_name=user_in.full_name,
            phone=user_in.phone
        )
        db.add(new_patient)
        db.commit()
    elif user_in.role == "DOCTOR":
        new_doctor = models.Doctor(
            user_id=new_user.id,
            full_name=user_in.full_name
        )
        db.add(new_doctor)
        db.commit()

    return new_user

@router.post("/login", response_model=schemas.Token)
def login(form_data: OAuth2PasswordRequestForm = Depends(), db: Session = Depends(get_db)):
    user = db.query(models.User).filter(models.User.email == form_data.username).first()
    if not user or not auth_utils.verify_password(form_data.password, user.hashed_password):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect email or password",
            headers={"WWW-Authenticate": "Bearer"},
        )
    
    access_token_expires = timedelta(minutes=auth_utils.ACCESS_TOKEN_EXPIRE_MINUTES)
    access_token = auth_utils.create_access_token(
        data={"sub": user.email, "role": user.role}, expires_delta=access_token_expires
    )
    
    # Create Audit Log for Login
    log = models.AuditLog(user_id=user.id, action="LOGIN", target="System")
    db.add(log)
    db.commit()

    return {"access_token": access_token, "token_type": "bearer", "role": user.role}

import uuid

@router.post('/forgot-password')
def forgot_password(req: schemas.PasswordResetRequest, db: Session = Depends(get_db)):
    user = db.query(models.User).filter(models.User.email == req.email).first()
    if user:
        reset_token = str(uuid.uuid4())
        user.reset_token = reset_token
        db.commit()
        # In MVP, we return the token in response so frontend can proceed (simulate email)
        return {'status': 'success', 'message': 'Password reset link sent to email', 'dev_token': reset_token}
    return {'status': 'success', 'message': 'If email exists, a reset link was sent.'}

@router.post('/reset-password')
def reset_password(req: schemas.PasswordResetConfirm, db: Session = Depends(get_db)):
    user = db.query(models.User).filter(models.User.reset_token == req.token).first()
    if not user:
        raise HTTPException(status_code=400, detail='Invalid or expired token')
    
    user.hashed_password = auth_utils.get_password_hash(req.new_password)
    user.reset_token = None
    db.commit()
    return {'status': 'success', 'message': 'Password has been reset successfully'}
