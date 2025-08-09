/**
 * ACO (Accountable Care Organization) Type Definitions
 * Based on CMS models for MSSP and ACO REACH programs
 */

export enum ContractType {
  MSSP_BASIC_E = 'MSSP_BASIC_E',
  MSSP_ENHANCED = 'MSSP_ENHANCED',
  REACH_PROFESSIONAL = 'REACH_PROFESSIONAL',
  REACH_GLOBAL = 'REACH_GLOBAL',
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
  id: string;
  configuration_id: string;
  iterations: number;
  financial_projections: FinancialProjections;
  quality_impact: QualityImpact;
  risk_adjustment: RiskAdjustmentFactors;
  benchmark_comparison: BenchmarkComparison;
  recommendations: ModelRecommendation[];
  created_at: string;
  completed_at: string;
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