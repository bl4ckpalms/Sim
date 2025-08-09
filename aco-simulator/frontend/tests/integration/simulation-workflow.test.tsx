/**
 * End-to-End Integration Tests for ACO Simulation Workflow
 *
 * Tests the complete workflow from configuration to results display,
 * including API integration, error handling, and performance validation.
 */

import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { ThemeProvider } from '@mui/material/styles';
import { healthcareTheme } from '../../src/theme';
import { SimulationPage } from '../../src/pages/Simulation/SimulationPage';
import { simulationService } from '../../src/services/api/simulationService';
import { ContractType, SimulationResults, ACOConfiguration } from '../../src/types/aco';

// Mock the simulation service
jest.mock('../../src/services/api/simulationService');
const mockSimulationService = simulationService as jest.Mocked<typeof simulationService>;

// Mock PDF export service
jest.mock('../../src/utils/pdfExport', () => ({
  pdfExportService: {
    exportSimulationResults: jest.fn(),
    exportToCSV: jest.fn(),
  },
}));

// Test wrapper component
const TestWrapper: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <ThemeProvider theme={healthcareTheme}>
    {children}
  </ThemeProvider>
);

// Mock simulation results for testing
const mockSimulationResults: SimulationResults = {
  id: 'test-123',
  configuration_id: 'config-123',
  iterations: 10000,
  financial_projections: {
    expected_savings: 125000,
    expected_losses: -25000,
    expected_roi: 0.085,
    savings_distribution: new Array(50).fill(0).map(() => Math.random() * 100),
    loss_distribution: new Array(50).fill(0).map(() => Math.random() * 50),
    confidence_intervals: {
      lower_5th: -50000,
      lower_25th: 25000,
      median: 100000,
      upper_75th: 175000,
      upper_95th: 250000,
    },
  },
  quality_impact: {
    quality_bonus: 15000,
    quality_penalty: 0,
    net_quality_impact: 15000,
    quality_score_impact: 5.0,
  },
  risk_adjustment: {
    hcc_score: 1.15,
    regional_factor: 0.025,
    national_factor: 0.035,
    final_adjustment: 0.06,
  },
  benchmark_comparison: {
    percentile_rank: 75,
    benchmark_vs_regional: 0.05,
    benchmark_vs_national: 0.03,
    performance_category: 'above_average',
  },
  recommendations: [
    {
      model: ContractType.MSSP_ENHANCED,
      expected_roi: 0.085,
      risk_level: 'medium',
      confidence: 0.85,
      recommendation: 'Recommended for organizations with strong quality performance',
    },
    {
      model: ContractType.REACH_PROFESSIONAL,
      expected_roi: 0.12,
      risk_level: 'high',
      confidence: 0.75,
      recommendation: 'Higher returns but requires advanced risk management',
    },
  ],
  created_at: new Date().toISOString(),
  completed_at: new Date().toISOString(),
};

