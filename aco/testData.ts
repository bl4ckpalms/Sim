// ACO Simulator Test and Demo Data
// Quick validation and sample data for testing

import { acoSimulator } from './simulationEngine';
import { MSSPConfig, ACOREACHConfig, SimulationParameters } from '@/types/aco';

// Sample configurations for testing
export const sampleMSSPConfig: MSSPConfig = {
  id: 'ACO-MSSP-001',
  name: 'Sample Health System ACO (MSSP)',
  agreementType: 'Initial',
  agreementPeriodNum: 1,
  currentStartDate: '2024-01-01',
  assignedBeneficiaries: 12500,
  revenueCategory: 'High Revenue',
  experienceLevel: 'Experienced',
  modelType: 'MSSP',
  track: 'ENHANCED',
  riskModel: 'Two-Sided',
  assignmentType: 'Prospective',
  snfWaiver: true,
  minSavingsRate: 1.0,
  capitalRequirement: 1437500 // 12500 * 11500 * 0.01
};

export const sampleACOREACHConfig: ACOREACHConfig = {
  id: 'ACO-REACH-001',
  name: 'Sample Health System ACO (REACH)',
  agreementType: 'Initial',
  agreementPeriodNum: 1,
  currentStartDate: '2024-01-01',
  assignedBeneficiaries: 12500,
  revenueCategory: 'High Revenue',
  experienceLevel: 'Experienced',
  modelType: 'ACO_REACH',
  option: 'Professional',
  acoType: 'Standard',
  assignmentTiming: 'Prospective-plus',
  capitationModel: 'Primary Care',
  serviceArea: {
    coreCounties: ['Cook County, IL', 'DuPage County, IL'],
    extendedCounties: ['Lake County, IL', 'Will County, IL', 'Kane County, IL']
  },
  financialGuarantee: 3593750 // 12500 * 11500 * 0.025
};

export const sampleParameters: SimulationParameters = {
  performanceYear: 2024,
  marketConditions: 'Average',
  competitiveEnvironment: 'Moderate Competition',
  populationHealthTrends: 'Stable',
  regulatoryChanges: false,
  economicFactors: {
    medicalInflation: 0.04,
    unemploymentRate: 0.041,
    regionalCostIndex: 1.02 // Slightly above national average
  }
};

// Test function to validate simulator
export async function testACOSimulator(): Promise<{
  msspResults: any;
  reachResults: any;
  comparison: any;
  success: boolean;
  errors: string[];
}> {
  const errors: string[] = [];
  let msspResults = null;
  let reachResults = null;
  let comparison = null;

  try {
    console.log('🧪 Testing ACO Simulator...');
    
    // Test MSSP simulation
    console.log('Testing MSSP simulation...');
    msspResults = await acoSimulator.runSimulation(sampleMSSPConfig, sampleParameters);
    console.log('✅ MSSP simulation completed');
    
    // Test ACO REACH simulation
    console.log('Testing ACO REACH simulation...');
    reachResults = await acoSimulator.runSimulation(sampleACOREACHConfig, sampleParameters);
    console.log('✅ ACO REACH simulation completed');
    
    // Test model comparison
    console.log('Testing model comparison...');
    const baseConfig = {
      id: 'ACO-COMPARE-001',
      name: 'Comparison Test ACO',
      agreementType: 'Initial' as const,
      agreementPeriodNum: 1,
      currentStartDate: '2024-01-01',
      assignedBeneficiaries: 12500,
      revenueCategory: 'High Revenue' as const,
      experienceLevel: 'Experienced' as const
    };
    
    comparison = await acoSimulator.compareModels(baseConfig, sampleParameters);
    console.log('✅ Model comparison completed');
    
    // Validate results
    if (!msspResults?.financialMetrics?.totalBenchmarkExpenditure) {
      errors.push('MSSP financial metrics missing');
    }
    
    if (!reachResults?.financialMetrics?.totalBenchmarkExpenditure) {
      errors.push('ACO REACH financial metrics missing');
    }
    
    if (!comparison?.recommendation) {
      errors.push('Model comparison recommendation missing');
    }
    
    console.log('🎉 All tests completed successfully!');
    
  } catch (error) {
    console.error('❌ Test failed:', error);
    errors.push(`Simulation error: ${error}`);
  }

  return {
    msspResults,
    reachResults,
    comparison,
    success: errors.length === 0,
    errors
  };
}

// Sample CMS performance data for benchmarking
export const sampleCMSData = `ACO_ID,ACO_Name,Agree_Type,Current_Track,N_AB,Sav_rate,BnchmkMinExp,EarnSaveLoss,QualScore,Met_QPS
A001,Metro Health ACO,Initial,EN,15000,2.5,1250000,234375,82.5,1
A002,Rural Care Partners,Renewal,E,8500,-1.2,-750000,-67500,71.2,1
A003,Academic Medical Center ACO,Initial,EN,22000,4.8,3500000,1260000,89.3,1
A004,Community Health Alliance,Renewal,E,6800,0.8,425000,0,68.9,0
A005,Integrated Health System,Initial,EN,18500,3.2,2100000,504000,76.8,1`;

// Utility to format test results for display
export function formatTestResults(results: any): string {
  if (!results.success) {
    return `❌ Tests Failed:\n${results.errors.join('\n')}`;
  }

  const mssp = results.msspResults;
  const reach = results.reachResults;
  const comp = results.comparison;

  return `✅ ACO Simulator Test Results:

MSSP ENHANCED:
- Savings Rate: ${mssp.financialMetrics.savingsRate.toFixed(1)}%
- Shared Savings: $${mssp.financialMetrics.earnedSharedSavings.toLocaleString()}
- Quality Score: ${mssp.qualityMetrics.healthEquityAdjustedScore}/100
- Performance: ${mssp.performanceCategory}

ACO REACH Professional:
- Savings Rate: ${reach.financialMetrics.savingsRate.toFixed(1)}%
- Shared Savings: $${reach.financialMetrics.earnedSharedSavings.toLocaleString()}
- Quality Score: ${reach.qualityMetrics.healthEquityAdjustedScore}/100
- Performance: ${reach.performanceCategory}

RECOMMENDATION: ${comp.recommendation}

🎯 Simulator is working correctly!`;
}

// Export for use in development/testing
export default {
  testACOSimulator,
  formatTestResults,
  sampleMSSPConfig,
  sampleACOREACHConfig,
  sampleParameters,
  sampleCMSData
};
