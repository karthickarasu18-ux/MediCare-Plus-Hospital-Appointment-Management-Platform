from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List
import models, schemas
from database import get_db
from dependencies import get_current_user

router = APIRouter(prefix="/billing", tags=["Billing"])

@router.post("/", response_model=schemas.BillOut)
def generate_bill(bill_in: schemas.BillCreate, current_user: models.User = Depends(get_current_user), db: Session = Depends(get_db)):
    if current_user.role not in ["ADMIN", "DOCTOR"]:
        raise HTTPException(status_code=403, detail="Only admins or doctors can generate bills")
    new_bill = models.Bill(**bill_in.dict())
    db.add(new_bill)
    db.commit()
    db.refresh(new_bill)
    return new_bill

@router.get("/", response_model=List[schemas.BillOut])
def get_my_bills(current_user: models.User = Depends(get_current_user), db: Session = Depends(get_db)):
    if current_user.role == "PATIENT":
        patient = db.query(models.Patient).filter(models.Patient.user_id == current_user.id).first()
        return db.query(models.Bill).filter(models.Bill.patient_id == patient.id).all()
    elif current_user.role == "ADMIN":
        return db.query(models.Bill).all()
    raise HTTPException(status_code=403, detail="Not authorized")

@router.put("/{bill_id}/pay", response_model=schemas.BillOut)
def pay_bill(bill_id: int, current_user: models.User = Depends(get_current_user), db: Session = Depends(get_db)):
    if current_user.role != "PATIENT":
        raise HTTPException(status_code=403, detail="Only patients can pay bills")
    
    patient = db.query(models.Patient).filter(models.Patient.user_id == current_user.id).first()
    bill = db.query(models.Bill).filter(models.Bill.id == bill_id, models.Bill.patient_id == patient.id).first()
    if not bill:
        raise HTTPException(status_code=404, detail="Bill not found")
        
    bill.status = "PAID"
    db.commit()
    db.refresh(bill)
    return bill
