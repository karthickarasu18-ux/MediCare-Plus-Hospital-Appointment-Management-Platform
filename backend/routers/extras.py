from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from sqlalchemy import func, or_
from typing import List, Dict, Any
import models, schemas
from database import get_db
from dependencies import get_current_user
import random

router = APIRouter(prefix="/extras", tags=["Extras"])

# --- Insurance ---
@router.post("/insurance", response_model=schemas.InsuranceOut)
def add_insurance(insurance_in: schemas.InsuranceCreate, current_user: models.User = Depends(get_current_user), db: Session = Depends(get_db)):
    if current_user.role != "PATIENT":
        raise HTTPException(status_code=403, detail="Only patients can add insurance")
    patient = db.query(models.Patient).filter(models.Patient.user_id == current_user.id).first()
    new_insurance = models.Insurance(**insurance_in.dict(), patient_id=patient.id)
    db.add(new_insurance)
    db.commit()
    db.refresh(new_insurance)
    return new_insurance

@router.get("/insurance/me", response_model=List[schemas.InsuranceOut])
def get_my_insurance(current_user: models.User = Depends(get_current_user), db: Session = Depends(get_db)):
    if current_user.role != "PATIENT":
        raise HTTPException(status_code=403, detail="Only patients can view their insurance")
    patient = db.query(models.Patient).filter(models.Patient.user_id == current_user.id).first()
    return db.query(models.Insurance).filter(models.Insurance.patient_id == patient.id).all()

# --- Notifications ---
@router.get("/notifications", response_model=List[schemas.NotificationOut])
def get_my_notifications(current_user: models.User = Depends(get_current_user), db: Session = Depends(get_db)):
    return db.query(models.Notification).filter(models.Notification.user_id == current_user.id).order_by(models.Notification.created_at.desc()).all()

@router.put("/notifications/{notification_id}/read")
def mark_notification_read(notification_id: int, current_user: models.User = Depends(get_current_user), db: Session = Depends(get_db)):
    notif = db.query(models.Notification).filter(models.Notification.id == notification_id, models.Notification.user_id == current_user.id).first()
    if notif:
        notif.is_read = True
        db.commit()
    return {"status": "success"}

# --- AI Assistant (Mock) ---
@router.post("/ai/chat")
def ai_chat(query: dict, current_user: models.User = Depends(get_current_user)):
    user_message = query.get("message", "").lower()
    if "appointment" in user_message:
        reply = "You can book an appointment by going to the 'Find Doctors' page and clicking on 'Book Appointment'."
    elif "fever" in user_message or "headache" in user_message:
        reply = "I recommend you to consult a General Physician. Please book an appointment as soon as possible."
    else:
        reply = "I am your MediCare Plus AI Assistant. How can I help you today?"
    return {"reply": reply}

# --- Reviews ---
@router.post("/reviews", response_model=schemas.ReviewOut)
def submit_review(review_in: schemas.ReviewCreate, current_user: models.User = Depends(get_current_user), db: Session = Depends(get_db)):
    if current_user.role != "PATIENT":
        raise HTTPException(status_code=403, detail="Only patients can submit reviews")
    patient = db.query(models.Patient).filter(models.Patient.user_id == current_user.id).first()
    new_review = models.Review(**review_in.dict(), patient_id=patient.id)
    db.add(new_review)
    db.commit()
    db.refresh(new_review)
    return new_review

@router.get("/reviews/doctor/{doctor_id}", response_model=List[schemas.ReviewOut])
def get_doctor_reviews(doctor_id: int, db: Session = Depends(get_db)):
    return db.query(models.Review).filter(models.Review.doctor_id == doctor_id).all()

@router.get("/reviews/me", response_model=List[schemas.ReviewOut])
def get_my_reviews(current_user: models.User = Depends(get_current_user), db: Session = Depends(get_db)):
    if current_user.role != "PATIENT":
        raise HTTPException(status_code=403, detail="Only patients can view their reviews")
    patient = db.query(models.Patient).filter(models.Patient.user_id == current_user.id).first()
    if not patient:
        return []
    return db.query(models.Review).filter(models.Review.patient_id == patient.id).all()

# --- Global Search ---
@router.get("/search")
def global_search(q: str = Query(..., min_length=2), db: Session = Depends(get_db)):
    search_term = f"%{q}%"
    
    # Search Patients (only safe non-medical fields)
    patients = db.query(models.Patient).join(models.User).filter(
        or_(
            models.Patient.full_name.ilike(search_term),
            models.Patient.phone.ilike(search_term),
            models.User.email.ilike(search_term)
        )
    ).limit(5).all()

    # Search Doctors
    doctors = db.query(models.Doctor).filter(
        or_(
            models.Doctor.full_name.ilike(search_term),
            models.Doctor.specialization.ilike(search_term)
        )
    ).limit(5).all()

    # Search Departments
    departments = db.query(models.Department).filter(
        models.Department.name.ilike(search_term)
    ).limit(5).all()

    return {
        "patients": [{"id": p.id, "name": p.full_name, "type": "Patient"} for p in patients],
        "doctors": [{"id": d.id, "name": d.full_name, "specialization": d.specialization, "type": "Doctor"} for d in doctors],
        "departments": [{"id": dep.id, "name": dep.name, "type": "Department"} for dep in departments]
    }
