// ACO Simulation Engine
// Implements MSSP and ACO REACH financial and quality calculations

import {
  ACOConfig,
  MSSPConfig,
  ACOREACHConfig,
  SimulationResults,
  SimulationParameters,
  BeneficiaryPopulation,
  FinancialMetrics,
  QualityMetrics,
  UtilizationMetrics,
  ModelComparison
} from '@/types/aco';

export class ACOSimulationEngine {
  private nationalBenchmarks = {
    financial: {
      perCapitaBenchmark: 11500,
      savingsRate: 0.02,
      qualityScore: 75,
      sharedSavingsRate: 0.5
    },
    quality: {
      healthEquityAdjustedScore: 75,
      cahpsAverage: 70,
      clinicalMeasuresAverage: 75
    },
    utilization: {
      inpatientAdmissions: 285,
      edVisits: 425,
      readmissions: 15.3,
      primaryCareVisits: 3200
    }
  };

  /**
   * Run complete ACO simulation based on configuration
   */
  async runSimulation(
    config: ACOConfig,
    parameters: SimulationParameters
  ): Promise<SimulationResults> {
    // Generate realistic beneficiary population
    const beneficiaryPopulation = this.generateBeneficiaryPopulation(config);
    
    // Calculate utilization metrics
    const utilizationMetrics = this.calculateUtilizationMetrics(
      config,
      beneficiaryPopulation,
      parameters
    );
    
    // Calculate quality metrics
    const qualityMetrics = this.calculateQualityMetrics(
      config,
      parameters
    );
    
    // Calculate financial metrics (most complex part)
    const financialMetrics = this.calculateFinancialMetrics(
      config,
      beneficiaryPopulation,
      utilizationMetrics,
      qualityMetrics,
      parameters
    );

    // Generate model-specific calculations
    const modelSpecificData = config.modelType === 'MSSP' 
      ? { mssp: this.calculateMSSPSpecifics(config, financialMetrics) }
      : { acoReach: this.calculateACOREACHSpecifics(config, financialMetrics) };

    // Determine performance category and recommendations
    const performanceCategory = this.determinePerformanceCategory(financialMetrics, qualityMetrics);
    const recommendedActions = this.generateRecommendations(config, financialMetrics, qualityMetrics);
    const projectedOutcomes = this.projectFutureOutcomes(financialMetrics, parameters);

    return {
      aco: config,
      beneficiaryPopulation,
      financialMetrics,
      qualityMetrics,
      utilizationMetrics,
      nationalBenchmarks: this.nationalBenchmarks,
      modelSpecificData,
      performanceCategory,
      recommendedActions,
      projectedOutcomes
    };
  }

