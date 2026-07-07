from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
import models, schemas
from database import get_db
from dependencies import get_current_user
import uuid
import datetime

router = APIRouter(prefix="/engagement", tags=["Patient Engagement"])

# --- Telemedicine ---
@router.post("/telemedicine", response_model=schemas.TelemedicineSessionOut)
def create_telemedicine_session(session: schemas.TelemedicineSessionCreate, db: Session = Depends(get_db), current_user: models.User = Depends(get_current_user)):
    
    existing = db.query(models.TelemedicineSession).filter(models.TelemedicineSession.appointment_id == session.appointment_id).first()
    if existing:
        return existing
        
    new_session = models.TelemedicineSession(
        appointment_id=session.appointment_id,
        meeting_link=session.meeting_link or f"https://meet.jit.si/MedicarePlus_{uuid.uuid4().hex[:12]}",
        status="Scheduled"
    )
    db.add(new_session)
    db.commit()
    db.refresh(new_session)
    return new_session

@router.get("/telemedicine/{appointment_id}", response_model=schemas.TelemedicineSessionOut)
def get_telemedicine_session(appointment_id: int, db: Session = Depends(get_db), current_user: models.User = Depends(get_current_user)):
    session = db.query(models.TelemedicineSession).filter(models.TelemedicineSession.appointment_id == appointment_id).first()
    if not session:
        # If it doesn't exist yet due to a race condition, automatically create a deterministic one
        new_session = models.TelemedicineSession(
            appointment_id=appointment_id,
            meeting_link=f"https://meet.jit.si/MedicarePlus_Consultation_{appointment_id}",
            status="Scheduled"
        )
        db.add(new_session)
        db.commit()
        db.refresh(new_session)
        return new_session
    return session

# --- Vitals / Health Tracker ---
@router.get("/vitals", response_model=List[schemas.VitalsOut])
def get_vitals(db: Session = Depends(get_db), current_user: models.User = Depends(get_current_user)):
    if current_user.role == "PATIENT":
        patient = db.query(models.Patient).filter(models.Patient.user_id == current_user.id).first()
        return db.query(models.Vitals).filter(models.Vitals.patient_id == patient.id).order_by(models.Vitals.recorded_at.desc()).all()
    else:
        return db.query(models.Vitals).order_by(models.Vitals.recorded_at.desc()).all()

@router.post("/vitals", response_model=schemas.VitalsOut)
def add_vitals(vitals: schemas.VitalsCreate, db: Session = Depends(get_db), current_user: models.User = Depends(get_current_user)):
    new_vitals = models.Vitals(**vitals.model_dump())
    if current_user.role == "PATIENT":
        patient = db.query(models.Patient).filter(models.Patient.user_id == current_user.id).first()
        new_vitals.patient_id = patient.id
        
    db.add(new_vitals)
    db.commit()
    db.refresh(new_vitals)
    return new_vitals

# --- Medicine Reminders ---
@router.get("/reminders", response_model=List[schemas.MedicineReminderOut])
def get_reminders(db: Session = Depends(get_db), current_user: models.User = Depends(get_current_user)):
    if current_user.role == "PATIENT":
        patient = db.query(models.Patient).filter(models.Patient.user_id == current_user.id).first()
        return db.query(models.MedicineReminder).filter(models.MedicineReminder.patient_id == patient.id).all()
    else:
        return db.query(models.MedicineReminder).all()

@router.post("/reminders", response_model=schemas.MedicineReminderOut)
def create_reminder(reminder: schemas.MedicineReminderCreate, db: Session = Depends(get_db), current_user: models.User = Depends(get_current_user)):
    if current_user.role == "PATIENT":
        patient = db.query(models.Patient).filter(models.Patient.user_id == current_user.id).first()
        reminder.patient_id = patient.id
        
    new_reminder = models.MedicineReminder(**reminder.model_dump())
    db.add(new_reminder)
    db.commit()
    db.refresh(new_reminder)
    return new_reminder

@router.put("/reminders/{reminder_id}/take")
def mark_reminder_taken(reminder_id: int, db: Session = Depends(get_db), current_user: models.User = Depends(get_current_user)):
    reminder = db.query(models.MedicineReminder).filter(models.MedicineReminder.id == reminder_id).first()
    if not reminder:
        raise HTTPException(status_code=404, detail="Reminder not found")
        
    if current_user.role == "PATIENT":
        patient = db.query(models.Patient).filter(models.Patient.user_id == current_user.id).first()
        if reminder.patient_id != patient.id:
            raise HTTPException(status_code=403, detail="Not authorized to modify this reminder")
            
    reminder.next_reminder_time = reminder.next_reminder_time + datetime.timedelta(days=1)
    
    db.commit()
    return {"message": "Medicine marked as taken. Next reminder scheduled."}
