from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List
import models, schemas
from database import get_db
from dependencies import get_current_user

router = APIRouter(tags=["Phase 2: Advanced Features"])

# ==========================================
# MODULE 21: Inventory & Pharmacy Management
# ==========================================
@router.get("/pharmacy", response_model=List[schemas.PharmacyItemOut])
def get_pharmacy_items(db: Session = Depends(get_db)):
    return db.query(models.PharmacyItem).all()

@router.post("/pharmacy", response_model=schemas.PharmacyItemOut)
def create_pharmacy_item(item: schemas.PharmacyItemCreate, current_user: models.User = Depends(get_current_user), db: Session = Depends(get_db)):
    if current_user.role not in ["ADMIN", "DOCTOR"]:
        raise HTTPException(status_code=403, detail="Not authorized to manage inventory")
    db_item = models.PharmacyItem(**item.dict())
    db.add(db_item)
    db.commit()
    db.refresh(db_item)
    return db_item

@router.put("/pharmacy/{item_id}", response_model=schemas.PharmacyItemOut)
def update_pharmacy_stock(item_id: int, quantity: int, current_user: models.User = Depends(get_current_user), db: Session = Depends(get_db)):
    if current_user.role not in ["ADMIN", "DOCTOR"]:
        raise HTTPException(status_code=403, detail="Not authorized")
    db_item = db.query(models.PharmacyItem).filter(models.PharmacyItem.id == item_id).first()
    if not db_item:
        raise HTTPException(status_code=404, detail="Item not found")
    db_item.stock_quantity = quantity
    db.commit()
    db.refresh(db_item)
    return db_item

# ==========================================
# MODULE 22: Bed & Ward Management
# ==========================================
@router.get("/wards", response_model=List[schemas.WardOut])
def get_wards(db: Session = Depends(get_db)):
    return db.query(models.Ward).all()

@router.post("/wards", response_model=schemas.WardOut)
def create_ward(ward: schemas.WardCreate, current_user: models.User = Depends(get_current_user), db: Session = Depends(get_db)):
    if current_user.role != "ADMIN":
        raise HTTPException(status_code=403, detail="Only admins can manage wards")
    db_ward = models.Ward(**ward.dict())
    db.add(db_ward)
    db.commit()
    db.refresh(db_ward)
    return db_ward

@router.get("/beds", response_model=List[schemas.BedOut])
def get_beds(ward_id: int = None, db: Session = Depends(get_db)):
    query = db.query(models.Bed)
    if ward_id:
        query = query.filter(models.Bed.ward_id == ward_id)
    return query.all()

@router.post("/beds", response_model=schemas.BedOut)
def create_bed(bed: schemas.BedCreate, current_user: models.User = Depends(get_current_user), db: Session = Depends(get_db)):
    if current_user.role != "ADMIN":
        raise HTTPException(status_code=403, detail="Only admins can manage beds")
    db_bed = models.Bed(**bed.dict())
    db.add(db_bed)
    db.commit()
    db.refresh(db_bed)
    return db_bed

@router.put("/beds/{bed_id}/assign", response_model=schemas.BedOut)
def assign_bed(bed_id: int, patient_id: int, current_user: models.User = Depends(get_current_user), db: Session = Depends(get_db)):
    if current_user.role not in ["ADMIN", "DOCTOR"]:
        raise HTTPException(status_code=403, detail="Not authorized to assign beds")
    db_bed = db.query(models.Bed).filter(models.Bed.id == bed_id).first()
    if not db_bed:
        raise HTTPException(status_code=404, detail="Bed not found")
    if db_bed.status == "Occupied":
        raise HTTPException(status_code=400, detail="Bed is already occupied")
    
    db_bed.status = "Occupied"
    db_bed.current_patient_id = patient_id
    db.commit()
    db.refresh(db_bed)
    return db_bed

@router.put("/beds/{bed_id}/discharge", response_model=schemas.BedOut)
def discharge_bed(bed_id: int, current_user: models.User = Depends(get_current_user), db: Session = Depends(get_db)):
    if current_user.role not in ["ADMIN", "DOCTOR"]:
        raise HTTPException(status_code=403, detail="Not authorized")
    db_bed = db.query(models.Bed).filter(models.Bed.id == bed_id).first()
    if not db_bed:
        raise HTTPException(status_code=404, detail="Bed not found")
    
    db_bed.status = "Available"
    db_bed.current_patient_id = None
    db.commit()
    db.refresh(db_bed)
    return db_bed

