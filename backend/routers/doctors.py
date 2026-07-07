from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List
import models, schemas
from database import get_db
from dependencies import get_current_user

router = APIRouter(prefix="/doctors", tags=["Doctors"])

@router.get("/", response_model=List[schemas.DoctorOut])
def get_all_doctors(db: Session = Depends(get_db)):
    return db.query(models.Doctor).all()

@router.get("/me", response_model=schemas.DoctorOut)
def get_my_doctor_profile(current_user: models.User = Depends(get_current_user), db: Session = Depends(get_db)):
    if current_user.role != "DOCTOR":
        raise HTTPException(status_code=403, detail="Not authorized")
    doctor = db.query(models.Doctor).filter(models.Doctor.user_id == current_user.id).first()
    if not doctor:
        # Auto-create doctor profile if it was somehow missed during registration
        doctor = models.Doctor(user_id=current_user.id, full_name=current_user.email.split('@')[0])
        db.add(doctor)
        db.commit()
        db.refresh(doctor)
    return doctor

@router.put("/me", response_model=schemas.DoctorOut)
def update_my_doctor_profile(doctor_in: schemas.DoctorUpdate, current_user: models.User = Depends(get_current_user), db: Session = Depends(get_db)):
    if current_user.role != "DOCTOR":
        raise HTTPException(status_code=403, detail="Not authorized")
    doctor = db.query(models.Doctor).filter(models.Doctor.user_id == current_user.id).first()
    if not doctor:
        raise HTTPException(status_code=404, detail="Doctor profile not found")
    
    for var, value in vars(doctor_in).items():
        if value is not None:
            setattr(doctor, var, value)
            
    db.commit()
    db.refresh(doctor)
    return doctor

# --- Schedule Management ---

@router.get("/me/schedule", response_model=List[schemas.DoctorScheduleOut])
def get_my_schedule(current_user: models.User = Depends(get_current_user), db: Session = Depends(get_db)):
    if current_user.role != "DOCTOR":
        raise HTTPException(status_code=403, detail="Not authorized")
    doctor = db.query(models.Doctor).filter(models.Doctor.user_id == current_user.id).first()
    return db.query(models.DoctorSchedule).filter(models.DoctorSchedule.doctor_id == doctor.id).all()

@router.post("/me/schedule", response_model=schemas.DoctorScheduleOut)
def add_schedule_slot(schedule_in: schemas.DoctorScheduleCreate, current_user: models.User = Depends(get_current_user), db: Session = Depends(get_db)):
    if current_user.role != "DOCTOR":
        raise HTTPException(status_code=403, detail="Not authorized")
    doctor = db.query(models.Doctor).filter(models.Doctor.user_id == current_user.id).first()
    
    new_slot = models.DoctorSchedule(
        doctor_id=doctor.id,
        day_of_week=schedule_in.day_of_week,
        start_time=schedule_in.start_time,
        end_time=schedule_in.end_time
    )
    db.add(new_slot)
    db.commit()
    db.refresh(new_slot)
    return new_slot

@router.delete("/me/schedule/{schedule_id}")
def delete_schedule_slot(schedule_id: int, current_user: models.User = Depends(get_current_user), db: Session = Depends(get_db)):
    if current_user.role != "DOCTOR":
        raise HTTPException(status_code=403, detail="Not authorized")
    doctor = db.query(models.Doctor).filter(models.Doctor.user_id == current_user.id).first()
    
    slot = db.query(models.DoctorSchedule).filter(models.DoctorSchedule.id == schedule_id, models.DoctorSchedule.doctor_id == doctor.id).first()
    if not slot:
        raise HTTPException(status_code=404, detail="Schedule slot not found")
        
    db.delete(slot)
    db.commit()
    return {"detail": "Slot deleted successfully"}

@router.get("/{doctor_id}", response_model=schemas.DoctorOut)
def get_doctor_by_id(doctor_id: int, db: Session = Depends(get_db)):
    doctor = db.query(models.Doctor).filter(models.Doctor.id == doctor_id).first()
    if not doctor:
        raise HTTPException(status_code=404, detail="Doctor not found")
    return doctor
