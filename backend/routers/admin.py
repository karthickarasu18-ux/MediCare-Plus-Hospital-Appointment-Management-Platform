from fastapi import APIRouter, Depends, HTTPException
from fastapi.responses import StreamingResponse
from sqlalchemy.orm import Session
from sqlalchemy import func
import models
import schemas
from database import get_db
from dependencies import get_current_user
import csv
import io

router = APIRouter(prefix="/admin", tags=["Admin"])

@router.get("/stats")
def get_admin_stats(current_user: models.User = Depends(get_current_user), db: Session = Depends(get_db)):
    if current_user.role != "ADMIN":
        raise HTTPException(status_code=403, detail="Not authorized")
    
    total_patients = db.query(models.Patient).count()
    total_doctors = db.query(models.Doctor).count()
    total_departments = db.query(models.Department).count()
    
    total_appointments = db.query(models.Appointment).count()
    pending_appointments = db.query(models.Appointment).filter(models.Appointment.status == "PENDING").count()
    completed_appointments = db.query(models.Appointment).filter(models.Appointment.status == "COMPLETED").count()
    
    total_revenue = db.query(func.sum(models.Bill.amount)).filter(models.Bill.status == "PAID").scalar() or 0.0

    return {
        "total_patients": total_patients,
        "total_doctors": total_doctors,
        "total_departments": total_departments,
        "total_appointments": total_appointments,
        "pending_appointments": pending_appointments,
        "completed_appointments": completed_appointments,
        "total_revenue": total_revenue
    }

# --- Reports & Downloads ---

@router.get("/reports/patients")
def download_patients_report(current_user: models.User = Depends(get_current_user), db: Session = Depends(get_db)):
    if current_user.role != "ADMIN":
        raise HTTPException(status_code=403, detail="Not authorized")
    
    # Log this action
    log = models.AuditLog(user_id=current_user.id, action="DOWNLOAD_REPORT", target="Patients CSV")
    db.add(log)
    db.commit()

    patients = db.query(models.Patient).all()
    
    output = io.StringIO()
    writer = csv.writer(output)
    writer.writerow(["ID", "User ID", "Full Name", "Date of Birth", "Gender", "Contact Number", "Address"])
    
    for p in patients:
        writer.writerow([p.id, p.user_id, p.full_name, p.dob, p.gender, p.phone, p.address])
        
    output.seek(0)
    return StreamingResponse(
        iter([output.getvalue()]),
        media_type="text/csv",
        headers={"Content-Disposition": "attachment; filename=patients_report.csv"}
    )

@router.get("/reports/doctors")
def download_doctors_report(current_user: models.User = Depends(get_current_user), db: Session = Depends(get_db)):
    if current_user.role != "ADMIN":
        raise HTTPException(status_code=403, detail="Not authorized")
        
    # Log this action
    log = models.AuditLog(user_id=current_user.id, action="DOWNLOAD_REPORT", target="Doctors CSV")
    db.add(log)
    db.commit()

    doctors = db.query(models.Doctor).all()
    
    output = io.StringIO()
    writer = csv.writer(output)
    writer.writerow(["ID", "User ID", "Full Name", "Specialization", "Experience (Years)", "Consultation Fee", "Department ID"])
    
    for d in doctors:
        writer.writerow([d.id, d.user_id, d.full_name, d.specialization, d.experience, d.consultation_fee, d.department_id])
        
    output.seek(0)
    return StreamingResponse(
        iter([output.getvalue()]),
        media_type="text/csv",
        headers={"Content-Disposition": "attachment; filename=doctors_report.csv"}
    )

