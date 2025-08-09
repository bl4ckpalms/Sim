"""
Synthetic Beneficiary Population Generator

This module provides advanced synthetic population generation capabilities
based on CMS distributions, demographic patterns, and regional variations.
"""

import pandas as pd
import numpy as np
from typing import Dict, List, Optional, Tuple, Any
import logging
from pathlib import Path
import json
from datetime import datetime
from dataclasses import dataclass

from app.models.aco_models import (
    ContractType,
    PatientPopulation
)

logger = logging.getLogger(__name__)

@dataclass
class PopulationParameters:
    """Parameters for synthetic population generation."""
    total_beneficiaries: int
    contract_type: ContractType
    county_fips: Optional[str] = None
    state_code: Optional[str] = None
    rural_urban_code: Optional[str] = None
    
    # Demographic distributions
    age_distribution: Optional[Dict[str, float]] = None
    gender_distribution: Optional[Dict[str, float]] = None
    race_distribution: Optional[Dict[str, float]] = None
    
    # Health status parameters
    chronic_condition_prevalence: Optional[Dict[str, float]] = None
    disability_rate: Optional[float] = None
    dual_eligible_rate: Optional[float] = None

class SyntheticPopulationGenerator:
    """
    Advanced synthetic beneficiary population generator.
    
    Creates realistic beneficiary populations based on CMS distributions,
    demographic patterns, and regional health characteristics.
    """
    
    def __init__(self, seed: int = 42):
        """
        Initialize the population generator.
        
        Args:
            seed: Random seed for reproducible results
        """
        np.random.seed(seed)
        
        # CMS-based distributions by contract type
        self.contract_distributions = {
            ContractType.MSSP_BASIC_E: {
                'aged_dual': 0.25,
                'aged_non_dual': 0.55,
                'disabled': 0.15,
                'esrd': 0.05
            },
            ContractType.MSSP_ENHANCED: {
                'aged_dual': 0.30,
                'aged_non_dual': 0.50,
                'disabled': 0.15,
                'esrd': 0.05
            },
            ContractType.ACO_REACH_PROFESSIONAL: {
                'aged_dual': 0.35,
                'aged_non_dual': 0.45,
                'disabled': 0.15,
                'esrd': 0.05
            },
            ContractType.ACO_REACH_GLOBAL: {
                'aged_dual': 0.40,
                'aged_non_dual': 0.40,
                'disabled': 0.15,
                'esrd': 0.05
            }
        }
        
        # Regional adjustment factors
        self.regional_factors = {
            'northeast': {'dual_rate': 1.1, 'disability_rate': 0.9, 'risk_score': 1.05},
            'southeast': {'dual_rate': 1.2, 'disability_rate': 1.1, 'risk_score': 1.08},
            'midwest': {'dual_rate': 0.9, 'disability_rate': 1.0, 'risk_score': 1.02},
            'southwest': {'dual_rate': 1.3, 'disability_rate': 1.2, 'risk_score': 1.12},
            'west': {'dual_rate': 0.8, 'disability_rate': 0.8, 'risk_score': 0.98}
        }
        
        logger.info("Initialized Synthetic Population Generator")
    
    def generate_population(self, params: PopulationParameters) -> PatientPopulation:
        """
        Generate synthetic beneficiary population with detailed characteristics.
        
        Args:
            params: Population generation parameters
            
        Returns:
            PatientPopulation with detailed demographic and health characteristics
        """
        
        # Get regional adjustments
        regional_adjustments = self._get_regional_adjustments(params)
        
        # Generate detailed population
        population_details = self._generate_detailed_population(params, regional_adjustments)
        
        # Calculate risk scores
        risk_scores = self._calculate_detailed_risk_scores(population_details)
        
        # Create final population
        population = PatientPopulation(
            total_beneficiaries=params.total_beneficiaries,
            aged_dual=population_details['aged_dual'],
            aged_non_dual=population_details['aged_non_dual'],
            disabled=population_details['disabled'],
            esrd=population_details['esrd'],
            average_risk_score=risk_scores['overall_average']
        )
        
        # Store additional metadata
        population._metadata = {
            'regional_adjustments': regional_adjustments,
            'risk_distribution': risk_scores['distribution'],
            'demographic_breakdown': population_details['demographics'],
            'generation_timestamp': datetime.now().isoformat()
        }
        
        logger.info(f"Generated synthetic population: {params.total_beneficiaries} beneficiaries")
        return population
    
    def generate_population_with_demographics(self, 
                                            total_beneficiaries: int,
                                            contract_type: ContractType,
                                            county_fips: Optional[str] = None) -> Dict[str, Any]:
        """
        Generate population with detailed demographic breakdown.
        
        Args:
            total_beneficiaries: Total number of beneficiaries
            contract_type: Type of ACO contract
            county_fips: County FIPS code for regional adjustments
            
        Returns:
            Detailed population data including demographics and health status
        """
        
        params = PopulationParameters(
            total_beneficiaries=total_beneficiaries,
            contract_type=contract_type,
            county_fips=county_fips
        )
        
        population = self.generate_population(params)
        
        # Generate detailed demographic breakdown
        demographics = self._generate_demographic_breakdown(population, county_fips)
        
        # Generate health status distribution
        health_status = self._generate_health_status_distribution(population)
        
        # Generate chronic condition prevalence
        chronic_conditions = self._generate_chronic_conditions(population)
        
        return {
            'population': population,
            'demographics': demographics,
            'health_status': health_status,
            'chronic_conditions': chronic_conditions,
            'utilization_patterns': self._generate_utilization_patterns(population),
            'cost_drivers': self._generate_cost_drivers(population)
        }
    
    def generate_multiple_populations(self, 
                                    scenarios: List[Dict[str, Any]]) -> List[Dict[str, Any]]:
        """
        Generate multiple population scenarios for sensitivity analysis.
        
        Args:
            scenarios: List of population scenarios to generate
            
        Returns:
            List of generated populations with metadata
        """
        
        populations = []
        
        for scenario in scenarios:
            params = PopulationParameters(
                total_beneficiaries=scenario['total_beneficiaries'],
                contract_type=ContractType(scenario['contract_type']),
                county_fips=scenario.get('county_fips')
            )
            
            population = self.generate_population(params)
            
            populations.append({
                'scenario_id': scenario.get('id', f"scenario_{len(populations) + 1}"),
                'parameters': scenario,
                'population': population,
                'metadata': getattr(population, '_metadata', {})
            })
        
        return populations
    
    def _get_regional_adjustments(self, params: PopulationParameters) -> Dict[str, float]:
        """Get regional adjustment factors based on location."""
        
        if not params.county_fips:
            return {'dual_rate': 1.0, 'disability_rate': 1.0, 'risk_score': 1.0}
        
        # Map county FIPS to region
        region_map = {
            '01': 'southeast', '02': 'west', '04': 'southwest', '05': 'southeast',
            '06': 'west', '08': 'southwest', '09': 'northeast', '10': 'northeast',
            '11': 'northeast', '12': 'southeast', '13': 'southeast', '15': 'west',
            '16': 'west', '17': 'midwest', '18': 'midwest', '19': 'midwest',
            '20': 'midwest', '21': 'southeast', '22': 'southeast', '23': 'northeast',
            '24': 'northeast', '25': 'northeast', '26': 'midwest', '27': 'midwest',
            '28': 'southeast', '29': 'midwest', '30': 'west', '31': 'midwest',
            '32': 'west', '33': 'northeast', '34': 'northeast', '35': 'southwest',
            '36': 'northeast', '37': 'southeast', '38': 'midwest', '39': 'midwest',
            '40': 'southwest', '41': 'west', '42': 'northeast', '44': 'northeast',
            '45': 'southeast', '46': 'midwest', '47': 'southeast', '48': 'southwest',
            '49': 'west', '50': 'northeast', '51': 'southeast', '53': 'west',
            '54': 'southeast', '55': 'midwest', '56': 'west'
        }
        
        state_code = params.county_fips[:2]
        region = region_map.get(state_code, 'midwest')
        
        return self.regional_factors.get(region, self.regional_factors['midwest'])
    
    def _generate_detailed_population(self,
                                    params: PopulationParameters,
                                    regional_adjustments: Dict[str, float]) -> Dict[str, Any]:
        """Generate detailed population breakdown."""
        
        # Get base distribution
        base_distribution = self.contract_distributions[params.contract_type]
        
        # Apply regional adjustments
        adjusted_distribution = {}
        for category, proportion in base_distribution.items():
            if category == 'aged_dual':
                adjusted_distribution[category] = proportion * regional_adjustments['dual_rate']
            elif category == 'disabled':
                adjusted_distribution[category] = proportion * regional_adjustments['disability_rate']
            else:
                adjusted_distribution[category] = proportion
        
        # Normalize to ensure sum = 1
        total = sum(adjusted_distribution.values())
        adjusted_distribution = {k: v/total for k, v in adjusted_distribution.items()}
        
        # Generate counts
        population_counts = {}
        for category, proportion in adjusted_distribution.items():
            population_counts[category] = int(params.total_beneficiaries * proportion)
        
        # Ensure total matches and all required categories are present
        total_generated = sum(population_counts.values())
        if total_generated != params.total_beneficiaries:
            diff = params.total_beneficiaries - total_generated
            # Adjust largest category
            largest_category = max(population_counts.keys(), key=lambda x: population_counts[x])
            population_counts[largest_category] += diff
        
        # Ensure all required categories exist
        required_categories = ['aged_dual', 'aged_non_dual', 'disabled', 'esrd']
        for category in required_categories:
            if category not in population_counts:
                population_counts[category] = 0
        
        # Add demographics structure
        population_counts['demographics'] = {
            'total_beneficiaries': params.total_beneficiaries,
            'contract_type': params.contract_type.value,
            'regional_adjustments': regional_adjustments
        }
        
        return population_counts
    
    def _calculate_detailed_risk_scores(self, population_details: Dict[str, Any]) -> Dict[str, Any]:
        """Calculate detailed risk scores for population segments."""
        
        # Risk score multipliers by category
        risk_multipliers = {
            'aged_dual': 1.25,
            'aged_non_dual': 1.00,
            'disabled': 1.15,
            'esrd': 2.10
        }
        
        # Add variation within categories
        risk_variations = {
            'aged_dual': 0.15,
            'aged_non_dual': 0.10,
            'disabled': 0.20,
            'esrd': 0.25
        }
        
        total_risk = 0
        total_beneficiaries = 0
        risk_distribution = {}
        
        # Filter out non-count keys
        count_categories = {k: v for k, v in population_details.items()
                          if k in ['aged_dual', 'aged_non_dual', 'disabled', 'esrd']}
        
        for category, count in count_categories.items():
            if isinstance(count, int) and count > 0:
                base_risk = risk_multipliers[category]
                variation = risk_variations[category]
                
                # Generate individual risk scores with variation
                individual_risks = np.random.normal(base_risk, variation, count)
                individual_risks = np.clip(individual_risks, 0.5, 3.0)
                
                category_risk = np.mean(individual_risks)
                total_risk += count * category_risk
                total_beneficiaries += count
                
                risk_distribution[category] = {
                    'count': count,
                    'average_risk': category_risk,
                    'min_risk': float(np.min(individual_risks)),
                    'max_risk': float(np.max(individual_risks)),
                    'std_risk': float(np.std(individual_risks))
                }
        
        overall_average = total_risk / total_beneficiaries if total_beneficiaries > 0 else 1.0
        
        return {
            'overall_average': overall_average,
            'distribution': risk_distribution
        }
    
    def _generate_demographic_breakdown(self, 
                                      population: PatientPopulation, 
                                      county_fips: Optional[str]) -> Dict[str, Any]:
        """Generate detailed demographic breakdown."""
        
        total = population.total_beneficiaries
        
        # Age distribution (based on CMS patterns)
        age_distribution = {
            '65-69': int(total * 0.28),
            '70-74': int(total * 0.24),
            '75-79': int(total * 0.20),
            '80-84': int(total * 0.15),
            '85+': int(total * 0.13)
        }
        
        # Gender distribution
        gender_distribution = {
            'male': int(total * 0.45),
            'female': int(total * 0.55)
        }
        
        # Race/ethnicity distribution (varies by region)
        race_distribution = {
            'white': int(total * 0.75),
            'black': int(total * 0.12),
            'hispanic': int(total * 0.08),
            'asian': int(total * 0.03),
            'other': int(total * 0.02)
        }
        
        return {
            'age_groups': age_distribution,
            'gender': gender_distribution,
            'race_ethnicity': race_distribution
        }
    
    def _generate_health_status_distribution(self, population: PatientPopulation) -> Dict[str, Any]:
        """Generate health status distribution."""
        
        total = population.total_beneficiaries
        
        # Health status categories
        health_status = {
            'excellent': int(total * 0.15),
            'very_good': int(total * 0.25),
            'good': int(total * 0.35),
            'fair': int(total * 0.20),
            'poor': int(total * 0.05)
        }
        
        # Functional status
        functional_status = {
            'no_limitations': int(total * 0.65),
            'some_limitations': int(total * 0.25),
            'severe_limitations': int(total * 0.10)
        }
        
        return {
            'health_status': health_status,
            'functional_status': functional_status
        }
    
    def _generate_chronic_conditions(self, population: PatientPopulation) -> Dict[str, int]:
        """Generate chronic condition prevalence."""
        
        total = population.total_beneficiaries
        
        # CMS-based chronic condition prevalence
        conditions = {
            'diabetes': int(total * 0.28),
            'hypertension': int(total * 0.65),
            'hyperlipidemia': int(total * 0.48),
            'copd': int(total * 0.12),
            'chf': int(total * 0.14),
            'cad': int(total * 0.18),
            'ckd': int(total * 0.15),
            'depression': int(total * 0.22),
            'arthritis': int(total * 0.52),
            'alzheimers': int(total * 0.12)
        }
        
        return conditions
    
    def _generate_utilization_patterns(self, population: PatientPopulation) -> Dict[str, Any]:
        """Generate healthcare utilization patterns."""
        
        total = population.total_beneficiaries
        
        utilization = {
            'primary_care_visits': {
                'mean_per_year': 3.2,
                'distribution': {
                    '0_visits': int(total * 0.15),
                    '1-2_visits': int(total * 0.35),
                    '3-4_visits': int(total * 0.30),
                    '5+_visits': int(total * 0.20)
                }
            },
            'specialist_visits': {
                'mean_per_year': 4.8,
                'distribution': {
                    '0_visits': int(total * 0.10),
                    '1-3_visits': int(total * 0.40),
                    '4-6_visits': int(total * 0.35),
                    '7+_visits': int(total * 0.15)
                }
            },
            'hospital_admissions': {
                'mean_per_year': 0.18,
                'distribution': {
                    '0_admissions': int(total * 0.75),
                    '1_admission': int(total * 0.18),
                    '2+_admissions': int(total * 0.07)
                }
            },
            'ed_visits': {
                'mean_per_year': 0.45,
                'distribution': {
                    '0_visits': int(total * 0.60),
                    '1_visit': int(total * 0.25),
                    '2+_visits': int(total * 0.15)
                }
            }
        }
        
        return utilization
    
    def _generate_cost_drivers(self, population: PatientPopulation) -> Dict[str, float]:
        """Generate cost driver analysis."""
        
        total = population.total_beneficiaries
        
        # Cost driver percentages
        cost_drivers = {
            'inpatient_costs': 0.35,
            'outpatient_costs': 0.25,
            'physician_costs': 0.20,
            'prescription_drugs': 0.15,
            'other_services': 0.05
        }
        
        # High-cost beneficiary identification
        high_cost_threshold = 50000  # Annual costs > $50k
        high_cost_percentage = 0.10  # Top 10% drive 60% of costs
        
        high_cost_beneficiaries = int(total * high_cost_percentage)
        
        return {
            'cost_drivers': cost_drivers,
            'high_cost_beneficiaries': high_cost_beneficiaries,
            'high_cost_percentage': high_cost_percentage,
            'concentration_ratio': 0.60  # 60% of costs from top 10%
        }
    
    def export_population_templates(self, output_directory: str = "data/populations") -> None:
        """Export population templates for testing and validation."""
        
        output_path = Path(output_directory)
        output_path.mkdir(parents=True, exist_ok=True)
        
        # Generate standard population templates
        templates = []
        
        for contract_type in ContractType:
            for size in [5000, 10000, 25000, 50000]:
                population = self.generate_population_with_demographics(
                    total_beneficiaries=size,
                    contract_type=contract_type
                )
                
                template = {
                    'template_id': f"{contract_type.value}_{size}",
                    'contract_type': contract_type.value,
                    'total_beneficiaries': size,
                    'population': population['population'].dict(),
                    'demographics': population['demographics'],
                    'health_status': population['health_status'],
                    'chronic_conditions': population['chronic_conditions']
                }
                
                templates.append(template)
        
        # Export templates
        with open(output_path / "population_templates.json", 'w') as f:
            json.dump(templates, f, indent=2, default=str)
        
        logger.info(f"Exported {len(templates)} population templates")