from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager
import time
from .routers import auth, executions, admin, templates

@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup: Initialize database tables
    print("🚀 System Startup: Initializing services...")
    from .database import engine, Base
    from .models import User, WorkflowInstance, RateLimit, Execution, CreditTransaction, UserCredential, WorkflowTemplate
    print("📦 Creating database tables...")
    try:
        Base.metadata.create_all(bind=engine)
        print("✅ Database tables created successfully.")
    except Exception as e:
        print(f"❌ Database initialization failed: {str(e)}")
    yield
    # Shutdown
    print("👋 System Shutdown")

app = FastAPI(title="FlowSaaS API", version="0.1.0", lifespan=lifespan)

# CORS Configuration
# Note: allow_origins=["*"] is NOT compatible with allow_credentials=True in Starlette/FastAPI
allowed_origins = [
    "http://localhost:3000",
    "https://saas-v1-0.vercel.app",
    "https://saas-v1-0-nirmals-projects-24be2a9d.vercel.app",
    "https://saas-v1-0-git-main-nirmals-projects-24be2a9d.vercel.app"
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Logging Middleware to help debug 400 errors in Render logs
@app.middleware("http")
async def log_requests(request: Request, call_next):
    start_time = time.time()
    response = await call_next(request)
    process_time = (time.time() - start_time) * 1000
    print(f"📝 {request.method} {request.url.path} - Status: {response.status_code} - Completed in {process_time:.2f}ms")
    return response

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
