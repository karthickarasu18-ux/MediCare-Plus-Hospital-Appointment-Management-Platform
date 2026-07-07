import sys

new_schemas = """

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
    patient_id: int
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
"""

with open('backend/schemas.py', 'a') as f:
    f.write(new_schemas)

print("done schemas")
