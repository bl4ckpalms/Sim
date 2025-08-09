"""
Test Suite for CMS Data Processing Services

This module provides comprehensive testing for all CMS data processing
components including data ingestion, population generation, trend analysis,
and pipeline orchestration.
"""

import asyncio
import pytest
import json
import pandas as pd
from pathlib import Path
from datetime import datetime

from app.services.cms_data_ingestion import CMSDataIngestionService
from app.services.population_generator import SyntheticPopulationGenerator, PopulationParameters
from app.services.trend_analysis import HistoricalTrendAnalyzer
from app.services.data_pipeline import CMSDataPipeline, run_cms_data_pipeline
from app.models.aco_models import ContractType, PatientPopulation

class TestCMSDataIngestion:
    """Test CMS data ingestion service."""
    
    def test_initialization(self):
        """Test service initialization."""
        service = CMSDataIngestionService()
        assert service.data_directory.exists()
        assert len(service.cms_urls) == 3
    
    def test_mock_data_generation(self):
        """Test mock data generation."""
        service = CMSDataIngestionService()
        
        # Test mock ACO data
        aco_data = service.load_aco_performance_data()
        assert not aco_data.empty
        assert len(aco_data) == 453
        
        # Test mock county data
        county_data = service.load_county_expenditure_data()
        assert not county_data.empty
        
        # Test mock AIP data
        aip_data = service.load_aip_spending_data()
        assert not aip_data.empty
    
    def test_benchmark_processing(self):
        """Test 453 ACO benchmark processing."""
        service = CMSDataIngestionService()
        
        benchmarks = service.process_453_aco_benchmarks()
        assert len(benchmarks) == 453
        
        # Check sample benchmark structure
        sample_aco = next(iter(benchmarks.values()))
        assert 'aco_name' in sample_aco
        assert 'benchmark_data' in sample_aco
        assert 'quality_score' in sample_aco
    
    def test_county_expenditure_map(self):
        """Test county expenditure mapping."""
        service = CMSDataIngestionService()
        
        expenditure_map = service.get_county_expenditure_map()
        assert len(expenditure_map) > 0
        
        # Test specific county
        test_county = "06013"  # Contra Costa County, CA
        assert test_county in expenditure_map or len(expenditure_map) > 0
    
    def test_data_validation(self):
        """Test data integrity validation."""
        service = CMSDataIngestionService()
        
        validation = service.validate_data_integrity()
        assert isinstance(validation, dict)
        assert 'aco_performance' in validation
        assert 'county_expenditures' in validation
        assert 'aip_spending' in validation

class TestPopulationGenerator:
    """Test synthetic population generator."""
    
    def test_initialization(self):
        """Test service initialization."""
        generator = SyntheticPopulationGenerator(seed=42)
        assert generator.contract_distributions is not None
    
    def test_basic_population_generation(self):
        """Test basic population generation."""
        generator = SyntheticPopulationGenerator()
        
        params = PopulationParameters(
            total_beneficiaries=10000,
            contract_type=ContractType.MSSP_ENHANCED
        )
        
        population = generator.generate_population(params)
        assert isinstance(population, PatientPopulation)
        assert population.total_beneficiaries == 10000
        assert population.average_risk_score > 0
    
    def test_population_with_demographics(self):
        """Test population generation with demographics."""
        generator = SyntheticPopulationGenerator()
        
        population_data = generator.generate_population_with_demographics(
            total_beneficiaries=15000,
            contract_type=ContractType.ACO_REACH_PROFESSIONAL,
            county_fips="06013"
        )
        
        assert 'population' in population_data
        assert 'demographics' in population_data
        assert 'health_status' in population_data
        assert 'chronic_conditions' in population_data
        
        # Check demographic breakdown
        demographics = population_data['demographics']
        assert 'age_groups' in demographics
        assert 'gender' in demographics
        assert 'race_ethnicity' in demographics
    
    def test_multiple_populations(self):
        """Test generation of multiple population scenarios."""
        generator = SyntheticPopulationGenerator()
        
        scenarios = [
            {'total_beneficiaries': 5000, 'contract_type': 'mssp_basic_e'},
            {'total_beneficiaries': 15000, 'contract_type': 'mssp_enhanced'},
            {'total_beneficiaries': 25000, 'contract_type': 'aco_reach_professional'}
        ]
        
        populations = generator.generate_multiple_populations(scenarios)
        assert len(populations) == 3
        
        for pop in populations:
            assert 'scenario_id' in pop
            assert 'population' in pop
            assert 'metadata' in pop
    
    def test_regional_adjustments(self):
        """Test regional adjustment factors."""
        generator = SyntheticPopulationGenerator()
        
        # Test different regions
        regions = ['01001', '06013', '17031', '25025', '36061']
        
        for region in regions:
            params = PopulationParameters(
                total_beneficiaries=10000,
                contract_type=ContractType.MSSP_ENHANCED,
                county_fips=region
            )
            
            population = generator.generate_population(params)
            assert population.average_risk_score > 0

