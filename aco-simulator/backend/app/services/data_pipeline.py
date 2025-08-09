"""
CMS Data Processing Pipeline Orchestrator

This module provides the main orchestration layer for all CMS data processing
services, integrating data ingestion, population generation, trend analysis,
and benchmark calculations into a unified pipeline.
"""

import asyncio
import logging
from pathlib import Path
from typing import Dict, List, Optional, Any
import json
from datetime import datetime

from app.services.cms_data_ingestion import CMSDataIngestionService
from app.services.population_generator import SyntheticPopulationGenerator
from app.services.trend_analysis import HistoricalTrendAnalyzer
from app.services.data_processor import DataProcessor
from app.models.aco_models import (
    ContractType,
    PatientPopulation,
    BenchmarkData,
    FinancialMetrics,
    QualityScore
)

logger = logging.getLogger(__name__)

class CMSDataPipeline:
    """
    Main orchestrator for CMS data processing pipeline.
    
    Coordinates all data processing services to provide a unified interface
    for ACO simulation data preparation and analysis.
    """
    
    def __init__(self, data_directory: str = "data"):
        """
        Initialize the data pipeline.
        
        Args:
            data_directory: Root directory for all data
        """
        self.data_directory = Path(data_directory)
        self.data_directory.mkdir(parents=True, exist_ok=True)
        
        # Initialize all services
        self.ingestion_service = CMSDataIngestionService(
            data_directory=str(self.data_directory / "cms")
        )
        self.population_generator = SyntheticPopulationGenerator(seed=42)
        self.trend_analyzer = HistoricalTrendAnalyzer(
            data_directory=str(self.data_directory / "processed")
        )
        self.data_processor = DataProcessor(
            data_directory=str(self.data_directory / "cms")
        )
        
        # Pipeline state
        self.pipeline_state = {
            'initialized': True,
            'data_loaded': False,
            'processing_complete': False,
            'last_updated': None
        }
        
        logger.info("Initialized CMS Data Processing Pipeline")
    
    async def run_full_pipeline(self, 
                              force_refresh: bool = False,
                              generate_mock_data: bool = True) -> Dict[str, Any]:
        """
        Run the complete data processing pipeline.
        
        Args:
            force_refresh: Whether to re-download CMS data
            generate_mock_data: Whether to generate mock data if real data unavailable
            
        Returns:
            Pipeline execution results
        """
        
        logger.info("Starting full data processing pipeline")
        
        results = {
            'pipeline_start': datetime.now().isoformat(),
            'steps_completed': [],
            'errors': [],
            'warnings': []
        }
        
        try:
            # Step 1: Download and ingest CMS data
            step1_result = await self._step1_ingest_cms_data(force_refresh)
            results['steps_completed'].append('cms_data_ingestion')
            results['ingestion_result'] = step1_result
            
            # Step 2: Process 453 ACO benchmarks
            step2_result = await self._step2_process_benchmarks()
            results['steps_completed'].append('benchmark_processing')
            results['benchmark_result'] = step2_result
            
            # Step 3: Generate synthetic populations
            step3_result = await self._step3_generate_populations()
            results['steps_completed'].append('population_generation')
            results['population_result'] = step3_result
            
            # Step 4: Analyze historical trends
            step4_result = await self._step4_analyze_trends()
            results['steps_completed'].append('trend_analysis')
            results['trend_result'] = step4_result
            
            # Step 5: Validate data integrity
            step5_result = await self._step5_validate_data()
            results['steps_completed'].append('data_validation')
            results['validation_result'] = step5_result
            
            # Step 6: Export processed data
            step6_result = await self._step6_export_data()
            results['steps_completed'].append('data_export')
            results['export_result'] = step6_result
            
            # Update pipeline state
            self.pipeline_state.update({
                'data_loaded': True,
                'processing_complete': True,
                'last_updated': datetime.now().isoformat()
            })
            
            logger.info("Full data processing pipeline completed successfully")
            
        except Exception as e:
            logger.error(f"Pipeline execution failed: {str(e)}")
            results['errors'].append(str(e))
            raise
        
        return results
    
    async def get_aco_benchmark_data(self, 
                                   aco_id: str,
                                   year: int = 2023) -> Optional[Dict[str, Any]]:
        """
        Get benchmark data for a specific ACO.
        
        Args:
            aco_id: ACO identifier
            year: Performance year
            
        Returns:
            ACO benchmark data or None if not found
        """
        
        benchmarks = self.ingestion_service.process_453_aco_benchmarks(year)
        return benchmarks.get(aco_id)
    
    async def get_county_expenditure_data(self, 
                                        county_fips: str,
                                        year: int = 2023) -> Optional[float]:
        """
        Get county-level expenditure data.
        
        Args:
            county_fips: County FIPS code
            year: Year for expenditure data
            
        Returns:
            County per capita expenditure or None if not found
        """
        
        expenditure_map = self.ingestion_service.get_county_expenditure_map(year)
        return expenditure_map.get(county_fips)
    
    async def generate_simulation_dataset(self,
                                        contract_type: ContractType,
                                        county_fips: str,
                                        total_beneficiaries: int,
                                        year: int = 2023) -> Dict[str, Any]:
        """
        Generate complete simulation dataset for an ACO.
        
        Args:
            contract_type: Type of ACO contract
            county_fips: County FIPS code
            total_beneficiaries: Total number of beneficiaries
            year: Performance year
            
        Returns:
            Complete simulation dataset
        """
        
        # Generate population
        population = self.population_generator.generate_population_with_demographics(
            total_beneficiaries=total_beneficiaries,
            contract_type=contract_type,
            county_fips=county_fips
        )
        
        # Get county expenditure
        county_expenditure = await self.get_county_expenditure_data(county_fips, year)
        if county_expenditure is None:
            county_expenditure = 11000.0  # Default
        
        # Calculate benchmark
        benchmark = self.data_processor.calculate_benchmark_data(
            population=population['population'],
            county_fips=county_fips,
            contract_type=contract_type
        )
        
        # Generate historical financials
        financials = self.data_processor.generate_historical_financials(
            population=population['population'],
            benchmark=benchmark,
            performance_level="average"
        )
        
        # Get quality score
        quality = QualityScore(
            total_score=82.5,
            meets_quality_standard=True,
            quality_bonus_eligible=True
        )
        
        return {
            'population': population,
            'benchmark': benchmark,
            'financials': financials,
            'quality': quality,
            'county_expenditure': county_expenditure,
            'metadata': {
                'generated_at': datetime.now().isoformat(),
                'contract_type': contract_type.value,
                'county_fips': county_fips,
                'year': year
            }
        }
    
    async def get_trend_summary(self, 
                              start_year: int = 2020,
                              end_year: int = 2023) -> Dict[str, Any]:
        """
        Get comprehensive trend summary.
        
        Args:
            start_year: Start year for trends
            end_year: End year for trends
            
        Returns:
            Comprehensive trend analysis summary
        """
        
        return self.trend_analyzer.generate_comprehensive_trend_report(
            start_year=start_year,
            end_year=end_year
        )
    
    async def validate_simulation_inputs(self, 
                                       inputs: Dict[str, Any]) -> Dict[str, Any]:
        """
        Validate simulation inputs against historical data.
        
        Args:
            inputs: Simulation input parameters
            
        Returns:
            Validation results with recommendations
        """
        
        validation_results = {
            'valid': True,
            'warnings': [],
            'recommendations': [],
            'comparisons': {}
        }
        
        try:
            # Validate population size
            total_beneficiaries = inputs.get('total_beneficiaries', 0)
            if total_beneficiaries < 5000:
                validation_results['warnings'].append(
                    "ACO must have at least 5,000 beneficiaries per CMS requirements"
                )
                validation_results['valid'] = False
            
            # Validate county FIPS
            county_fips = inputs.get('county_fips', '')
            if county_fips and len(county_fips) != 5:
                validation_results['warnings'].append(
                    "County FIPS should be 5-digit code"
                )
            
            # Validate contract type
            contract_type = inputs.get('contract_type')
            if contract_type not in [ct.value for ct in ContractType]:
                validation_results['warnings'].append(
                    f"Invalid contract type: {contract_type}"
                )
                validation_results['valid'] = False
            
            # Compare against historical benchmarks
            if county_fips:
                county_expenditure = await self.get_county_expenditure_data(county_fips)
                if county_expenditure:
                    validation_results['comparisons']['county_expenditure'] = {
                        'provided': inputs.get('county_expenditure'),
                        'historical': county_expenditure,
                        'difference': abs(inputs.get('county_expenditure', 0) - county_expenditure)
                    }
            
            # Generate recommendations
            if total_beneficiaries < 10000:
                validation_results['recommendations'].append(
                    "Consider increasing beneficiary count for better risk pooling"
                )
            
            if inputs.get('quality_score', 0) < 75:
                validation_results['recommendations'].append(
                    "Quality scores below 75 may impact shared savings eligibility"
                )
        
        except Exception as e:
            validation_results['valid'] = False
            validation_results['warnings'].append(f"Validation error: {str(e)}")
        
        return validation_results
    
    def get_data_summary(self) -> Dict[str, Any]:
        """
        Get summary of all available data.
        
        Returns:
            Data availability summary
        """
        
        summary = {
            'cms_data_available': False,
            'processed_benchmarks': 0,
            'county_expenditures': 0,
            'population_templates': 0,
            'trend_years': 0,
            'last_updated': self.pipeline_state['last_updated']
        }
        
        try:
            # Check CMS data
            validation = self.ingestion_service.validate_data_integrity()
            summary['cms_data_available'] = any(validation.values())
            
            # Count processed benchmarks
            benchmarks = self.ingestion_service.process_453_aco_benchmarks()
            summary['processed_benchmarks'] = len(benchmarks)
            
            # Count county expenditures
            expenditure_map = self.ingestion_service.get_county_expenditure_map()
            summary['county_expenditures'] = len(expenditure_map)
            
            # Count trend years
            trends = self.trend_analyzer.generate_comprehensive_trend_report()
            summary['trend_years'] = trends['metadata']['data_years']
            
            # Count population templates
            templates_path = self.data_directory / "populations" / "population_templates.json"
            if templates_path.exists():
                with open(templates_path, 'r') as f:
                    templates = json.load(f)
                    summary['population_templates'] = len(templates)
        
        except Exception as e:
            logger.error(f"Error generating data summary: {str(e)}")
        
        return summary
    
    async def _step1_ingest_cms_data(self, force_refresh: bool) -> Dict[str, Any]:
        """Step 1: Download and ingest CMS data."""
        
        logger.info("Step 1: Ingesting CMS data")
        
        # Download CMS data
        download_status = self.ingestion_service.download_cms_data(force_refresh=force_refresh)
        
        # Load data
        aco_data = self.ingestion_service.load_aco_performance_data()
        county_data = self.ingestion_service.load_county_expenditure_data()
        aip_data = self.ingestion_service.load_aip_spending_data()
        
        return {
            'download_status': download_status,
            'aco_records': len(aco_data) if not aco_data.empty else 0,
            'county_records': len(county_data) if not county_data.empty else 0,
            'aip_records': len(aip_data) if not aip_data.empty else 0
        }
    
    async def _step2_process_benchmarks(self) -> Dict[str, Any]:
        """Step 2: Process 453 ACO benchmarks."""
        
        logger.info("Step 2: Processing ACO benchmarks")
        
        benchmarks = self.ingestion_service.process_453_aco_benchmarks()
        
        return {
            'benchmarks_processed': len(benchmarks),
            'sample_benchmark': next(iter(benchmarks.values())) if benchmarks else None
        }
    
    async def _step3_generate_populations(self) -> Dict[str, Any]:
        """Step 3: Generate synthetic populations."""
        
        logger.info("Step 3: Generating synthetic populations")
        
        # Generate population templates
        self.population_generator.export_population_templates(
            str(self.data_directory / "populations")
        )
        
        # Generate sample populations
        sample_populations = []
        for contract_type in ContractType:
            for size in [5000, 10000, 25000]:
                population = self.population_generator.generate_population_with_demographics(
                    total_beneficiaries=size,
                    contract_type=contract_type
                )
                sample_populations.append({
                    'contract_type': contract_type.value,
                    'size': size,
                    'population': population['population'].dict()
                })
        
        return {
            'templates_generated': len(sample_populations),
            'sample_populations': sample_populations
        }
    
    async def _step4_analyze_trends(self) -> Dict[str, Any]:
        """Step 4: Analyze historical trends."""

        logger.info("Step 4: Analyzing historical trends")

        # Generate trend report
        trend_report = self.trend_analyzer.generate_comprehensive_trend_report()

        # Export trends
        self.trend_analyzer.export_trend_report(
            str(self.data_directory / "trends")
        )

        return {
            'trend_years': trend_report['metadata']['data_years'],
            'report_generated': True,
            'key_insights': [
                f"Expenditure growth rate: {trend_report['expenditure_trends']['growth_rate']:.2%}",
                f"Quality improvement rate: {trend_report['quality_trends']['improvement_rate']:.2%}",
                f"Savings success rate: {trend_report['savings_trends']['success_rate']:.2%}"
            ]
        }
    
    async def _step5_validate_data(self) -> Dict[str, Any]:
        """Step 5: Validate data integrity."""
        
        logger.info("Step 5: Validating data integrity")
        
        # Validate CMS data
        cms_validation = self.ingestion_service.validate_data_integrity()
        
        # Validate data processor
        processor_valid = self.data_processor.validate_data_model()
        
        return {
            'cms_validation': cms_validation,
            'processor_validation': processor_valid,
            'overall_valid': all(cms_validation.values()) and processor_valid
        }
    
    async def _step6_export_data(self) -> Dict[str, Any]:
        """Step 6: Export processed data."""
        
        logger.info("Step 6: Exporting processed data")
        
        # Export CMS processed data
        self.ingestion_service.export_processed_data(
            str(self.data_directory / "processed")
        )
        
        # Export sample datasets
        sample_datasets = []
        for contract_type in [ContractType.MSSP_ENHANCED, ContractType.ACO_REACH_PROFESSIONAL]:
            dataset = await self.generate_simulation_dataset(
                contract_type=contract_type,
                county_fips="06013",  # Contra Costa County, CA
                total_beneficiaries=10000
            )
            sample_datasets.append({
                'contract_type': contract_type.value,
                'dataset': dataset
            })
        
        # Save sample datasets
        with open(self.data_directory / "sample_datasets.json", 'w') as f:
            json.dump(sample_datasets, f, indent=2, default=str)
        
        return {
            'exported_files': [
                'aco_benchmarks_2023.json',
                'county_expenditures_2023.json',
                'historical_trends.json',
                'population_templates.json',
                'sample_datasets.json'
            ],
            'sample_datasets': len(sample_datasets)
        }

# Convenience function for quick pipeline execution
async def run_cms_data_pipeline(data_directory: str = "data") -> Dict[str, Any]:
    """
    Quick function to run the complete CMS data processing pipeline.
    
    Args:
        data_directory: Root directory for data
        
    Returns:
        Pipeline execution results
    """
    
    pipeline = CMSDataPipeline(data_directory)
    return await pipeline.run_full_pipeline()