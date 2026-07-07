import sys

new_models = """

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
"""

with open('backend/models.py', 'a') as f:
    f.write(new_models)

print("done")
