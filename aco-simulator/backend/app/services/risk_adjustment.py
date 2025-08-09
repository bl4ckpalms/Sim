"""
Risk Adjustment Engine with Hierarchical Condition Categories (HCC)

This module implements CMS risk adjustment methodologies including:
- HCC risk scores for Medicare beneficiaries
- Demographic adjustments
- Disease interaction factors
- Normalization factors
"""

import numpy as np
from typing import Dict, List, Optional, Tuple
import logging
from dataclasses import dataclass

logger = logging.getLogger(__name__)

@dataclass
class HCCEligibility:
    """HCC eligibility criteria for beneficiary categories."""
    aged_dual: bool = False
    aged_non_dual: bool = False
    disabled: bool = False
    esrd: bool = False
    
@dataclass
class HCCScore:
    """HCC risk score calculation results."""
    demographic_score: float
    disease_score: float
    interaction_score: float
    normalization_factor: float
    final_risk_score: float
    
class RiskAdjustmentEngine:
    """
    CMS Hierarchical Condition Categories (HCC) Risk Adjustment Engine
    
    Implements CMS-HCC risk adjustment model for Medicare beneficiaries,
    supporting both community and institutional populations.
    """
    
    def __init__(self, model_year: int = 2024):
        """
        Initialize the risk adjustment engine.
        
        Args:
            model_year: CMS-HCC model year to use
        """
        self.model_year = model_year
        self.demographic_factors = self._load_demographic_factors()
        self.disease_factors = self._load_disease_factors()
        self.interaction_factors = self._load_interaction_factors()
        self.normalization_factors = self._load_normalization_factors()
        
        logger.info(f"Initialized Risk Adjustment Engine for model year {model_year}")
    
    def calculate_risk_adjustment(self, population, risk_shock: float = 0.0) -> float:
        """
        Calculate risk adjustment factor for a population.
        
        Args:
            population: Patient population data
            risk_shock: Random shock for Monte Carlo simulation
            
        Returns:
            Risk adjustment factor
        """
        # Calculate average HCC risk score for the population
        avg_risk_score = self._calculate_population_risk_score(population)
        
        # Apply risk shock for simulation
        adjusted_risk = avg_risk_score * (1 + risk_shock)
        
        # Ensure reasonable bounds
        adjusted_risk = max(0.5, min(3.0, adjusted_risk))
        
        return adjusted_risk
    
    def _calculate_population_risk_score(self, population) -> float:
        """Calculate weighted average HCC risk score for population."""
        
        # Calculate risk scores for each beneficiary category
        categories = {
            "aged_dual": population.aged_dual,
            "aged_non_dual": population.aged_non_dual,
            "disabled": population.disabled,
            "esrd": population.esrd
        }
        
        total_risk = 0
        total_beneficiaries = 0
        
        for category, count in categories.items():
            if count > 0:
                category_risk = self._calculate_category_risk_score(category)
                total_risk += category_risk * count
                total_beneficiaries += count
        
        if total_beneficiaries == 0:
            return 1.0
            
        return total_risk / total_beneficiaries
    
    def _calculate_category_risk_score(self, category: str) -> float:
        """Calculate average HCC risk score for a beneficiary category."""
        
        # Base demographic scores by category
        base_scores = {
            "aged_dual": 1.25,      # Higher complexity
            "aged_non_dual": 1.00,  # Baseline
            "disabled": 1.15,       # Moderate complexity
            "esrd": 2.10            # Highest complexity
        }
        
        # Disease burden multipliers
        disease_multipliers = {
            "aged_dual": 1.35,
            "aged_non_dual": 1.20,
            "disabled": 1.45,
            "esrd": 1.60
        }
        
        # Interaction factors
        interaction_factors = {
            "aged_dual": 1.08,
            "aged_non_dual": 1.05,
            "disabled": 1.12,
            "esrd": 1.15
        }
        
        # Normalization factors
        normalization_factors = {
            "aged_dual": 1.02,
            "aged_non_dual": 1.00,
            "disabled": 1.01,
            "esrd": 1.03
        }
        
        base_score = base_scores.get(category, 1.0)
        disease_score = base_score * disease_multipliers.get(category, 1.0)
        interaction_score = disease_score * interaction_factors.get(category, 1.0)
        final_score = interaction_score / normalization_factors.get(category, 1.0)
        
        return final_score
    
    def calculate_individual_hcc_score(self, 
                                     age: int, 
                                     sex: str, 
                                     eligibility: HCCEligibility,
                                     diagnoses: List[str]) -> HCCScore:
        """
        Calculate HCC risk score for an individual beneficiary.
        
        Args:
            age: Beneficiary age
            sex: 'M' or 'F'
            eligibility: HCC eligibility category
            diagnoses: List of ICD-10 diagnosis codes
            
        Returns:
            HCCScore with detailed risk score calculation
        """
        
        # Calculate demographic score
        demographic_score = self._calculate_demographic_score(age, sex, eligibility)
        
        # Calculate disease score from diagnoses
        disease_score = self._calculate_disease_score(diagnoses, eligibility)
        
        # Calculate interaction effects
        interaction_score = self._calculate_interaction_score(
            demographic_score, disease_score, eligibility
        )
        
        # Apply normalization
        normalization_factor = self._get_normalization_factor(eligibility)
        final_risk_score = interaction_score / normalization_factor
        
        return HCCScore(
            demographic_score=demographic_score,
            disease_score=disease_score,
            interaction_score=interaction_score,
            normalization_factor=normalization_factor,
            final_risk_score=final_risk_score
        )
    
    def _calculate_demographic_score(self, age: int, sex: str, 
                                   eligibility: HCCEligibility) -> float:
        """Calculate demographic component of HCC score."""
        
        # Age/sex adjustments (simplified model)
        age_sex_factors = {
            "aged_male": {
                65: 0.52, 70: 0.58, 75: 0.64, 80: 0.71, 85: 0.79, 90: 0.88
            },
            "aged_female": {
                65: 0.48, 70: 0.54, 75: 0.60, 80: 0.67, 85: 0.75, 90: 0.84
            },
            "disabled_male": {
                0: 0.85, 20: 0.90, 40: 0.95, 60: 1.00
            },
            "disabled_female": {
                0: 0.80, 20: 0.85, 40: 0.90, 60: 0.95
            }
        }
        
        # Determine appropriate factor
        if eligibility.aged_dual or eligibility.aged_non_dual:
            key = f"aged_{sex.lower()}"
            factors = age_sex_factors.get(key, {})
            age_factor = factors.get(min(age, 90), 0.5)
        else:
            key = f"disabled_{sex.lower()}"
            factors = age_sex_factors.get(key, {})
            age_factor = factors.get(age, 0.85)
        
        return age_factor
    
    def _calculate_disease_score(self, diagnoses: List[str], 
                               eligibility: HCCEligibility) -> float:
        """Calculate disease burden component of HCC score."""
        
        # Map diagnoses to HCC categories (simplified)
        hcc_mapping = {
            "diabetes": ["E10", "E11"],
            "chf": ["I50"],
            "copd": ["J44"],
            "cancer": ["C00-C75"],
            "ckd": ["N18"],
            "stroke": ["I63", "I64"]
        }
        
        # HCC coefficients (simplified model)
        hcc_coefficients = {
            "diabetes": 0.302,
            "chf": 0.346,
            "copd": 0.335,
            "cancer": 0.421,
            "ckd": 0.245,
            "stroke": 0.280
        }
        
        disease_score = 0.0
        
        # Add disease burden
        for condition, codes in hcc_mapping.items():
            if any(any(code.startswith(prefix) for prefix in codes) 
                   for code in diagnoses):
                disease_score += hcc_coefficients.get(condition, 0.0)
        
        return disease_score
    
    def _calculate_interaction_score(self, demographic_score: float, 
                                   disease_score: float, 
                                   eligibility: HCCEligibility) -> float:
        """Calculate interaction effects between demographic and disease scores."""
        
        # Base interaction calculation
        base_interaction = demographic_score + disease_score
        
        # Apply interaction multipliers based on eligibility
        interaction_multipliers = {
            "aged_dual": 1.08,
            "aged_non_dual": 1.05,
            "disabled": 1.12,
            "esrd": 1.15
        }
        
        # Determine appropriate multiplier
        if eligibility.esrd:
            multiplier = interaction_multipliers["esrd"]
        elif eligibility.disabled:
            multiplier = interaction_multipliers["disabled"]
        elif eligibility.aged_dual:
            multiplier = interaction_multipliers["aged_dual"]
        else:
            multiplier = interaction_multipliers["aged_non_dual"]
        
        return base_interaction * multiplier
    
    def _get_normalization_factor(self, eligibility: HCCEligibility) -> float:
        """Get normalization factor for HCC model."""
        
        # CMS normalization factors by eligibility
        normalization_factors = {
            "aged_dual": 1.018,
            "aged_non_dual": 1.000,
            "disabled": 1.012,
            "esrd": 1.034
        }
        
        if eligibility.esrd:
            return normalization_factors["esrd"]
        elif eligibility.disabled:
            return normalization_factors["disabled"]
        elif eligibility.aged_dual:
            return normalization_factors["aged_dual"]
        else:
            return normalization_factors["aged_non_dual"]
    
    def _load_demographic_factors(self) -> Dict:
        """Load demographic adjustment factors."""
        # In production, load from CMS data files
        return {"model_year": self.model_year, "source": "CMS"}
    
    def _load_disease_factors(self) -> Dict:
        """Load disease burden factors."""
        # In production, load from CMS HCC model files
        return {"model_year": self.model_year, "source": "CMS"}
    
    def _load_interaction_factors(self) -> Dict:
        """Load interaction effect factors."""
        # In production, load from CMS HCC model files
        return {"model_year": self.model_year, "source": "CMS"}
    
    def _load_normalization_factors(self) -> Dict:
        """Load normalization factors."""
        # In production, load from CMS HCC model files
        return {"model_year": self.model_year, "source": "CMS"}
    
    def validate_hcc_model(self) -> bool:
        """Validate HCC model implementation against known benchmarks."""
        
        # Test case: 70-year-old female with diabetes and CHF
        test_eligibility = HCCEligibility(aged_non_dual=True)
        test_diagnoses = ["E11.9", "I50.9"]
        
        test_score = self.calculate_individual_hcc_score(
            age=70, sex="F", eligibility=test_eligibility, diagnoses=test_diagnoses
        )
        
        # Expected range based on CMS model
        expected_range = (1.2, 1.8)
        
        is_valid = expected_range[0] <= test_score.final_risk_score <= expected_range[1]
        
        logger.info(f"HCC model validation: {is_valid} (score: {test_score.final_risk_score})")
        
        return is_valid