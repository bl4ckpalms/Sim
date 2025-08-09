"""
Data Processing Services for ACO Simulation

This module provides data processing capabilities for CMS data ingestion,
benchmark calculations, and synthetic population generation.
"""

import pandas as pd
import numpy as np
from typing import Dict, List, Optional, Tuple
import logging
from pathlib import Path
import json

from app.models.aco_models import (
    PatientPopulation,
    BenchmarkData,
    FinancialMetrics,
    ContractType
)

logger = logging.getLogger(__name__)

class DataProcessor:
    """
    Data processing service for ACO simulation data.
    
    Handles CMS data ingestion, benchmark calculations, and synthetic
    population generation for Monte Carlo simulations.
    """
    
    def __init__(self, data_directory: Optional[str] = None):
        """
        Initialize the data processor.
        
        Args:
            data_directory: Directory containing CMS data files
        """
        self.data_directory = Path(data_directory) if data_directory else None
        self.cms_benchmarks = {}
        self.county_data = {}
        
        logger.info("Initialized Data Processor")
    
    def load_cms_benchmark_data(self, file_path: str) -> Dict:
        """
        Load CMS benchmark data from file.
        
        Args:
            file_path: Path to CMS benchmark data file
            
        Returns:
            Dictionary with benchmark data
        """
        try:
            if file_path.endswith('.csv'):
                df = pd.read_csv(file_path)
            elif file_path.endswith('.json'):
                with open(file_path, 'r') as f:
                    data = json.load(f)
                    return data
            else:
                raise ValueError("Unsupported file format")
            
            # Process benchmark data
            benchmark_data = self._process_benchmark_data(df)
            self.cms_benchmarks.update(benchmark_data)
            
            logger.info(f"Loaded CMS benchmark data from {file_path}")
            return benchmark_data
            
        except Exception as e:
            logger.error(f"Error loading CMS benchmark data: {str(e)}")
            raise
    
    def generate_synthetic_population(self,
                                    total_beneficiaries: int,
                                    contract_type: ContractType,
                                    county_fips: Optional[str] = None) -> PatientPopulation:
        """
        Generate synthetic beneficiary population based on CMS distributions.
        
        Args:
            total_beneficiaries: Total number of beneficiaries
            contract_type: Type of ACO contract
            county_fips: County FIPS code for regional adjustments
            
        Returns:
            PatientPopulation with synthetic data
        """
        
        # Generate population distribution
        distribution = self._generate_population_distribution(
            total_beneficiaries, contract_type, county_fips
        )
        
        # Calculate average risk score
        avg_risk_score = self._calculate_average_risk_score(
            distribution, contract_type
        )
        
        population = PatientPopulation(
            total_beneficiaries=total_beneficiaries,
            aged_dual=distribution["aged_dual"],
            aged_non_dual=distribution["aged_non_dual"],
            disabled=distribution["disabled"],
            esrd=distribution["esrd"],
            average_risk_score=avg_risk_score
        )
        
        logger.info(f"Generated synthetic population: {total_beneficiaries} beneficiaries")
        return population
    
    def calculate_benchmark_data(self,
                               population: PatientPopulation,
                               county_fips: str,
                               contract_type: ContractType,
                               base_year: int = 2023) -> BenchmarkData:
        """
        Calculate benchmark data based on CMS methodology.
        
        Args:
            population: Patient population data
            county_fips: County FIPS code
            contract_type: Type of ACO contract
            base_year: Base year for calculations
            
        Returns:
            BenchmarkData with calculated values
        """
        
        # Get county-level FFS expenditures
        county_expenditures = self._get_county_expenditures(county_fips, base_year)
        
        # Calculate historical benchmark
        historical_benchmark = self._calculate_historical_benchmark(
            county_expenditures, population, contract_type
        )
        
        # Calculate updated benchmark with risk adjustment
        updated_benchmark = self._calculate_updated_benchmark(
            historical_benchmark, population.average_risk_score
        )
        
        # Calculate regional adjustment
        regional_adjustment = self._calculate_regional_adjustment(
            county_fips, base_year
        )
        
        # Calculate national trend
        national_trend = self._get_national_trend(base_year)
        
        benchmark_data = BenchmarkData(
            historical_benchmark=historical_benchmark,
            updated_benchmark=updated_benchmark,
            regional_adjustment=regional_adjustment,
            national_trend=national_trend
        )
        
        logger.info(f"Calculated benchmark data for county {county_fips}")
        return benchmark_data
    
    def generate_historical_financials(self,
                                     population: PatientPopulation,
                                     benchmark: BenchmarkData,
                                     performance_level: str = "average") -> FinancialMetrics:
        """
        Generate historical financial metrics.
        
        Args:
            population: Patient population data
            benchmark: Benchmark data
            performance_level: Performance level (exceptional, high, average, needs_improvement, poor)
            
        Returns:
            FinancialMetrics with historical data
        """
        
        # Calculate expenditures based on performance level
        expenditure_multiplier = {
            "exceptional": 0.92,
            "high": 0.95,
            "average": 0.98,
            "needs_improvement": 1.02,
            "poor": 1.08
        }
        
        multiplier = expenditure_multiplier.get(performance_level, 0.98)
        total_expenditures = benchmark.updated_benchmark * multiplier
        
        # Calculate financial metrics
        benchmark_minus_expenditures = benchmark.updated_benchmark - total_expenditures
        savings_rate = benchmark_minus_expenditures / benchmark.updated_benchmark
        
        # Generate savings based on performance
        if savings_rate > 0:
            generated_savings = benchmark_minus_expenditures * population.total_beneficiaries
            earned_shared_savings = generated_savings * 0.5  # Assume 50% sharing rate
        else:
            generated_savings = 0.0
            earned_shared_savings = 0.0
        
        financial_metrics = FinancialMetrics(
            total_expenditures=total_expenditures,
            benchmark_minus_expenditures=benchmark_minus_expenditures,
            savings_rate=savings_rate,
            generated_savings=generated_savings,
            earned_shared_savings=earned_shared_savings
        )
        
        logger.info(f"Generated historical financials for {performance_level} performance")
        return financial_metrics
    
    def _generate_population_distribution(self,
                                        total_beneficiaries: int,
                                        contract_type: ContractType,
                                        county_fips: Optional[str] = None) -> Dict[str, int]:
        """Generate population distribution by category."""
        
        # CMS distributions by contract type
        distributions = {
            ContractType.MSSP_BASIC_E: {
                "aged_dual": 0.25,
                "aged_non_dual": 0.55,
                "disabled": 0.15,
                "esrd": 0.05
            },
            ContractType.MSSP_ENHANCED: {
                "aged_dual": 0.30,
                "aged_non_dual": 0.50,
                "disabled": 0.15,
                "esrd": 0.05
            },
            ContractType.ACO_REACH_PROFESSIONAL: {
                "aged_dual": 0.35,
                "aged_non_dual": 0.45,
                "disabled": 0.15,
                "esrd": 0.05
            },
            ContractType.ACO_REACH_GLOBAL: {
                "aged_dual": 0.40,
                "aged_non_dual": 0.40,
                "disabled": 0.15,
                "esrd": 0.05
            }
        }
        
        # Get distribution for contract type
        dist = distributions.get(contract_type, distributions[ContractType.MSSP_BASIC_E])
        
        # Generate counts
        distribution = {}
        for category, proportion in dist.items():
            distribution[category] = int(total_beneficiaries * proportion)
        
        # Ensure total matches
        total = sum(distribution.values())
        if total != total_beneficiaries:
            # Adjust largest category
            diff = total_beneficiaries - total
            distribution["aged_non_dual"] += diff
        
        return distribution
    
    def _calculate_average_risk_score(self,
                                    distribution: Dict[str, int],
                                    contract_type: ContractType) -> float:
        """Calculate average HCC risk score for population."""
        
        # Risk scores by category
        risk_scores = {
            "aged_dual": 1.25,
            "aged_non_dual": 1.00,
            "disabled": 1.15,
            "esrd": 2.10
        }
        
        total_risk = 0
        total_beneficiaries = 0
        
        for category, count in distribution.items():
            risk_score = risk_scores.get(category, 1.0)
            total_risk += count * risk_score
            total_beneficiaries += count
        
        if total_beneficiaries == 0:
            return 1.0
        
        return total_risk / total_beneficiaries
    
    def _get_county_expenditures(self, county_fips: str, year: int) -> float:
        """Get county-level FFS expenditures."""
        
        # Mock county data - in production, load from CMS files
        county_data = {
            "01001": 10500.0,  # Example county
            "01003": 9800.0,
            "01005": 11200.0,
            "06001": 11800.0,
            "06013": 12500.0,
            "17031": 10800.0,
            "25025": 11300.0,
            "36061": 12200.0,
            "42101": 10900.0,
            "48029": 11400.0
        }
        
        # Default if county not found
        return county_data.get(county_fips, 11000.0)
    
    def _calculate_historical_benchmark(self,
                                      county_expenditures: float,
                                      population: PatientPopulation,
                                      contract_type: ContractType) -> float:
        """Calculate historical benchmark based on county data."""
        
        # Adjust for population characteristics
        adjustment_factor = 1.0
        
        # Apply risk adjustment
        risk_adjustment = population.average_risk_score
        
        # Apply contract type adjustment
        contract_adjustments = {
            ContractType.MSSP_BASIC_E: 1.0,
            ContractType.MSSP_ENHANCED: 1.02,
            ContractType.ACO_REACH_PROFESSIONAL: 0.98,
            ContractType.ACO_REACH_GLOBAL: 1.0
        }
        
        contract_factor = contract_adjustments.get(contract_type, 1.0)
        
        # Calculate final benchmark
        historical_benchmark = (
            county_expenditures * 
            risk_adjustment * 
            contract_factor * 
            adjustment_factor
        )
        
        return historical_benchmark
    
    def _calculate_updated_benchmark(self,
                                   historical_benchmark: float,
                                   risk_score: float) -> float:
        """Calculate updated benchmark with risk adjustment."""
        
        # Apply normalization factor
        normalization_factor = 1.0
        
        updated_benchmark = historical_benchmark * risk_score / normalization_factor
        
        return updated_benchmark
    
    def _calculate_regional_adjustment(self, county_fips: str, year: int) -> float:
        """Calculate regional adjustment factor."""
        
        # Mock regional adjustments
        regional_adjustments = {
            "01001": 0.02,
            "01003": -0.01,
            "01005": 0.03,
            "06001": 0.05,
            "06013": 0.04,
            "17031": 0.01,
            "25025": 0.02,
            "36061": 0.06,
            "42101": 0.00,
            "48029": 0.03
        }
        
        return regional_adjustments.get(county_fips, 0.02)
    
    def _get_national_trend(self, year: int) -> float:
        """Get national trend factor."""
        
        # CMS national trends by year
        trends = {
            2021: 0.045,
            2022: 0.042,
            2023: 0.038,
            2024: 0.035,
            2025: 0.033
        }
        
        return trends.get(year, 0.035)
    
    def validate_data_model(self) -> bool:
        """Validate data processing model."""
        
        # Test synthetic population generation
        test_population = self.generate_synthetic_population(
            total_beneficiaries=10000,
            contract_type=ContractType.MSSP_ENHANCED
        )
        
        # Test benchmark calculation
        test_benchmark = self.calculate_benchmark_data(
            population=test_population,
            county_fips="01001",
            contract_type=ContractType.MSSP_ENHANCED
        )
        
        # Validate ranges
        is_population_valid = (
            test_population.total_beneficiaries == 10000 and
            test_population.average_risk_score > 0.9 and
            test_population.average_risk_score < 1.5
        )
        
        is_benchmark_valid = (
            test_benchmark.historical_benchmark > 9000 and
            test_benchmark.historical_benchmark < 15000
        )
        
        is_valid = is_population_valid and is_benchmark_valid
        
        logger.info(f"Data model validation: {is_valid}")
        
        return is_valid
    
    def export_sample_data(self, output_path: str) -> None:
        """Export sample data for testing."""
        
        # Generate sample population
        sample_population = self.generate_synthetic_population(
            total_beneficiaries=5000,
            contract_type=ContractType.MSSP_BASIC_E
        )
        
        # Generate sample benchmark
        sample_benchmark = self.calculate_benchmark_data(
            population=sample_population,
            county_fips="01001",
            contract_type=ContractType.MSSP_BASIC_E
        )
        
        # Create sample dataset
        sample_data = {
            "population": sample_population.dict(),
            "benchmark": sample_benchmark.dict(),
            "metadata": {
                "generated_at": pd.Timestamp.now().isoformat(),
                "model_year": 2024,
                "source": "ACO Simulator"
            }
        }
        
        # Export to JSON
        with open(output_path, 'w') as f:
            json.dump(sample_data, f, indent=2, default=str)
        
        logger.info(f"Exported sample data to {output_path}")