  /**
   * Compare MSSP vs ACO REACH for same organization
   */
  async compareModels(
    baseConfig: Omit<ACOConfig, 'modelType' | 'track' | 'option'>,
    parameters: SimulationParameters
  ): Promise<ModelComparison> {
    // Create MSSP configuration
    const msspConfig: MSSPConfig = {
      ...baseConfig,
      modelType: 'MSSP',
      track: 'ENHANCED',
      riskModel: 'Two-Sided',
      assignmentType: 'Prospective',
      snfWaiver: true,
      minSavingsRate: 1.0,
      capitalRequirement: baseConfig.assignedBeneficiaries * 11500 * 0.01
    };

    // Create ACO REACH configuration
    const acoReachConfig: ACOREACHConfig = {
      ...baseConfig,
      modelType: 'ACO_REACH',
      option: 'Professional',
      acoType: baseConfig.experienceLevel === 'Experienced' ? 'Standard' : 'New Entrant',
      assignmentTiming: 'Prospective-plus',
      capitationModel: 'Primary Care',
      serviceArea: {
        coreCounties: ['Example County'],
        extendedCounties: ['Adjacent County 1', 'Adjacent County 2']
      },
      financialGuarantee: baseConfig.assignedBeneficiaries * 11500 * 0.025
    };

    // Run both simulations
    const msspResults = await this.runSimulation(msspConfig, parameters);
    const acoReachResults = await this.runSimulation(acoReachConfig, parameters);

    // Compare and make recommendation
    const comparisonFactors = this.compareModelFactors(msspResults, acoReachResults);
    const recommendation = this.generateModelRecommendation(comparisonFactors, msspResults, acoReachResults);

    return {
      mssp: msspResults,
      acoReach: acoReachResults,
      recommendation,
      comparisonFactors
    };
  }
  /**
   * Generate realistic beneficiary population based on ACO configuration
   */
  private generateBeneficiaryPopulation(config: ACOConfig): BeneficiaryPopulation {
    const total = config.assignedBeneficiaries;
    
    // Age distribution based on national Medicare averages
    const demographics = {
      age0to64: Math.round(total * 0.15), // Disabled beneficiaries under 65
      age65to74: Math.round(total * 0.45),
      age75to84: Math.round(total * 0.30),
      age85plus: Math.round(total * 0.10),
      female: Math.round(total * 0.56), // Medicare skews female
      male: Math.round(total * 0.44)
    };

    // Enrollment type distribution
    const enrollmentTypes = {
      esrd: Math.round(total * 0.01), // ~1% ESRD
      disabled: Math.round(total * 0.15), // ~15% disabled
      agedDual: Math.round(total * 0.20), // ~20% dual eligible aged
      agedNonDual: Math.round(total * 0.64) // Remainder aged non-dual
    };

    // Risk scores based on CMS-HCC model averages
    const riskScores = {
      esrd: 2.8, // ESRD beneficiaries have highest risk scores
      disabled: 1.8,
      agedDual: 1.6, // Dual eligibles typically sicker
      agedNonDual: 1.0 // Baseline
    };

    const dualEligiblePercent = (enrollmentTypes.agedDual / total) * 100;

    return {
      totalAssigned: total,
      demographics,
      enrollmentTypes,
      riskScores,
      dualEligiblePercent
    };
  }

  /**
   * Calculate utilization metrics based on population and model incentives
   */
  private calculateUtilizationMetrics(
    config: ACOConfig,
    population: BeneficiaryPopulation,
    parameters: SimulationParameters
  ): UtilizationMetrics {
    // Base rates per 1000 beneficiaries
    let baseInpatientAdmissions = 285;
    let baseEdVisits = 425;
    let baseReadmissions = 15.3;
    let basePrimaryCare = 3200;
    let baseSpecialist = 1800;

    // Adjust for ACO model incentives
    if (config.modelType === 'ACO_REACH') {
      // ACO REACH has stronger incentives for care coordination
      baseInpatientAdmissions *= 0.9; // 10% reduction
      baseEdVisits *= 0.85; // 15% reduction
      baseReadmissions *= 0.8; // 20% reduction
      basePrimaryCare *= 1.15; // 15% increase in primary care
    } else {
      // MSSP has moderate incentives
      baseInpatientAdmissions *= 0.95; // 5% reduction
      baseEdVisits *= 0.92; // 8% reduction
      baseReadmissions *= 0.9; // 10% reduction
      basePrimaryCare *= 1.08; // 8% increase
    }

    // Adjust for market conditions
    const marketMultiplier = parameters.marketConditions === 'Favorable' ? 0.9 :
                             parameters.marketConditions === 'Challenging' ? 1.1 : 1.0;

    // Per capita expenditures (national averages)
    const basePerCapita = 11500;
    const inpatientShare = 0.35;
    const outpatientShare = 0.25;
    const physicianShare = 0.20;
    const rxShare = 0.10;
    const snfShare = 0.05;
    const homeHealthShare = 0.03;
    const hospiceShare = 0.015;
    const dmeShare = 0.005;

    return {
      inpatientAdmissions: Math.round(baseInpatientAdmissions * marketMultiplier),
      edVisits: Math.round(baseEdVisits * marketMultiplier),
      readmissions: parseFloat((baseReadmissions * marketMultiplier).toFixed(1)),
      primaryCareVisits: Math.round(basePrimaryCare * marketMultiplier),
      specialistVisits: Math.round(baseSpecialist * marketMultiplier),
      inpatientExpenditure: Math.round(basePerCapita * inpatientShare),
      outpatientExpenditure: Math.round(basePerCapita * outpatientShare),
      physicianExpenditure: Math.round(basePerCapita * physicianShare),
      prescriptionDrugExpenditure: Math.round(basePerCapita * rxShare),
      snfExpenditure: Math.round(basePerCapita * snfShare),
      homeHealthExpenditure: Math.round(basePerCapita * homeHealthShare),
      hospiceExpenditure: Math.round(basePerCapita * hospiceShare),
      dmeExpenditure: Math.round(basePerCapita * dmeShare)
    };
  }

