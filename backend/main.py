from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from database import engine
import models

# Create database tables
models.Base.metadata.create_all(bind=engine)

app = FastAPI(title="MediCare Plus API")

# Configure CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], # For production, restrict this to the frontend URL
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/")
def read_root():
    return {"message": "Welcome to MediCare Plus API"}

from routers import phase2, auth, patients, departments, doctors, appointments, clinical, billing, extras, admin, advanced, notifications, insurance, inpatient, engagement, final_modules

app.include_router(final_modules.router)
app.include_router(inpatient.router)
app.include_router(engagement.router)
app.include_router(insurance.router)
app.include_router(auth.router)
app.include_router(patients.router)
app.include_router(departments.router)
app.include_router(doctors.router)
app.include_router(appointments.router)
app.include_router(phase2.router)
app.include_router(clinical.router)
app.include_router(billing.router)
app.include_router(extras.router)
app.include_router(admin.router)
app.include_router(advanced.router)
app.include_router(notifications.router)
app.include_router(insurance.router)
