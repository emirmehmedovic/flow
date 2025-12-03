"""
Flow Analytics - FastAPI Main Application
Analytics engine za likvidnost, zalihe i KPI metrike
"""

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
import os
from datetime import datetime

# Import API routers
from app.api import kpi, forecast

# App initialization
app = FastAPI(
    title="Flow Analytics API",
    description="Analitički engine za upravljanje likvidnošću i zalihama benzinskih pumpi",
    version="0.1.0",
    docs_url="/docs",
    redoc_url="/redoc"
)

# CORS Configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3000",
        "http://localhost:3001",
    ],
    allow_credentials=True,
    allow_methods=["GET", "POST", "PUT", "DELETE"],
    allow_headers=["Content-Type", "Authorization"],
    max_age=3600
)

# Include API routers
app.include_router(kpi.router, prefix="/api/v1")
app.include_router(forecast.router, prefix="/api/v1")

# Health Check Endpoint
@app.get("/")
async def root():
    """Root endpoint - API status"""
    return {
        "status": "operational",
        "service": "Flow Analytics API",
        "version": "0.1.0",
        "timestamp": datetime.now().isoformat()
    }

@app.get("/health")
async def health_check():
    """Health check endpoint"""
    try:
        # TODO: Add database connection check
        # db_status = await check_database_connection()

        return {
            "status": "healthy",
            "timestamp": datetime.now().isoformat(),
            "services": {
                "api": "up",
                "database": "pending",  # Will implement after DB setup
            }
        }
    except Exception as e:
        return JSONResponse(
            status_code=503,
            content={
                "status": "unhealthy",
                "error": str(e),
                "timestamp": datetime.now().isoformat()
            }
        )

@app.get("/api/v1/info")
async def api_info():
    """API Information"""
    return {
        "name": "Flow Analytics API",
        "version": "0.1.0",
        "description": "Analytics engine za benzinske pumpe",
        "features": [
            "Likvidnost (DIO, DSO, DPO, CCC)",
            "Inventory Management (Dead Stock, Slow Moving)",
            "KPI Dashboard Data",
            "Forecasting & Predictions",
            "Compensation Tracking"
        ],
        "endpoints": {
            "health": "/health",
            "docs": "/docs",
            "kpi": "/api/v1/kpi (coming soon)",
            "liquidity": "/api/v1/liquidity (coming soon)",
            "inventory": "/api/v1/inventory (coming soon)"
        }
    }

# Exception Handlers
@app.exception_handler(404)
async def not_found_handler(request, exc):
    return JSONResponse(
        status_code=404,
        content={
            "error": "Not Found",
            "message": f"The requested path {request.url.path} was not found",
            "timestamp": datetime.now().isoformat()
        }
    )

@app.exception_handler(500)
async def internal_error_handler(request, exc):
    return JSONResponse(
        status_code=500,
        content={
            "error": "Internal Server Error",
            "message": "An unexpected error occurred",
            "timestamp": datetime.now().isoformat()
        }
    )

# Startup Event
@app.on_event("startup")
async def startup_event():
    """Actions to perform on startup"""
    print("=" * 60)
    print("🚀 Flow Analytics API Starting...")
    print(f"   Version: 0.1.0")
    print(f"   Environment: {os.getenv('ENVIRONMENT', 'development')}")
    print(f"   Docs: http://localhost:8000/docs")
    print("=" * 60)

# Shutdown Event
@app.on_event("shutdown")
async def shutdown_event():
    """Actions to perform on shutdown"""
    print("=" * 60)
    print("👋 Flow Analytics API Shutting Down...")
    print("=" * 60)
