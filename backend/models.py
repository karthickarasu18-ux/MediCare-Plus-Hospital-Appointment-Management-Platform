from sqlalchemy import Column, Integer, String, Boolean, Float, ForeignKey, DateTime, Text, Table
from sqlalchemy.orm import relationship
import datetime
from database import Base

class User(Base):
    __tablename__ = "users"
    id = Column(Integer, primary_key=True, index=True)
    email = Column(String(255), unique=True, index=True)
    hashed_password = Column(String(255))
    role = Column(String(50))
    is_active = Column(Boolean, default=True)
    created_at = Column(DateTime, default=datetime.datetime.utcnow)
    
    patient = relationship("Patient", back_populates="user", uselist=False)
    doctor = relationship("Doctor", back_populates="user", uselist=False)

class Patient(Base):
    __tablename__ = "patients"
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"))
    full_name = Column(String(255))
    age = Column(Integer)
    gender = Column(String(50))
    blood_group = Column(String(10))
    phone = Column(String(50))
    address = Column(String(500))
    created_at = Column(DateTime, default=datetime.datetime.utcnow)
    
    user = relationship("User", back_populates="patient")

class Department(Base):
    __tablename__ = "departments"
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(255), unique=True, index=True)
    description = Column(String(500))
    
    doctors = relationship("Doctor", back_populates="department")

class Doctor(Base):
    __tablename__ = "doctors"
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"))
    department_id = Column(Integer, ForeignKey("departments.id"), nullable=True)
    branch_id = Column(Integer, ForeignKey('branches.id'), nullable=True)
    full_name = Column(String(255))
    specialization = Column(String(255))
    qualification = Column(String(255))
    experience = Column(Integer)
    consultation_fee = Column(Float)
    availability_status = Column(Boolean, default=True)
    
    user = relationship("User", back_populates="doctor")
    department = relationship("Department", back_populates="doctors")
    branch = relationship("Branch")

class Appointment(Base):
    __tablename__ = "appointments"
    id = Column(Integer, primary_key=True, index=True)
    patient_id = Column(Integer, ForeignKey("patients.id"))
    doctor_id = Column(Integer, ForeignKey("doctors.id"))
    date = Column(String(50))
    time = Column(String(50))
    status = Column(String(50), default="SCHEDULED")
    notes = Column(Text)
    created_at = Column(DateTime, default=datetime.datetime.utcnow)

    doctor = relationship("Doctor", backref="appointments")
    patient = relationship("Patient", backref="appointments")

class Consultation(Base):
    __tablename__ = "consultations"
    id = Column(Integer, primary_key=True, index=True)
    appointment_id = Column(Integer, ForeignKey("appointments.id"))
    doctor_id = Column(Integer, ForeignKey("doctors.id"))
    patient_id = Column(Integer, ForeignKey("patients.id"))
    notes = Column(Text)
    diagnosis = Column(String(500))
    created_at = Column(DateTime, default=datetime.datetime.utcnow)

class MedicalRecord(Base):
    __tablename__ = "medical_records"
    id = Column(Integer, primary_key=True, index=True)
    patient_id = Column(Integer, ForeignKey("patients.id"))
    doctor_id = Column(Integer, ForeignKey("doctors.id"))
    diagnosis = Column(String(500))
    treatment = Column(Text)
    attachment_url = Column(String(500), nullable=True)
    created_at = Column(DateTime, default=datetime.datetime.utcnow)

class Prescription(Base):
    __tablename__ = "prescriptions"
    id = Column(Integer, primary_key=True, index=True)
    consultation_id = Column(Integer, ForeignKey("consultations.id"), nullable=True)
    patient_id = Column(Integer, ForeignKey("patients.id"))
    doctor_id = Column(Integer, ForeignKey("doctors.id"))
    medicine_name = Column(String(255))
    dosage = Column(String(100))
    frequency = Column(String(100))
    duration = Column(String(100))
    notes = Column(Text, nullable=True)
    created_at = Column(DateTime, default=datetime.datetime.utcnow)

