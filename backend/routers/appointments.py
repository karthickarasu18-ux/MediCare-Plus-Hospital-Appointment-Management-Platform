from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List
import models, schemas
from database import get_db
from dependencies import get_current_user

router = APIRouter(prefix="/appointments", tags=["Appointments"])

@router.post("/", response_model=schemas.AppointmentOut)
def book_appointment(appointment_in: schemas.AppointmentCreate, current_user: models.User = Depends(get_current_user), db: Session = Depends(get_db)):
    if current_user.role != "PATIENT":
        raise HTTPException(status_code=403, detail="Only patients can book appointments")
    
    patient = db.query(models.Patient).filter(models.Patient.user_id == current_user.id).first()
    if not patient:
        raise HTTPException(status_code=404, detail="Patient profile not found")

    new_appointment = models.Appointment(
        patient_id=patient.id,
        doctor_id=appointment_in.doctor_id,
        date=appointment_in.date,
        time=appointment_in.time,
        notes=appointment_in.notes
    )
    db.add(new_appointment)
    db.commit()
    db.refresh(new_appointment)
    return new_appointment

@router.get("/me", response_model=List[schemas.AppointmentOut])
def get_my_appointments(current_user: models.User = Depends(get_current_user), db: Session = Depends(get_db)):
    if current_user.role == "PATIENT":
        patient = db.query(models.Patient).filter(models.Patient.user_id == current_user.id).first()
        if not patient:
            return []
        return db.query(models.Appointment).filter(models.Appointment.patient_id == patient.id).all()
    elif current_user.role == "DOCTOR":
        doctor = db.query(models.Doctor).filter(models.Doctor.user_id == current_user.id).first()
        if not doctor:
            return []
        return db.query(models.Appointment).filter(models.Appointment.doctor_id == doctor.id).all()
    else:
        raise HTTPException(status_code=403, detail="Not authorized")

@router.get("/", response_model=List[schemas.AppointmentOut])
def get_all_appointments(current_user: models.User = Depends(get_current_user), db: Session = Depends(get_db)):
    if current_user.role != "ADMIN":
        raise HTTPException(status_code=403, detail="Only admins can view all appointments")
    return db.query(models.Appointment).all()

@router.put("/{appointment_id}/status", response_model=schemas.AppointmentOut)
def update_appointment_status(appointment_id: int, status_update: schemas.AppointmentStatusUpdate, current_user: models.User = Depends(get_current_user), db: Session = Depends(get_db)):
    if current_user.role not in ["DOCTOR", "ADMIN"]:
        raise HTTPException(status_code=403, detail="Not authorized")
    
    appointment = db.query(models.Appointment).filter(models.Appointment.id == appointment_id).first()
    if not appointment:
        raise HTTPException(status_code=404, detail="Appointment not found")
    
    if current_user.role == "DOCTOR":
        doctor = db.query(models.Doctor).filter(models.Doctor.user_id == current_user.id).first()
        if appointment.doctor_id != doctor.id:
            raise HTTPException(status_code=403, detail="Not your appointment")
            
    appointment.status = status_update.status
    db.commit()
    db.refresh(appointment)
    return appointment
