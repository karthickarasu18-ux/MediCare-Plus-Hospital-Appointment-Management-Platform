from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List
import models, schemas
from database import get_db
from dependencies import get_current_user

router = APIRouter(prefix="/clinical", tags=["Clinical"])

@router.post("/consultations", response_model=schemas.ConsultationOut)
def create_consultation(consult_in: schemas.ConsultationCreate, current_user: models.User = Depends(get_current_user), db: Session = Depends(get_db)):
    if current_user.role != "DOCTOR":
        raise HTTPException(status_code=403, detail="Only doctors can create consultations")
    
    new_consult = models.Consultation(**consult_in.dict())
    db.add(new_consult)
    db.commit()
    db.refresh(new_consult)
    return new_consult

@router.get("/consultations/appointment/{appointment_id}", response_model=List[schemas.ConsultationOut])
def get_consultations_by_appointment(appointment_id: int, current_user: models.User = Depends(get_current_user), db: Session = Depends(get_db)):
    return db.query(models.Consultation).filter(models.Consultation.appointment_id == appointment_id).all()

@router.post("/records", response_model=schemas.MedicalRecordOut)
def create_medical_record(record_in: schemas.MedicalRecordCreate, current_user: models.User = Depends(get_current_user), db: Session = Depends(get_db)):
    if current_user.role != "DOCTOR":
        raise HTTPException(status_code=403, detail="Only doctors can create medical records")
    doctor = db.query(models.Doctor).filter(models.Doctor.user_id == current_user.id).first()
    new_record = models.MedicalRecord(**record_in.dict(), doctor_id=doctor.id)
    db.add(new_record)
    db.commit()
    db.refresh(new_record)
    return new_record

@router.get("/records", response_model=List[schemas.MedicalRecordOut])
def get_my_medical_records(current_user: models.User = Depends(get_current_user), db: Session = Depends(get_db)):
    if current_user.role == "PATIENT":
        patient = db.query(models.Patient).filter(models.Patient.user_id == current_user.id).first()
        return db.query(models.MedicalRecord).filter(models.MedicalRecord.patient_id == patient.id).all()
    raise HTTPException(status_code=403, detail="Not authorized")

@router.post("/prescriptions", response_model=schemas.PrescriptionOut)
def create_prescription(prescription_in: schemas.PrescriptionCreate, current_user: models.User = Depends(get_current_user), db: Session = Depends(get_db)):
    if current_user.role != "DOCTOR":
        raise HTTPException(status_code=403, detail="Only doctors can prescribe")
    doctor = db.query(models.Doctor).filter(models.Doctor.user_id == current_user.id).first()
    new_prescription = models.Prescription(**prescription_in.dict(), doctor_id=doctor.id)
    db.add(new_prescription)
    db.commit()
    db.refresh(new_prescription)
    return new_prescription

@router.get("/prescriptions", response_model=List[schemas.PrescriptionOut])
def get_my_prescriptions(current_user: models.User = Depends(get_current_user), db: Session = Depends(get_db)):
    if current_user.role == "PATIENT":
        patient = db.query(models.Patient).filter(models.Patient.user_id == current_user.id).first()
        return db.query(models.Prescription).filter(models.Prescription.patient_id == patient.id).all()
    raise HTTPException(status_code=403, detail="Not authorized")

@router.post("/tests", response_model=schemas.TestRequestOut)
def create_test_request(test_in: schemas.TestRequestCreate, current_user: models.User = Depends(get_current_user), db: Session = Depends(get_db)):
    if current_user.role != "DOCTOR":
        raise HTTPException(status_code=403, detail="Only doctors can request tests")
    doctor = db.query(models.Doctor).filter(models.Doctor.user_id == current_user.id).first()
    new_test = models.TestRequest(**test_in.dict(), doctor_id=doctor.id)
    db.add(new_test)
    db.commit()
    db.refresh(new_test)
    return new_test

@router.get("/tests", response_model=List[schemas.TestRequestOut])
def get_my_tests(current_user: models.User = Depends(get_current_user), db: Session = Depends(get_db)):
    if current_user.role == "PATIENT":
        patient = db.query(models.Patient).filter(models.Patient.user_id == current_user.id).first()
        return db.query(models.TestRequest).filter(models.TestRequest.patient_id == patient.id).all()
    raise HTTPException(status_code=403, detail="Not authorized")