  /**
   * Calculate quality metrics with realistic performance ranges
   */
  private calculateQualityMetrics(
    config: ACOConfig,
    parameters: SimulationParameters
  ): QualityMetrics {
    // Base CAHPS scores (0-100 scale)
    const baseCahps = {
      timelyCareFinal: 72,
      providerCommunication: 78,
      patientRating: 75,
      accessToSpecialists: 68,
      healthPromotion: 71,
      sharedDecisionMaking: 69,
      careCoordination: 73,
      courteoushelpfulStaff: 76
    };

    // Clinical measures (percentages, higher generally better except where noted)
    const baseClinical = {
      diabetesHbA1cControl: 85, // % with good control (higher is better)
      bloodPressureControl: 78,
      breastCancerScreening: 82,
      colorectalCancerScreening: 75,
      influenzaImmunization: 88,
      depressionScreening: 79,
      fallsScreening: 73,
      tobaccoScreening: 91,
      statinTherapy: 84
    };

    // Outcome measures (lower is better for these)
    const baseOutcomes = {
      hospitalReadmissionRate: 15.3, // %
      allCauseAdmissionRate: 285 // per 1000
    };

    // Apply model-specific improvements
    const modelBonus = config.modelType === 'ACO_REACH' ? 1.08 : 1.05;
    const marketPenalty = parameters.marketConditions === 'Challenging' ? 0.95 : 1.0;
    
    const adjustedCahps = Object.fromEntries(
      Object.entries(baseCahps).map(([key, value]) => [
        key, 
        Math.min(100, Math.round(value * modelBonus * marketPenalty))
      ])
    ) as typeof baseCahps;

    const adjustedClinical = Object.fromEntries(
      Object.entries(baseClinical).map(([key, value]) => [
        key,
        Math.min(100, Math.round(value * modelBonus * marketPenalty))
      ])
    ) as typeof baseClinical;

    const adjustedOutcomes = {
      hospitalReadmissionRate: parseFloat((baseOutcomes.hospitalReadmissionRate / modelBonus * marketPenalty).toFixed(1)),
      allCauseAdmissionRate: Math.round(baseOutcomes.allCauseAdmissionRate / modelBonus * marketPenalty)
    };

    // Calculate health equity adjusted score
    const avgCahps = Object.values(adjustedCahps).reduce((a, b) => a + b, 0) / Object.values(adjustedCahps).length;
    const avgClinical = Object.values(adjustedClinical).reduce((a, b) => a + b, 0) / Object.values(adjustedClinical).length;
    const healthEquityAdjustedScore = Math.round((avgCahps * 0.4 + avgClinical * 0.6));

    // Quality performance standards
    const qualityPerformanceStandard = healthEquityAdjustedScore >= 75;
    const alternativeQualityStandard = !qualityPerformanceStandard && healthEquityAdjustedScore >= 60;

    return {
      cahpsScores: adjustedCahps,
      clinicalMeasures: adjustedClinical,
      outcomeMeasures: adjustedOutcomes,
      healthEquityAdjustedScore,
      qualityPerformanceStandard,
      alternativeQualityStandard
    };
  }
  /**
   * Calculate financial metrics - the core of ACO performance
   */
  private calculateFinancialMetrics(
    config: ACOConfig,
    population: BeneficiaryPopulation,
    utilization: UtilizationMetrics,
    quality: QualityMetrics,
    parameters: SimulationParameters
  ): FinancialMetrics {
    // Calculate per capita benchmark (historical + trend + regional adjustments)
    const baseBenchmark = 11500; // National average
    const riskAdjustment = this.calculateRiskAdjustment(population);
    const regionalAdjustment = this.calculateRegionalAdjustment(config, parameters);
    const trendAdjustment = parameters.economicFactors.medicalInflation;
    
    const perCapitaBenchmark = Math.round(
      baseBenchmark * riskAdjustment * (1 + regionalAdjustment) * (1 + trendAdjustment)
    );

    // Calculate actual per capita expenditures
    const totalUtilizationCost = 
      utilization.inpatientExpenditure +
      utilization.outpatientExpenditure +
      utilization.physicianExpenditure +
      utilization.prescriptionDrugExpenditure +
      utilization.snfExpenditure +
      utilization.homeHealthExpenditure +
      utilization.hospiceExpenditure +
      utilization.dmeExpenditure;

    // Apply ACO efficiency factor
    const efficiencyFactor = config.modelType === 'ACO_REACH' ? 0.92 : 0.95;
    const perCapitaActual = Math.round(totalUtilizationCost * efficiencyFactor);

    // Calculate total expenditures
    const totalBenchmarkExpenditure = perCapitaBenchmark * population.totalAssigned;
    const totalActualExpenditure = perCapitaActual * population.totalAssigned;

    // Calculate gross savings/losses
    const grossSavings = totalBenchmarkExpenditure - totalActualExpenditure;
    const savingsRate = (grossSavings / totalBenchmarkExpenditure) * 100;

    // Quality impact on shared savings
    const qualityScore = quality.healthEquityAdjustedScore;
    const metQualityStandard = quality.qualityPerformanceStandard;
    const metAlternativeQuality = quality.alternativeQualityStandard;

    // Calculate shared savings/loss rates based on model
    let sharedSavingsRate = 0;
    let sharedLossRate = 0;

    if (config.modelType === 'MSSP') {
      const msspConfig = config as MSSPConfig;
      if (msspConfig.track === 'ENHANCED') {
        sharedSavingsRate = metQualityStandard ? 0.75 : 
                           metAlternativeQuality ? 0.75 * (qualityScore / 100) : 0;
        sharedLossRate = metQualityStandard ? (1 - 0.75 * (qualityScore / 100)) : 0.75;
        sharedLossRate = Math.max(0.40, Math.min(0.75, sharedLossRate));
      } else {
        sharedSavingsRate = metQualityStandard ? 0.50 : 
                           metAlternativeQuality ? 0.50 * (qualityScore / 100) : 0;
        sharedLossRate = 0.30;
      }
    } else {
      const reachConfig = config as ACOREACHConfig;
      if (reachConfig.option === 'Global') {
        sharedSavingsRate = 1.0; // 100% of savings after discount
        sharedLossRate = 1.0; // 100% of losses
      } else {
        sharedSavingsRate = 0.50;
        sharedLossRate = 0.50;
      }
    }

    // Calculate final shared amounts
    let earnedSharedSavings = 0;
    let owedSharedLosses = 0;

    if (grossSavings > 0) {
      // Check minimum savings rate
      const minSavingsRate = config.modelType === 'MSSP' ? 
        (config as MSSPConfig).minSavingsRate : 0;
      
      if (savingsRate >= minSavingsRate) {
        earnedSharedSavings = grossSavings * sharedSavingsRate;
        
        // Apply maximum savings rate caps for MSSP
        if (config.modelType === 'MSSP') {
          const msspConfig = config as MSSPConfig;
          const maxSavingsRate = msspConfig.track === 'ENHANCED' ? 0.20 : 0.10;
          const maxSavings = totalBenchmarkExpenditure * maxSavingsRate;
          earnedSharedSavings = Math.min(earnedSharedSavings, maxSavings);
        }
      }
    } else {
      // Losses
      const grossLosses = Math.abs(grossSavings);
      const lossRate = (grossLosses / totalBenchmarkExpenditure) * 100;
      
      // Check minimum loss rate (same as minimum savings rate for two-sided models)
      const minLossRate = config.modelType === 'MSSP' ? 
        (config as MSSPConfig).minSavingsRate : 0;
      
      if (lossRate >= minLossRate) {
        owedSharedLosses = grossLosses * sharedLossRate;
        
        // Apply loss sharing limits for MSSP
        if (config.modelType === 'MSSP') {
          const msspConfig = config as MSSPConfig;
          const lossShareLimit = msspConfig.track === 'ENHANCED' ? 
            totalBenchmarkExpenditure * 0.15 : 
            Math.min(
              totalBenchmarkExpenditure * 0.08,
              totalBenchmarkExpenditure * 0.04 // Simplified calculation
            );
          owedSharedLosses = Math.min(owedSharedLosses, lossShareLimit);
        }
      }
    }

    return {
      totalBenchmarkExpenditure,
      totalActualExpenditure,
      perCapitaBenchmark,
      perCapitaActual,
      grossSavings,
      savingsRate,
      qualityScore,
      metQualityStandard,
      metAlternativeQuality,
      sharedSavingsRate,
      sharedLossRate,
      earnedSharedSavings,
      owedSharedLosses
    };
  }

