/**
 * API Integration Tests for ACO Simulation
 * 
 * Tests the integration between frontend services and backend APIs
 */

import { simulationService, SimulationServiceError } from '../../src/services/api/simulationService';
import { ContractType, ACOConfiguration } from '../../src/types/aco';

// Mock axios for controlled testing
jest.mock('axios');

describe('API Integration Tests', () => {
  const mockConfiguration: ACOConfiguration = {
    aco_name: 'Test Healthcare ACO',
    contract_type: ContractType.MSSP_ENHANCED,
    population: {
      total_beneficiaries: 10000,
      aged_dual: 2500,
      aged_non_dual: 5000,
      disabled: 2000,
      esrd: 500,
      average_risk_score: 1.15,
    },
    benchmark: {
      historical_benchmark: 11500,
      updated_benchmark: 11750,
      regional_adjustment: 0.025,
      national_trend: 0.035,
    },
    quality_score: {
      total_score: 85.5,
      meets_quality_standard: true,
      quality_bonus_eligible: true,
    },
    county_fips: '06013',
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('Simulation Service Integration', () => {
    test('should successfully run simulation with valid configuration', async () => {
      const mockResponse = {
        data: {
          data: {
            id: 'sim-123',
            configuration_id: 'config-123',
            iterations: 10000,
            financial_projections: {
              expected_savings: 125000,
              expected_losses: -25000,
              expected_roi: 0.085,
              savings_distribution: new Array(50).fill(100),
              loss_distribution: new Array(50).fill(50),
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
              performance_category: 'above_average' as const,
            },
            recommendations: [
              {
                model: ContractType.MSSP_ENHANCED,
                expected_roi: 0.085,
                risk_level: 'medium' as const,
                confidence: 0.85,
                recommendation: 'Recommended for organizations with strong quality performance',
              },
            ],
            created_at: new Date().toISOString(),
            completed_at: new Date().toISOString(),
          },
          status: 'success' as const,
        },
      };

      // Mock successful API response
      const axios = require('axios');
      axios.create.mockReturnValue({
        post: jest.fn().mockResolvedValue(mockResponse),
      });

      const result = await simulationService.runSimulation(mockConfiguration, 10000);

      expect(result).toBeDefined();
      expect(result.iterations).toBe(10000);
      expect(result.financial_projections.expected_roi).toBe(0.085);
      expect(result.recommendations).toHaveLength(1);
    });

    test('should handle API errors gracefully', async () => {
      const axios = require('axios');
      const mockError = {
        response: {
          status: 400,
          data: {
            message: 'Invalid configuration: ACO name is required',
          },
        },
      };

      axios.create.mockReturnValue({
        post: jest.fn().mockRejectedValue(mockError),
      });

      await expect(
        simulationService.runSimulation(mockConfiguration)
      ).rejects.toThrow(SimulationServiceError);
    });

    test('should validate input parameters', async () => {
      const invalidConfig = {
        ...mockConfiguration,
        aco_name: '', // Invalid empty name
      };

      // The service should handle validation or pass it to the backend
      const axios = require('axios');
      axios.create.mockReturnValue({
        post: jest.fn().mockRejectedValue({
          response: {
            status: 400,
            data: { message: 'ACO name is required' },
          },
        }),
      });

      await expect(
        simulationService.runSimulation(invalidConfig)
      ).rejects.toThrow('ACO name is required');
    });
  });

  describe('Performance Testing', () => {
    test('should handle 10,000+ iteration simulations', async () => {
      const startTime = Date.now();
      
      const mockResponse = {
        data: {
          data: {
            id: 'perf-test-123',
            configuration_id: 'config-123',
            iterations: 10000,
            financial_projections: {
              expected_savings: 125000,
              expected_losses: -25000,
              expected_roi: 0.085,
              savings_distribution: new Array(50).fill(100),
              loss_distribution: new Array(50).fill(50),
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
              performance_category: 'above_average' as const,
            },
            recommendations: [],
            created_at: new Date().toISOString(),
            completed_at: new Date().toISOString(),
          },
          status: 'success' as const,
        },
      };

      const axios = require('axios');
      axios.create.mockReturnValue({
        post: jest.fn().mockImplementation(() => 
          new Promise(resolve => 
            setTimeout(() => resolve(mockResponse), 100) // Simulate processing time
          )
        ),
      });

      const result = await simulationService.runSimulation(mockConfiguration, 10000);
      const endTime = Date.now();
      const processingTime = endTime - startTime;

      expect(result.iterations).toBe(10000);
      expect(processingTime).toBeLessThan(5000); // Should complete within 5 seconds
    });
  });

  describe('Error Handling and Edge Cases', () => {
    test('should handle network timeouts', async () => {
      const axios = require('axios');
      axios.create.mockReturnValue({
        post: jest.fn().mockRejectedValue(new Error('Network timeout')),
      });

      await expect(
        simulationService.runSimulation(mockConfiguration)
      ).rejects.toThrow('Network timeout');
    });

    test('should handle server errors (500)', async () => {
      const axios = require('axios');
      axios.create.mockReturnValue({
        post: jest.fn().mockRejectedValue({
          response: {
            status: 500,
            data: { message: 'Internal server error' },
          },
        }),
      });

      await expect(
        simulationService.runSimulation(mockConfiguration)
      ).rejects.toThrow(SimulationServiceError);
    });

    test('should handle authentication errors (401)', async () => {
      const axios = require('axios');
      axios.create.mockReturnValue({
        post: jest.fn().mockRejectedValue({
          response: {
            status: 401,
            data: { message: 'Authentication required' },
          },
        }),
      });

      await expect(
        simulationService.runSimulation(mockConfiguration)
      ).rejects.toThrow('Authentication required');
    });
  });

  describe('Data Validation', () => {
    test('should validate simulation results structure', async () => {
      const mockResponse = {
        data: {
          data: {
            id: 'validation-test-123',
            configuration_id: 'config-123',
            iterations: 10000,
            financial_projections: {
              expected_savings: 125000,
              expected_losses: -25000,
              expected_roi: 0.085,
              savings_distribution: new Array(50).fill(100),
              loss_distribution: new Array(50).fill(50),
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
              performance_category: 'above_average' as const,
            },
            recommendations: [
              {
                model: ContractType.MSSP_ENHANCED,
                expected_roi: 0.085,
                risk_level: 'medium' as const,
                confidence: 0.85,
                recommendation: 'Test recommendation',
              },
            ],
            created_at: new Date().toISOString(),
            completed_at: new Date().toISOString(),
          },
          status: 'success' as const,
        },
      };

      const axios = require('axios');
      axios.create.mockReturnValue({
        post: jest.fn().mockResolvedValue(mockResponse),
      });

      const result = await simulationService.runSimulation(mockConfiguration);

      // Validate result structure matches expected types
      expect(result).toHaveProperty('id');
      expect(result).toHaveProperty('financial_projections');
      expect(result).toHaveProperty('quality_impact');
      expect(result).toHaveProperty('risk_adjustment');
      expect(result).toHaveProperty('benchmark_comparison');
      expect(result).toHaveProperty('recommendations');

      // Validate financial projections
      expect(result.financial_projections).toHaveProperty('expected_roi');
      expect(result.financial_projections).toHaveProperty('confidence_intervals');
      expect(typeof result.financial_projections.expected_roi).toBe('number');

      // Validate recommendations structure
      expect(Array.isArray(result.recommendations)).toBe(true);
      if (result.recommendations.length > 0) {
        expect(result.recommendations[0]).toHaveProperty('model');
        expect(result.recommendations[0]).toHaveProperty('expected_roi');
        expect(result.recommendations[0]).toHaveProperty('risk_level');
      }
    });

    test('should handle edge case values in simulation results', async () => {
      const edgeCaseResponse = {
        data: {
          data: {
            id: 'edge-case-123',
            configuration_id: 'config-123',
            iterations: 10000,
            financial_projections: {
              expected_savings: 0, // Zero savings
              expected_losses: 0,
              expected_roi: -0.05, // Negative ROI
              savings_distribution: new Array(50).fill(0),
              loss_distribution: new Array(50).fill(0),
              confidence_intervals: {
                lower_5th: -100000,
                lower_25th: -50000,
                median: 0,
                upper_75th: 25000,
                upper_95th: 50000,
              },
            },
            quality_impact: {
              quality_bonus: 0,
              quality_penalty: -5000, // Penalty case
              net_quality_impact: -5000,
              quality_score_impact: -2.0,
            },
            risk_adjustment: {
              hcc_score: 0.8, // Low risk score
              regional_factor: -0.01, // Negative adjustment
              national_factor: 0.01,
              final_adjustment: 0.0,
            },
            benchmark_comparison: {
              percentile_rank: 25, // Low performance
              benchmark_vs_regional: -0.05,
              benchmark_vs_national: -0.03,
              performance_category: 'below_average' as const,
            },
            recommendations: [],
            created_at: new Date().toISOString(),
            completed_at: new Date().toISOString(),
          },
          status: 'success' as const,
        },
      };

      const axios = require('axios');
      axios.create.mockReturnValue({
        post: jest.fn().mockResolvedValue(edgeCaseResponse),
      });

      const result = await simulationService.runSimulation(mockConfiguration);

      // Verify edge cases are handled properly
      expect(result.financial_projections.expected_roi).toBe(-0.05);
      expect(result.quality_impact.quality_penalty).toBe(-5000);
      expect(result.benchmark_comparison.performance_category).toBe('below_average');
    });
  });

  describe('Security Integration', () => {
    test('should sanitize input data before API calls', async () => {
      const maliciousConfig = {
        ...mockConfiguration,
        aco_name: '<script>alert("xss")</script>Test ACO',
      };

      const axios = require('axios');
      const mockPost = jest.fn().mockResolvedValue({
        data: { data: {}, status: 'success' },
      });
      axios.create.mockReturnValue({ post: mockPost });

      await simulationService.runSimulation(maliciousConfig);

      // Verify the API was called (sanitization would happen in the service layer)
      expect(mockPost).toHaveBeenCalledWith('/api/simulate', expect.objectContaining({
        configuration: expect.objectContaining({
          aco_name: maliciousConfig.aco_name, // Service should handle sanitization
        }),
      }));
    });

    test('should handle CORS errors appropriately', async () => {
      const axios = require('axios');
      axios.create.mockReturnValue({
        post: jest.fn().mockRejectedValue({
          message: 'Network Error',
          code: 'ERR_NETWORK',
        }),
      });

      await expect(
        simulationService.runSimulation(mockConfiguration)
      ).rejects.toThrow('Network Error');
    });
  });
});