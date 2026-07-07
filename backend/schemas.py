from pydantic import BaseModel, EmailStr
from typing import Optional, List
from datetime import datetime

class UserBase(BaseModel):
    email: EmailStr

class UserCreate(UserBase):
    password: str
    role: str # PATIENT, DOCTOR, ADMIN
    
    # Optional fields for patient/doctor creation during registration
    full_name: Optional[str] = None
    phone: Optional[str] = None

class UserOut(UserBase):
    id: int
    role: str
    is_active: bool
    created_at: datetime

    class Config:
        from_attributes = True

class Token(BaseModel):
    access_token: str
    token_type: str

class TokenData(BaseModel):
    email: Optional[str] = None
    role: Optional[str] = None


class PatientBase(BaseModel):
    full_name: Optional[str] = None
    gender: Optional[str] = None
    age: Optional[int] = None
    blood_group: Optional[str] = None
    phone: Optional[str] = None
    address: Optional[str] = None

class PatientUpdate(PatientBase):
    pass

class PatientOut(PatientBase):
    id: int
    user_id: int
    created_at: datetime

    class Config:
        from_attributes = True


class DepartmentBase(BaseModel):
    name: str
    description: Optional[str] = None

class DepartmentCreate(DepartmentBase):
    pass

class DepartmentOut(DepartmentBase):
    id: int

    class Config:
        from_attributes = True

class DoctorBase(BaseModel):
    full_name: str
    specialization: Optional[str] = None
    qualification: Optional[str] = None
    experience: Optional[int] = None
    consultation_fee: Optional[float] = None
    availability_status: Optional[bool] = True
    department_id: Optional[int] = None

class DoctorUpdate(DoctorBase):
    full_name: Optional[str] = None

class DoctorOut(DoctorBase):
    id: int
    user_id: int
    department: Optional[DepartmentOut] = None

    class Config:
        from_attributes = True


class AppointmentBase(BaseModel):
    doctor_id: int
    date: str
    time: str
    notes: Optional[str] = None

class AppointmentCreate(AppointmentBase):
    pass

class AppointmentOut(AppointmentBase):
    id: int
    patient_id: int
    status: str
    created_at: datetime
    doctor: Optional[DoctorOut] = None

    class Config:
        from_attributes = True

class AppointmentStatusUpdate(BaseModel):
    status: str


class ConsultationBase(BaseModel):
    appointment_id: int
    doctor_notes: str

class ConsultationCreate(ConsultationBase):
    pass

class ConsultationOut(ConsultationBase):
    id: int
    created_at: datetime
    class Config: from_attributes = True

class MedicalRecordBase(BaseModel):
    patient_id: int
    diagnosis: str
    treatment: str
    attachment_url: Optional[str] = None

class MedicalRecordCreate(MedicalRecordBase):
    pass

class MedicalRecordOut(MedicalRecordBase):
    id: int
    doctor_id: int
    created_at: datetime
    class Config: from_attributes = True

class PrescriptionBase(BaseModel):
    patient_id: int
    medicine_name: str
    dosage: str
    frequency: str
    duration: str
    notes: Optional[str] = None

class PrescriptionCreate(PrescriptionBase):
    pass

class PrescriptionOut(PrescriptionBase):
    id: int
    doctor_id: int
    created_at: datetime
    class Config: from_attributes = True

class TestRequestBase(BaseModel):
    patient_id: int
    test_name: str

class TestRequestCreate(TestRequestBase):
    pass

class TestRequestOut(TestRequestBase):
    id: int
    doctor_id: int
    status: str
    result_url: Optional[str] = None
    created_at: datetime
    class Config: from_attributes = True

class BillBase(BaseModel):
    patient_id: int
    amount: float
    description: str

class BillCreate(BillBase):
    pass

class BillOut(BillBase):
    id: int
    status: str
    created_at: datetime

    class Config: from_attributes = True

class BillStatusUpdate(BaseModel):
    status: str

class InsuranceBase(BaseModel):
    provider_name: str
    policy_number: str

class InsuranceCreate(InsuranceBase):
    pass

class InsuranceOut(InsuranceBase):
    id: int
    patient_id: int
    status: str
    created_at: datetime
    class Config: from_attributes = True

class InsuranceClaimBase(BaseModel):
    insurance_id: int
    bill_id: int
    claim_amount: float

class InsuranceClaimCreate(InsuranceClaimBase):
    pass

class InsuranceClaimOut(InsuranceClaimBase):
    id: int
    status: str
    created_at: datetime
    class Config: from_attributes = True

class ReviewBase(BaseModel):
    doctor_id: int
    rating: int
    comment: str | None = None

class NotificationOut(BaseModel):
    id: int
    message: str
    is_read: bool
    created_at: datetime
    class Config: from_attributes = True

class ReviewCreate(ReviewBase):
    pass

class ReviewOut(ReviewBase):
    id: int
    patient_id: int
    created_at: datetime
    class Config: from_attributes = True


class EmergencyContactBase(BaseModel):
    name: str
    phone: str
    relation: str

class EmergencyContactCreate(EmergencyContactBase):
    pass

class EmergencyContactOut(EmergencyContactBase):
    id: int
    patient_id: int
    class Config: from_attributes = True

# --- Audit Log Schemas ---

class AuditLogBase(BaseModel):
    action: str
    target: str

class AuditLogCreate(AuditLogBase):
    user_id: int

