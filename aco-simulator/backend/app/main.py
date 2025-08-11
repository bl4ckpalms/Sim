"""
ACO Contract Simulator - Main FastAPI Application

This module provides the main entry point for the ACO Contract Simulator API,
supporting Monte Carlo simulation of MSSP and ACO REACH contracts.
"""

from fastapi import FastAPI, HTTPException, UploadFile, File, Depends
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
import logging
import os
import time
from datetime import datetime
from pathlib import Path
from typing import Dict, List, Optional, Any

# Import our custom modules
from app.models.aco_models import (
    ACOSimulationRequest,
    ACOSimulationResult,
    ContractType,
    QualityScore
)
from app.services.simulation_engine import ACOSimulationEngine
from app.services.data_processor import DataProcessor
from app.database import init_db

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# Initialize FastAPI app
app = FastAPI(
    title="ACO Contract Simulator API",
    description="Monte Carlo simulation tool for MSSP and ACO REACH contracts",
    version="1.0.0",
    docs_url="/docs",
    redoc_url="/redoc"
)

# Configure CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3000",
        "http://127.0.0.1:3000",
        "http://localhost:3001",
        "http://127.0.0.1:3001"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Initialize services
simulation_engine = ACOSimulationEngine()
data_processor = DataProcessor()

# Startup event
@app.on_event("startup")
async def startup_event():
    """Initialize database on startup."""
    try:
        init_db()
        logger.info("Database initialized successfully")
    except Exception as e:
        logger.error(f"Failed to initialize database: {e}")
        # Continue with startup even if database fails (for development)
        logger.warning("Continuing without database - using in-memory storage")

@app.get("/")
async def root():
    """Health check and API information endpoint."""
    return {
        "message": "ACO Contract Simulator API",
        "version": "1.0.0",
        "status": "operational",
        "endpoints": {
            "simulation": "/api/simulate",
            "upload": "/api/upload-data",
            "benchmark": "/api/benchmark-data",
            "docs": "/docs"
        }
    }

@app.get("/api/health")
@app.head("/api/health")
async def health_check():
    """Detailed health check endpoint."""
    health_status = {
        "status": "healthy",
        "timestamp": datetime.now().isoformat(),
        "services": {
            "monte_carlo_engine": "ready",
            "data_processor": "ready",
            "api_server": "running"
        }
    }
    
    return health_status

@app.get("/fhir/health")
@app.head("/fhir/health")
async def fhir_health_check():
    """FHIR-compatible health check endpoint."""
    return {
        "resourceType": "OperationOutcome",
        "id": "health-check",
        "meta": {
            "lastUpdated": datetime.now().isoformat()
        },
        "issue": [{
            "severity": "information",
            "code": "informational",
            "details": {
                "text": "ACO Simulator API is operational"
            }
        }]
    }

@app.post("/api/simulate", response_model=ACOSimulationResult)
async def run_simulation(
    request: Dict[str, Any]
):
    """
    Run Monte Carlo simulation for ACO contract.
    
    This endpoint performs Monte Carlo simulation for ACO contracts,
    supporting both MSSP and ACO REACH programs with risk adjustment,
    quality scoring, and financial projections.
    
    Accepts either:
    1. Direct ACOSimulationRequest format
    2. Frontend format: { configuration: ACOConfiguration, iterations: number }
    """
    try:
        start_time = time.time()
        
        # Handle frontend format: { configuration: ACOConfiguration, iterations: number }
        if "configuration" in request:
            config = request["configuration"]
            iterations = request.get("iterations", 10000)
            
            # Map frontend contract types to backend contract types
            contract_type_mapping = {
                "MSSP_BASIC_E": "mssp_basic_e",
                "MSSP_ENHANCED": "mssp_enhanced",
                "REACH_PROFESSIONAL": "aco_reach_professional",
                "REACH_GLOBAL": "aco_reach_global"
            }
            
            frontend_contract_type = config["contract_type"]
            backend_contract_type = contract_type_mapping.get(frontend_contract_type, frontend_contract_type.lower())
            
            # Convert frontend format to backend format
            simulation_request = ACOSimulationRequest(
                aco_name=config["aco_name"],
                contract_type=backend_contract_type,
                simulation_years=1,
                monte_carlo_iterations=iterations,
                population=config["population"],
                benchmark=config["benchmark"],
                quality_score=config["quality_score"]
            )
        else:
            # Handle direct ACOSimulationRequest format
            simulation_request = ACOSimulationRequest(**request)
        
        # Run simulation
        result = simulation_engine.run_simulation(simulation_request)
        
        # Add processing time
        processing_time = (time.time() - start_time) * 1000
        result.processing_time_ms = processing_time
        
        logger.info(f"Completed simulation for {simulation_request.aco_name} in {processing_time:.2f}ms")
        return result
        
    except Exception as e:
        logger.error(f"Simulation error: {str(e)}")
        raise HTTPException(status_code=422, detail=str(e))

