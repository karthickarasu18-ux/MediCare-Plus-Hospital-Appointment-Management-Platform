from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List
import models, schemas
from database import get_db
from dependencies import get_current_user

router = APIRouter(prefix="/insurance", tags=["Insurance"])

@router.post("/", response_model=schemas.InsuranceOut)
def add_insurance(insurance_in: schemas.InsuranceCreate, current_user: models.User = Depends(get_current_user), db: Session = Depends(get_db)):
    if current_user.role != "PATIENT":
        raise HTTPException(status_code=403, detail="Only patients can add insurance")
    patient = db.query(models.Patient).filter(models.Patient.user_id == current_user.id).first()
    if not patient:
        raise HTTPException(status_code=404, detail="Patient profile not found")
        
    new_ins = models.Insurance(**insurance_in.dict(), patient_id=patient.id)
    db.add(new_ins)
    db.commit()
    db.refresh(new_ins)
    return new_ins

@router.get("/me", response_model=List[schemas.InsuranceOut])
def get_my_insurance(current_user: models.User = Depends(get_current_user), db: Session = Depends(get_db)):
    if current_user.role != "PATIENT":
        raise HTTPException(status_code=403, detail="Only patients can view their insurance")
    patient = db.query(models.Patient).filter(models.Patient.user_id == current_user.id).first()
    if not patient:
        raise HTTPException(status_code=404, detail="Patient profile not found")
    
    return db.query(models.Insurance).filter(models.Insurance.patient_id == patient.id).all()

@router.get("/pending", response_model=List[schemas.InsuranceOut])
def get_pending_insurance(current_user: models.User = Depends(get_current_user), db: Session = Depends(get_db)):
    if current_user.role != "ADMIN":
        raise HTTPException(status_code=403, detail="Only admins can view pending insurance")
    return db.query(models.Insurance).filter(models.Insurance.status == 'PENDING').all()

@router.put("/{insurance_id}/verify", response_model=schemas.InsuranceOut)
def verify_insurance(insurance_id: int, status: str, current_user: models.User = Depends(get_current_user), db: Session = Depends(get_db)):
    if current_user.role != "ADMIN":
        raise HTTPException(status_code=403, detail="Only admins can verify insurance")
    if status not in ["VERIFIED", "REJECTED"]:
        raise HTTPException(status_code=400, detail="Invalid status")
        
    ins = db.query(models.Insurance).filter(models.Insurance.id == insurance_id).first()
    if not ins:
        raise HTTPException(status_code=404, detail="Insurance not found")
        
    ins.status = status
    db.commit()
    db.refresh(ins)
    return ins

@router.post("/claims", response_model=schemas.InsuranceClaimOut)
def file_claim(claim_in: schemas.InsuranceClaimCreate, current_user: models.User = Depends(get_current_user), db: Session = Depends(get_db)):
    if current_user.role != "PATIENT":
        raise HTTPException(status_code=403, detail="Only patients can file claims")
    
    patient = db.query(models.Patient).filter(models.Patient.user_id == current_user.id).first()
    
    # Verify insurance belongs to patient
    ins = db.query(models.Insurance).filter(models.Insurance.id == claim_in.insurance_id, models.Insurance.patient_id == patient.id).first()
    if not ins:
        raise HTTPException(status_code=404, detail="Insurance policy not found or does not belong to you")
    if ins.status != "VERIFIED":
        raise HTTPException(status_code=400, detail="Insurance policy must be verified before filing a claim")
        
    new_claim = models.InsuranceClaim(**claim_in.dict())
    db.add(new_claim)
    db.commit()
    db.refresh(new_claim)
    return new_claim

@router.get("/claims", response_model=List[schemas.InsuranceClaimOut])
def get_all_claims(current_user: models.User = Depends(get_current_user), db: Session = Depends(get_db)):
    if current_user.role != "ADMIN":
        raise HTTPException(status_code=403, detail="Only admins can view all claims")
    return db.query(models.InsuranceClaim).all()

@router.get("/claims/me", response_model=List[schemas.InsuranceClaimOut])
def get_my_claims(current_user: models.User = Depends(get_current_user), db: Session = Depends(get_db)):
    if current_user.role != "PATIENT":
        raise HTTPException(status_code=403, detail="Only patients can view their claims")
    patient = db.query(models.Patient).filter(models.Patient.user_id == current_user.id).first()
    
    # Join with insurance to get claims for this patient
    claims = db.query(models.InsuranceClaim).join(models.Insurance).filter(models.Insurance.patient_id == patient.id).all()
    return claims

@router.put("/claims/{claim_id}/process", response_model=schemas.InsuranceClaimOut)
def process_claim(claim_id: int, status: str, current_user: models.User = Depends(get_current_user), db: Session = Depends(get_db)):
    if current_user.role != "ADMIN":
        raise HTTPException(status_code=403, detail="Only admins can process claims")
    if status not in ["APPROVED", "REJECTED"]:
        raise HTTPException(status_code=400, detail="Invalid status")
        
    claim = db.query(models.InsuranceClaim).filter(models.InsuranceClaim.id == claim_id).first()
    if not claim:
        raise HTTPException(status_code=404, detail="Claim not found")
        
    claim.status = status
    db.commit()
    db.refresh(claim)
    return claim
