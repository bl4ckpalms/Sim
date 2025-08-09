"""
SQLAlchemy database models for ACO Simulator.

This module defines the database schema for storing ACO simulation data,
including simulation parameters, results, and configuration data.
"""

from sqlalchemy import Column, Integer, String, Float, DateTime, Boolean, JSON, Text, ForeignKey
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from datetime import datetime
from typing import Optional, Dict, Any

# Import the Base from database module
from app.database import Base

class ACOSimulation(Base):
    """Store ACO simulation parameters and metadata."""
    __tablename__ = "aco_simulations"
    
    id = Column(Integer, primary_key=True, index=True)
    aco_name = Column(String(255), nullable=False, index=True)
    contract_type = Column(String(50), nullable=False, index=True)
    assignment_type = Column(String(20), default="retrospective")
    
    # Simulation parameters
    simulation_years = Column(Integer, default=1)
    monte_carlo_iterations = Column(Integer, default=10000)
    minimum_savings_rate = Column(Float, default=0.02)
    maximum_sharing_rate = Column(Float, default=0.50)
    loss_sharing_rate = Column(Float, nullable=True)
    
    # Population data
    total_beneficiaries = Column(Integer, nullable=False)
    aged_dual = Column(Integer, default=0)
    aged_non_dual = Column(Integer, default=0)
    disabled = Column(Integer, default=0)
    esrd = Column(Integer, default=0)
    average_risk_score = Column(Float, default=1.0)
    
    # Benchmark data
    historical_benchmark = Column(Float, nullable=False)
    updated_benchmark = Column(Float, nullable=False)
    regional_adjustment = Column(Float, default=0.0)
    national_trend = Column(Float, nullable=False)
    
    # Quality data
    quality_score = Column(Float, nullable=False)
    meets_quality_standard = Column(Boolean, default=False)
    quality_bonus_eligible = Column(Boolean, default=False)
    
    # Metadata
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())
    status = Column(String(20), default="pending")  # pending, running, completed, failed
    
    # Relationships
    results = relationship("SimulationResult", back_populates="simulation", cascade="all, delete-orphan")
    
    def to_dict(self) -> Dict[str, Any]:
        """Convert model to dictionary."""
        return {
            "id": self.id,
            "aco_name": self.aco_name,
            "contract_type": self.contract_type,
            "assignment_type": self.assignment_type,
            "simulation_years": self.simulation_years,
            "monte_carlo_iterations": self.monte_carlo_iterations,
            "minimum_savings_rate": self.minimum_savings_rate,
            "maximum_sharing_rate": self.maximum_sharing_rate,
            "loss_sharing_rate": self.loss_sharing_rate,
            "population": {
                "total_beneficiaries": self.total_beneficiaries,
                "aged_dual": self.aged_dual,
                "aged_non_dual": self.aged_non_dual,
                "disabled": self.disabled,
                "esrd": self.esrd,
                "average_risk_score": self.average_risk_score
            },
            "benchmark": {
                "historical_benchmark": self.historical_benchmark,
                "updated_benchmark": self.updated_benchmark,
                "regional_adjustment": self.regional_adjustment,
                "national_trend": self.national_trend
            },
            "quality": {
                "quality_score": self.quality_score,
                "meets_quality_standard": self.meets_quality_standard,
                "quality_bonus_eligible": self.quality_bonus_eligible
            },
            "created_at": self.created_at.isoformat() if self.created_at else None,
            "updated_at": self.updated_at.isoformat() if self.updated_at else None,
            "status": self.status
        }

class SimulationResult(Base):
    """Store detailed simulation results."""
    __tablename__ = "simulation_results"
    
    id = Column(Integer, primary_key=True, index=True)
    simulation_id = Column(Integer, ForeignKey("aco_simulations.id"), nullable=False)
    
    # Summary statistics
    mean_shared_savings = Column(Float)
    median_shared_savings = Column(Float)
    std_shared_savings = Column(Float)
    p5_shared_savings = Column(Float)
    p95_shared_savings = Column(Float)
    
    # Risk metrics
    probability_of_savings = Column(Float)
    expected_shared_savings = Column(Float)
    value_at_risk_95 = Column(Float)
    value_at_risk_99 = Column(Float)
    
    # Detailed results (stored as JSON)
    detailed_results = Column(JSON)
    summary_statistics = Column(JSON)
    risk_metrics = Column(JSON)
    
    # Processing metadata
    processing_time_ms = Column(Float)
    timestamp = Column(DateTime(timezone=True), server_default=func.now())
    
    # Relationships
    simulation = relationship("ACOSimulation", back_populates="results")

class CMSBenchmark(Base):
    """Store CMS benchmark data for counties and contract types."""
    __tablename__ = "cms_benchmarks"
    
    id = Column(Integer, primary_key=True, index=True)
    county_fips = Column(String(5), nullable=False, index=True)
    county_name = Column(String(100), nullable=False)
    state = Column(String(2), nullable=False)
    
    # Contract type
    contract_type = Column(String(50), nullable=False, index=True)
    
    # Benchmark data
    historical_benchmark = Column(Float, nullable=False)
    updated_benchmark = Column(Float, nullable=False)
    regional_adjustment = Column(Float, default=0.0)
    national_trend = Column(Float, nullable=False)
    
    # Population characteristics
    total_beneficiaries = Column(Integer, nullable=False)
    average_risk_score = Column(Float, default=1.0)
    
    # Year and version
    performance_year = Column(Integer, nullable=False)
    data_version = Column(String(20), default="latest")
    
    # Metadata
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())
    
    __table_args__ = (
        # Create composite index for efficient lookups
        {'sqlite_autoincrement': True},
    )

class Configuration(Base):
    """Store application configuration and settings."""
    __tablename__ = "configurations"
    
    id = Column(Integer, primary_key=True, index=True)
    key = Column(String(100), unique=True, nullable=False, index=True)
    value = Column(JSON, nullable=False)
    description = Column(Text)
    is_active = Column(Boolean, default=True)
    
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())

class SimulationLog(Base):
    """Store simulation execution logs for debugging and auditing."""
    __tablename__ = "simulation_logs"
    
    id = Column(Integer, primary_key=True, index=True)
    simulation_id = Column(Integer, ForeignKey("aco_simulations.id"), nullable=False)
    
    # Log details
    level = Column(String(10), nullable=False)  # INFO, WARNING, ERROR, DEBUG
    message = Column(Text, nullable=False)
    details = Column(JSON)
    
    # Metadata
    timestamp = Column(DateTime(timezone=True), server_default=func.now())
    
    # Relationships
    simulation = relationship("ACOSimulation")