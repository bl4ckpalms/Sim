"""
ACO Data Models

Pydantic models for ACO simulation requests and responses,
based on CMS MSSP and ACO REACH program specifications.
"""

from pydantic import BaseModel, Field, validator
from typing import Optional, List, Dict, Union
from enum import Enum
import pandas as pd
from datetime import datetime

class ContractType(str, Enum):
    """Supported ACO contract types."""
    MSSP_BASIC_E = "mssp_basic_e"
    MSSP_ENHANCED = "mssp_enhanced"
    ACO_REACH_PROFESSIONAL = "aco_reach_professional"
    ACO_REACH_GLOBAL = "aco_reach_global"

class AssignmentType(str, Enum):
    """Beneficiary assignment methodology."""
    PROSPECTIVE = "prospective"
    RETROSPECTIVE = "retrospective"

class QualityScore(BaseModel):
    """Quality performance score and related metrics."""
    total_score: float = Field(..., ge=0, le=100, description="Health equity adjusted quality score")
    meets_quality_standard: bool = Field(..., description="Meets quality performance standard")
    quality_bonus_eligible: bool = Field(default=False, description="Eligible for quality bonus")
    
    @validator('total_score')
    def validate_score(cls, v):
        if not 0 <= v <= 100:
            raise ValueError('Quality score must be between 0 and 100')
        return v

class BenchmarkData(BaseModel):
    """Historical benchmark and trend data."""
    historical_benchmark: float = Field(..., gt=0, description="Historical per capita benchmark")
    updated_benchmark: float = Field(..., gt=0, description="Risk-adjusted updated benchmark")
    regional_adjustment: float = Field(default=0.0, description="Regional benchmark adjustment")
    national_trend: float = Field(..., description="National trend factor")
    
class PatientPopulation(BaseModel):
    """Patient population characteristics."""
    total_beneficiaries: int = Field(..., gt=0, description="Total assigned beneficiaries")
    aged_dual: int = Field(default=0, ge=0, description="Aged dual-eligible beneficiaries")
    aged_non_dual: int = Field(default=0, ge=0, description="Aged non-dual beneficiaries")
    disabled: int = Field(default=0, ge=0, description="Disabled beneficiaries")
    esrd: int = Field(default=0, ge=0, description="ESRD beneficiaries")
    average_risk_score: float = Field(default=1.0, gt=0, description="Average HCC risk score")
    
    @validator('total_beneficiaries')
    def validate_population_minimum(cls, v):
        if v < 5000:
            raise ValueError('ACO must have at least 5,000 assigned beneficiaries')
        return v
class FinancialMetrics(BaseModel):
    """Historical financial performance metrics."""
    total_expenditures: float = Field(..., gt=0, description="Total per capita expenditures")
    benchmark_minus_expenditures: float = Field(..., description="Gross savings/losses")
    savings_rate: float = Field(..., description="Savings rate as percentage")
    generated_savings: Optional[float] = Field(default=None, description="Generated savings amount")
    earned_shared_savings: Optional[float] = Field(default=None, description="Final earned savings")
    
class ACOSimulationRequest(BaseModel):
    """Request model for ACO contract simulation."""
    aco_name: str = Field(..., min_length=1, description="ACO name or identifier")
    contract_type: ContractType = Field(..., description="Type of ACO contract")
    assignment_type: AssignmentType = Field(default=AssignmentType.RETROSPECTIVE)
    
    # Core simulation parameters
    simulation_years: int = Field(default=1, ge=1, le=5, description="Number of years to simulate")
    monte_carlo_iterations: int = Field(default=10000, ge=1000, le=100000)
    
    # Population and benchmark data
    population: PatientPopulation
    benchmark: BenchmarkData
    quality_score: QualityScore
    financial_history: Optional[FinancialMetrics] = None
    
    # Contract-specific parameters
    minimum_savings_rate: float = Field(default=0.02, ge=0, le=0.05)
    maximum_sharing_rate: float = Field(default=0.50, ge=0, le=1.0)
    loss_sharing_rate: Optional[float] = Field(default=None, ge=0, le=1.0)
    
    class Config:
        schema_extra = {
            "example": {
                "aco_name": "Example Healthcare ACO",
                "contract_type": "mssp_enhanced",
                "simulation_years": 3,
                "monte_carlo_iterations": 10000,
                "population": {
                    "total_beneficiaries": 8500,
                    "aged_dual": 2500,
                    "aged_non_dual": 4500,
                    "disabled": 1200,
                    "esrd": 300,
                    "average_risk_score": 1.15
                },
                "benchmark": {
                    "historical_benchmark": 11500,
                    "updated_benchmark": 11750,
                    "regional_adjustment": 0.025,
                    "national_trend": 0.035
                },
                "quality_score": {
                    "total_score": 85.5,
                    "meets_quality_standard": True,
                    "quality_bonus_eligible": True
                }
            }
        }

class ACOSimulationResult(BaseModel):
    """Response model for ACO simulation results."""
    aco_name: str = Field(..., description="ACO name or identifier")
    contract_type: ContractType = Field(..., description="Type of ACO contract")
    
    # Simulation parameters
    simulation_parameters: Dict = Field(..., description="Simulation configuration")
    
    # Summary statistics
    summary_statistics: Dict = Field(..., description="Monte Carlo summary statistics")
    
    # Risk metrics
    risk_metrics: Dict = Field(..., description="Value at Risk and other risk metrics")
    
    # Detailed results
    detailed_results: List[Dict] = Field(..., description="Individual iteration results")
    
    # Metadata
    timestamp: str = Field(default_factory=lambda: pd.Timestamp.now().isoformat())
    processing_time_ms: Optional[float] = None
    
    class Config:
        schema_extra = {
            "example": {
                "aco_name": "Example Healthcare ACO",
                "contract_type": "mssp_enhanced",
                "simulation_parameters": {
                    "iterations": 10000,
                    "confidence_level": 0.95,
                    "simulation_years": 3
                },
                "summary_statistics": {
                    "shared_savings": {
                        "mean": 2500000.0,
                        "median": 2450000.0,
                        "std": 750000.0,
                        "p5": 1200000.0,
                        "p95": 3800000.0
                    },
                    "probability_of_savings": 0.85,
                    "expected_shared_savings": 2500000.0
                },
                "risk_metrics": {
                    "value_at_risk_95": {
                        "savings": 1200000.0,
                        "losses": -500000.0
                    }
                },
                "timestamp": "2024-01-01T00:00:00"
            }
        }
