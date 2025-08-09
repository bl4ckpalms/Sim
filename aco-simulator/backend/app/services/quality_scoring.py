"""
Quality Scoring Engine for ACO Programs

This module implements CMS quality scoring methodologies for both MSSP and ACO REACH programs,
including health equity adjustments, quality measure calculations, and performance standards.
"""

import numpy as np
from typing import Dict, List, Optional, Tuple
import logging
from dataclasses import dataclass
from enum import Enum

from app.models.aco_models import ContractType, QualityScore

logger = logging.getLogger(__name__)

class QualityMeasureType(str, Enum):
    """Quality measure categories."""
    PATIENT_EXPERIENCE = "patient_experience"
    CARE_COORDINATION = "care_coordination"
    PATIENT_SAFETY = "patient_safety"
    PREVENTIVE_HEALTH = "preventive_health"
    AT_RISK_POPULATIONS = "at_risk_populations"

@dataclass
class QualityMeasure:
    """Individual quality measure data."""
    measure_id: str
    measure_name: str
    measure_type: QualityMeasureType
    performance_rate: float
    benchmark_rate: float
    achievement_points: float
    improvement_points: float
    measure_weight: float

@dataclass
class HealthEquityAdjustment:
    """Health equity adjustment factors."""
    dual_eligible_proportion: float
    disability_proportion: float
    esrd_proportion: float
    rural_proportion: float
    adjustment_factor: float

