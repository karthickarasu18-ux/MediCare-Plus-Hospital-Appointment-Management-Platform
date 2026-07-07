from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List
import models, schemas
from database import get_db
from dependencies import get_current_user

router = APIRouter(tags=["Advanced"])

def log_action(db: Session, user_id: int, action: str, target: str):
    log = models.AuditLog(user_id=user_id, action=action, target=target)
    db.add(log)
    db.commit()

# --- Emergency Contacts ---
@router.post("/emergency-contacts", response_model=schemas.EmergencyContactOut)
def add_emergency_contact(contact_in: schemas.EmergencyContactCreate, current_user: models.User = Depends(get_current_user), db: Session = Depends(get_db)):
    if current_user.role != "PATIENT":
        raise HTTPException(status_code=403, detail="Only patients can add emergency contacts")
    patient = db.query(models.Patient).filter(models.Patient.user_id == current_user.id).first()
    new_contact = models.EmergencyContact(**contact_in.dict(), patient_id=patient.id)
    db.add(new_contact)
    db.commit()
    db.refresh(new_contact)
    log_action(db, current_user.id, "ADDED_EMERGENCY_CONTACT", f"Contact {new_contact.id}")
    return new_contact

@router.get("/emergency-contacts", response_model=List[schemas.EmergencyContactOut])
def get_emergency_contacts(current_user: models.User = Depends(get_current_user), db: Session = Depends(get_db)):
    if current_user.role != "PATIENT":
        raise HTTPException(status_code=403, detail="Only patients can view their emergency contacts")
    patient = db.query(models.Patient).filter(models.Patient.user_id == current_user.id).first()
    return db.query(models.EmergencyContact).filter(models.EmergencyContact.patient_id == patient.id).all()

@router.get("/emergency-contacts/patient/{patient_id}", response_model=List[schemas.EmergencyContactOut])
def get_patient_emergency_contacts(patient_id: int, current_user: models.User = Depends(get_current_user), db: Session = Depends(get_db)):
    if current_user.role not in ["DOCTOR", "ADMIN"]:
        raise HTTPException(status_code=403, detail="Only doctors and admins can view patient emergency contacts")
    return db.query(models.EmergencyContact).filter(models.EmergencyContact.patient_id == patient_id).all()

# --- Doctor Schedule ---
@router.post("/schedules", response_model=schemas.DoctorScheduleOut)
def add_schedule(schedule_in: schemas.DoctorScheduleCreate, current_user: models.User = Depends(get_current_user), db: Session = Depends(get_db)):
    if current_user.role != "DOCTOR":
        raise HTTPException(status_code=403, detail="Only doctors can manage schedules")
    doctor = db.query(models.Doctor).filter(models.Doctor.user_id == current_user.id).first()
    new_schedule = models.DoctorSchedule(**schedule_in.dict(), doctor_id=doctor.id)
    db.add(new_schedule)
    db.commit()
    db.refresh(new_schedule)
    log_action(db, current_user.id, "ADDED_SCHEDULE", f"Schedule {new_schedule.id}")
    return new_schedule

@router.get("/schedules/{doctor_id}", response_model=List[schemas.DoctorScheduleOut])
def get_doctor_schedules(doctor_id: int, db: Session = Depends(get_db)):
    return db.query(models.DoctorSchedule).filter(models.DoctorSchedule.doctor_id == doctor_id).all()

# --- Reports & Downloads (Mock) ---
@router.get("/reports/prescription/{prescription_id}")
def generate_prescription_report(prescription_id: int, current_user: models.User = Depends(get_current_user), db: Session = Depends(get_db)):
    # In a real app, this would generate a PDF and return the URL or file stream.
    log_action(db, current_user.id, "GENERATED_REPORT", f"Prescription {prescription_id}")
    return {"status": "success", "download_url": f"http://localhost:8000/static/reports/prescription_{prescription_id}.pdf"}