  /**
   * Calculate risk adjustment factor based on population health
   */
  private calculateRiskAdjustment(population: BeneficiaryPopulation): number {
    const { enrollmentTypes, riskScores } = population;
    const total = population.totalAssigned;
    
    // Weighted average risk score
    const weightedRiskScore = (
      (enrollmentTypes.esrd / total) * riskScores.esrd +
      (enrollmentTypes.disabled / total) * riskScores.disabled +
      (enrollmentTypes.agedDual / total) * riskScores.agedDual +
      (enrollmentTypes.agedNonDual / total) * riskScores.agedNonDual
    );
    
    return weightedRiskScore;
  }

  /**
   * Calculate regional adjustment based on local market efficiency
   */
  private calculateRegionalAdjustment(config: ACOConfig, parameters: SimulationParameters): number {
    // Simplified regional adjustment
    // In reality, this would be based on county-level FFS expenditure data
    const baseAdjustment = 0.0;
    
    // Market competition affects regional efficiency
    const competitionAdjustment = parameters.competitiveEnvironment === 'High Competition' ? -0.05 :
                                 parameters.competitiveEnvironment === 'Low Competition' ? 0.05 : 0.0;
    
    // Economic factors
    const economicAdjustment = (parameters.economicFactors.regionalCostIndex - 1.0) * 0.5;
    
    return baseAdjustment + competitionAdjustment + economicAdjustment;
  }
  /**
   * Calculate MSSP-specific metrics
   */
  private calculateMSSPSpecifics(config: MSSPConfig, financial: FinancialMetrics) {
    return {
      regionalAdjustment: 0.02, // 2% positive regional adjustment
      minimumSavingsRate: config.minSavingsRate,
      maximumSavingsRate: config.track === 'ENHANCED' ? 20 : 10,
      lossShareLimit: config.track === 'ENHANCED' ? 
        financial.totalBenchmarkExpenditure * 0.15 :
        Math.min(financial.totalBenchmarkExpenditure * 0.08, financial.totalBenchmarkExpenditure * 0.04),
      capitalRequirementMet: true // Simplified - assume requirement is met
    };
  }

