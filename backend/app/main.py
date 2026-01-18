from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager
from .routers import auth, executions, admin, templates

@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup: Initialize database tables
    print("System Startup: Initializing services...")
    from .database import engine, Base
    from .models import User, WorkflowInstance, RateLimit, Execution, CreditTransaction, UserCredential, WorkflowTemplate
    print("Creating database tables...")
    Base.metadata.create_all(bind=engine)
    yield
    # Shutdown
    print("System Shutdown")

app = FastAPI(title="FlowSaaS API", version="0.1.0", lifespan=lifespan)

# Configure CORS to allow frontend requests from localhost:3000
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],  # Next.js dev server origin
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include API routers
app.include_router(auth.router)
app.include_router(executions.router)
app.include_router(admin.router)
app.include_router(templates.router)

@app.get("/")
def read_root():
    return {"status": "online", "service": "FlowSaaS API"}

@app.get("/health")
def health_check():
    return {"status": "healthy"}
