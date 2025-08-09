"""
Database service layer for ACO Simulator.

This module provides high-level database operations for storing and retrieving
ACO simulation data, including parameters, results, and configuration.
"""

from typing import List, Optional, Dict, Any
from sqlalchemy.orm import Session
from sqlalchemy import desc
from datetime import datetime

from app.database import get_db
from app.models.database_models import (
    ACOSimulation,
    SimulationResult,
    CMSBenchmark,
    Configuration,
    SimulationLog
)
from app.models.aco_models import (
    ACOSimulationRequest,
    ACOSimulationResult as PydanticSimulationResult
)


class DatabaseService:
    """Service class for database operations."""
    
    def __init__(self, db: Session):
        """Initialize with database session."""
        self.db = db
    
    def create_simulation(self, request: ACOSimulationRequest) -> ACOSimulation:
        """Create a new simulation record."""
        simulation = ACOSimulation(
            aco_name=request.aco_name,
            contract_type=request.contract_type.value,
            assignment_type=request.assignment_type.value,
            simulation_years=request.simulation_years,
            monte_carlo_iterations=request.monte_carlo_iterations,
            minimum_savings_rate=request.minimum_savings_rate,
            maximum_sharing_rate=request.maximum_sharing_rate,
            loss_sharing_rate=request.loss_sharing_rate,
            
            # Population data
            total_beneficiaries=request.population.total_beneficiaries,
            aged_dual=request.population.aged_dual,
            aged_non_dual=request.population.aged_non_dual,
            disabled=request.population.disabled,
            esrd=request.population.esrd,
            average_risk_score=request.population.average_risk_score,
            
            # Benchmark data
            historical_benchmark=request.benchmark.historical_benchmark,
            updated_benchmark=request.benchmark.updated_benchmark,
            regional_adjustment=request.benchmark.regional_adjustment,
            national_trend=request.benchmark.national_trend,
            
            # Quality data
            quality_score=request.quality_score.total_score,
            meets_quality_standard=request.quality_score.meets_quality_standard,
            quality_bonus_eligible=request.quality_score.quality_bonus_eligible,
            
            status="pending"
        )
        
        self.db.add(simulation)
        self.db.commit()
        self.db.refresh(simulation)
        return simulation
    
    def get_simulation(self, simulation_id: int) -> Optional[ACOSimulation]:
        """Get a simulation by ID."""
        return self.db.query(ACOSimulation).filter(
            ACOSimulation.id == simulation_id
        ).first()
    
    def get_simulations(
        self, 
        limit: int = 100, 
        offset: int = 0,
        aco_name: Optional[str] = None,
        contract_type: Optional[str] = None
    ) -> List[ACOSimulation]:
        """Get simulations with optional filtering."""
        query = self.db.query(ACOSimulation)
        
        if aco_name:
            query = query.filter(ACOSimulation.aco_name.contains(aco_name))
        
        if contract_type:
            query = query.filter(ACOSimulation.contract_type == contract_type)
        
        return query.order_by(desc(ACOSimulation.created_at)).offset(offset).limit(limit).all()
    
    def update_simulation_status(self, simulation_id: int, status: str) -> bool:
        """Update simulation status."""
        simulation = self.get_simulation(simulation_id)
        if simulation:
            simulation.status = status
            simulation.updated_at = datetime.utcnow()
            self.db.commit()
            return True
        return False
    
    def store_simulation_result(
        self, 
        simulation_id: int, 
        result: PydanticSimulationResult
    ) -> SimulationResult:
        """Store simulation results."""
        simulation_result = SimulationResult(
            simulation_id=simulation_id,
            
            # Summary statistics
            mean_shared_savings=result.summary_statistics.get("shared_savings", {}).get("mean"),
            median_shared_savings=result.summary_statistics.get("shared_savings", {}).get("median"),
            std_shared_savings=result.summary_statistics.get("shared_savings", {}).get("std"),
            p5_shared_savings=result.summary_statistics.get("shared_savings", {}).get("p5"),
            p95_shared_savings=result.summary_statistics.get("shared_savings", {}).get("p95"),
            
            # Risk metrics
            probability_of_savings=result.summary_statistics.get("probability_of_savings"),
            expected_shared_savings=result.summary_statistics.get("expected_shared_savings"),
            value_at_risk_95=result.risk_metrics.get("value_at_risk_95", {}).get("savings"),
            value_at_risk_99=result.risk_metrics.get("value_at_risk_99", {}).get("savings"),
            
            # Detailed results
            detailed_results=result.detailed_results,
            summary_statistics=result.summary_statistics,
            risk_metrics=result.risk_metrics,
            
            processing_time_ms=result.processing_time_ms
        )
        
        self.db.add(simulation_result)
        self.db.commit()
        self.db.refresh(simulation_result)
        
        # Update simulation status
        self.update_simulation_status(simulation_id, "completed")
        
        return simulation_result
    
    def get_simulation_result(self, simulation_id: int) -> Optional[SimulationResult]:
        """Get simulation results by simulation ID."""
        return self.db.query(SimulationResult).filter(
            SimulationResult.simulation_id == simulation_id
        ).first()
    
    def store_cms_benchmark(self, benchmark_data: Dict[str, Any]) -> CMSBenchmark:
        """Store CMS benchmark data."""
        benchmark = CMSBenchmark(**benchmark_data)
        self.db.add(benchmark)
        self.db.commit()
        self.db.refresh(benchmark)
        return benchmark
    
    def get_cms_benchmark(
        self, 
        county_fips: str, 
        contract_type: str,
        performance_year: Optional[int] = None
    ) -> Optional[CMSBenchmark]:
        """Get CMS benchmark data."""
        query = self.db.query(CMSBenchmark).filter(
            CMSBenchmark.county_fips == county_fips,
            CMSBenchmark.contract_type == contract_type
        )
        
        if performance_year:
            query = query.filter(CMSBenchmark.performance_year == performance_year)
        
        return query.order_by(desc(CMSBenchmark.created_at)).first()
    
    def get_configuration(self, key: str) -> Optional[Dict[str, Any]]:
        """Get configuration value."""
        config = self.db.query(Configuration).filter(
            Configuration.key == key,
            Configuration.is_active == True
        ).first()
        
        return config.value if config else None
    
    def set_configuration(self, key: str, value: Dict[str, Any], description: str = None) -> Configuration:
        """Set configuration value."""
        config = self.db.query(Configuration).filter(Configuration.key == key).first()
        
        if config:
            config.value = value
            if description:
                config.description = description
            config.updated_at = datetime.utcnow()
        else:
            config = Configuration(
                key=key,
                value=value,
                description=description
            )
            self.db.add(config)
        
        self.db.commit()
        self.db.refresh(config)
        return config
    
    def log_simulation_event(
        self, 
        simulation_id: int, 
        level: str, 
        message: str, 
        details: Dict[str, Any] = None
    ) -> SimulationLog:
        """Log a simulation event."""
        log_entry = SimulationLog(
            simulation_id=simulation_id,
            level=level,
            message=message,
            details=details
        )
        
        self.db.add(log_entry)
        self.db.commit()
        self.db.refresh(log_entry)
        return log_entry
    
    def get_simulation_logs(
        self, 
        simulation_id: int, 
        limit: int = 100
    ) -> List[SimulationLog]:
        """Get simulation logs."""
        return self.db.query(SimulationLog).filter(
            SimulationLog.simulation_id == simulation_id
        ).order_by(desc(SimulationLog.timestamp)).limit(limit).all()


# Dependency for FastAPI
def get_database_service(db: Session = get_db()) -> DatabaseService:
    """Get database service instance."""
    return DatabaseService(db)