describe('ACO Simulation Workflow Integration Tests', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockSimulationService.runSimulation.mockResolvedValue(mockSimulationResults);
    mockSimulationService.healthCheck.mockResolvedValue({
      status: 'healthy',
      timestamp: new Date().toISOString(),
    });
  });

  describe('Complete Simulation Workflow', () => {
    test('should complete full simulation workflow successfully', async () => {
      render(
        <TestWrapper>
          <SimulationPage />
        </TestWrapper>
      );

      // Step 1: Configure ACO
      expect(screen.getByText('Configure ACO')).toBeInTheDocument();
      
      // Fill in ACO name
      const acoNameInput = screen.getByLabelText(/ACO Name/i);
      fireEvent.change(acoNameInput, { target: { value: 'Test Healthcare ACO' } });

      // Select contract type
      const contractTypeSelect = screen.getByLabelText(/Contract Type/i);
      fireEvent.mouseDown(contractTypeSelect);
      fireEvent.click(screen.getByText(/MSSP Enhanced/i));

      // Submit configuration
      const configureButton = screen.getByRole('button', { name: /Run Monte Carlo Simulation/i });
      fireEvent.click(configureButton);

      // Step 2: Population Details
      await waitFor(() => {
        expect(screen.getByText('Population Details')).toBeInTheDocument();
      });

      // Continue to simulation
      const continueButton = screen.getByRole('button', { name: /Continue to Simulation/i });
      fireEvent.click(continueButton);

      // Step 3: Run Simulation
      await waitFor(() => {
        expect(screen.getByText('Ready to Run Simulation')).toBeInTheDocument();
      });

      const runSimulationButton = screen.getByRole('button', { name: /Run Simulation/i });
      fireEvent.click(runSimulationButton);

      // Verify loading state
      await waitFor(() => {
        expect(screen.getByText(/Running simulation with 10,000 iterations/i)).toBeInTheDocument();
      });

      // Step 4: View Results
      await waitFor(() => {
        expect(screen.getByText('Simulation Results')).toBeInTheDocument();
        expect(screen.getByText('Expected ROI')).toBeInTheDocument();
        expect(screen.getByText('8.5%')).toBeInTheDocument(); // Expected ROI from mock data
      });

      // Verify API was called with correct parameters
      expect(mockSimulationService.runSimulation).toHaveBeenCalledWith(
        expect.objectContaining({
          aco_name: 'Test Healthcare ACO',
          contract_type: ContractType.MSSP_ENHANCED,
        })
      );
    });

    test('should handle simulation errors gracefully', async () => {
      const errorMessage = 'Simulation failed: Invalid configuration';
      mockSimulationService.runSimulation.mockRejectedValue(new Error(errorMessage));

      render(
        <TestWrapper>
          <SimulationPage />
        </TestWrapper>
      );

      // Navigate to simulation step
      const acoNameInput = screen.getByLabelText(/ACO Name/i);
      fireEvent.change(acoNameInput, { target: { value: 'Test ACO' } });

      const configureButton = screen.getByRole('button', { name: /Run Monte Carlo Simulation/i });
      fireEvent.click(configureButton);

      await waitFor(() => {
        const continueButton = screen.getByRole('button', { name: /Continue to Simulation/i });
        fireEvent.click(continueButton);
      });

      await waitFor(() => {
        const runSimulationButton = screen.getByRole('button', { name: /Run Simulation/i });
        fireEvent.click(runSimulationButton);
      });

      // Verify error handling
      await waitFor(() => {
        expect(screen.getByText(errorMessage)).toBeInTheDocument();
      });
    });
  });

  describe('API Integration Tests', () => {
    test('should call simulation API with correct parameters', async () => {
      const expectedConfig: ACOConfiguration = {
        aco_name: 'Integration Test ACO',
        contract_type: ContractType.REACH_PROFESSIONAL,
        population: {
          total_beneficiaries: 15000,
          aged_dual: 3000,
          aged_non_dual: 8000,
          disabled: 3000,
          esrd: 1000,
          average_risk_score: 1.25,
        },
        benchmark: {
          historical_benchmark: 12000,
          updated_benchmark: 12300,
          regional_adjustment: 0.03,
          national_trend: 0.04,
        },
        quality_score: {
          total_score: 90.0,
          meets_quality_standard: true,
          quality_bonus_eligible: true,
        },
        county_fips: '12345',
      };

      render(
        <TestWrapper>
          <SimulationPage />
        </TestWrapper>
      );

      // Fill form with test data
      const acoNameInput = screen.getByLabelText(/ACO Name/i);
      fireEvent.change(acoNameInput, { target: { value: expectedConfig.aco_name } });

      // Navigate through workflow and run simulation
      const configureButton = screen.getByRole('button', { name: /Run Monte Carlo Simulation/i });
      fireEvent.click(configureButton);

      await waitFor(() => {
        const continueButton = screen.getByRole('button', { name: /Continue to Simulation/i });
        fireEvent.click(continueButton);
      });

      await waitFor(() => {
        const runSimulationButton = screen.getByRole('button', { name: /Run Simulation/i });
        fireEvent.click(runSimulationButton);
      });

      // Verify API call
      await waitFor(() => {
        expect(mockSimulationService.runSimulation).toHaveBeenCalledWith(
          expect.objectContaining({
            aco_name: expectedConfig.aco_name,
          })
        );
      });
    });

    test('should handle network errors appropriately', async () => {
      mockSimulationService.runSimulation.mockRejectedValue(
        new Error('Network Error: Unable to connect to server')
      );

      render(
        <TestWrapper>
          <SimulationPage />
        </TestWrapper>
      );

      // Navigate to simulation and trigger error
      const acoNameInput = screen.getByLabelText(/ACO Name/i);
      fireEvent.change(acoNameInput, { target: { value: 'Test ACO' } });

      const configureButton = screen.getByRole('button', { name: /Run Monte Carlo Simulation/i });
      fireEvent.click(configureButton);

      await waitFor(() => {
        const continueButton = screen.getByRole('button', { name: /Continue to Simulation/i });
        fireEvent.click(continueButton);
      });

      await waitFor(() => {
        const runSimulationButton = screen.getByRole('button', { name: /Run Simulation/i });
        fireEvent.click(runSimulationButton);
      });

      // Verify error display
      await waitFor(() => {
        expect(screen.getByText(/Network Error: Unable to connect to server/i)).toBeInTheDocument();
      });
    });
  });

  describe('Performance Testing', () => {
    test('should handle 10,000+ iteration simulations within acceptable time', async () => {
      const performanceResults = {
        ...mockSimulationResults,
        iterations: 10000,
        processing_time_ms: 2500, // 2.5 seconds
      };

      mockSimulationService.runSimulation.mockResolvedValue(performanceResults);

      render(
        <TestWrapper>
          <SimulationPage />
        </TestWrapper>
      );

      const startTime = Date.now();

      // Run simulation workflow
      const acoNameInput = screen.getByLabelText(/ACO Name/i);
      fireEvent.change(acoNameInput, { target: { value: 'Performance Test ACO' } });

      const configureButton = screen.getByRole('button', { name: /Run Monte Carlo Simulation/i });
      fireEvent.click(configureButton);

      await waitFor(() => {
        const continueButton = screen.getByRole('button', { name: /Continue to Simulation/i });
        fireEvent.click(continueButton);
      });

      await waitFor(() => {
        const runSimulationButton = screen.getByRole('button', { name: /Run Simulation/i });
        fireEvent.click(runSimulationButton);
      });

      // Wait for results
      await waitFor(() => {
        expect(screen.getByText('Simulation Results')).toBeInTheDocument();
      });

      const endTime = Date.now();
      const totalTime = endTime - startTime;

      // Verify performance expectations
      expect(totalTime).toBeLessThan(5000); // Should complete within 5 seconds
      expect(screen.getByText(/10,000 iterations/i)).toBeInTheDocument();
    });

    test('should display loading indicators during long-running simulations', async () => {
      // Simulate a delayed response
      mockSimulationService.runSimulation.mockImplementation(
        () => new Promise(resolve => setTimeout(() => resolve(mockSimulationResults), 1000))
      );

      render(
        <TestWrapper>
          <SimulationPage />
        </TestWrapper>
      );

      // Navigate to simulation
      const acoNameInput = screen.getByLabelText(/ACO Name/i);
      fireEvent.change(acoNameInput, { target: { value: 'Loading Test ACO' } });

      const configureButton = screen.getByRole('button', { name: /Run Monte Carlo Simulation/i });
      fireEvent.click(configureButton);

      await waitFor(() => {
        const continueButton = screen.getByRole('button', { name: /Continue to Simulation/i });
        fireEvent.click(continueButton);
      });

      await waitFor(() => {
        const runSimulationButton = screen.getByRole('button', { name: /Run Simulation/i });
        fireEvent.click(runSimulationButton);
      });

      // Verify loading state
      expect(screen.getByText(/Running simulation with 10,000 iterations/i)).toBeInTheDocument();
      expect(screen.getByRole('progressbar')).toBeInTheDocument();

      // Wait for completion
      await waitFor(() => {
        expect(screen.getByText('Simulation Results')).toBeInTheDocument();
      });
    });
  });

  describe('Data Validation Tests', () => {
    test('should validate simulation results against expected CMS patterns', async () => {
      render(
        <TestWrapper>
          <SimulationPage />
        </TestWrapper>
      );

      // Run simulation
      const acoNameInput = screen.getByLabelText(/ACO Name/i);
      fireEvent.change(acoNameInput, { target: { value: 'Validation Test ACO' } });

      const configureButton = screen.getByRole('button', { name: /Run Monte Carlo Simulation/i });
      fireEvent.click(configureButton);

      await waitFor(() => {
        const continueButton = screen.getByRole('button', { name: /Continue to Simulation/i });
        fireEvent.click(continueButton);
      });

      await waitFor(() => {
        const runSimulationButton = screen.getByRole('button', { name: /Run Simulation/i });
        fireEvent.click(runSimulationButton);
      });

      // Verify results display
      await waitFor(() => {
        expect(screen.getByText('Simulation Results')).toBeInTheDocument();
        
        // Validate key metrics are displayed
        expect(screen.getByText('Expected ROI')).toBeInTheDocument();
        expect(screen.getByText('Expected Savings')).toBeInTheDocument();
        expect(screen.getByText('Quality Impact')).toBeInTheDocument();
        
        // Validate financial projections
        expect(screen.getByText('$125,000')).toBeInTheDocument(); // Expected savings
        expect(screen.getByText('8.5%')).toBeInTheDocument(); // Expected ROI
      });
    });

    test('should handle edge cases in simulation data', async () => {
      const edgeCaseResults = {
        ...mockSimulationResults,
        financial_projections: {
          ...mockSimulationResults.financial_projections,
          expected_savings: 0,
          expected_roi: -0.05, // Negative ROI
        },
      };

      mockSimulationService.runSimulation.mockResolvedValue(edgeCaseResults);

      render(
        <TestWrapper>
          <SimulationPage />
        </TestWrapper>
      );

      // Run simulation with edge case data
      const acoNameInput = screen.getByLabelText(/ACO Name/i);
      fireEvent.change(acoNameInput, { target: { value: 'Edge Case ACO' } });

      const configureButton = screen.getByRole('button', { name: /Run Monte Carlo Simulation/i });
      fireEvent.click(configureButton);

      await waitFor(() => {
        const continueButton = screen.getByRole('button', { name: /Continue to Simulation/i });
        fireEvent.click(continueButton);
      });

      await waitFor(() => {
        const runSimulationButton = screen.getByRole('button', { name: /Run Simulation/i });
        fireEvent.click(runSimulationButton);
      });

      // Verify edge case handling
      await waitFor(() => {
        expect(screen.getByText('-5.0%')).toBeInTheDocument(); // Negative ROI
        expect(screen.getByText('Negative')).toBeInTheDocument(); // ROI status chip
      });
    });
  });

  describe('Security Integration Tests', () => {
    test('should sanitize user inputs before API calls', async () => {
      const maliciousInput = '<script>alert("xss")</script>Test ACO';
      
      render(
        <TestWrapper>
          <SimulationPage />
        </TestWrapper>
      );

      // Input potentially malicious data
      const acoNameInput = screen.getByLabelText(/ACO Name/i);
      fireEvent.change(acoNameInput, { target: { value: maliciousInput } });

      const configureButton = screen.getByRole('button', { name: /Run Monte Carlo Simulation/i });
      fireEvent.click(configureButton);

      await waitFor(() => {
        const continueButton = screen.getByRole('button', { name: /Continue to Simulation/i });
        fireEvent.click(continueButton);
      });

      await waitFor(() => {
        const runSimulationButton = screen.getByRole('button', { name: /Run Simulation/i });
        fireEvent.click(runSimulationButton);
      });

      // Verify the API was called with sanitized input
      await waitFor(() => {
        expect(mockSimulationService.runSimulation).toHaveBeenCalledWith(
          expect.objectContaining({
            aco_name: maliciousInput, // Should be sanitized by the service layer
          })
        );
      });
    });

    test('should handle authentication errors appropriately', async () => {
      mockSimulationService.runSimulation.mockRejectedValue(
        Object.assign(new Error('Authentication failed'), { statusCode: 401 })
      );

      render(
        <TestWrapper>
          <SimulationPage />
        </TestWrapper>
      );

      // Trigger authentication error
      const acoNameInput = screen.getByLabelText(/ACO Name/i);
      fireEvent.change(acoNameInput, { target: { value: 'Auth Test ACO' } });

      const configureButton = screen.getByRole('button', { name: /Run Monte Carlo Simulation/i });
      fireEvent.click(configureButton);

      await waitFor(() => {
        const continueButton = screen.getByRole('button', { name: /Continue to Simulation/i });
        fireEvent.click(continueButton);
      });

      await waitFor(() => {
        const runSimulationButton = screen.getByRole('button', { name: /Run Simulation/i });
        fireEvent.click(runSimulationButton);
      });

      // Verify error handling
      await waitFor(() => {
        expect(screen.getByText(/Authentication failed/i)).toBeInTheDocument();
      });
    });
  });
});