@router.get("/reports/appointments")
def download_appointments_report(current_user: models.User = Depends(get_current_user), db: Session = Depends(get_db)):
    if current_user.role != "ADMIN":
        raise HTTPException(status_code=403, detail="Not authorized")
        
    # Log this action
    log = models.AuditLog(user_id=current_user.id, action="DOWNLOAD_REPORT", target="Appointments CSV")
    db.add(log)
    db.commit()

    appointments = db.query(models.Appointment).all()
    
    output = io.StringIO()
    writer = csv.writer(output)
    writer.writerow(["Appointment ID", "Patient ID", "Doctor ID", "Date", "Time", "Status", "Reason"])
    
    for a in appointments:
        writer.writerow([a.id, a.patient_id, a.doctor_id, a.date, a.time, a.status, a.reason])
        
    output.seek(0)
    return StreamingResponse(
        iter([output.getvalue()]),
        media_type="text/csv",
        headers={"Content-Disposition": "attachment; filename=appointments_report.csv"}
    )

@router.get("/reports/medical")
def download_medical_report(current_user: models.User = Depends(get_current_user), db: Session = Depends(get_db)):
    if current_user.role != "ADMIN":
        raise HTTPException(status_code=403, detail="Not authorized")
        
    log = models.AuditLog(user_id=current_user.id, action="DOWNLOAD_REPORT", target="Medical CSV")
    db.add(log)
    db.commit()

    records = db.query(models.MedicalRecord).all()
    
    output = io.StringIO()
    writer = csv.writer(output)
    writer.writerow(["Record ID", "Patient ID", "Doctor ID", "Diagnosis", "Treatment", "Date"])
    
    for r in records:
        writer.writerow([r.id, r.patient_id, r.doctor_id, r.diagnosis, r.treatment, r.created_at.strftime("%Y-%m-%d")])
        
    output.seek(0)
    return StreamingResponse(
        iter([output.getvalue()]),
        media_type="text/csv",
        headers={"Content-Disposition": "attachment; filename=medical_report.csv"}
    )

@router.get("/reports/billing")
def download_billing_report(current_user: models.User = Depends(get_current_user), db: Session = Depends(get_db)):
    if current_user.role != "ADMIN":
        raise HTTPException(status_code=403, detail="Not authorized")
        
    log = models.AuditLog(user_id=current_user.id, action="DOWNLOAD_REPORT", target="Billing CSV")
    db.add(log)
    db.commit()

    bills = db.query(models.Bill).all()
    
    output = io.StringIO()
    writer = csv.writer(output)
    writer.writerow(["Bill ID", "Patient ID", "Amount", "Status", "Date"])
    
    for b in bills:
        writer.writerow([b.id, b.patient_id, b.amount, b.status, b.created_at.strftime("%Y-%m-%d")])
        
    output.seek(0)
    return StreamingResponse(
        iter([output.getvalue()]),
        media_type="text/csv",
        headers={"Content-Disposition": "attachment; filename=billing_report.csv"}
    )

# --- JSON Report Data for PDFs ---
@router.get("/reports/data/{category}")
def get_report_json(category: str, current_user: models.User = Depends(get_current_user), db: Session = Depends(get_db)):
    if current_user.role != "ADMIN":
        raise HTTPException(status_code=403, detail="Not authorized")
    
    log = models.AuditLog(user_id=current_user.id, action="DOWNLOAD_REPORT", target=f"{category.capitalize()} PDF")
    db.add(log)
    db.commit()
    
    if category == "patients":
        return db.query(models.Patient).all()
    elif category == "doctors":
        return db.query(models.Doctor).all()
    elif category == "appointments":
        return db.query(models.Appointment).all()
    elif category == "medical":
        return db.query(models.MedicalRecord).all()
    elif category == "billing":
        return db.query(models.Bill).all()
    else:
        raise HTTPException(status_code=400, detail="Invalid report category")

# --- Audit Logs ---

@router.get("/audit-logs", response_model=list[schemas.AuditLogOut])
def get_audit_logs(limit: int = 100, current_user: models.User = Depends(get_current_user), db: Session = Depends(get_db)):
    if current_user.role != "ADMIN":
        raise HTTPException(status_code=403, detail="Not authorized")
        
    return db.query(models.AuditLog).order_by(models.AuditLog.created_at.desc()).limit(limit).all()

