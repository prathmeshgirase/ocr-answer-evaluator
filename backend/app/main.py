from fastapi import FastAPI, Request, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from fastapi.exceptions import RequestValidationError
from starlette.exceptions import HTTPException as StarletteHTTPException
from app.database import engine, Base, migrate_database_if_needed
from app.api import auth, routes
from app.api import benchmarking_routes
import traceback
import asyncio
import threading

# Migrate database schema if needed (for new users)
migrate_database_if_needed()

# Create database tables
Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="Handwritten Answer Evaluation API",
    description="AI-powered handwritten answer evaluation system",
    version="1.0.0"
)

def _preload_model():
    """Helper function to preload model in a thread."""
    try:
        from app.services.similarity_pytorch import get_model
        get_model()
        print("[SUCCESS] PyTorch model loaded successfully!")
    except Exception as e:
        print(f"[WARNING] Model preloading failed: {e}")

@app.on_event("startup")
async def startup_event():
    """
    Preload the PyTorch model at startup to avoid blocking first API request.
    This downloads the model if not already cached, but does it during server startup.
    """
    print("[INFO] Preloading PyTorch model (this may take a few minutes on first run)...")
    print("[INFO] Server will start accepting requests after model is loaded...")
    
    # Run model loading in a thread so it doesn't block startup
    # The model will be ready before the first request
    thread = threading.Thread(target=_preload_model, daemon=False)
    thread.start()
    thread.join()  # Wait for model to load before starting server

# CORS middleware - MUST be added before other middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://localhost:5173"],  # Add your frontend URL
    allow_credentials=True,
    allow_methods=["GET", "POST", "PUT", "DELETE", "OPTIONS", "PATCH"],
    allow_headers=["*"],
    expose_headers=["*"],
)

# Global exception handlers to ensure CORS headers are included in error responses
@app.exception_handler(StarletteHTTPException)
async def http_exception_handler(request: Request, exc: StarletteHTTPException):
    return JSONResponse(
        status_code=exc.status_code,
        content={"detail": exc.detail},
        headers={
            "Access-Control-Allow-Origin": "http://localhost:3000",
            "Access-Control-Allow-Credentials": "true",
        }
    )

@app.exception_handler(RequestValidationError)
async def validation_exception_handler(request: Request, exc: RequestValidationError):
    return JSONResponse(
        status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
        content={"detail": exc.errors()},
        headers={
            "Access-Control-Allow-Origin": "http://localhost:3000",
            "Access-Control-Allow-Credentials": "true",
        }
    )

@app.exception_handler(Exception)
async def general_exception_handler(request: Request, exc: Exception):
    # Log the full traceback for debugging
    print(f"Unhandled exception: {exc}")
    print(traceback.format_exc())
    return JSONResponse(
        status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
        content={"detail": "Internal server error", "error": str(exc)},
        headers={
            "Access-Control-Allow-Origin": "http://localhost:3000",
            "Access-Control-Allow-Credentials": "true",
        }
    )

# Include routers
app.include_router(auth.router)
app.include_router(routes.router)
app.include_router(benchmarking_routes.router)

@app.get("/")
async def root():
    return {
        "message": "Handwritten Answer Evaluation API",
        "docs": "/docs",
        "version": "1.0.0"
    }

@app.get("/health")
async def health():
    return {"status": "healthy"}

