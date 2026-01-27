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
    
    # Verify n8n connection
    try:
        from .services.n8n_client import n8n_client
        n8n_client.verify_connection()  # Now synchronous
    except Exception as e:
        print(f"❌ n8n verification failed: {str(e)}")
    yield
    # Shutdown
    print("👋 System Shutdown")

app = FastAPI(title="FlowSaaS API", version="0.1.0", lifespan=lifespan)

# CORS Configuration
# Use regex to allow all Vercel subdomains and local development
# This is compatible with allow_credentials=True
app.add_middleware(
    CORSMiddleware,
    allow_origin_regex=r"https://.*\.vercel\.app|http://localhost:3000",
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
    expose_headers=["*"],
)

# Logging Middleware to help debug CORS and 400 errors
@app.middleware("http")
async def log_requests(request: Request, call_next):
    origin = request.headers.get("origin")
    start_time = time.time()
    response = await call_next(request)
    process_time = (time.time() - start_time) * 1000
    print(f"📝 {request.method} {request.url.path} - Status: {response.status_code} - Origin: {origin} - {process_time:.2f}ms")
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
