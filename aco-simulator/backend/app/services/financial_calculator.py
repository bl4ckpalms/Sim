"""
Financial Calculator for ACO Programs

This module implements financial calculations for both MSSP and ACO REACH programs,
including shared savings/loss calculations, benchmark adjustments, and quality impacts.
"""

import numpy as np
from typing import Dict, Optional, Tuple
import logging
from dataclasses import dataclass

from app.models.aco_models import ContractType

logger = logging.getLogger(__name__)

@dataclass
class FinancialParameters:
    """Financial calculation parameters."""
    minimum_savings_rate: float
    maximum_sharing_rate: float
    loss_sharing_rate: Optional[float]
    quality_score: float
    contract_type: ContractType

@dataclass
class FinancialOutcome:
    """Financial calculation results."""
    shared_savings: float
    shared_losses: float
    net_savings: float
    sharing_rate: float
    quality_adjustment: float
    minimum_savings_threshold: float
    minimum_loss_threshold: float

class FinancialCalculator:
    """
    Financial calculator for ACO shared savings/loss programs.
    
    Implements CMS financial methodologies for both MSSP and ACO REACH programs,
    including quality adjustments and risk corridors.
    """
    
    def __init__(self, model_year: int = 2024):
        """
        Initialize the financial calculator.
        
        Args:
            model_year: CMS model year to use
        """
        self.model_year = model_year
        self.financial_parameters = self._load_financial_parameters()
        
        logger.info(f"Initialized Financial Calculator for model year {model_year}")
    
    def calculate_shared_savings(self,
                               contract_type: ContractType,
                               benchmark: float,
                               actual_expenditures: float,
                               population: int,
                               quality_score: float,
                               minimum_savings_rate: float,
                               maximum_sharing_rate: float,
                               loss_sharing_rate: Optional[float] = None) -> Dict[str, float]:
        """
        Calculate shared savings/losses for ACO contract.
        
        Args:
            contract_type: Type of ACO contract
            benchmark: Per capita benchmark amount
            actual_expenditures: Actual per capita expenditures
            population: Number of beneficiaries
            quality_score: Quality performance score (0-100)
            minimum_savings_rate: Minimum savings rate threshold
            maximum_sharing_rate: Maximum sharing rate
            loss_sharing_rate: Loss sharing rate (if applicable)
            
        Returns:
            Dictionary with financial outcome details
        """
        
        # Calculate total amounts
        total_benchmark = benchmark * population
        total_expenditures = actual_expenditures * population
        
        # Calculate savings/losses
        total_savings = total_benchmark - total_expenditures
        savings_rate = total_savings / total_benchmark
        
        # Determine sharing rates based on contract type
        sharing_rates = self._calculate_sharing_rates(
            contract_type, quality_score, maximum_sharing_rate, loss_sharing_rate
        )
        
        # Calculate shared savings/losses
        if total_savings > 0:
            # Savings scenario
            outcome = self._calculate_savings_scenario(
                total_savings, savings_rate, minimum_savings_rate,
                sharing_rates["savings_rate"], total_benchmark
            )
        else:
            # Loss scenario
            outcome = self._calculate_loss_scenario(
                abs(total_savings), abs(savings_rate), minimum_savings_rate,
                sharing_rates["loss_rate"], total_benchmark, contract_type
            )
        
        # Create detailed result
        result = {
            "shared_savings": float(outcome.shared_savings),
            "shared_losses": float(outcome.shared_losses),
            "net_savings": float(outcome.net_savings),
            "sharing_rate": float(outcome.sharing_rate),
            "quality_adjustment": float(outcome.quality_adjustment),
            "minimum_savings_threshold": float(outcome.minimum_savings_threshold),
            "minimum_loss_threshold": float(outcome.minimum_loss_threshold),
            "total_benchmark": float(total_benchmark),
            "total_expenditures": float(total_expenditures),
            "per_capita_savings": float(total_savings / population),
            "savings_rate": float(savings_rate)
        }
        
        return result
    
    def _calculate_sharing_rates(self,
                               contract_type: ContractType,
                               quality_score: float,
                               maximum_sharing_rate: float,
                               loss_sharing_rate: Optional[float]) -> Dict[str, float]:
        """Calculate sharing rates based on quality performance."""
        
        # Quality adjustment factors
        quality_factor = self._calculate_quality_factor(quality_score, contract_type)
        
        # Base sharing rates
        if "mssp" in str(contract_type):
            base_savings_rate = min(maximum_sharing_rate * quality_factor, 0.75)
            base_loss_rate = min(loss_sharing_rate or maximum_sharing_rate, 0.60)
        else:  # ACO REACH
            base_savings_rate = min(maximum_sharing_rate * quality_factor, 0.50)
            base_loss_rate = min(loss_sharing_rate or maximum_sharing_rate, 0.50)
        
        return {
            "savings_rate": base_savings_rate,
            "loss_rate": base_loss_rate
        }
    
    def _calculate_quality_factor(self, quality_score: float, 
                                contract_type: ContractType) -> float:
        """Calculate quality adjustment factor."""
        
        # Quality tiers and corresponding factors
        if "mssp" in str(contract_type):
            # MSSP Enhanced quality tiers
            if quality_score >= 95:
                return 1.75  # Exceptional performance
            elif quality_score >= 85:
                return 1.50  # High performance
            elif quality_score >= 75:
                return 1.00  # Acceptable performance
            elif quality_score >= 50:
                return 0.75  # Needs improvement
            else:
                return 0.50  # Poor performance
        else:
            # ACO REACH quality tiers
            if quality_score >= 90:
                return 1.50  # Exceptional performance
            elif quality_score >= 80:
                return 1.25  # High performance
            elif quality_score >= 70:
                return 1.00  # Acceptable performance
            elif quality_score >= 50:
                return 0.80  # Needs improvement
            else:
                return 0.60  # Poor performance
    
    def _calculate_savings_scenario(self,
                                  total_savings: float,
                                  savings_rate: float,
                                  minimum_savings_rate: float,
                                  sharing_rate: float,
                                  total_benchmark: float) -> FinancialOutcome:
        """Calculate shared savings scenario."""
        
        # Calculate minimum savings threshold
        minimum_savings_threshold = total_benchmark * minimum_savings_rate
        
        # Check if savings exceed minimum threshold
        if total_savings >= minimum_savings_threshold:
            # Eligible for shared savings
            shared_savings = total_savings * sharing_rate
            net_savings = total_savings - shared_savings
            applied_sharing_rate = sharing_rate
        else:
            # Below minimum threshold
            shared_savings = 0.0
            net_savings = total_savings
            applied_sharing_rate = 0.0
        
        return FinancialOutcome(
            shared_savings=shared_savings,
            shared_losses=0.0,
            net_savings=net_savings,
            sharing_rate=applied_sharing_rate,
            quality_adjustment=sharing_rate,
            minimum_savings_threshold=minimum_savings_threshold,
            minimum_loss_threshold=0.0
        )
    
    def _calculate_loss_scenario(self,
                               total_losses: float,
                               loss_rate: float,
                               minimum_savings_rate: float,
                               sharing_rate: float,
                               total_benchmark: float,
                               contract_type: ContractType) -> FinancialOutcome:
        """Calculate shared loss scenario."""
        
        # Calculate minimum loss threshold (symmetrical to savings)
        minimum_loss_threshold = total_benchmark * minimum_savings_rate
        
        # Check if losses exceed minimum threshold
        if total_losses >= minimum_loss_threshold:
            # Eligible for shared losses
            if "mssp" in str(contract_type):
                # MSSP has loss sharing limits
                max_loss_amount = total_benchmark * 0.15  # 15% cap
                shared_losses = min(total_losses * sharing_rate, max_loss_amount)
            else:
                # ACO REACH has different loss sharing
                shared_losses = total_losses * sharing_rate
            
            net_savings = -total_losses + shared_losses
            applied_sharing_rate = sharing_rate
        else:
            # Below minimum threshold
            shared_losses = 0.0
            net_savings = -total_losses
            applied_sharing_rate = 0.0
        
        return FinancialOutcome(
            shared_savings=0.0,
            shared_losses=shared_losses,
            net_savings=net_savings,
            sharing_rate=applied_sharing_rate,
            quality_adjustment=sharing_rate,
            minimum_savings_threshold=0.0,
            minimum_loss_threshold=minimum_loss_threshold
        )
    
    def calculate_benchmark_trend(self,
                                historical_benchmark: float,
                                national_trend: float,
                                regional_adjustment: float,
                                risk_adjustment: float) -> float:
        """
        Calculate updated benchmark with trend and risk adjustments.
        
        Args:
            historical_benchmark: Historical per capita benchmark
            national_trend: National trend factor
            regional_adjustment: Regional adjustment factor
            risk_adjustment: Risk adjustment factor
            
        Returns:
            Updated benchmark amount
        """
        
        # Apply national trend
        trended_benchmark = historical_benchmark * (1 + national_trend)
        
        # Apply regional adjustment
        regionally_adjusted = trended_benchmark * (1 + regional_adjustment)
        
        # Apply risk adjustment
        updated_benchmark = regionally_adjusted * risk_adjustment
        
        return updated_benchmark
    
    def calculate_financial_projections(self,
                                      current_benchmark: float,
                                      current_expenditures: float,
                                      population: int,
                                      years: int,
                                      annual_trend: float = 0.035,
                                      efficiency_improvement: float = 0.02) -> Dict[str, float]:
        """
        Calculate multi-year financial projections.
        
        Args:
            current_benchmark: Current per capita benchmark
            current_expenditures: Current per capita expenditures
            population: Number of beneficiaries
            years: Number of years to project
            annual_trend: Annual trend rate
            efficiency_improvement: Annual efficiency improvement
            
        Returns:
            Dictionary with financial projections
        """
        
        projections = {
            "yearly_benchmarks": [],
            "yearly_expenditures": [],
            "yearly_savings": [],
            "cumulative_savings": 0.0,
            "total_savings": 0.0
        }
        
        benchmark = current_benchmark
        expenditures = current_expenditures
        
        for year in range(1, years + 1):
            # Update benchmark with trend
            benchmark *= (1 + annual_trend)
            
            # Apply efficiency improvement to expenditures
            expenditures *= (1 + annual_trend - efficiency_improvement)
            
            # Calculate savings
            yearly_savings = (benchmark - expenditures) * population
            
            # Store projections
            projections["yearly_benchmarks"].append(benchmark)
            projections["yearly_expenditures"].append(expenditures)
            projections["yearly_savings"].append(yearly_savings)
            projections["cumulative_savings"] += yearly_savings
        
        projections["total_savings"] = projections["cumulative_savings"]
        
        return projections
    
    def calculate_risk_corridor(self,
                              benchmark: float,
                              actual_expenditures: float,
                              population: int,
                              corridor_width: float = 0.03) -> Dict[str, float]:
        """
        Calculate risk corridor adjustments.
        
        Args:
            benchmark: Per capita benchmark
            actual_expenditures: Actual per capita expenditures
            population: Number of beneficiaries
            corridor_width: Risk corridor width
            
        Returns:
            Dictionary with risk corridor calculations
        """
        
        total_benchmark = benchmark * population
        total_expenditures = actual_expenditures * population
        
        # Calculate corridor bounds
        lower_bound = total_benchmark * (1 - corridor_width)
        upper_bound = total_benchmark * (1 + corridor_width)
        
        # Determine corridor impact
        if total_expenditures < lower_bound:
            # Below corridor - full savings
            corridor_adjustment = 0.0
            adjusted_savings = total_benchmark - total_expenditures
        elif total_expenditures > upper_bound:
            # Above corridor - full losses
            corridor_adjustment = 0.0
            adjusted_savings = total_benchmark - total_expenditures
        else:
            # Within corridor - no impact
            corridor_adjustment = 0.0
            adjusted_savings = total_benchmark - total_expenditures
        
        return {
            "total_benchmark": total_benchmark,
            "total_expenditures": total_expenditures,
            "lower_bound": lower_bound,
            "upper_bound": upper_bound,
            "corridor_adjustment": corridor_adjustment,
            "adjusted_savings": adjusted_savings
        }
    
    def _load_financial_parameters(self) -> Dict:
        """Load financial parameters for current model year."""
        
        # CMS financial parameters
        parameters = {
            "mssp_basic_e": {
                "min_savings_rate": 0.02,
                "max_sharing_rate": 0.50,
                "loss_sharing_rate": 0.50
            },
            "mssp_enhanced": {
                "min_savings_rate": 0.02,
                "max_sharing_rate": 0.75,
                "loss_sharing_rate": 0.75
            },
            "aco_reach_professional": {
                "min_savings_rate": 0.02,
                "max_sharing_rate": 0.50,
                "loss_sharing_rate": 0.50
            },
            "aco_reach_global": {
                "min_savings_rate": 0.02,
                "max_sharing_rate": 0.50,
                "loss_sharing_rate": 0.50
            }
        }
        
        return parameters
    
    def validate_financial_model(self) -> bool:
        """Validate financial model against known benchmarks."""
        
        # Test case: Basic MSSP calculation
        test_result = self.calculate_shared_savings(
            contract_type=ContractType.MSSP_BASIC_E,
            benchmark=10000.0,
            actual_expenditures=9500.0,
            population=10000,
            quality_score=85.0,
            minimum_savings_rate=0.02,
            maximum_sharing_rate=0.50
        )
        
        # Expected range for this scenario
        expected_savings_range = (200000, 300000)
        
        is_valid = (expected_savings_range[0] <= test_result["shared_savings"] <= 
                   expected_savings_range[1])
        
        logger.info(f"Financial model validation: {is_valid} "
                   f"(shared savings: ${test_result['shared_savings']:,.2f})")
        
        return is_valid