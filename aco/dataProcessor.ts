// ACO Data Processing Utilities
// Handles real-world ACO data from CMS PUF files

import { SimulationResults, BeneficiaryPopulation, FinancialMetrics } from '@/types/aco';

export interface AIPSpendingData {
  acoId: string;
  acoName: string;
  paymentUse: string;
  generalSpendCategory: 'Increased Staffing' | 'Health Care Infrastructure' | 'Underserved Care';
  generalSpendSubcategory: string;
  totalAIPFundingReceived: number;
  projectedSpending2024: number;
  actualSpending2024: number;
  projectedSpending2025: number;
  actualSpending2025: number;
}

export interface ACOPerformanceData {
  acoId: string;
  acoName: string;
  agreementType: string;
  currentTrack: string;
  assignedBeneficiaries: number;
  savingsRate: number;
  benchmarkMinusExpenditure: number;
  earnedSharedSavings: number;
  qualityScore: number;
  metQualityStandard: boolean;
  performanceCategory: string;
}

export class ACODataProcessor {
  /**
   * Process AIP spending data from CSV format
   */
  static processAIPData(csvData: string): AIPSpendingData[] {
    const lines = csvData.trim().split('\n');
    const headers = lines[0].split(',').map(h => h.trim().replace(/"/g, ''));
    
    return lines.slice(1).map(line => {
      const values = line.split(',').map(v => v.trim().replace(/"/g, ''));
      const row: any = {};
      
      headers.forEach((header, index) => {
        row[header] = values[index] || '';
      });

      return {
        acoId: row.ACO_ID || '',
        acoName: row.ACO_Name || '',
        paymentUse: row.Payment_Use || '',
        generalSpendCategory: row.General_Spend_Category || 'Increased Staffing',
        generalSpendSubcategory: row.General_Spend_Subcategory || '',
        totalAIPFundingReceived: parseFloat(row.Total_AIP_Funding_Received_through_December_2024) || 0,
        projectedSpending2024: parseFloat(row.Projected_Spending_2024) || 0,
        actualSpending2024: parseFloat(row.Actual_Spending_2024) || 0,
        projectedSpending2025: parseFloat(row.Projected_Spending_2025) || 0,
        actualSpending2025: parseFloat(row.Actual_Spending_2025) || 0
      };
    });
  }

  /**
   * Process ACO performance data from CSV format
   */
  static processPerformanceData(csvData: string): ACOPerformanceData[] {
    const lines = csvData.trim().split('\n');
    const headers = lines[0].split(',').map(h => h.trim().replace(/"/g, ''));
    
    return lines.slice(1).map(line => {
      const values = line.split(',').map(v => v.trim().replace(/"/g, ''));
      const row: any = {};
      
      headers.forEach((header, index) => {
        row[header] = values[index] || '';
      });

      // Determine performance category based on savings and quality
      const savingsRate = parseFloat(row.Sav_rate) || 0;
      const qualityScore = parseFloat(row.QualScore) || 0;
      let performanceCategory = 'Needs Improvement';
      
      if (savingsRate >= 3 && qualityScore >= 80) {
        performanceCategory = 'High Performer';
      } else if (savingsRate >= -1 && savingsRate <= 3 && qualityScore >= 70) {
        performanceCategory = 'Average Performer';
      }

      return {
        acoId: row.ACO_ID || '',
        acoName: row.ACO_Name || '',
        agreementType: row.Agree_Type || '',
        currentTrack: row.Current_Track || '',
        assignedBeneficiaries: parseInt(row.N_AB) || 0,
        savingsRate: parseFloat(row.Sav_rate) || 0,
        benchmarkMinusExpenditure: parseInt(row.BnchmkMinExp) || 0,
        earnedSharedSavings: parseInt(row.EarnSaveLoss) || 0,
        qualityScore: parseFloat(row.QualScore) || 0,
        metQualityStandard: row.Met_QPS === '1',
        performanceCategory
      };
    });
  }

  /**
   * Analyze AIP spending effectiveness
   */
  static analyzeAIPEffectiveness(aipData: AIPSpendingData[]): {
    totalFunding: number;
    utilizationRate: number;
    categoryBreakdown: Record<string, number>;
    topPerformers: AIPSpendingData[];
    recommendations: string[];
  } {
    const totalFunding = aipData.reduce((sum, aco) => sum + aco.totalAIPFundingReceived, 0);
    const totalActualSpending = aipData.reduce((sum, aco) => sum + aco.actualSpending2024, 0);
    const utilizationRate = totalFunding > 0 ? (totalActualSpending / totalFunding) * 100 : 0;

    // Category breakdown
    const categoryBreakdown: Record<string, number> = {};
    aipData.forEach(aco => {
      const category = aco.generalSpendCategory;
      categoryBreakdown[category] = (categoryBreakdown[category] || 0) + aco.actualSpending2024;
    });

    // Find top performers (highest utilization rate)
    const topPerformers = aipData
      .filter(aco => aco.totalAIPFundingReceived > 0)
      .map(aco => ({
        ...aco,
        utilizationRate: (aco.actualSpending2024 / aco.totalAIPFundingReceived) * 100
      }))
      .sort((a, b) => b.utilizationRate - a.utilizationRate)
      .slice(0, 5);

    // Generate recommendations
    const recommendations: string[] = [];
    if (utilizationRate < 70) {
      recommendations.push('Overall AIP utilization is below 70% - consider providing additional implementation support');
    }
    if (categoryBreakdown['Increased Staffing'] > categoryBreakdown['Health Care Infrastructure']) {
      recommendations.push('Focus on balancing staffing investments with infrastructure improvements');
    }
    if (categoryBreakdown['Underserved Care'] < totalActualSpending * 0.3) {
      recommendations.push('Consider increasing investment in underserved population programs');
    }

    return {
      totalFunding,
      utilizationRate,
      categoryBreakdown,
      topPerformers,
      recommendations
    };
  }

  /**
   * Compare ACO performance across different tracks
   */
  static compareTrackPerformance(performanceData: ACOPerformanceData[]): {
    trackStats: Record<string, {
      count: number;
      averageSavings: number;
      averageQuality: number;
      highPerformers: number;
    }>;
    recommendations: Record<string, string[]>;
  } {
    const trackGroups = performanceData.reduce((groups, aco) => {
      const track = aco.currentTrack || 'Unknown';
      if (!groups[track]) {
        groups[track] = [];
      }
      groups[track].push(aco);
      return groups;
    }, {} as Record<string, ACOPerformanceData[]>);

    const trackStats: Record<string, any> = {};
    const recommendations: Record<string, string[]> = {};

    Object.entries(trackGroups).forEach(([track, acos]) => {
      const averageSavings = acos.reduce((sum, aco) => sum + aco.savingsRate, 0) / acos.length;
      const averageQuality = acos.reduce((sum, aco) => sum + aco.qualityScore, 0) / acos.length;
      const highPerformers = acos.filter(aco => aco.performanceCategory === 'High Performer').length;

      trackStats[track] = {
        count: acos.length,
        averageSavings: Math.round(averageSavings * 100) / 100,
        averageQuality: Math.round(averageQuality * 100) / 100,
        highPerformers,
      };

      // Generate track-specific recommendations
      const trackRecommendations: string[] = [];
      if (averageSavings < 1) {
        trackRecommendations.push('Focus on cost reduction strategies and care coordination improvements');
      }
      if (averageQuality < 75) {
        trackRecommendations.push('Implement quality improvement initiatives and provider education');
      }
      if (highPerformers / acos.length < 0.2) {
        trackRecommendations.push('Consider transitioning high-potential ACOs to more advanced tracks');
      }

      recommendations[track] = trackRecommendations;
    });

    return { trackStats, recommendations };
  }

  /**
   * Generate benchmarking insights
   */
  static generateBenchmarkingInsights(
    targetACO: SimulationResults,
    benchmarkData: ACOPerformanceData[]
  ): {
    percentileRanking: {
      savings: number;
      quality: number;
      overall: number;
    };
    peerComparison: {
      similarACOs: ACOPerformanceData[];
      averagePerformance: {
        savings: number;
        quality: number;
        sharedSavings: number;
      };
    };
    improvementOpportunities: string[];
  } {
    // Calculate percentile rankings
    const savingsValues = benchmarkData.map(aco => aco.savingsRate).sort((a, b) => a - b);
    const qualityValues = benchmarkData.map(aco => aco.qualityScore).sort((a, b) => a - b);
    const savingsPercentile = this.calculatePercentile(savingsValues, targetACO.financialMetrics.savingsRate);
    const qualityPercentile = this.calculatePercentile(qualityValues, targetACO.financialMetrics.qualityScore);
    const overallPercentile = (savingsPercentile + qualityPercentile) / 2;

    // Find similar ACOs (same size category)
    const sizeCategory = this.categorizeACOSize(targetACO.beneficiaryPopulation.totalAssigned);
    const similarACOs = benchmarkData.filter(aco => 
      this.categorizeACOSize(aco.assignedBeneficiaries) === sizeCategory
    );

    const avgSimilarSavings = similarACOs.reduce((sum, aco) => sum + aco.savingsRate, 0) / similarACOs.length;
    const avgSimilarQuality = similarACOs.reduce((sum, aco) => sum + aco.qualityScore, 0) / similarACOs.length;
    const avgSimilarSharedSavings = similarACOs.reduce((sum, aco) => sum + aco.earnedSharedSavings, 0) / similarACOs.length;

    // Generate improvement opportunities
    const improvementOpportunities: string[] = [];
    if (savingsPercentile < 50) {
      improvementOpportunities.push('Financial performance below median - focus on utilization management');
    }
    if (qualityPercentile < 50) {
      improvementOpportunities.push('Quality performance below median - enhance clinical protocols');
    }
    if (targetACO.financialMetrics.savingsRate < avgSimilarSavings) {
      improvementOpportunities.push('Underperforming compared to similar-sized ACOs - benchmark best practices');
    }

    return {
      percentileRanking: {
        savings: Math.round(savingsPercentile),
        quality: Math.round(qualityPercentile),
        overall: Math.round(overallPercentile)
      },
      peerComparison: {
        similarACOs: similarACOs.slice(0, 10), // Top 10 similar ACOs
        averagePerformance: {
          savings: Math.round(avgSimilarSavings * 100) / 100,
          quality: Math.round(avgSimilarQuality * 100) / 100,
          sharedSavings: Math.round(avgSimilarSharedSavings)
        }
      },
      improvementOpportunities
    };
  }

  private static calculatePercentile(sortedArray: number[], value: number): number {
    const index = sortedArray.findIndex(v => v >= value);
    if (index === -1) return 100;
    return (index / sortedArray.length) * 100;
  }

  private static categorizeACOSize(beneficiaries: number): string {
    if (beneficiaries < 5000) return 'Small';
    if (beneficiaries < 15000) return 'Medium';
    if (beneficiaries < 30000) return 'Large';
    return 'Very Large';
  }
}

// Export utility functions
export const {
  processAIPData,
  processPerformanceData,
  analyzeAIPEffectiveness,
  compareTrackPerformance,
  generateBenchmarkingInsights
} = ACODataProcessor;
