import sys

new_models = """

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
"""

with open('backend/models.py', 'a') as f:
    f.write(new_models)

print("done models")