class AuditLogOut(AuditLogBase):
    id: int
    user_id: int
    created_at: datetime
    class Config: from_attributes = True

class DoctorScheduleBase(BaseModel):
    day_of_week: str
    start_time: str
    end_time: str

class DoctorScheduleCreate(DoctorScheduleBase):
    pass

class DoctorScheduleOut(DoctorScheduleBase):
    id: int
    doctor_id: int
    class Config: from_attributes = True


class PasswordResetRequest(BaseModel):
    email: EmailStr

class PasswordResetConfirm(BaseModel):
    token: str
    new_password: str


class PharmacyItemBase(BaseModel):
    name: str
    category: str
    stock_quantity: int
    unit_price: float
    expiry_date: Optional[datetime] = None

class PharmacyItemCreate(PharmacyItemBase):
    pass

class PharmacyItemOut(PharmacyItemBase):
    id: int
    class Config:
        from_attributes = True

class WardBase(BaseModel):
    name: str
    ward_type: str
    capacity: int

class WardCreate(WardBase):
    pass

class WardOut(WardBase):
    id: int
    class Config:
        from_attributes = True

class BedBase(BaseModel):
    ward_id: int
    bed_number: str
    status: str
    current_patient_id: Optional[int] = None

class BedCreate(BedBase):
    pass

class BedOut(BedBase):
    id: int
    class Config:
        from_attributes = True

class BloodStockBase(BaseModel):
    blood_group: str
    units_available: int

class BloodStockCreate(BloodStockBase):
    pass

class BloodStockOut(BloodStockBase):
    id: int
    class Config:
        from_attributes = True


class StaffBase(BaseModel):
    name: str
    role: str
    phone: str
    shift: str
    status: str = 'Active'

class StaffCreate(StaffBase):
    pass

class StaffOut(StaffBase):
    id: int
    class Config:
        from_attributes = True

class AmbulanceBase(BaseModel):
    vehicle_number: str
    driver_name: str
    status: str = 'Available'
    current_location: str = 'Hospital Parking'

class AmbulanceCreate(AmbulanceBase):
    pass

class AmbulanceOut(AmbulanceBase):
    id: int
    class Config:
        from_attributes = True


class VitalsBase(BaseModel):
    blood_pressure: str
    heart_rate: int
    temperature: float
    weight: float
    sugar_level: Optional[float] = None

class VitalsCreate(VitalsBase):
    patient_id: int

class VitalsOut(VitalsBase):
    id: int
    patient_id: int
    recorded_at: datetime
    class Config:
        from_attributes = True

class PayrollBase(BaseModel):
    staff_id: int
    amount: float
    month: str
    year: int
    status: str = 'Pending'

class PayrollCreate(PayrollBase):
    pass

class PayrollOut(PayrollBase):
    id: int
    class Config:
        from_attributes = True

class BranchBase(BaseModel):
    name: str
    location: str
    contact_phone: str

class BranchCreate(BranchBase):
    pass

class BranchOut(BranchBase):
    id: int
    class Config:
        from_attributes = True

class AIPredictionRequest(BaseModel):
    symptoms: List[str]

class NotificationBase(BaseModel):
    message: str
    is_read: bool = False

class NotificationCreate(NotificationBase):
    user_id: int

class NotificationOut(NotificationBase):
    id: int
    user_id: int
    created_at: datetime
    class Config:
        from_attributes = True

class DepartmentStatsOut(BaseModel):
    department_id: int
    total_doctors: int
    total_appointments: int


class AdmissionBase(BaseModel):
    patient_id: int
    bed_id: int
    doctor_id: int
    reason: str
    status: Optional[str] = 'Admitted'
    discharge_summary: Optional[str] = None

class AdmissionCreate(AdmissionBase):
    pass

class AdmissionOut(AdmissionBase):
    id: int
    admission_date: datetime
    discharge_date: Optional[datetime] = None
    class Config: from_attributes = True


class TelemedicineSessionBase(BaseModel):
    appointment_id: int
    meeting_link: str
    status: Optional[str] = 'Scheduled'

class TelemedicineSessionCreate(TelemedicineSessionBase):
    pass

class TelemedicineSessionOut(TelemedicineSessionBase):
    id: int
    created_at: datetime
    class Config: from_attributes = True

class MedicineReminderBase(BaseModel):
    patient_id: Optional[int] = None
    medicine_name: str
    dosage: str
    frequency: str
    next_reminder_time: datetime
    status: Optional[str] = 'Active'

class MedicineReminderCreate(MedicineReminderBase):
    pass

class MedicineReminderOut(MedicineReminderBase):
    id: int
    created_at: datetime
    class Config: from_attributes = True


class EmergencyRequestBase(BaseModel):
    location: str
    nature_of_emergency: str
    priority: Optional[str] = 'High'
    status: Optional[str] = 'Active'

class EmergencyRequestCreate(EmergencyRequestBase):
    pass

class EmergencyRequestOut(EmergencyRequestBase):
    id: int
    patient_id: int
    created_at: datetime
    class Config: from_attributes = True

class PatientFeedbackBase(BaseModel):
    doctor_id: Optional[int] = None
    rating: int
    comments: str

class PatientFeedbackCreate(PatientFeedbackBase):
    pass

class PatientFeedbackOut(PatientFeedbackBase):
    id: int
    patient_id: int
    created_at: datetime
    class Config: from_attributes = True
