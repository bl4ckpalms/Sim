"""
ACO Contract Simulator - Main FastAPI Application

This module provides the main entry point for the ACO Contract Simulator API,
supporting Monte Carlo simulation of MSSP and ACO REACH contracts.
"""

from fastapi import FastAPI, HTTPException, UploadFile, File
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
import pandas as pd
import numpy as np
from typing import Dict, List, Optional
import logging
import os
from pathlib import Path

# Import our custom modules
from app.models.aco_models import (
    ACOSimulationRequest,
    ACOSimulationResult,
    ContractType,
    QualityScore
)
from app.services.simulation_engine import SimulationEngine
from app.services.data_processor import DataProcessor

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
simulation_engine = SimulationEngine()
data_processor = DataProcessor()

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
async def health_check():
    """Detailed health check endpoint."""
    return {
        "status": "healthy",
        "timestamp": pd.Timestamp.now().isoformat(),
        "services": {
            "monte_carlo_engine": "ready",
            "data_processor": "ready",
            "api_server": "running"
        }
    }
