from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List
import models, schemas
from database import get_db
from dependencies import get_current_user

router = APIRouter(prefix="/departments", tags=["Departments"])

@router.post("/", response_model=schemas.DepartmentOut)
def create_department(dept_in: schemas.DepartmentCreate, current_user: models.User = Depends(get_current_user), db: Session = Depends(get_db)):
    if current_user.role != "ADMIN":
        raise HTTPException(status_code=403, detail="Not authorized")
    
    db_dept = db.query(models.Department).filter(models.Department.name == dept_in.name).first()
    if db_dept:
        raise HTTPException(status_code=400, detail="Department already exists")
    
    new_dept = models.Department(**dept_in.dict())
    db.add(new_dept)
    db.commit()
    db.refresh(new_dept)
    return new_dept

@router.get("/", response_model=List[schemas.DepartmentOut])
def get_departments(db: Session = Depends(get_db)):
    return db.query(models.Department).all()

@router.put("/{dept_id}/assign/{doctor_id}", response_model=schemas.DoctorOut)
def assign_doctor_to_department(dept_id: int, doctor_id: int, current_user: models.User = Depends(get_current_user), db: Session = Depends(get_db)):
    if current_user.role != "ADMIN":
        raise HTTPException(status_code=403, detail="Only admins can assign doctors")
    
    department = db.query(models.Department).filter(models.Department.id == dept_id).first()
    if not department:
        raise HTTPException(status_code=404, detail="Department not found")
        
    doctor = db.query(models.Doctor).filter(models.Doctor.id == doctor_id).first()
    if not doctor:
        raise HTTPException(status_code=404, detail="Doctor not found")
        
    doctor.department_id = department.id
    db.commit()
    db.refresh(doctor)
    return doctor

@router.get("/{dept_id}/stats", response_model=schemas.DepartmentStatsOut)
def get_department_stats(dept_id: int, current_user: models.User = Depends(get_current_user), db: Session = Depends(get_db)):
    if current_user.role != "ADMIN":
        raise HTTPException(status_code=403, detail="Only admins can view department stats")
        
    department = db.query(models.Department).filter(models.Department.id == dept_id).first()
    if not department:
        raise HTTPException(status_code=404, detail="Department not found")
        
    total_doctors = db.query(models.Doctor).filter(models.Doctor.department_id == dept_id).count()
    
    # Total appointments handled by doctors in this department
    doctor_ids = [d.id for d in db.query(models.Doctor).filter(models.Doctor.department_id == dept_id).all()]
    total_appointments = 0
    if doctor_ids:
        total_appointments = db.query(models.Appointment).filter(models.Appointment.doctor_id.in_(doctor_ids)).count()
        
    return schemas.DepartmentStatsOut(
        department_id=dept_id,
        total_doctors=total_doctors,
        total_appointments=total_appointments
    )
