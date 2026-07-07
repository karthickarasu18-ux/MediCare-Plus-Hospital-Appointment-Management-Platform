import sys

content = """class AuditLog(Base):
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
    category = Column(String(100)) # Medicine, Equipment, Consumable
    stock_quantity = Column(Integer, default=0)
    unit_price = Column(Float)
    expiry_date = Column(DateTime, nullable=True)

class Ward(Base):
    __tablename__ = 'wards'
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(100))
    ward_type = Column(String(50)) # General, ICU, Pediatric
    capacity = Column(Integer)

class Bed(Base):
    __tablename__ = 'beds'
    id = Column(Integer, primary_key=True, index=True)
    ward_id = Column(Integer, ForeignKey('wards.id'))
    bed_number = Column(String(20))
    status = Column(String(50), default='Available') # Available, Occupied, Maintenance
    current_patient_id = Column(Integer, ForeignKey('patients.id'), nullable=True)

class Admission(Base):
    __tablename__ = 'admissions'
    id = Column(Integer, primary_key=True, index=True)
    patient_id = Column(Integer, ForeignKey('patients.id'))
    bed_id = Column(Integer, ForeignKey('beds.id'))
    doctor_id = Column(Integer, ForeignKey('doctors.id'))
    reason = Column(String(500))
    status = Column(String(50), default='Admitted') # Admitted, Discharged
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
    role = Column(String(100)) # Nurse, Pharmacist, Receptionist, Cleaner
    phone = Column(String(20))
    shift = Column(String(50)) # Morning, Evening, Night
    status = Column(String(50), default='Active') # Active, On Leave

class Ambulance(Base):
    __tablename__ = 'ambulances'
    id = Column(Integer, primary_key=True, index=True)
    vehicle_number = Column(String(50), unique=True)
    driver_name = Column(String(255))
    status = Column(String(50), default='Available') # Available, Dispatched, Maintenance
    current_location = Column(String(255), default='Hospital Parking')

class Vitals(Base):
    __tablename__ = 'vitals'
    id = Column(Integer, primary_key=True, index=True)
    patient_id = Column(Integer, ForeignKey('patients.id'))
    blood_pressure = Column(String(20)) # e.g. 120/80
    heart_rate = Column(Integer) # bpm
    temperature = Column(Float) # Celsius or Fahrenheit
    weight = Column(Float) # kg
    recorded_at = Column(DateTime, default=datetime.datetime.utcnow)
    patient = relationship('Patient')

class Payroll(Base):
    __tablename__ = 'payrolls'
    id = Column(Integer, primary_key=True, index=True)
    staff_id = Column(Integer, ForeignKey('staffs.id'))
    amount = Column(Float)
    month = Column(String(20)) # e.g. January
    year = Column(Integer)
    status = Column(String(20), default='Pending') # Paid, Pending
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
    status = Column(String(50), default='PENDING') # PENDING, APPROVED, REJECTED
    created_at = Column(DateTime, default=datetime.datetime.utcnow)
"""

with open('backend/models.py', 'r') as f:
    lines = f.readlines()

new_lines = lines[:175]

with open('backend/models.py', 'w') as f:
    f.writelines(new_lines)
    f.write(content)

print("done")