  /**
   * Calculate ACO REACH-specific metrics
   */
  private calculateACOREACHSpecifics(config: ACOREACHConfig, financial: FinancialMetrics) {
    const discount = config.option === 'Global' ? 0.025 : 0; // 2.5% discount for Global option
    const grossSavingsPercent = Math.abs(financial.grossSavings / financial.totalBenchmarkExpenditure);
    
    // Risk corridor calculation
    let tier: string;
    let retentionRate: number;
    
    if (config.option === 'Global') {
      if (grossSavingsPercent < 0.25) {
        tier = '0-25%';
        retentionRate = 1.0;
      } else if (grossSavingsPercent < 0.35) {
        tier = '25-35%';
        retentionRate = 0.5;
      } else if (grossSavingsPercent < 0.50) {
        tier = '35-50%';
        retentionRate = 0.25;
      } else {
        tier = '>50%';
        retentionRate = 0.10;
      }
    } else {
      if (grossSavingsPercent < 0.05) {
        tier = '0-5%';
        retentionRate = 0.5;
      } else if (grossSavingsPercent < 0.10) {
        tier = '5-10%';
        retentionRate = 0.35;
      } else if (grossSavingsPercent < 0.15) {
        tier = '10-15%';
        retentionRate = 0.15;
      } else {
        tier = '>15%';
        retentionRate = 0.05;
      }
    }

    return {
      discount,
      riskCorridor: { tier, retentionRate },
      capitationPayments: financial.totalBenchmarkExpenditure * 0.07, // ~7% for primary care
      voluntaryAlignment: 0.25, // 25% voluntary alignment rate
      qualityWithhold: financial.totalBenchmarkExpenditure * 0.02 // 2% quality withhold
    };
  }