@app.get("/api/benchmarks")
async def get_benchmark_data(county_fips: str, contract_type: ContractType):
    """
    Get CMS benchmark data for a specific county and contract type.
    
    Args:
        county_fips: County FIPS code
        contract_type: Type of ACO contract
        
    Returns:
        Benchmark data for the specified county and contract type
    """
    try:
        # Generate synthetic population for benchmark calculation
        population = data_processor.generate_synthetic_population(
            total_beneficiaries=10000,
            contract_type=contract_type,
            county_fips=county_fips
        )
        
        # Calculate benchmark
        benchmark = data_processor.calculate_benchmark_data(
            population=population,
            county_fips=county_fips,
            contract_type=contract_type
        )
        
        return {
            "county_fips": county_fips,
            "contract_type": contract_type,
            "benchmark": benchmark.dict(),
            "population": population.dict()
        }
        
    except Exception as e:
        logger.error(f"Benchmark error: {str(e)}")
        raise HTTPException(status_code=400, detail=str(e))

@app.post("/api/upload")
async def upload_cms_data(file: UploadFile = File(...)):
    """
    Upload CMS data file for processing.
    
    Supports CSV and JSON formats containing CMS benchmark data,
    county-level FFS expenditures, or ACO performance data.
    """
    try:
        # Save uploaded file
        file_path = f"temp_{file.filename}"
        with open(file_path, "wb") as buffer:
            buffer.write(await file.read())
        
        # Process data
        result = data_processor.load_cms_benchmark_data(file_path)
        
        # Clean up
        os.remove(file_path)
        
        return {
            "message": "Data uploaded and processed successfully",
            "records_processed": len(result),
            "filename": file.filename
        }
        
    except Exception as e:
        logger.error(f"Upload error: {str(e)}")
        raise HTTPException(status_code=400, detail=str(e))

@app.get("/api/validate")
async def validate_models():
    """
    Validate all ACO simulation models against known benchmarks.
    
    Returns validation results for risk adjustment, quality scoring,
    financial calculations, and data processing.
    """
    from app.services.risk_adjustment import RiskAdjustmentEngine
    from app.services.quality_scoring import QualityScoringEngine
    from app.services.financial_calculator import FinancialCalculator
    
    try:
        # Initialize validation engines
        risk_engine = RiskAdjustmentEngine()
        quality_engine = QualityScoringEngine()
        financial_calc = FinancialCalculator()
        
        # Run validations
        validations = {
            "risk_adjustment": risk_engine.validate_hcc_model(),
            "quality_scoring": quality_engine.validate_quality_model(),
            "financial_calculator": financial_calc.validate_financial_model(),
            "data_processor": data_processor.validate_data_model()
        }
        
        return {
            "validations": validations,
            "overall_valid": all(validations.values()),
            "timestamp": datetime.now().isoformat()
        }
        
    except Exception as e:
        logger.error(f"Validation error: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="127.0.0.1", port=8000)
