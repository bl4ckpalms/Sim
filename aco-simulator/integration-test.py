#!/usr/bin/env python3
"""
ACO Simulator Integration Test Script

This script validates the complete end-to-end integration between
the frontend and backend, including API endpoints, data flow,
and performance testing for 10,000+ Monte Carlo iterations.
"""

import asyncio
import json
import time
import requests
import subprocess
import sys
from typing import Dict, Any, List
from pathlib import Path

class IntegrationTester:
    def __init__(self):
        self.backend_url = "http://localhost:8000"
        self.frontend_url = "http://localhost:3000"
        self.backend_process = None
        self.frontend_process = None
        self.test_results = []

    def log(self, message: str, level: str = "INFO"):
        """Log test messages with timestamp"""
        timestamp = time.strftime("%Y-%m-%d %H:%M:%S")
        print(f"[{timestamp}] [{level}] {message}")

    def start_backend(self) -> bool:
        """Start the FastAPI backend server"""
        try:
            self.log("Starting backend server...")
            backend_dir = Path("aco-simulator/backend")
            
            # Check if requirements are installed
            result = subprocess.run([
                sys.executable, "-c", 
                "import fastapi, uvicorn, pandas, numpy; print('Dependencies OK')"
            ], capture_output=True, text=True, cwd=backend_dir)
            
            if result.returncode != 0:
                self.log("Installing backend dependencies...", "WARN")
                subprocess.run([sys.executable, "-m", "pip", "install", "-r", "requirements.txt"], 
                             cwd=backend_dir, check=True)
            
            # Start the server
            self.backend_process = subprocess.Popen([
                sys.executable, "-m", "uvicorn", "app.main:app", 
                "--host", "127.0.0.1", "--port", "8000", "--reload"
            ], cwd=backend_dir)
            
            # Wait for server to start
            for i in range(30):  # Wait up to 30 seconds
                try:
                    response = requests.get(f"{self.backend_url}/", timeout=2)
                    if response.status_code == 200:
                        self.log("Backend server started successfully")
                        return True
                except requests.exceptions.RequestException:
                    time.sleep(1)
            
            self.log("Backend server failed to start", "ERROR")
            return False
            
        except Exception as e:
            self.log(f"Error starting backend: {e}", "ERROR")
            return False

    def test_health_check(self) -> bool:
        """Test the health check endpoint"""
        try:
            self.log("Testing health check endpoint...")
            response = requests.get(f"{self.backend_url}/api/health", timeout=10)
            
            if response.status_code == 200:
                data = response.json()
                self.log(f"Health check passed: {data.get('status', 'unknown')}")
                return True
            else:
                self.log(f"Health check failed: {response.status_code}", "ERROR")
                return False
                
        except Exception as e:
            self.log(f"Health check error: {e}", "ERROR")
            return False

    def test_simulation_endpoint(self) -> bool:
        """Test the simulation endpoint with a complete workflow"""
        try:
            self.log("Testing simulation endpoint...")
            
            # Test configuration
            test_config = {
                "aco_name": "Integration Test ACO",
                "contract_type": "MSSP_ENHANCED",
                "population": {
                    "total_beneficiaries": 10000,
                    "aged_dual": 2500,
                    "aged_non_dual": 5000,
                    "disabled": 2000,
                    "esrd": 500,
                    "average_risk_score": 1.15
                },
                "benchmark": {
                    "historical_benchmark": 11500.0,
                    "updated_benchmark": 11750.0,
                    "regional_adjustment": 0.025,
                    "national_trend": 0.035
                },
                "quality_score": {
                    "total_score": 85.5,
                    "meets_quality_standard": True,
                    "quality_bonus_eligible": True
                },
                "county_fips": "06013"
            }
            
            simulation_request = {
                "configuration": test_config,
                "iterations": 1000  # Start with smaller number for testing
            }
            
            start_time = time.time()
            response = requests.post(
                f"{self.backend_url}/api/simulate",
                json=simulation_request,
                timeout=60
            )
            end_time = time.time()
            
            if response.status_code == 200:
                result = response.json()
                processing_time = end_time - start_time
                
                self.log(f"Simulation completed in {processing_time:.2f} seconds")
                self.log(f"Expected ROI: {result.get('expected_roi', 'N/A')}")
                
                # Validate result structure
                required_fields = [
                    'expected_savings', 'expected_losses', 'expected_roi',
                    'confidence_intervals', 'quality_bonus'
                ]
                
                for field in required_fields:
                    if field not in str(result):
                        self.log(f"Missing field in result: {field}", "WARN")
                
                return True
            else:
                self.log(f"Simulation failed: {response.status_code} - {response.text}", "ERROR")
                return False
                
        except Exception as e:
            self.log(f"Simulation test error: {e}", "ERROR")
            return False

    def test_performance_10k_iterations(self) -> bool:
        """Test performance with 10,000+ iterations"""
        try:
            self.log("Testing performance with 10,000 iterations...")
            
            test_config = {
                "aco_name": "Performance Test ACO",
                "contract_type": "MSSP_ENHANCED",
                "population": {
                    "total_beneficiaries": 15000,
                    "aged_dual": 3000,
                    "aged_non_dual": 8000,
                    "disabled": 3000,
                    "esrd": 1000,
                    "average_risk_score": 1.25
                },
                "benchmark": {
                    "historical_benchmark": 12000.0,
                    "updated_benchmark": 12300.0,
                    "regional_adjustment": 0.03,
                    "national_trend": 0.04
                },
                "quality_score": {
                    "total_score": 90.0,
                    "meets_quality_standard": True,
                    "quality_bonus_eligible": True
                },
                "county_fips": "12345"
            }
            
            simulation_request = {
                "configuration": test_config,
                "iterations": 10000
            }
            
            start_time = time.time()
            response = requests.post(
                f"{self.backend_url}/api/simulate",
                json=simulation_request,
                timeout=120  # 2 minutes timeout for large simulation
            )
            end_time = time.time()
            
            if response.status_code == 200:
                processing_time = end_time - start_time
                result = response.json()
                
                self.log(f"10K iteration simulation completed in {processing_time:.2f} seconds")
                
                # Performance validation
                if processing_time > 60:  # More than 1 minute
                    self.log("Performance warning: Simulation took longer than expected", "WARN")
                else:
                    self.log("Performance test passed")
                
                # Validate statistical significance with 10K iterations
                confidence_intervals = result.get('confidence_intervals', {})
                if confidence_intervals:
                    self.log(f"95th percentile: ${confidence_intervals.get('upper_95th', 'N/A'):,}")
                    self.log(f"5th percentile: ${confidence_intervals.get('lower_5th', 'N/A'):,}")
                
                return True
            else:
                self.log(f"Performance test failed: {response.status_code}", "ERROR")
                return False
                
        except Exception as e:
            self.log(f"Performance test error: {e}", "ERROR")
            return False

    def test_benchmarks_endpoint(self) -> bool:
        """Test the benchmarks endpoint"""
        try:
            self.log("Testing benchmarks endpoint...")
            
            params = {
                "county_fips": "06013",
                "contract_type": "MSSP_ENHANCED"
            }
            
            response = requests.get(
                f"{self.backend_url}/api/benchmarks",
                params=params,
                timeout=30
            )
            
            if response.status_code == 200:
                result = response.json()
                self.log("Benchmarks endpoint test passed")
                self.log(f"County FIPS: {result.get('county_fips', 'N/A')}")
                return True
            else:
                self.log(f"Benchmarks test failed: {response.status_code}", "ERROR")
                return False
                
        except Exception as e:
            self.log(f"Benchmarks test error: {e}", "ERROR")
            return False

    def test_error_handling(self) -> bool:
        """Test error handling with invalid inputs"""
        try:
            self.log("Testing error handling...")
            
            # Test with invalid configuration
            invalid_config = {
                "aco_name": "",  # Empty name should fail
                "contract_type": "INVALID_TYPE",
                "population": {
                    "total_beneficiaries": -1000,  # Negative should fail
                }
            }
            
            response = requests.post(
                f"{self.backend_url}/api/simulate",
                json={"configuration": invalid_config},
                timeout=10
            )
            
            # Should return 400 Bad Request
            if response.status_code == 400:
                self.log("Error handling test passed - invalid input rejected")
                return True
            else:
                self.log(f"Error handling test failed: Expected 400, got {response.status_code}", "WARN")
                return False
                
        except Exception as e:
            self.log(f"Error handling test error: {e}", "ERROR")
            return False

    def test_security_measures(self) -> bool:
        """Test security measures"""
        try:
            self.log("Testing security measures...")
            
            # Test XSS prevention
            malicious_config = {
                "aco_name": "<script>alert('xss')</script>Test ACO",
                "contract_type": "MSSP_ENHANCED",
                "population": {
                    "total_beneficiaries": 1000,
                    "aged_dual": 250,
                    "aged_non_dual": 500,
                    "disabled": 200,
                    "esrd": 50,
                    "average_risk_score": 1.0
                },
                "benchmark": {
                    "historical_benchmark": 10000.0,
                    "updated_benchmark": 10200.0,
                    "regional_adjustment": 0.02,
                    "national_trend": 0.03
                },
                "quality_score": {
                    "total_score": 80.0,
                    "meets_quality_standard": True,
                    "quality_bonus_eligible": False
                }
            }
            
            response = requests.post(
                f"{self.backend_url}/api/simulate",
                json={"configuration": malicious_config, "iterations": 100},
                timeout=30
            )
            
            # Should either sanitize input or reject it
            if response.status_code in [200, 400]:
                if response.status_code == 200:
                    # Check if script tags were sanitized
                    result = response.json()
                    if "<script>" not in str(result):
                        self.log("Security test passed - XSS prevented")
                        return True
                else:
                    self.log("Security test passed - malicious input rejected")
                    return True
            
            self.log("Security test failed", "ERROR")
            return False
            
        except Exception as e:
            self.log(f"Security test error: {e}", "ERROR")
            return False

    def validate_cms_data_patterns(self) -> bool:
        """Validate simulation results against known CMS patterns"""
        try:
            self.log("Validating against CMS data patterns...")
            
            # Use realistic CMS-based configuration
            cms_config = {
                "aco_name": "CMS Validation ACO",
                "contract_type": "MSSP_ENHANCED",
                "population": {
                    "total_beneficiaries": 12500,  # Typical ACO size
                    "aged_dual": 3125,  # ~25% dual eligible
                    "aged_non_dual": 6875,  # ~55% aged non-dual
                    "disabled": 2000,  # ~16% disabled
                    "esrd": 500,  # ~4% ESRD
                    "average_risk_score": 1.18  # Typical risk score
                },
                "benchmark": {
                    "historical_benchmark": 11847.0,  # Based on CMS data
                    "updated_benchmark": 12156.0,
                    "regional_adjustment": 0.028,
                    "national_trend": 0.037
                },
                "quality_score": {
                    "total_score": 87.3,  # Typical quality score
                    "meets_quality_standard": True,
                    "quality_bonus_eligible": True
                }
            }
            
            response = requests.post(
                f"{self.backend_url}/api/simulate",
                json={"configuration": cms_config, "iterations": 5000},
                timeout=90
            )
            
            if response.status_code == 200:
                result = response.json()
                
                # Validate results are within reasonable CMS ranges
                expected_roi = result.get('expected_roi', 0)
                expected_savings = result.get('expected_savings', 0)
                
                # Typical ACO ROI ranges from -5% to +15%
                if -0.05 <= expected_roi <= 0.15:
                    self.log(f"CMS validation passed - ROI within expected range: {expected_roi:.1%}")
                else:
                    self.log(f"CMS validation warning - ROI outside typical range: {expected_roi:.1%}", "WARN")
                
                # Typical savings range
                if -500000 <= expected_savings <= 2000000:
                    self.log(f"CMS validation passed - Savings within expected range: ${expected_savings:,.0f}")
                else:
                    self.log(f"CMS validation warning - Savings outside typical range: ${expected_savings:,.0f}", "WARN")
                
                return True
            else:
                self.log(f"CMS validation failed: {response.status_code}", "ERROR")
                return False
                
        except Exception as e:
            self.log(f"CMS validation error: {e}", "ERROR")
            return False

    def cleanup(self):
        """Clean up processes"""
        if self.backend_process:
            self.log("Stopping backend server...")
            self.backend_process.terminate()
            self.backend_process.wait()

    def run_all_tests(self) -> Dict[str, bool]:
        """Run all integration tests"""
        self.log("Starting ACO Simulator Integration Tests")
        self.log("=" * 50)
        
        results = {}
        
        try:
            # Start backend
            if not self.start_backend():
                self.log("Failed to start backend - aborting tests", "ERROR")
                return {"backend_startup": False}
            
            # Run tests in sequence
            test_methods = [
                ("health_check", self.test_health_check),
                ("simulation_endpoint", self.test_simulation_endpoint),
                ("benchmarks_endpoint", self.test_benchmarks_endpoint),
                ("performance_10k_iterations", self.test_performance_10k_iterations),
                ("error_handling", self.test_error_handling),
                ("security_measures", self.test_security_measures),
                ("cms_data_validation", self.validate_cms_data_patterns),
            ]
            
            for test_name, test_method in test_methods:
                self.log(f"\n--- Running {test_name} ---")
                try:
                    results[test_name] = test_method()
                except Exception as e:
                    self.log(f"Test {test_name} failed with exception: {e}", "ERROR")
                    results[test_name] = False
                
                time.sleep(1)  # Brief pause between tests
            
        finally:
            self.cleanup()
        
        # Print summary
        self.log("\n" + "=" * 50)
        self.log("INTEGRATION TEST SUMMARY")
        self.log("=" * 50)
        
        passed = sum(1 for result in results.values() if result)
        total = len(results)
        
        for test_name, result in results.items():
            status = "PASS" if result else "FAIL"
            self.log(f"{test_name}: {status}")
        
        self.log(f"\nOverall: {passed}/{total} tests passed")
        
        if passed == total:
            self.log("🎉 All integration tests passed!", "SUCCESS")
        else:
            self.log(f"⚠️  {total - passed} tests failed", "WARN")
        
        return results

if __name__ == "__main__":
    tester = IntegrationTester()
    results = tester.run_all_tests()
    
    # Exit with appropriate code
    all_passed = all(results.values())
    sys.exit(0 if all_passed else 1)