  /**
   * Determine overall performance category
   */
  private determinePerformanceCategory(
    financial: FinancialMetrics, 
    quality: QualityMetrics
  ): 'High Performer' | 'Average Performer' | 'Needs Improvement' {
    const hasSignificantSavings = financial.savingsRate >= 3;
    const hasGoodQuality = quality.healthEquityAdjustedScore >= 80;
    const isBreakingEven = financial.savingsRate >= -1 && financial.savingsRate <= 1;
    const hasDecentQuality = quality.healthEquityAdjustedScore >= 70;

    if (hasSignificantSavings && hasGoodQuality) {
      return 'High Performer';
    } else if (isBreakingEven && hasDecentQuality) {
      return 'Average Performer';
    } else {
      return 'Needs Improvement';
    }
  }

  /**
   * Generate actionable recommendations
   */
  private generateRecommendations(
    config: ACOConfig,
    financial: FinancialMetrics,
    quality: QualityMetrics
  ): string[] {
    const recommendations: string[] = [];

    // Financial recommendations
    if (financial.savingsRate < 0) {
      recommendations.push('Focus on reducing inpatient admissions through better care coordination');
      recommendations.push('Implement population health management programs for high-risk beneficiaries');
      recommendations.push('Consider value-based contracts with specialists to align incentives');
    } else if (financial.savingsRate < 2) {
      recommendations.push('Expand primary care capacity to improve preventive care');
      recommendations.push('Invest in care transitions programs to reduce readmissions');
    }

    // Quality recommendations
    if (quality.healthEquityAdjustedScore < 75) {
      recommendations.push('Improve patient experience through staff training and communication protocols');
      recommendations.push('Enhance clinical quality measures through provider education and decision support');
    }

    // Model-specific recommendations
    if (config.modelType === 'MSSP') {
      if (!financial.metQualityStandard) {
        recommendations.push('Prioritize quality improvement to maximize shared savings rate');
      }
      recommendations.push('Consider transition to ACO REACH for greater flexibility and potential rewards');
    } else {
      const reachConfig = config as ACOREACHConfig;
      if (reachConfig.option === 'Professional' && financial.savingsRate > 5) {
        recommendations.push('Consider upgrading to Global option to capture 100% of significant savings');
      }
      recommendations.push('Leverage voluntary alignment tools to attract and retain beneficiaries');
    }

    return recommendations;
  }