# ==========================================
# MODULE 23: Blood Bank Management
# ==========================================
@router.get("/blood-bank", response_model=List[schemas.BloodStockOut])
def get_blood_stock(db: Session = Depends(get_db)):
    return db.query(models.BloodStock).all()

@router.post("/blood-bank/update", response_model=schemas.BloodStockOut)
def update_blood_stock(blood_group: str, units_available: int, current_user: models.User = Depends(get_current_user), db: Session = Depends(get_db)):
    if current_user.role not in ["ADMIN", "DOCTOR"]:
        raise HTTPException(status_code=403, detail="Not authorized")
    
    stock = db.query(models.BloodStock).filter(models.BloodStock.blood_group == blood_group).first()
    if not stock:
        stock = models.BloodStock(blood_group=blood_group, units_available=units_available)
        db.add(stock)
    else:
        stock.units_available = units_available
    
    db.commit()
    db.refresh(stock)
    return stock

# ==========================================
# MODULE 24: Staff & HR Management
# ==========================================
@router.get('/staff', response_model=List[schemas.StaffOut])
def get_staff(db: Session = Depends(get_db)):
    return db.query(models.Staff).all()

@router.post('/staff', response_model=schemas.StaffOut)
def create_staff(staff: schemas.StaffCreate, current_user: models.User = Depends(get_current_user), db: Session = Depends(get_db)):
    if current_user.role != 'ADMIN':
        raise HTTPException(status_code=403, detail='Only admins can manage staff')
    db_staff = models.Staff(**staff.dict())
    db.add(db_staff)
    db.commit()
    db.refresh(db_staff)
    return db_staff

@router.put('/staff/{staff_id}', response_model=schemas.StaffOut)
def update_staff(staff_id: int, staff_update: schemas.StaffCreate, current_user: models.User = Depends(get_current_user), db: Session = Depends(get_db)):
    if current_user.role != 'ADMIN':
        raise HTTPException(status_code=403, detail='Only admins can manage staff')
    db_staff = db.query(models.Staff).filter(models.Staff.id == staff_id).first()
    if not db_staff:
        raise HTTPException(status_code=404, detail='Staff not found')
    for key, value in staff_update.dict().items():
        setattr(db_staff, key, value)
    db.commit()
    db.refresh(db_staff)
    return db_staff

# ==========================================
# MODULE 25: Ambulance & Dispatch Management
# ==========================================
@router.get('/ambulances', response_model=List[schemas.AmbulanceOut])
def get_ambulances(db: Session = Depends(get_db)):
    return db.query(models.Ambulance).all()

@router.post('/ambulances', response_model=schemas.AmbulanceOut)
def create_ambulance(amb: schemas.AmbulanceCreate, current_user: models.User = Depends(get_current_user), db: Session = Depends(get_db)):
    if current_user.role != 'ADMIN':
        raise HTTPException(status_code=403, detail='Only admins can manage ambulances')
    db_amb = models.Ambulance(**amb.dict())
    db.add(db_amb)
    db.commit()
    db.refresh(db_amb)
    return db_amb

@router.put('/ambulances/{amb_id}/status', response_model=schemas.AmbulanceOut)
def update_ambulance_status(amb_id: int, status: str, location: str = None, current_user: models.User = Depends(get_current_user), db: Session = Depends(get_db)):
    if current_user.role not in ['ADMIN', 'DOCTOR']:
        raise HTTPException(status_code=403, detail='Not authorized')
    db_amb = db.query(models.Ambulance).filter(models.Ambulance.id == amb_id).first()
    if not db_amb:
        raise HTTPException(status_code=404, detail='Ambulance not found')
    db_amb.status = status
    if location:
        db_amb.current_location = location
    db.commit()
    db.refresh(db_amb)
    return db_amb

