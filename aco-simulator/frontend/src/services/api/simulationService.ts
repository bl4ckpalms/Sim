import axios from 'axios';
import {
  ACOConfiguration,
  SimulationResults,
  CountyData
} from '../../types/aco';

// API Configuration
const API_BASE_URL = (import.meta as any).env?.VITE_API_BASE_URL || 'http://localhost:8000/api';
const REQUEST_TIMEOUT = 30000; // 30 seconds

// Custom error class for API errors
export class SimulationServiceError extends Error {
  constructor(
    message: string,
    public statusCode?: number,
    public response?: any,
    public request?: any
  ) {
    super(message);
    this.name = 'SimulationServiceError';
  }
}

// API Response types for better type safety
interface ApiResponse<T> {
  data: T;
  message?: string;
  status: 'success' | 'error';
}

interface HealthCheckResponse {
  status: string;
  timestamp: string;
  version?: string;
}

class SimulationServiceClass {
  private api = axios.create({
    baseURL: API_BASE_URL,
    timeout: REQUEST_TIMEOUT,
    headers: {
      'Content-Type': 'application/json',
      'Accept': 'application/json',
    },
  });

  /**
   * Run a new Monte Carlo simulation
   */
  async runSimulation(
    configuration: ACOConfiguration,
    iterations: number = 10000
  ): Promise<SimulationResults> {
    // Transform frontend configuration to backend ACOSimulationRequest format
    const request = {
      aco_name: configuration.aco_name,
      contract_type: configuration.contract_type,
      assignment_type: 'retrospective', // Default assignment type
      simulation_years: 1,
      monte_carlo_iterations: iterations,
      population: configuration.population,
      benchmark: configuration.benchmark,
      quality_score: configuration.quality_score,
      minimum_savings_rate: 0.02,
      maximum_sharing_rate: 0.50,
    };

    try {
      const response = await this.api.post<SimulationResults>('/simulate', request);
      return response.data;
    } catch (error: any) {
      throw new SimulationServiceError(
        error.response?.data?.message || error.message || 'Failed to run simulation',
        error.response?.status,
        error.response?.data
      );
    }
  }

  /**
   * Get simulation results by ID
   */
  async getSimulationResults(id: string): Promise<SimulationResults> {
    if (!id || typeof id !== 'string') {
      throw new SimulationServiceError('Invalid simulation ID provided');
    }

    try {
      const response = await this.api.get<ApiResponse<SimulationResults>>(`/results/${encodeURIComponent(id)}`);
      return response.data.data;
    } catch (error: any) {
      throw new SimulationServiceError(
        error.response?.data?.message || error.message || 'Failed to get simulation results',
        error.response?.status,
        error.response?.data
      );
    }
  }

  /**
   * List all simulations with optional filtering
   */
  async listSimulations(limit: number = 50, offset: number = 0): Promise<SimulationResults[]> {
    if (limit < 1 || limit > 100) {
      throw new SimulationServiceError('Limit must be between 1 and 100');
    }

    try {
      const response = await this.api.get<ApiResponse<SimulationResults[]>>(`/results?limit=${limit}&offset=${offset}`);
      return response.data.data;
    } catch (error: any) {
      throw new SimulationServiceError(
        error.response?.data?.message || error.message || 'Failed to list simulations',
        error.response?.status,
        error.response?.data
      );
    }
  }

  /**
   * Get benchmark data for comparison
   */
  async getBenchmarks(): Promise<any> {
    try {
      const response = await this.api.get<ApiResponse<any>>('/benchmarks');
      return response.data.data;
    } catch (error: any) {
      throw new SimulationServiceError(
        error.response?.data?.message || error.message || 'Failed to get benchmarks',
        error.response?.status,
        error.response?.data
      );
    }
  }

  /**
   * Upload CMS data file
   */
  async uploadCMSData(file: File): Promise<any> {
    if (!file) {
      throw new SimulationServiceError('No file provided');
    }

    if (!file.type.includes('csv') && !file.name.endsWith('.csv')) {
      throw new SimulationServiceError('Please upload a CSV file');
    }

    if (file.size > 10 * 1024 * 1024) { // 10MB limit
      throw new SimulationServiceError('File size must be less than 10MB');
    }

    const formData = new FormData();
    formData.append('file', file);

    try {
      const response = await this.api.post<ApiResponse<any>>('/upload', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      return response.data.data;
    } catch (error: any) {
      throw new SimulationServiceError(
        error.response?.data?.message || error.message || 'Failed to upload file',
        error.response?.status,
        error.response?.data
      );
    }
  }

  /**
   * Get county data by FIPS code
   */
  async getCountyData(fips: string): Promise<CountyData> {
    if (!fips || !/^\d{5}$/.test(fips)) {
      throw new SimulationServiceError('Invalid FIPS code format. Must be 5 digits.');
    }

    try {
      const response = await this.api.get<ApiResponse<CountyData>>(`/county/${encodeURIComponent(fips)}`);
      return response.data.data;
    } catch (error: any) {
      throw new SimulationServiceError(
        error.response?.data?.message || error.message || 'Failed to get county data',
        error.response?.status,
        error.response?.data
      );
    }
  }

  /**
   * Health check for the API
   */
  async healthCheck(): Promise<HealthCheckResponse> {
    try {
      const response = await this.api.get<HealthCheckResponse>('/health');
      return response.data;
    } catch (error: any) {
      throw new SimulationServiceError(
        error.response?.data?.message || error.message || 'Health check failed',
        error.response?.status,
        error.response?.data
      );
    }
  }
}

// Export singleton instance
export const simulationService = new SimulationServiceClass();