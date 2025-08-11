"""
ACO Monte Carlo Simulation Engine

This module implements the core Monte Carlo simulation engine for ACO contracts,
supporting both MSSP and ACO REACH program calculations with risk adjustment,
quality scoring, and financial projections.
"""

import numpy as np
import pandas as pd
from typing import Dict, List, Optional, Tuple
import logging
from dataclasses import dataclass
from scipy import stats
import warnings

from app.models.aco_models import (
    ACOSimulationRequest,
    ACOSimulationResult,
    ContractType,
    QualityScore
)
from .risk_adjustment import RiskAdjustmentEngine
from .quality_scoring import QualityScoringEngine
from .financial_calculator import FinancialCalculator

logger = logging.getLogger(__name__)

@dataclass
class SimulationParameters:
    """Parameters for Monte Carlo simulation."""
    iterations: int = 10000
    confidence_level: float = 0.95
    random_seed: Optional[int] = None
    correlation_matrix: Optional[np.ndarray] = None

class ACOSimulationEngine:
    """
    Core Monte Carlo simulation engine for ACO contract analysis.
    
    This engine simulates financial outcomes for ACO contracts under both
    MSSP and ACO REACH programs, incorporating risk adjustment, quality
    scoring, and shared savings/loss calculations.
    """
    
    def __init__(self, parameters: Optional[SimulationParameters] = None):
        """
        Initialize the ACO simulation engine.
        
        Args:
            parameters: Simulation parameters including iterations and random seed
        """
        self.parameters = parameters or SimulationParameters()
        self.risk_engine = RiskAdjustmentEngine()
        self.quality_engine = QualityScoringEngine()
        self.financial_calc = FinancialCalculator()
        
        if self.parameters.random_seed is not None:
            np.random.seed(self.parameters.random_seed)
            
        logger.info(f"Initialized ACO Simulation Engine with {self.parameters.iterations} iterations")
    
    def run_simulation(self, request: ACOSimulationRequest) -> ACOSimulationResult:
        """
        Run Monte Carlo simulation for ACO contract.
        
        Args:
            request: ACO simulation request containing all parameters
            
        Returns:
            ACOSimulationResult with simulation outcomes
        """
        logger.info(f"Starting simulation for {request.aco_name} - {request.contract_type}")
        
        # Validate inputs
        self._validate_inputs(request)
        
        # Prepare simulation data
        simulation_data = self._prepare_simulation_data(request)
        
        # Run Monte Carlo iterations
        results = self._run_monte_carlo_iterations(request, simulation_data)
        
        # Calculate summary statistics
        summary_stats = self._calculate_summary_statistics(results)
        
        # Generate risk metrics
        risk_metrics = self._calculate_risk_metrics(results)
        
        # Create final result
        result = ACOSimulationResult(
            aco_name=request.aco_name,
            contract_type=request.contract_type,
            simulation_parameters={
                "iterations": self.parameters.iterations,
                "confidence_level": self.parameters.confidence_level,
                "simulation_years": request.simulation_years
            },
            summary_statistics=summary_stats,
            risk_metrics=risk_metrics,
            detailed_results=results
        )
        
        logger.info(f"Completed simulation for {request.aco_name}")
        return result
    
    def _validate_inputs(self, request: ACOSimulationRequest) -> None:
        """Validate simulation inputs."""
        if request.monte_carlo_iterations < 1000:
            raise ValueError("Minimum 1000 iterations required")
            
        if request.population.total_beneficiaries < 5000:
            raise ValueError("ACO must have at least 5,000 beneficiaries")
            
        if request.quality_score.total_score < 0 or request.quality_score.total_score > 100:
            raise ValueError("Quality score must be between 0 and 100")
    
    def _prepare_simulation_data(self, request: ACOSimulationRequest) -> Dict:
        """Prepare data structures for simulation."""
        return {
            "population": request.population,
            "benchmark": request.benchmark,
            "quality_score": request.quality_score,
            "financial_history": request.financial_history,
            "contract_params": {
                "minimum_savings_rate": request.minimum_savings_rate,
                "maximum_sharing_rate": request.maximum_sharing_rate,
                "loss_sharing_rate": request.loss_sharing_rate
            }
        }
    
    def _run_monte_carlo_iterations(self, request: ACOSimulationRequest, 
                                  simulation_data: Dict) -> List[Dict]:
        """Run Monte Carlo iterations and collect results."""
        results = []
        
        for i in range(self.parameters.iterations):
            if i % 1000 == 0:
                logger.debug(f"Running iteration {i}/{self.parameters.iterations}")
                
            # Generate random variables for this iteration
            random_vars = self._generate_random_variables(request, simulation_data)
            
            # Calculate risk-adjusted expenditures
            expenditures = self._calculate_expenditures(request, random_vars)
            
            # Apply quality adjustments
            quality_adjusted_metrics = self._apply_quality_adjustments(
                request, expenditures, random_vars
            )
            
            # Calculate shared savings/losses
            financial_outcome = self._calculate_financial_outcome(
                request, expenditures, quality_adjusted_metrics
            )
            
            # Store iteration results
            iteration_result = {
                "iteration": i,
                "expenditures": expenditures,
                "quality_adjusted_metrics": quality_adjusted_metrics,
                "financial_outcome": financial_outcome,
                "random_variables": random_vars
            }
            
            results.append(iteration_result)
        
        return results
    
    def _generate_random_variables(self, request: ACOSimulationRequest, 
                                 simulation_data: Dict) -> Dict:
        """Generate random variables for Monte Carlo simulation."""
        
        # Expenditure volatility (based on historical data)
        expenditure_volatility = 0.08  # 8% standard deviation
        
        # Quality score volatility
        quality_volatility = 0.05
        
        # Risk score volatility
        risk_volatility = 0.03
        
        # Generate correlated random variables
        random_vars = {
            "expenditure_shock": np.random.normal(0, expenditure_volatility),
            "quality_shock": np.random.normal(0, quality_volatility),
            "risk_shock": np.random.normal(0, risk_volatility),
            "population_variance": np.random.normal(1.0, 0.02),
            "benchmark_variance": np.random.normal(1.0, 0.015)
        }
        
        return random_vars
    
    def _calculate_expenditures(self, request: ACOSimulationRequest, 
                              random_vars: Dict) -> Dict:
        """Calculate risk-adjusted expenditures for the iteration."""
        
        base_benchmark = request.benchmark.updated_benchmark
        risk_adjustment = self.risk_engine.calculate_risk_adjustment(
            request.population, random_vars["risk_shock"]
        )
        
        # Apply expenditure shock
        adjusted_expenditures = (
            base_benchmark * 
            risk_adjustment * 
            (1 + random_vars["expenditure_shock"]) *
            random_vars["population_variance"]
        )
        
        return {
            "per_capita_expenditures": adjusted_expenditures,
            "total_expenditures": adjusted_expenditures * request.population.total_beneficiaries,
            "risk_adjustment": risk_adjustment,
            "expenditure_shock": random_vars["expenditure_shock"]
        }
    
    def _apply_quality_adjustments(self, request: ACOSimulationRequest, 
                                 expenditures: Dict, random_vars: Dict) -> Dict:
        """Apply quality score adjustments to financial metrics."""
        
        # Adjust quality score with random shock
        adjusted_quality = max(0, min(100, 
            request.quality_score.total_score + random_vars["quality_shock"] * 10))
        
        # Calculate quality adjustment factors
        quality_factors = self.quality_engine.calculate_quality_adjustments(
            adjusted_quality, request.contract_type
        )
        
        return {
            "adjusted_quality_score": adjusted_quality,
            "quality_factors": quality_factors,
            "quality_adjusted_benchmark": (
                request.benchmark.updated_benchmark * quality_factors["benchmark_adjustment"]
            )
        }
    
    def _calculate_financial_outcome(self, request: ACOSimulationRequest,
                                   expenditures: Dict, metrics: Dict) -> Dict:
        """Calculate shared savings/losses based on contract type."""
        
        return self.financial_calc.calculate_shared_savings(
            contract_type=request.contract_type,
            benchmark=metrics["quality_adjusted_benchmark"],
            actual_expenditures=expenditures["per_capita_expenditures"],
            population=request.population.total_beneficiaries,
            quality_score=metrics["adjusted_quality_score"],
            minimum_savings_rate=request.minimum_savings_rate,
            maximum_sharing_rate=request.maximum_sharing_rate,
            loss_sharing_rate=request.loss_sharing_rate
        )
    
    def _calculate_summary_statistics(self, results: List[Dict]) -> Dict:
        """Calculate summary statistics from simulation results."""
        
        # Extract key metrics
        savings = [r["financial_outcome"]["shared_savings"] for r in results]
        losses = [r["financial_outcome"]["shared_losses"] for r in results]
        expenditures = [r["expenditures"]["per_capita_expenditures"] for r in results]
        
        def calculate_percentiles(data):
            return {
                "mean": float(np.mean(data)),
                "median": float(np.median(data)),
                "std": float(np.std(data)),
                "p5": float(np.percentile(data, 5)),
                "p25": float(np.percentile(data, 25)),
                "p75": float(np.percentile(data, 75)),
                "p95": float(np.percentile(data, 95))
            }
        
        return {
            "shared_savings": calculate_percentiles(savings),
            "shared_losses": calculate_percentiles(losses),
            "per_capita_expenditures": calculate_percentiles(expenditures),
            "probability_of_savings": float(np.mean(np.array(savings) > 0)),
            "expected_shared_savings": float(np.mean(savings)),
            "expected_shared_losses": float(np.mean(losses))
        }
    
    def _calculate_risk_metrics(self, results: List[Dict]) -> Dict:
        """Calculate risk metrics including Value at Risk (VaR)."""
        
        savings = [r["financial_outcome"]["shared_savings"] for r in results]
        losses = [r["financial_outcome"]["shared_losses"] for r in results]
        
        # Calculate Value at Risk (VaR) at 95% confidence
        var_95_savings = np.percentile(savings, 5)  # 5th percentile of savings
        var_95_losses = np.percentile(losses, 95)   # 95th percentile of losses
        
        # Calculate Conditional Value at Risk (CVaR)
        cvar_95_savings = np.mean([s for s in savings if s <= var_95_savings])
        cvar_95_losses = np.mean([l for l in losses if l >= var_95_losses])
        
        return {
            "value_at_risk_95": {
                "savings": float(var_95_savings),
                "losses": float(var_95_losses)
            },
            "conditional_value_at_risk_95": {
                "savings": float(cvar_95_savings),
                "losses": float(cvar_95_losses)
            },
            "maximum_potential_loss": float(np.min(savings)),
            "maximum_potential_savings": float(np.max(savings))
        }

# Alias for backward compatibility
SimulationEngine = ACOSimulationEngine