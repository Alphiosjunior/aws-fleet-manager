from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from dotenv import load_dotenv
from routes import fleet, events, health

load_dotenv()

app = FastAPI(
    title="Fleet Manager API",
    description="Manages EC2 fleet instances — monitoring, scaling and auto-healing",
    version="1.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(fleet.router, prefix="/fleet", tags=["Fleet"])
app.include_router(events.router, prefix="/events", tags=["Events"])
app.include_router(health.router, prefix="/health", tags=["Health"])

@app.get("/")
def root():
    return {"message": "Fleet Manager API is running", "docs": "/docs"}