class TestRequest(Base):
    __tablename__ = "test_requests"
    id = Column(Integer, primary_key=True, index=True)
    patient_id = Column(Integer, ForeignKey("patients.id"))
    doctor_id = Column(Integer, ForeignKey("doctors.id"))
    test_name = Column(String(255))
    status = Column(String(50), default="PENDING")
    result_url = Column(String(500), nullable=True)
    created_at = Column(DateTime, default=datetime.datetime.utcnow)

class Bill(Base):
    __tablename__ = "bills"
    id = Column(Integer, primary_key=True, index=True)
    patient_id = Column(Integer, ForeignKey("patients.id"))
    amount = Column(Float)
    description = Column(String(255))
    status = Column(String(50), default="UNPAID")
    created_at = Column(DateTime, default=datetime.datetime.utcnow)

class Insurance(Base):
    __tablename__ = "insurances"
    id = Column(Integer, primary_key=True, index=True)
    patient_id = Column(Integer, ForeignKey("patients.id"))
    provider_name = Column(String(255))
    policy_number = Column(String(255))
    coverage_details = Column(Text, nullable=True)
    status = Column(String(50), default="PENDING")
    created_at = Column(DateTime, default=datetime.datetime.utcnow)

class Notification(Base):
    __tablename__ = "notifications"
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"))
    message = Column(String(500))
    is_read = Column(Boolean, default=False)
    created_at = Column(DateTime, default=datetime.datetime.utcnow)

class Review(Base):
    __tablename__ = "reviews"
    id = Column(Integer, primary_key=True, index=True)
    patient_id = Column(Integer, ForeignKey("patients.id"))
    doctor_id = Column(Integer, ForeignKey("doctors.id"))
    rating = Column(Integer)
    comment = Column(Text)
    created_at = Column(DateTime, default=datetime.datetime.utcnow)

class EmergencyContact(Base):
    __tablename__ = "emergency_contacts"
    id = Column(Integer, primary_key=True, index=True)
    patient_id = Column(Integer, ForeignKey("patients.id"))
    name = Column(String(255))
    relation = Column(String(50))
    phone = Column(String(50))
    created_at = Column(DateTime, default=datetime.datetime.utcnow)

class DoctorSchedule(Base):
    __tablename__ = 'doctor_schedules'
    id = Column(Integer, primary_key=True, index=True)
    doctor_id = Column(Integer, ForeignKey('doctors.id'))
    day_of_week = Column(String(50))
    start_time = Column(String(50))
    end_time = Column(String(50))
    created_at = Column(DateTime, default=datetime.datetime.utcnow)

class AuditLog(Base):
    __tablename__ = 'audit_logs'
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey('users.id'))
    action = Column(String(255))
    target = Column(String(255))
    created_at = Column(DateTime, default=datetime.datetime.utcnow)

class PharmacyItem(Base):
    __tablename__ = 'pharmacy_items'
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(255), index=True)
    category = Column(String(100))
    stock_quantity = Column(Integer, default=0)
    unit_price = Column(Float)
    expiry_date = Column(DateTime, nullable=True)

class Ward(Base):
    __tablename__ = 'wards'
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(100))
    ward_type = Column(String(50))
    capacity = Column(Integer)

class Bed(Base):
    __tablename__ = 'beds'
    id = Column(Integer, primary_key=True, index=True)
    ward_id = Column(Integer, ForeignKey('wards.id'))
    bed_number = Column(String(20))
    status = Column(String(50), default='Available')
    current_patient_id = Column(Integer, ForeignKey('patients.id'), nullable=True)

class Admission(Base):
    __tablename__ = 'admissions'
    id = Column(Integer, primary_key=True, index=True)
    patient_id = Column(Integer, ForeignKey('patients.id'))
    bed_id = Column(Integer, ForeignKey('beds.id'))
    doctor_id = Column(Integer, ForeignKey('doctors.id'))
    reason = Column(String(500))
    status = Column(String(50), default='Admitted')
    admission_date = Column(DateTime, default=datetime.datetime.utcnow)
    discharge_date = Column(DateTime, nullable=True)
    discharge_summary = Column(String(1000), nullable=True)

