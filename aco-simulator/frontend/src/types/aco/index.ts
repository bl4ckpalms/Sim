/**
 * ACO (Accountable Care Organization) Type Definitions
 * Based on CMS models for MSSP and ACO REACH programs
 */

export enum ContractType {
  MSSP_BASIC_E = 'mssp_basic_e',
  MSSP_ENHANCED = 'mssp_enhanced',
  REACH_PROFESSIONAL = 'aco_reach_professional',
  REACH_GLOBAL = 'aco_reach_global',
}

export enum BeneficiaryCategory {
  AGED_DUAL = 'aged_dual',
  AGED_NON_DUAL = 'aged_non_dual',
  DISABLED = 'disabled',
  ESRD = 'esrd',
}

export interface PatientPopulation {
  total_beneficiaries: number;
  aged_dual: number;
  aged_non_dual: number;
  disabled: number;
  esrd: number;
  average_risk_score: number;
}

export interface BenchmarkData {
  historical_benchmark: number;
  updated_benchmark: number;
  regional_adjustment: number;
  national_trend: number;
}

export interface QualityScore {
  total_score: number;
  meets_quality_standard: boolean;
  quality_bonus_eligible: boolean;
}

export interface ACOConfiguration {
  id?: string;
  aco_name: string;
  contract_type: ContractType;
  population: PatientPopulation;
  benchmark: BenchmarkData;
  quality_score: QualityScore;
  county_fips?: string;
  created_at?: string;
  updated_at?: string;
}

export interface SimulationRequest {
  configuration: ACOConfiguration;
  iterations?: number;
  seed?: number;
}

export interface SimulationResults {
  aco_name: string;
  contract_type: ContractType;
  simulation_parameters: {
    iterations: number;
    confidence_level: number;
    simulation_years: number;
  };
  summary_statistics: {
    shared_savings: StatisticalSummary;
    shared_losses: StatisticalSummary;
    per_capita_expenditures: StatisticalSummary;
    probability_of_savings: number;
    expected_shared_savings: number;
    expected_shared_losses: number;
  };
  risk_metrics: {
    value_at_risk_95: {
      savings: number;
      losses: number;
    };
    conditional_value_at_risk_95: {
      savings: number;
      losses: number;
    };
    maximum_potential_loss: number;
    maximum_potential_savings: number;
  };
  detailed_results: Array<{
    iteration: number;
    expenditures: any;
    quality_adjusted_metrics: any;
    financial_outcome: any;
    random_variables: any;
  }>;
  timestamp: string;
  processing_time_ms?: number;
}

export interface StatisticalSummary {
  mean: number;
  median: number;
  std: number;
  p5: number;
  p25: number;
  p75: number;
  p95: number;
}

export interface FinancialProjections {
  expected_savings: number;
  expected_losses: number;
  savings_distribution: number[];
  loss_distribution: number[];
  confidence_intervals: ConfidenceIntervals;
  expected_roi: number;
}

export interface QualityImpact {
  quality_bonus: number;
  quality_penalty: number;
  net_quality_impact: number;
  quality_score_impact: number;
}

export interface RiskAdjustmentFactors {
  hcc_score: number;
  regional_factor: number;
  national_factor: number;
  final_adjustment: number;
}

export interface BenchmarkComparison {
  percentile_rank: number;
  benchmark_vs_regional: number;
  benchmark_vs_national: number;
  performance_category: 'top' | 'above_average' | 'average' | 'below_average' | 'bottom';
}

export interface ConfidenceIntervals {
  lower_5th: number;
  lower_25th: number;
  median: number;
  upper_75th: number;
  upper_95th: number;
}

export interface ModelRecommendation {
  model: ContractType;
  expected_roi: number;
  risk_level: 'low' | 'medium' | 'high';
  recommendation: string;
  confidence: number;
}

export interface ChartData {
  labels: string[];
  datasets: {
    label: string;
    data: number[];
    backgroundColor?: string;
    borderColor?: string;
    fill?: boolean;
  }[];
}

export interface PopulationBreakdown {
  category: string;
  count: number;
  percentage: number;
  risk_score: number;
}

export interface CountyData {
  fips: string;
  name: string;
  state: string;
  expenditure_per_beneficiary: number;
  population: number;
}