  /**
   * Project future outcomes based on current performance
   */
  private projectFutureOutcomes(
    financial: FinancialMetrics,
    parameters: SimulationParameters
  ): { nextYear: Partial<FinancialMetrics>; threeYear: Partial<FinancialMetrics> } {
    const currentSavingsRate = financial.savingsRate;
    const improvementTrend = parameters.populationHealthTrends === 'Improving' ? 1.2 :
                            parameters.populationHealthTrends === 'Declining' ? 0.8 : 1.0;

    // Conservative projections with regression to mean
    const nextYearSavingsRate = currentSavingsRate * 0.8 + 2.0 * 0.2; // 80% current, 20% market average
    const threeYearSavingsRate = nextYearSavingsRate * improvementTrend;

    return {
      nextYear: {
        savingsRate: Math.round(nextYearSavingsRate * 100) / 100,
        earnedSharedSavings: financial.earnedSharedSavings * (nextYearSavingsRate / currentSavingsRate)
      },
      threeYear: {
        savingsRate: Math.round(threeYearSavingsRate * 100) / 100,
        earnedSharedSavings: financial.earnedSharedSavings * (threeYearSavingsRate / currentSavingsRate)
      }
    };
  }

  /**
   * Compare model factors for recommendation engine
   */
  private compareModelFactors(mssp: SimulationResults, acoReach: SimulationResults) {
    return {
      financialRisk: mssp.financialMetrics.owedSharedLosses < acoReach.financialMetrics.owedSharedLosses ? 'MSSP' : 
                    mssp.financialMetrics.owedSharedLosses > acoReach.financialMetrics.owedSharedLosses ? 'ACO_REACH' : 'Equal',
      operationalReadiness: mssp.aco.experienceLevel === 'Experienced' ? 'MSSP' : 'ACO_REACH',
      marketPosition: acoReach.financialMetrics.earnedSharedSavings > mssp.financialMetrics.earnedSharedSavings ? 'ACO_REACH' : 'MSSP',
      qualityCapabilities: mssp.qualityMetrics.healthEquityAdjustedScore >= acoReach.qualityMetrics.healthEquityAdjustedScore ? 'MSSP' : 'ACO_REACH'
    } as const;
  }

  /**
   * Generate final model recommendation
   */
  private generateModelRecommendation(
    factors: ReturnType<typeof this.compareModelFactors>,
    mssp: SimulationResults,
    acoReach: SimulationResults
  ): 'MSSP' | 'ACO_REACH' | 'Neither' {
    const msspAdvantages = Object.values(factors).filter(v => v === 'MSSP').length;
    const reachAdvantages = Object.values(factors).filter(v => v === 'ACO_REACH').length;

    // Financial performance is most important factor
    const msspNetBenefit = mssp.financialMetrics.earnedSharedSavings - mssp.financialMetrics.owedSharedLosses;
    const reachNetBenefit = acoReach.financialMetrics.earnedSharedSavings - acoReach.financialMetrics.owedSharedLosses;

    if (Math.abs(msspNetBenefit - reachNetBenefit) < 100000) {
      // If financial outcomes are similar, prefer MSSP for lower risk
      return 'MSSP';
    } else if (reachNetBenefit > msspNetBenefit * 1.5) {
      // ACO REACH must significantly outperform to justify additional risk
      return 'ACO_REACH';
    } else {
      return 'MSSP';
    }
  }
}

// Export singleton instance
export const acoSimulator = new ACOSimulationEngine();