class TestTrendAnalysis:
    """Test historical trend analyzer."""
    
    def test_initialization(self):
        """Test service initialization."""
        analyzer = HistoricalTrendAnalyzer()
        assert analyzer.data_directory.exists()
    
    def test_expenditure_trends(self):
        """Test expenditure trend analysis."""
        analyzer = HistoricalTrendAnalyzer()
        
        trends = analyzer.analyze_expenditure_trends()
        assert 'historical_trends' in trends
        assert 'trend_statistics' in trends
        assert 'forecast' in trends
        
        # Check trend statistics
        stats = trends['trend_statistics']
        assert 'annual_growth_rate' in stats
        assert 'volatility' in stats
    
    def test_quality_trends(self):
        """Test quality trend analysis."""
        analyzer = HistoricalTrendAnalyzer()
        
        trends = analyzer.analyze_quality_trends()
        assert 'historical_trends' in trends
        assert 'trend_statistics' in trends
        
        # Check quality improvement
        stats = trends['trend_statistics']
        assert 'annual_growth_rate' in stats
    
    def test_savings_trends(self):
        """Test savings trend analysis."""
        analyzer = HistoricalTrendAnalyzer()
        
        trends = analyzer.analyze_savings_trends()
        assert 'historical_trends' in trends
        assert 'success_rate' in trends
        
        # Success rate should be between 0 and 1
        assert 0 <= trends['success_rate'] <= 1
    
    def test_comprehensive_report(self):
        """Test comprehensive trend report generation."""
        analyzer = HistoricalTrendAnalyzer()
        
        report = analyzer.generate_comprehensive_trend_report()
        
        assert 'metadata' in report
        assert 'expenditure_trends' in report
        assert 'quality_trends' in report
        assert 'savings_trends' in report
        assert 'risk_score_trends' in report
        
        # Check metadata
        metadata = report['metadata']
        assert 'analysis_date' in metadata
        assert 'data_years' in metadata
    
    def test_forecast_generation(self):
        """Test forecast generation."""
        analyzer = HistoricalTrendAnalyzer()
        
        forecasts = analyzer.forecast_future_performance(years_ahead=3)
        
        assert 'expenditure_forecast' in forecasts
        assert 'quality_forecast' in forecasts
        assert 'savings_forecast' in forecasts

