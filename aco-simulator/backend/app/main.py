"""
ACO Contract Simulator - Main FastAPI Application

This module provides the main entry point for the ACO Contract Simulator API,
supporting Monte Carlo simulation of MSSP and ACO REACH contracts.
"""

from fastapi import FastAPI, HTTPException, UploadFile, File, Depends
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
import pandas as pd
import numpy as np
from typing import Dict, List, Optional
import logging
import os
import time
from pathlib import Path

# Import our custom modules
from app.models.aco_models import (
    ACOSimulationRequest,
    ACOSimulationResult,
    ContractType,
    QualityScore
)
from app.services.simulation_engine import ACOSimulationEngine
from app.services.data_processor import DataProcessor
from app.services.database_service import DatabaseService, get_database_service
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
    allow_origins=["http://localhost:3000", "http://127.0.0.1:3000"],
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
async def health_check(db_service: DatabaseService = Depends(get_database_service)):
    """Detailed health check endpoint."""
    health_status = {
        "status": "healthy",
        "timestamp": pd.Timestamp.now().isoformat(),
        "services": {
            "monte_carlo_engine": "ready",
            "data_processor": "ready",
            "api_server": "running"
        }
    }
    
    # Check database connectivity
    try:
        # Simple database health check
        db_service.db.execute("SELECT 1")
        health_status["services"]["database"] = "connected"
    except Exception as e:
        health_status["services"]["database"] = f"disconnected: {str(e)}"
        health_status["status"] = "degraded"
    
    return health_status

@app.post("/api/simulate", response_model=ACOSimulationResult)
async def run_simulation(
    request: ACOSimulationRequest,
    db_service: DatabaseService = Depends(get_database_service)
):
    """
    Run Monte Carlo simulation for ACO contract.
    
    This endpoint performs Monte Carlo simulation for ACO contracts,
    supporting both MSSP and ACO REACH programs with risk adjustment,
    quality scoring, and financial projections.
    """
    try:
        start_time = time.time()
        
        # Create simulation record
        simulation = db_service.create_simulation(request)
        
        # Log simulation start
        db_service.log_simulation_event(
            simulation.id,
            "INFO",
            f"Starting simulation for {request.aco_name}"
        )
        
        # Update status to running
        db_service.update_simulation_status(simulation.id, "running")
        
        # Run simulation
        result = simulation_engine.run_simulation(request)
        
        # Add processing time
        processing_time = (time.time() - start_time) * 1000
        result.processing_time_ms = processing_time
        
        # Store results
        db_service.store_simulation_result(simulation.id, result)
        
        # Log completion
        db_service.log_simulation_event(
            simulation.id,
            "INFO",
            f"Completed simulation in {processing_time:.2f}ms"
        )
        
        logger.info(f"Completed simulation for {request.aco_name} in {processing_time:.2f}ms")
        return result
        
    except Exception as e:
        logger.error(f"Simulation error: {str(e)}")
        if 'simulation' in locals():
            db_service.update_simulation_status(simulation.id, "failed")
            db_service.log_simulation_event(
                simulation.id,
                "ERROR",
                f"Simulation failed: {str(e)}"
            )
        raise HTTPException(status_code=400, detail=str(e))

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

@app.get("/api/results/{simulation_id}")
async def get_simulation_results(
    simulation_id: int,
    db_service: DatabaseService = Depends(get_database_service)
):
    """
    Retrieve simulation results by ID.
    
    Returns detailed simulation results including summary statistics,
    risk metrics, and processing metadata.
    """
    try:
        # Get simulation
        simulation = db_service.get_simulation(simulation_id)
        if not simulation:
            raise HTTPException(status_code=404, detail="Simulation not found")
        
        # Get results
        result = db_service.get_simulation_result(simulation_id)
        if not result:
            return {
                "simulation_id": simulation_id,
                "status": simulation.status,
                "message": "Simulation in progress or no results available"
            }
        
        return {
            "simulation_id": simulation_id,
            "simulation": simulation.to_dict(),
            "results": {
                "summary_statistics": result.summary_statistics,
                "risk_metrics": result.risk_metrics,
                "processing_time_ms": result.processing_time_ms,
                "timestamp": result.timestamp.isoformat()
            },
            "status": simulation.status
        }
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error retrieving results: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/api/simulations")
async def list_simulations(
    limit: int = 100,
    offset: int = 0,
    aco_name: Optional[str] = None,
    contract_type: Optional[ContractType] = None,
    db_service: DatabaseService = Depends(get_database_service)
):
    """List all simulations with optional filtering."""
    try:
        simulations = db_service.get_simulations(
            limit=limit,
            offset=offset,
            aco_name=aco_name,
            contract_type=contract_type.value if contract_type else None
        )
        
        return {
            "simulations": [sim.to_dict() for sim in simulations],
            "total": len(simulations),
            "limit": limit,
            "offset": offset
        }
        
    except Exception as e:
        logger.error(f"Error listing simulations: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/api/simulations/{simulation_id}")
async def get_simulation(
    simulation_id: int,
    db_service: DatabaseService = Depends(get_database_service)
):
    """Get detailed information about a specific simulation."""
    try:
        simulation = db_service.get_simulation(simulation_id)
        if not simulation:
            raise HTTPException(status_code=404, detail="Simulation not found")
        
        return simulation.to_dict()
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error retrieving simulation: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/api/simulations/{simulation_id}/logs")
async def get_simulation_logs(
    simulation_id: int,
    limit: int = 100,
    db_service: DatabaseService = Depends(get_database_service)
):
    """Get logs for a specific simulation."""
    try:
        logs = db_service.get_simulation_logs(simulation_id, limit)
        
        return {
            "simulation_id": simulation_id,
            "logs": [
                {
                    "level": log.level,
                    "message": log.message,
                    "details": log.details,
                    "timestamp": log.timestamp.isoformat()
                }
                for log in logs
            ]
        }
        
    except Exception as e:
        logger.error(f"Error retrieving logs: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))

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
            "timestamp": pd.Timestamp.now().isoformat()
        }
        
    except Exception as e:
        logger.error(f"Validation error: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))
