#!/usr/bin/env python3
"""
Test script for ACO Simulation Engine

This script tests the core Monte Carlo simulation engine with sample data.
"""

import sys
import os
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

from app.models.aco_models import (
    ACOSimulationRequest,
    PatientPopulation,
    BenchmarkData,
    QualityScore,
    ContractType
)
from app.services.simulation_engine import ACOSimulationEngine
from app.services.data_processor import DataProcessor

def test_simulation_engine():
    """Test the ACO simulation engine with sample data."""
    
    print("🧪 Testing ACO Simulation Engine...")
    
    # Create sample request
    request = ACOSimulationRequest(
        aco_name="Test Healthcare ACO",
        contract_type=ContractType.MSSP_ENHANCED,
        simulation_years=3,
        monte_carlo_iterations=1000,  # Reduced for testing
        population=PatientPopulation(
            total_beneficiaries=8500,
            aged_dual=2500,
            aged_non_dual=4500,
            disabled=1200,
            esrd=300,
            average_risk_score=1.15
        ),
        benchmark=BenchmarkData(
            historical_benchmark=11500,
            updated_benchmark=11750,
            regional_adjustment=0.025,
            national_trend=0.035
        ),
        quality_score=QualityScore(
            total_score=85.5,
            meets_quality_standard=True,
            quality_bonus_eligible=True
        ),
        minimum_savings_rate=0.02,
        maximum_sharing_rate=0.75
    )
    
    # Initialize simulation engine
    engine = ACOSimulationEngine(parameters={
        "iterations": 1000,
        "confidence_level": 0.95,
        "random_seed": 42
    })
    
    # Run simulation
    print("🔄 Running Monte Carlo simulation...")
    result = engine.run_simulation(request)
    
    # Display results
    print("\n📊 Simulation Results:")
    print(f"ACO: {result.aco_name}")
    print(f"Contract Type: {result.contract_type}")
    print(f"Iterations: {result.simulation_parameters['iterations']}")
    print(f"Processing Time: {result.processing_time_ms:.2f}ms")
    
    print("\n💰 Financial Summary:")
    savings_stats = result.summary_statistics["shared_savings"]
    print(f"Expected Shared Savings: ${savings_stats['mean']:,.2f}")
    print(f"Median Shared Savings: ${savings_stats['median']:,.2f}")
    print(f"Standard Deviation: ${savings_stats['std']:,.2f}")
    print(f"5th Percentile: ${savings_stats['p5']:,.2f}")
    print(f"95th Percentile: ${savings_stats['p95']:,.2f}")
    
    print(f"\n📈 Probability of Savings: {result.summary_statistics['probability_of_savings']:.1%}")
    
    print("\n⚠️ Risk Metrics:")
    var_metrics = result.risk_metrics["value_at_risk_95"]
    print(f"Value at Risk (95%): ${var_metrics['savings']:,.2f}")
    print(f"Maximum Potential Loss: ${result.risk_metrics['maximum_potential_loss']:,.2f}")
    
    return True

def test_data_processor():
    """Test the data processor."""
    
    print("\n🧪 Testing Data Processor...")
    
    processor = DataProcessor()
    
    # Test synthetic population generation
    population = processor.generate_synthetic_population(
        total_beneficiaries=5000,
        contract_type=ContractType.MSSP_BASIC_E,
        county_fips="01001"
    )
    
    print(f"✅ Generated population: {population.total_beneficiaries} beneficiaries")
    print(f"   Average Risk Score: {population.average_risk_score:.3f}")
    
    # Test benchmark calculation
    benchmark = processor.calculate_benchmark_data(
        population=population,
        county_fips="01001",
        contract_type=ContractType.MSSP_BASIC_E
    )
    
    print(f"✅ Calculated benchmark: ${benchmark.updated_benchmark:,.2f}")
    
    return True

def test_all_services():
    """Test all simulation services."""
    
    print("\n🔍 Testing All Services...")
    
    from app.services.risk_adjustment import RiskAdjustmentEngine
    from app.services.quality_scoring import QualityScoringEngine
    from app.services.financial_calculator import FinancialCalculator
    
    # Test risk adjustment
    risk_engine = RiskAdjustmentEngine()
    risk_valid = risk_engine.validate_hcc_model()
    print(f"✅ Risk Adjustment Engine: {'Valid' if risk_valid else 'Invalid'}")
    
    # Test quality scoring
    quality_engine = QualityScoringEngine()
    quality_valid = quality_engine.validate_quality_model()
    print(f"✅ Quality Scoring Engine: {'Valid' if quality_valid else 'Invalid'}")
    
    # Test financial calculator
    financial_calc = FinancialCalculator()
    financial_valid = financial_calc.validate_financial_model()
    print(f"✅ Financial Calculator: {'Valid' if financial_valid else 'Invalid'}")
    
    # Test data processor
    data_proc = DataProcessor()
    data_valid = data_proc.validate_data_model()
    print(f"✅ Data Processor: {'Valid' if data_valid else 'Invalid'}")
    
    all_valid = all([risk_valid, quality_valid, financial_valid, data_valid])
    print(f"\n🎯 All Services Valid: {all_valid}")
    
    return all_valid

if __name__ == "__main__":
    print("🚀 ACO Simulation Engine Test Suite")
    print("=" * 50)
    
    try:
        # Test data processor
        test_data_processor()
        
        # Test simulation engine
        test_simulation_engine()
        
        # Test all services
        all_valid = test_all_services()
        
        print("\n" + "=" * 50)
        if all_valid:
            print("✅ All tests passed! Simulation engine is ready.")
        else:
            print("❌ Some tests failed. Please check the logs.")
            
    except Exception as e:
        print(f"❌ Test failed with error: {str(e)}")
        import traceback
        traceback.print_exc()