# ==========================================
# MODULE 27: Patient Vitals & Health Tracking
# ==========================================
@router.get('/vitals/{patient_id}', response_model=List[schemas.VitalsOut])
def get_vitals(patient_id: int, db: Session = Depends(get_db)):
    return db.query(models.Vitals).filter(models.Vitals.patient_id == patient_id).order_by(models.Vitals.recorded_at.desc()).all()

@router.post('/vitals', response_model=schemas.VitalsOut)
def record_vitals(vitals: schemas.VitalsCreate, current_user: models.User = Depends(get_current_user), db: Session = Depends(get_db)):
    if current_user.role not in ['ADMIN', 'DOCTOR', 'PATIENT']:
        raise HTTPException(status_code=403, detail='Not authorized')
    db_vitals = models.Vitals(**vitals.dict())
    db.add(db_vitals)
    db.commit()
    db.refresh(db_vitals)
    return db_vitals

# ==========================================
# MODULE 28: Payroll & Accounting
# ==========================================
@router.get('/payroll', response_model=List[schemas.PayrollOut])
def get_payroll(db: Session = Depends(get_db)):
    return db.query(models.Payroll).all()

@router.post('/payroll', response_model=schemas.PayrollOut)
def create_payroll(payroll: schemas.PayrollCreate, current_user: models.User = Depends(get_current_user), db: Session = Depends(get_db)):
    if current_user.role != 'ADMIN':
        raise HTTPException(status_code=403, detail='Only admins can manage payroll')
    db_payroll = models.Payroll(**payroll.dict())
    db.add(db_payroll)
    db.commit()
    db.refresh(db_payroll)
    return db_payroll

@router.put('/payroll/{payroll_id}/pay', response_model=schemas.PayrollOut)
def pay_payroll(payroll_id: int, current_user: models.User = Depends(get_current_user), db: Session = Depends(get_db)):
    if current_user.role != 'ADMIN':
        raise HTTPException(status_code=403, detail='Only admins can manage payroll')
    db_payroll = db.query(models.Payroll).filter(models.Payroll.id == payroll_id).first()
    if not db_payroll:
        raise HTTPException(status_code=404, detail='Payroll record not found')
    db_payroll.status = 'Paid'
    db.commit()
    db.refresh(db_payroll)
    return db_payroll

# ==========================================
# MODULE 29: AI Disease Prediction System
# ==========================================
@router.post('/predict-disease')
def predict_disease(req: schemas.AIPredictionRequest, current_user: models.User = Depends(get_current_user)):
    # Mock AI Prediction Engine
    symptoms_str = ' '.join(req.symptoms).lower()
    prediction = 'Unknown Condition'
    confidence = 50
    specialist = 'General Physician'

    if 'fever' in symptoms_str and 'cough' in symptoms_str:
        prediction = 'Viral Infection or Flu'
        confidence = 85
        specialist = 'General Physician'
    elif 'chest pain' in symptoms_str or 'shortness of breath' in symptoms_str:
        prediction = 'Possible Cardiac Issue'
        confidence = 92
        specialist = 'Cardiologist'
    elif 'headache' in symptoms_str and 'nausea' in symptoms_str:
        prediction = 'Migraine'
        confidence = 78
        specialist = 'Neurologist'
    elif 'skin rash' in symptoms_str or 'itching' in symptoms_str:
        prediction = 'Dermatitis or Allergic Reaction'
        confidence = 88
        specialist = 'Dermatologist'
        
    return {
        'prediction': prediction,
        'confidence_score': confidence,
        'recommended_specialist': specialist,
        'disclaimer': 'This is an AI prediction and should not replace professional medical advice.'
    }

# ==========================================
# MODULE 30: Multi-Branch & Clinic Support
# ==========================================
@router.get('/branches', response_model=List[schemas.BranchOut])
def get_branches(db: Session = Depends(get_db)):
    return db.query(models.Branch).all()

@router.post('/branches', response_model=schemas.BranchOut)
def create_branch(branch: schemas.BranchCreate, current_user: models.User = Depends(get_current_user), db: Session = Depends(get_db)):
    if current_user.role != 'ADMIN':
        raise HTTPException(status_code=403, detail='Only admins can manage branches')
    db_branch = models.Branch(**branch.dict())
    db.add(db_branch)
    db.commit()
    db.refresh(db_branch)
    return db_branch