class QualityScoringEngine:
    """
    CMS Quality Scoring Engine for ACO programs.
    
    Implements quality scoring methodologies for both MSSP and ACO REACH programs,
    including health equity adjustments and performance standards.
    """
    
    def __init__(self, model_year: int = 2024):
        """
        Initialize the quality scoring engine.
        
        Args:
            model_year: CMS quality model year to use
        """
        self.model_year = model_year
        self.quality_measures = self._load_quality_measures()
        self.performance_standards = self._load_performance_standards()
        
        logger.info(f"Initialized Quality Scoring Engine for model year {model_year}")
    
    def calculate_quality_adjustments(self, quality_score: float, 
                                    contract_type: ContractType) -> Dict[str, float]:
        """
        Calculate quality adjustment factors based on performance.
        
        Args:
            quality_score: Overall quality score (0-100)
            contract_type: Type of ACO contract
            
        Returns:
            Dictionary of quality adjustment factors
        """
        
        # Determine quality tier
        quality_tier = self._determine_quality_tier(quality_score, contract_type)
        
        # Calculate adjustment factors
        adjustment_factors = self._calculate_adjustment_factors(
            quality_score, quality_tier, contract_type
        )
        
        return adjustment_factors
    
    def calculate_quality_score(self, 
                              measures: List[QualityMeasure],
                              health_equity: HealthEquityAdjustment,
                              contract_type: ContractType) -> QualityScore:
        """
        Calculate comprehensive quality score for ACO.
        
        Args:
            measures: List of quality measures with performance data
            health_equity: Health equity adjustment factors
            contract_type: Type of ACO contract
            
        Returns:
            QualityScore with detailed calculations
        """
        
        # Calculate base quality score
        base_score = self._calculate_base_quality_score(measures)
        
        # Apply health equity adjustment
        equity_adjusted_score = self._apply_health_equity_adjustment(
            base_score, health_equity
        )
        
        # Determine performance standards
        meets_standard = self._meets_quality_standard(
            equity_adjusted_score, contract_type
        )
        
        # Check quality bonus eligibility
        bonus_eligible = self._check_quality_bonus_eligibility(
            equity_adjusted_score, contract_type
        )
        
        return QualityScore(
            total_score=equity_adjusted_score,
            meets_quality_standard=meets_standard,
            quality_bonus_eligible=bonus_eligible
        )
    
    def _determine_quality_tier(self, quality_score: float, 
                              contract_type: ContractType) -> str:
        """Determine quality performance tier."""
        
        # MSSP tiers
        mssp_tiers = {
            "exceptional": (95, 100),
            "high": (85, 94.99),
            "acceptable": (75, 84.99),
            "needs_improvement": (50, 74.99),
            "poor": (0, 49.99)
        }
        
        # ACO REACH tiers
        reach_tiers = {
            "exceptional": (90, 100),
            "high": (80, 89.99),
            "acceptable": (70, 79.99),
            "needs_improvement": (50, 69.99),
            "poor": (0, 49.99)
        }
        
        tiers = mssp_tiers if "mssp" in str(contract_type) else reach_tiers
        
        for tier, (min_score, max_score) in tiers.items():
            if min_score <= quality_score <= max_score:
                return tier
        
        return "poor"
    
    def _calculate_adjustment_factors(self, quality_score: float, 
                                    quality_tier: str, 
                                    contract_type: ContractType) -> Dict[str, float]:
        """Calculate quality adjustment factors."""
        
        # Base adjustment factors
        base_factors = {
            "benchmark_adjustment": 1.0,
            "sharing_rate_adjustment": 1.0,
            "quality_bonus": 0.0
        }
        
        # MSSP adjustments
        if "mssp" in str(contract_type):
            if quality_tier == "exceptional":
                base_factors.update({
                    "benchmark_adjustment": 1.05,
                    "sharing_rate_adjustment": 1.75,
                    "quality_bonus": 0.05
                })
            elif quality_tier == "high":
                base_factors.update({
                    "benchmark_adjustment": 1.03,
                    "sharing_rate_adjustment": 1.50,
                    "quality_bonus": 0.03
                })
            elif quality_tier == "acceptable":
                base_factors.update({
                    "benchmark_adjustment": 1.00,
                    "sharing_rate_adjustment": 1.00,
                    "quality_bonus": 0.00
                })
            elif quality_tier == "needs_improvement":
                base_factors.update({
                    "benchmark_adjustment": 0.98,
                    "sharing_rate_adjustment": 0.75,
                    "quality_bonus": 0.00
                })
            else:  # poor
                base_factors.update({
                    "benchmark_adjustment": 0.95,
                    "sharing_rate_adjustment": 0.50,
                    "quality_bonus": 0.00
                })
        
        # ACO REACH adjustments
        else:  # ACO REACH
            if quality_tier == "exceptional":
                base_factors.update({
                    "benchmark_adjustment": 1.03,
                    "sharing_rate_adjustment": 1.50,
                    "quality_bonus": 0.03
                })
            elif quality_tier == "high":
                base_factors.update({
                    "benchmark_adjustment": 1.02,
                    "sharing_rate_adjustment": 1.25,
                    "quality_bonus": 0.02
                })
            elif quality_tier == "acceptable":
                base_factors.update({
                    "benchmark_adjustment": 1.00,
                    "sharing_rate_adjustment": 1.00,
                    "quality_bonus": 0.00
                })
            elif quality_tier == "needs_improvement":
                base_factors.update({
                    "benchmark_adjustment": 0.99,
                    "sharing_rate_adjustment": 0.80,
                    "quality_bonus": 0.00
                })
            else:  # poor
                base_factors.update({
                    "benchmark_adjustment": 0.97,
                    "sharing_rate_adjustment": 0.60,
                    "quality_bonus": 0.00
                })
        
        return base_factors
    
    def _calculate_base_quality_score(self, measures: List[QualityMeasure]) -> float:
        """Calculate base quality score from measures."""
        
        if not measures:
            return 0.0
        
        total_points = 0.0
        total_possible = 0.0
        
        for measure in measures:
            # Calculate measure score
            if measure.performance_rate >= measure.benchmark_rate:
                measure_score = measure.achievement_points
            else:
                # Improvement points based on progress toward benchmark
                improvement_ratio = measure.performance_rate / measure.benchmark_rate
                measure_score = measure.improvement_points * improvement_ratio
            
            # Apply measure weight
            weighted_score = measure_score * measure.measure_weight
            total_points += weighted_score
            total_possible += measure.achievement_points * measure.measure_weight
        
        # Normalize to 0-100 scale
        if total_possible > 0:
            base_score = (total_points / total_possible) * 100
        else:
            base_score = 0.0
        
        return max(0.0, min(100.0, base_score))
    
    def _apply_health_equity_adjustment(self, base_score: float, 
                                      health_equity: HealthEquityAdjustment) -> float:
        """Apply health equity adjustment to quality score."""
        
        # Calculate equity adjustment factor
        equity_factor = 1.0
        
        # Adjust for dual eligible proportion
        if health_equity.dual_eligible_proportion > 0.2:
            equity_factor += 0.02
        
        # Adjust for disability proportion
        if health_equity.disability_proportion > 0.15:
            equity_factor += 0.015
        
        # Adjust for ESRD proportion
        if health_equity.esrd_proportion > 0.05:
            equity_factor += 0.01
        
        # Adjust for rural proportion
        if health_equity.rural_proportion > 0.1:
            equity_factor += 0.01
        
        # Cap adjustment
        equity_factor = min(1.05, equity_factor)
        
        adjusted_score = base_score * equity_factor
        
        return min(100.0, adjusted_score)
    
    def _meets_quality_standard(self, quality_score: float, 
                              contract_type: ContractType) -> bool:
        """Determine if quality score meets minimum standard."""
        
        # Minimum quality standards
        min_standards = {
            ContractType.MSSP_BASIC_E: 40.0,
            ContractType.MSSP_ENHANCED: 45.0,
            ContractType.ACO_REACH_PROFESSIONAL: 35.0,
            ContractType.ACO_REACH_GLOBAL: 40.0
        }
        
        min_score = min_standards.get(contract_type, 40.0)
        return quality_score >= min_score
    
    def _check_quality_bonus_eligibility(self, quality_score: float, 
                                       contract_type: ContractType) -> bool:
        """Check if ACO is eligible for quality bonus."""
        
        # Quality bonus thresholds
        bonus_thresholds = {
            ContractType.MSSP_BASIC_E: 75.0,
            ContractType.MSSP_ENHANCED: 80.0,
            ContractType.ACO_REACH_PROFESSIONAL: 70.0,
            ContractType.ACO_REACH_GLOBAL: 75.0
        }
        
        threshold = bonus_thresholds.get(contract_type, 75.0)
        return quality_score >= threshold
    
    def _load_quality_measures(self) -> Dict[str, QualityMeasure]:
        """Load quality measures for current model year."""
        
        # Simplified quality measures for demonstration
        measures = {
            "CAHPS": QualityMeasure(
                measure_id="CAHPS",
                measure_name="Consumer Assessment of Healthcare Providers and Systems",
                measure_type=QualityMeasureType.PATIENT_EXPERIENCE,
                performance_rate=0.0,
                benchmark_rate=0.85,
                achievement_points=10.0,
                improvement_points=5.0,
                measure_weight=0.15
            ),
            "ACO-11": QualityMeasure(
                measure_id="ACO-11",
                measure_name="Preventive Care and Screening",
                measure_type=QualityMeasureType.PREVENTIVE_HEALTH,
                performance_rate=0.0,
                benchmark_rate=0.75,
                achievement_points=10.0,
                improvement_points=5.0,
                measure_weight=0.10
            ),
            "ACO-13": QualityMeasure(
                measure_id="ACO-13",
                measure_name="Diabetes: Hemoglobin A1c Poor Control",
                measure_type=QualityMeasureType.AT_RISK_POPULATIONS,
                performance_rate=0.0,
                benchmark_rate=0.25,
                achievement_points=10.0,
                improvement_points=5.0,
                measure_weight=0.08
            )
        }
        
        return measures
    
    def _load_performance_standards(self) -> Dict[str, float]:
        """Load performance standards for current model year."""
        
        # CMS performance standards
        standards = {
            "minimum_quality_score": 40.0,
            "quality_bonus_threshold": 75.0,
            "exceptional_performance_threshold": 95.0
        }
        
        return standards
    
    def generate_sample_measures(self, performance_level: str = "average") -> List[QualityMeasure]:
        """Generate sample quality measures for testing."""
        
        base_measures = self._load_quality_measures()
        
        # Performance rates by level
        performance_rates = {
            "exceptional": 0.90,
            "high": 0.80,
            "average": 0.70,
            "needs_improvement": 0.60,
            "poor": 0.45
        }
        
        rate = performance_rates.get(performance_level, 0.70)
        
        sample_measures = []
        for measure_id, measure in base_measures.items():
            sample_measure = QualityMeasure(
                measure_id=measure.measure_id,
                measure_name=measure.measure_name,
                measure_type=measure.measure_type,
                performance_rate=rate,
                benchmark_rate=measure.benchmark_rate,
                achievement_points=measure.achievement_points,
                improvement_points=measure.improvement_points,
                measure_weight=measure.measure_weight
            )
            sample_measures.append(sample_measure)
        
        return sample_measures
    
    def validate_quality_model(self) -> bool:
        """Validate quality scoring model against known benchmarks."""
        
        # Test case: Exceptional performance
        test_measures = self.generate_sample_measures("exceptional")
        test_equity = HealthEquityAdjustment(
            dual_eligible_proportion=0.15,
            disability_proportion=0.10,
            esrd_proportion=0.03,
            rural_proportion=0.08,
            adjustment_factor=1.0
        )
        
        test_score = self.calculate_quality_score(
            test_measures, test_equity, ContractType.MSSP_ENHANCED
        )
        
        # Expected range for exceptional performance
        expected_range = (85, 100)
        
        is_valid = expected_range[0] <= test_score.total_score <= expected_range[1]
        
        logger.info(f"Quality model validation: {is_valid} (score: {test_score.total_score})")
        
        return is_valid