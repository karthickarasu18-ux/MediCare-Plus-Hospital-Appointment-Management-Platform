import sys

content = """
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
"""

with open('backend/schemas.py', 'a') as f:
    f.write(content)

print("done")
