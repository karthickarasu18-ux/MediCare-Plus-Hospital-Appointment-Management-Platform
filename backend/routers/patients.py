from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List
import models, schemas, auth_utils
from database import get_db

router = APIRouter(prefix="/patients", tags=["Patients"])

from dependencies import get_current_user

@router.get("/me", response_model=schemas.PatientOut)
def get_my_profile(current_user: models.User = Depends(get_current_user), db: Session = Depends(get_db)):
    if current_user.role != "PATIENT":
        raise HTTPException(status_code=403, detail="Not authorized")
    patient = db.query(models.Patient).filter(models.Patient.user_id == current_user.id).first()
    if not patient:
        # Auto-create patient profile if it was somehow missed during registration
        patient = models.Patient(user_id=current_user.id, full_name=current_user.email.split('@')[0])
        db.add(patient)
        db.commit()
        db.refresh(patient)
    return patient

@router.put("/me", response_model=schemas.PatientOut)
def update_my_profile(patient_in: schemas.PatientUpdate, current_user: models.User = Depends(get_current_user), db: Session = Depends(get_db)):
    if current_user.role != "PATIENT":
        raise HTTPException(status_code=403, detail="Not authorized")
    patient = db.query(models.Patient).filter(models.Patient.user_id == current_user.id).first()
    if not patient:
        raise HTTPException(status_code=404, detail="Patient profile not found")
    
    for var, value in vars(patient_in).items():
        if value is not None:
            setattr(patient, var, value)
    
    db.commit()
    db.refresh(patient)
    return patient

@router.get("/", response_model=List[schemas.PatientOut])
def get_all_patients(current_user: models.User = Depends(get_current_user), db: Session = Depends(get_db)):
    if current_user.role not in ["ADMIN", "DOCTOR"]:
        raise HTTPException(status_code=403, detail="Not authorized")
    return db.query(models.Patient).all()