class BloodStock(Base):
    __tablename__ = 'blood_stocks'
    id = Column(Integer, primary_key=True, index=True)
    blood_group = Column(String(10), unique=True)
    units_available = Column(Integer, default=0)

class Staff(Base):
    __tablename__ = 'staffs'
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(255))
    role = Column(String(100))
    phone = Column(String(20))
    shift = Column(String(50))
    status = Column(String(50), default='Active')

class Ambulance(Base):
    __tablename__ = 'ambulances'
    id = Column(Integer, primary_key=True, index=True)
    vehicle_number = Column(String(50), unique=True)
    driver_name = Column(String(255))
    status = Column(String(50), default='Available')
    current_location = Column(String(255), default='Hospital Parking')

class Vitals(Base):
    __tablename__ = 'vitals'
    id = Column(Integer, primary_key=True, index=True)
    patient_id = Column(Integer, ForeignKey('patients.id'))
    blood_pressure = Column(String(20))
    heart_rate = Column(Integer)
    temperature = Column(Float)
    weight = Column(Float)
    sugar_level = Column(Float, nullable=True)
    recorded_at = Column(DateTime, default=datetime.datetime.utcnow)
    patient = relationship('Patient')

class Payroll(Base):
    __tablename__ = 'payrolls'
    id = Column(Integer, primary_key=True, index=True)
    staff_id = Column(Integer, ForeignKey('staffs.id'))
    amount = Column(Float)
    month = Column(String(20))
    year = Column(Integer)
    status = Column(String(20), default='Pending')
    staff = relationship('Staff')

class Branch(Base):
    __tablename__ = 'branches'
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(100), unique=True)
    location = Column(String(255))
    contact_phone = Column(String(20))

class InsuranceClaim(Base):
    __tablename__ = 'insurance_claims'
    id = Column(Integer, primary_key=True, index=True)
    insurance_id = Column(Integer, ForeignKey('insurances.id'))
    bill_id = Column(Integer, ForeignKey('bills.id'))
    claim_amount = Column(Float)
    status = Column(String(50), default='PENDING')
    created_at = Column(DateTime, default=datetime.datetime.utcnow)


class TelemedicineSession(Base):
    __tablename__ = 'telemedicine_sessions'
    id = Column(Integer, primary_key=True, index=True)
    appointment_id = Column(Integer, ForeignKey('appointments.id'))
    meeting_link = Column(String(500))
    status = Column(String(50), default='Scheduled') # Scheduled, Active, Completed
    created_at = Column(DateTime, default=datetime.datetime.utcnow)

class MedicineReminder(Base):
    __tablename__ = 'medicine_reminders'
    id = Column(Integer, primary_key=True, index=True)
    patient_id = Column(Integer, ForeignKey('patients.id'))
    medicine_name = Column(String(255))
    dosage = Column(String(100))
    frequency = Column(String(100)) # e.g. "Morning, Evening"
    next_reminder_time = Column(DateTime)
    status = Column(String(50), default='Active') # Active, Paused, Completed
    created_at = Column(DateTime, default=datetime.datetime.utcnow)


class EmergencyRequest(Base):
    __tablename__ = 'emergency_requests'
    id = Column(Integer, primary_key=True, index=True)
    patient_id = Column(Integer, ForeignKey('patients.id'))
    location = Column(String(255))
    nature_of_emergency = Column(String(255))
    status = Column(String(50), default='Active') # Active, Resolved
    priority = Column(String(50), default='High') # High, Critical
    created_at = Column(DateTime, default=datetime.datetime.utcnow)

class PatientFeedback(Base):
    __tablename__ = 'patient_feedbacks'
    id = Column(Integer, primary_key=True, index=True)
    patient_id = Column(Integer, ForeignKey('patients.id'))
    doctor_id = Column(Integer, ForeignKey('doctors.id'), nullable=True)
    rating = Column(Integer) # 1 to 5
    comments = Column(String(1000))
    created_at = Column(DateTime, default=datetime.datetime.utcnow)