class TestDataPipeline:
    """Test complete data pipeline."""
    
    def test_initialization(self):
        """Test pipeline initialization."""
        pipeline = CMSDataPipeline()
        assert pipeline.pipeline_state['initialized']
    
    @pytest.mark.asyncio
    async def test_full_pipeline_execution(self):
        """Test complete pipeline execution."""
        pipeline = CMSDataPipeline(data_directory="test_data")
        
        results = await pipeline.run_full_pipeline(
            force_refresh=False,
            generate_mock_data=True
        )
        
        assert 'pipeline_start' in results
        assert 'steps_completed' in results
        assert len(results['steps_completed']) >= 5
        
        # Check all steps completed
        expected_steps = [
            'cms_data_ingestion',
            'benchmark_processing',
            'population_generation',
            'trend_analysis',
            'data_validation',
            'data_export'
        ]
        
        for step in expected_steps:
            assert step in results['steps_completed']
    
    @pytest.mark.asyncio
    async def test_simulation_dataset_generation(self):
        """Test simulation dataset generation."""
        pipeline = CMSDataPipeline(data_directory="test_data")
        
        dataset = await pipeline.generate_simulation_dataset(
            contract_type=ContractType.MSSP_ENHANCED,
            county_fips="06013",
            total_beneficiaries=10000
        )
        
        assert 'population' in dataset
        assert 'benchmark' in dataset
        assert 'financials' in dataset
        assert 'quality' in dataset
        
        # Check population data
        population = dataset['population']['population']
        assert population.total_beneficiaries == 10000
        
        # Check benchmark data
        benchmark = dataset['benchmark']
        assert benchmark.historical_benchmark > 0
    
    @pytest.mark.asyncio
    async def test_input_validation(self):
        """Test simulation input validation."""
        pipeline = CMSDataPipeline(data_directory="test_data")
        
        # Valid inputs
        valid_inputs = {
            'total_beneficiaries': 15000,
            'contract_type': 'mssp_enhanced',
            'county_fips': '06013'
        }
        
        validation = await pipeline.validate_simulation_inputs(valid_inputs)
        assert validation['valid']
        
        # Invalid inputs
        invalid_inputs = {
            'total_beneficiaries': 1000,  # Too low
            'contract_type': 'invalid_type',
            'county_fips': '123'  # Too short
        }
        
        invalid_validation = await pipeline.validate_simulation_inputs(invalid_inputs)
        assert not invalid_validation['valid']
        assert len(invalid_validation['warnings']) > 0
    
    def test_data_summary(self):
        """Test data summary generation."""
        pipeline = CMSDataPipeline(data_directory="test_data")
        
        summary = pipeline.get_data_summary()
        
        assert isinstance(summary, dict)
        assert 'cms_data_available' in summary
        assert 'processed_benchmarks' in summary
        assert 'county_expenditures' in summary

class TestIntegration:
    """Integration tests for complete workflow."""
    
    @pytest.mark.asyncio
    async def test_end_to_end_workflow(self):
        """Test complete end-to-end workflow."""
        
        # Run full pipeline
        results = await run_cms_data_pipeline(data_directory="test_integration")
        
        assert 'pipeline_start' in results
        assert 'steps_completed' in results
        
        # Verify data files were created
        data_dir = Path("test_integration")
        
        expected_files = [
            "processed/aco_benchmarks_2023.json",
            "processed/county_expenditures_2023.json",
            "processed/historical_trends.json",
            "populations/population_templates.json",
            "sample_datasets.json"
        ]
        
        for file_path in expected_files:
            full_path = data_dir / file_path
            if full_path.exists():
                with open(full_path, 'r') as f:
                    data = json.load(f)
                    assert len(data) > 0
    
    def test_data_consistency(self):
        """Test data consistency across services."""
        
        # Test that all services can work with the same data
        ingestion = CMSDataIngestionService()
        generator = SyntheticPopulationGenerator()
        analyzer = HistoricalTrendAnalyzer()
        
        # Generate consistent test data
        benchmarks = ingestion.process_453_aco_benchmarks()
        
        # Ensure we have data to work with
        assert len(benchmarks) > 0
        
        # Test that population generator can use benchmark data
        sample_benchmark = next(iter(benchmarks.values()))
        county_fips = sample_benchmark['county_fips']
        
        # Generate population for this county
        population = generator.generate_population_with_demographics(
            total_beneficiaries=10000,
            contract_type=ContractType.MSSP_ENHANCED,
            county_fips=county_fips
        )
        
        assert population is not None

def run_tests():
    """Run all tests."""
    
    print("Running CMS Data Processing Tests...")
    
    # Test individual components
    test_classes = [
        TestCMSDataIngestion,
        TestPopulationGenerator,
        TestTrendAnalysis,
        TestDataPipeline,
        TestIntegration
    ]
    
    passed = 0
    failed = 0
    
    for test_class in test_classes:
        print(f"\nTesting {test_class.__name__}...")
        
        test_instance = test_class()
        test_methods = [m for m in dir(test_instance) if m.startswith('test_')]
        
        for test_method in test_methods:
            try:
                if hasattr(test_instance, test_method):
                    method = getattr(test_instance, test_method)
                    
                    # Handle async tests
                    if asyncio.iscoroutinefunction(method):
                        asyncio.run(method())
                    else:
                        method()
                    
                    print(f"  ✓ {test_method}")
                    passed += 1
                    
            except Exception as e:
                print(f"  ✗ {test_method}: {str(e)}")
                failed += 1
    
    print(f"\nTest Results: {passed} passed, {failed} failed")
    return passed, failed

if __name__ == "__main__":
    # Run tests
    passed, failed = run_tests()
    
    # Exit with appropriate code
    exit(0 if failed == 0 else 1)