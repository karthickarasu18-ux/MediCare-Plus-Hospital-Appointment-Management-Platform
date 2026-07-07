from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
import models, schemas
from database import get_db
from dependencies import get_current_user

router = APIRouter(prefix="/inpatient", tags=["Inpatient"])

# --- Ward & Bed Management ---

@router.get("/wards", response_model=List[schemas.WardOut])
def get_wards(db: Session = Depends(get_db), current_user: models.User = Depends(get_current_user)):
    return db.query(models.Ward).all()

@router.post("/wards", response_model=schemas.WardOut)
def create_ward(ward: schemas.WardCreate, db: Session = Depends(get_db), current_user: models.User = Depends(get_current_user)):
    if current_user.role != "ADMIN":
        raise HTTPException(status_code=403, detail="Not authorized")
    new_ward = models.Ward(**ward.model_dump())
    db.add(new_ward)
    db.commit()
    db.refresh(new_ward)
    return new_ward

@router.get("/beds", response_model=List[schemas.BedOut])
def get_beds(db: Session = Depends(get_db), current_user: models.User = Depends(get_current_user)):
    return db.query(models.Bed).all()

@router.post("/beds", response_model=schemas.BedOut)
def create_bed(bed: schemas.BedCreate, db: Session = Depends(get_db), current_user: models.User = Depends(get_current_user)):
    if current_user.role != "ADMIN":
        raise HTTPException(status_code=403, detail="Not authorized")
    new_bed = models.Bed(**bed.model_dump())
    db.add(new_bed)
    db.commit()
    db.refresh(new_bed)
    return new_bed

# --- Admission & Discharge ---

@router.get("/admissions", response_model=List[schemas.AdmissionOut])
def get_admissions(db: Session = Depends(get_db), current_user: models.User = Depends(get_current_user)):
    if current_user.role == "PATIENT":
        patient = db.query(models.Patient).filter(models.Patient.user_id == current_user.id).first()
        return db.query(models.Admission).filter(models.Admission.patient_id == patient.id).all()
    elif current_user.role == "DOCTOR":
        doctor = db.query(models.Doctor).filter(models.Doctor.user_id == current_user.id).first()
        return db.query(models.Admission).filter(models.Admission.doctor_id == doctor.id).all()
    else:
        return db.query(models.Admission).all()

@router.post("/admissions", response_model=schemas.AdmissionOut)
def admit_patient(admission: schemas.AdmissionCreate, db: Session = Depends(get_db), current_user: models.User = Depends(get_current_user)):
    if current_user.role not in ["ADMIN", "DOCTOR"]:
        raise HTTPException(status_code=403, detail="Not authorized")
        
    bed = db.query(models.Bed).filter(models.Bed.id == admission.bed_id).first()
    if not bed or bed.status != "Available":
        raise HTTPException(status_code=400, detail="Bed is not available")
        
    new_admission = models.Admission(**admission.model_dump())
    db.add(new_admission)
    
    # Update Bed status
    bed.status = "Occupied"
    bed.current_patient_id = admission.patient_id
    
    db.commit()
    db.refresh(new_admission)
    return new_admission

class DischargeRequest(schemas.BaseModel):
    summary: str

@router.put("/admissions/{admission_id}/discharge")
def discharge_patient(admission_id: int, request: DischargeRequest, db: Session = Depends(get_db), current_user: models.User = Depends(get_current_user)):
    if current_user.role not in ["ADMIN", "DOCTOR"]:
        raise HTTPException(status_code=403, detail="Not authorized")
        
    admission = db.query(models.Admission).filter(models.Admission.id == admission_id).first()
    if not admission or admission.status == "Discharged":
        raise HTTPException(status_code=400, detail="Invalid admission record")
        
    import datetime
    admission.status = "Discharged"
    admission.discharge_date = datetime.datetime.utcnow()
    admission.discharge_summary = request.summary
    
    # Free the bed
    bed = db.query(models.Bed).filter(models.Bed.id == admission.bed_id).first()
    if bed:
        bed.status = "Available"
        bed.current_patient_id = None
        
    db.commit()
    return {"message": "Patient discharged successfully"}
