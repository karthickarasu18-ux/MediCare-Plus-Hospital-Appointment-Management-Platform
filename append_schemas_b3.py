import sys

new_schemas = """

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
"""

with open('backend/schemas.py', 'a') as f:
    f.write(new_schemas)

print("done schemas")
