    try {
      // Create ACO configuration
      const baseConfig = {
        id: `ACO-${Date.now()}`,
        name: acoName,
        agreementType: 'Initial' as const,
        agreementPeriodNum: 1,
        currentStartDate: '2024-01-01',
        assignedBeneficiaries: beneficiaryCount,
        revenueCategory,
        experienceLevel
      };

      let config: ACOConfig;
      if (modelType === 'MSSP') {
        config = {
          ...baseConfig,
          modelType: 'MSSP',
          track,
          riskModel: 'Two-Sided',
          assignmentType: 'Prospective',
          snfWaiver: true,
          minSavingsRate: 1.0,
          capitalRequirement: beneficiaryCount * 11500 * 0.01
        };
      } else {
        config = {
          ...baseConfig,
          modelType: 'ACO_REACH',
          option,
          acoType: experienceLevel === 'Experienced' ? 'Standard' : 'New Entrant',
          assignmentTiming: 'Prospective-plus',
          capitationModel: option === 'Global' ? 'Total Care' : 'Primary Care',
          serviceArea: {
            coreCounties: ['Primary County'],
            extendedCounties: ['Adjacent County 1', 'Adjacent County 2']
          },
          financialGuarantee: beneficiaryCount * 11500 * (option === 'Global' ? 0.03 : 0.025)
        };
      }

      // Simulation parameters
      const parameters: SimulationParameters = {
        performanceYear: 2024,
        marketConditions: 'Average',
        competitiveEnvironment: 'Moderate Competition',
        populationHealthTrends: 'Stable',
        regulatoryChanges: false,
        economicFactors: {
          medicalInflation: 0.04,
          unemploymentRate: 0.04,
          regionalCostIndex: 1.0
        }
      };

      const simulationResults = await acoSimulator.runSimulation(config, parameters);
      setResults(simulationResults);
      setComparison(null);
      setShowComparison(false);
    } catch (error) {
      Alert.alert('Error', 'Failed to run simulation. Please try again.');
      console.error('Simulation error:', error);
    } finally {
      setLoading(false);
    }
  };

  const runComparison = async () => {
    if (!acoName.trim()) {
      Alert.alert('Error', 'Please enter an ACO name');
      return;
    }

    const beneficiaryCount = parseInt(assignedBeneficiaries);
    if (isNaN(beneficiaryCount) || beneficiaryCount < 1000) {
      Alert.alert('Error', 'Please enter a valid number of assigned beneficiaries (minimum 1,000)');
      return;
    }

    setLoading(true);
    try {
      const baseConfig = {
        id: `ACO-${Date.now()}`,
        name: acoName,
        agreementType: 'Initial' as const,
        agreementPeriodNum: 1,
        currentStartDate: '2024-01-01',
        assignedBeneficiaries: beneficiaryCount,
        revenueCategory,
        experienceLevel
      };

      const parameters: SimulationParameters = {
        performanceYear: 2024,
        marketConditions: 'Average',
        competitiveEnvironment: 'Moderate Competition',
        populationHealthTrends: 'Stable',
        regulatoryChanges: false,
        economicFactors: {
          medicalInflation: 0.04,
          unemploymentRate: 0.04,
          regionalCostIndex: 1.0
        }
      };

      const comparisonResults = await acoSimulator.compareModels(baseConfig, parameters);
      setComparison(comparisonResults);
      setResults(null);
      setShowComparison(true);
    } catch (error) {
      Alert.alert('Error', 'Failed to run comparison. Please try again.');
      console.error('Comparison error:', error);
    } finally {
      setLoading(false);
    }
  };

  const formatCurrency = (amount: number): string => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(amount);
  };

  const formatPercent = (value: number, decimals: number = 1): string => {
    return `${value.toFixed(decimals)}%`;
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent}>
        <View style={styles.header}>
          <Text style={styles.title}>🏥 ACO Simulator</Text>
          <Text style={styles.subtitle}>Medicare Shared Savings Program vs ACO REACH</Text>
        </View>

        {/* Configuration Form */}
        <View style={styles.configSection}>
          <Text style={styles.sectionTitle}>ACO Configuration</Text>
          
          <View style={styles.inputGroup}>
            <Text style={styles.label}>ACO Name</Text>
            <TextInput
              style={styles.textInput}
              value={acoName}
              onChangeText={setAcoName}
              placeholder="Enter ACO name"
              placeholderTextColor="#666"
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Assigned Beneficiaries</Text>
            <TextInput
              style={styles.textInput}
              value={assignedBeneficiaries}
              onChangeText={setAssignedBeneficiaries}
              placeholder="7500"
              keyboardType="numeric"
              placeholderTextColor="#666"
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Experience Level</Text>
            <View style={styles.switchRow}>
              <Text style={styles.switchLabel}>Inexperienced</Text>
              <Switch
                value={experienceLevel === 'Experienced'}
                onValueChange={(value) => setExperienceLevel(value ? 'Experienced' : 'Inexperienced')}
                trackColor={{ false: '#ff0040', true: '#00ffff' }}
                thumbColor="#fff"
              />
              <Text style={styles.switchLabel}>Experienced</Text>
            </View>
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Revenue Category</Text>
            <View style={styles.switchRow}>
              <Text style={styles.switchLabel}>Low Revenue</Text>
              <Switch
                value={revenueCategory === 'High Revenue'}
                onValueChange={(value) => setRevenueCategory(value ? 'High Revenue' : 'Low Revenue')}
                trackColor={{ false: '#ff0040', true: '#00ffff' }}
                thumbColor="#fff"
              />
              <Text style={styles.switchLabel}>High Revenue</Text>
            </View>
          </View>

          {!showComparison && (
            <>
              <View style={styles.inputGroup}>
                <Text style={styles.label}>Model Type</Text>
                <View style={styles.buttonRow}>
                  <TouchableOpacity
                    style={[styles.optionButton, modelType === 'MSSP' && styles.activeOption]}
                    onPress={() => setModelType('MSSP')}
                  >
                    <Text style={[styles.optionText, modelType === 'MSSP' && styles.activeOptionText]}>
                      MSSP
                    </Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[styles.optionButton, modelType === 'ACO_REACH' && styles.activeOption]}
                    onPress={() => setModelType('ACO_REACH')}
                  >
                    <Text style={[styles.optionText, modelType === 'ACO_REACH' && styles.activeOptionText]}>
                      ACO REACH
                    </Text>
                  </TouchableOpacity>
                </View>
              </View>

              {modelType === 'MSSP' && (
                <View style={styles.inputGroup}>
                  <Text style={styles.label}>MSSP Track</Text>
                  <View style={styles.buttonRow}>
                    <TouchableOpacity
                      style={[styles.optionButton, track === 'BASIC_E' && styles.activeOption]}
                      onPress={() => setTrack('BASIC_E')}
                    >
                      <Text style={[styles.optionText, track === 'BASIC_E' && styles.activeOptionText]}>
                        BASIC Level E
                      </Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={[styles.optionButton, track === 'ENHANCED' && styles.activeOption]}
                      onPress={() => setTrack('ENHANCED')}
                    >
                      <Text style={[styles.optionText, track === 'ENHANCED' && styles.activeOptionText]}>
                        ENHANCED
                      </Text>
                    </TouchableOpacity>
                  </View>
                </View>
              )}

              {modelType === 'ACO_REACH' && (
                <View style={styles.inputGroup}>
                  <Text style={styles.label}>ACO REACH Option</Text>
                  <View style={styles.buttonRow}>
                    <TouchableOpacity
                      style={[styles.optionButton, option === 'Professional' && styles.activeOption]}
                      onPress={() => setOption('Professional')}
                    >
                      <Text style={[styles.optionText, option === 'Professional' && styles.activeOptionText]}>
                        Professional
                      </Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={[styles.optionButton, option === 'Global' && styles.activeOption]}
                      onPress={() => setOption('Global')}
                    >
                      <Text style={[styles.optionText, option === 'Global' && styles.activeOptionText]}>
                        Global
                      </Text>
                    </TouchableOpacity>
                  </View>
                </View>
              )}
            </>
          )}
        </View>

        {/* Action Buttons */}
        <View style={styles.buttonSection}>
          <TouchableOpacity
            style={[styles.actionButton, styles.primaryButton]}
            onPress={runSimulation}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color="#000" />
            ) : (
              <Text style={styles.primaryButtonText}>Run Simulation</Text>
            )}
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.actionButton, styles.secondaryButton]}
            onPress={runComparison}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color="#00ffff" />
            ) : (
              <Text style={styles.secondaryButtonText}>Compare Models</Text>
            )}
          </TouchableOpacity>
        </View>
        {/* Single Model Results */}
        {results && !showComparison && (
          <View style={styles.resultsSection}>
            <Text style={styles.resultsTitle}>Simulation Results</Text>
            <Text style={styles.resultsSubtitle}>{results.aco.name}</Text>
            
            {/* Performance Category */}
            <View style={[
              styles.performanceCard,
              results.performanceCategory === 'High Performer' && styles.highPerformer,
              results.performanceCategory === 'Average Performer' && styles.averagePerformer,
              results.performanceCategory === 'Needs Improvement' && styles.needsImprovement
            ]}>
              <Text style={styles.performanceTitle}>Performance Category</Text>
              <Text style={styles.performanceCategory}>{results.performanceCategory}</Text>
            </View>

            {/* Financial Metrics */}
            <View style={styles.metricsCard}>
              <Text style={styles.cardTitle}>Financial Performance</Text>
              <View style={styles.metricRow}>
                <Text style={styles.metricLabel}>Total Benchmark:</Text>
                <Text style={styles.metricValue}>
                  {formatCurrency(results.financialMetrics.totalBenchmarkExpenditure)}
                </Text>
              </View>
              <View style={styles.metricRow}>
                <Text style={styles.metricLabel}>Total Actual:</Text>
                <Text style={styles.metricValue}>
                  {formatCurrency(results.financialMetrics.totalActualExpenditure)}
                </Text>
              </View>
              <View style={styles.metricRow}>
                <Text style={styles.metricLabel}>Gross Savings:</Text>
                <Text style={[
                  styles.metricValue,
                  results.financialMetrics.grossSavings > 0 ? styles.positive : styles.negative
                ]}>
                  {formatCurrency(results.financialMetrics.grossSavings)}
                </Text>
              </View>
              <View style={styles.metricRow}>
                <Text style={styles.metricLabel}>Savings Rate:</Text>
                <Text style={[
                  styles.metricValue,
                  results.financialMetrics.savingsRate > 0 ? styles.positive : styles.negative
                ]}>
                  {formatPercent(results.financialMetrics.savingsRate)}
                </Text>
              </View>
              <View style={styles.metricRow}>
                <Text style={styles.metricLabel}>Earned Shared Savings:</Text>
                <Text style={[styles.metricValue, styles.highlight]}>
                  {formatCurrency(results.financialMetrics.earnedSharedSavings)}
                </Text>
              </View>
              {results.financialMetrics.owedSharedLosses > 0 && (
                <View style={styles.metricRow}>
                  <Text style={styles.metricLabel}>Owed Shared Losses:</Text>
                  <Text style={[styles.metricValue, styles.negative]}>
                    {formatCurrency(results.financialMetrics.owedSharedLosses)}
                  </Text>
                </View>
              )}
            </View>

            {/* Quality Metrics */}
            <View style={styles.metricsCard}>
              <Text style={styles.cardTitle}>Quality Performance</Text>
              <View style={styles.metricRow}>
                <Text style={styles.metricLabel}>Health Equity Score:</Text>
                <Text style={styles.metricValue}>
                  {results.qualityMetrics.healthEquityAdjustedScore}/100
                </Text>
              </View>
              <View style={styles.metricRow}>
                <Text style={styles.metricLabel}>Quality Standard:</Text>
                <Text style={[
                  styles.metricValue,
                  results.qualityMetrics.qualityPerformanceStandard ? styles.positive : styles.negative
                ]}>
                  {results.qualityMetrics.qualityPerformanceStandard ? 'Met' : 'Not Met'}
                </Text>
              </View>
              <Text style={styles.subCardTitle}>Top CAHPS Scores:</Text>
              <View style={styles.metricRow}>
                <Text style={styles.metricLabel}>Provider Communication:</Text>
                <Text style={styles.metricValue}>
                  {results.qualityMetrics.cahpsScores.providerCommunication}/100
                </Text>
              </View>
              <View style={styles.metricRow}>
                <Text style={styles.metricLabel}>Care Coordination:</Text>
                <Text style={styles.metricValue}>
                  {results.qualityMetrics.cahpsScores.careCoordination}/100
                </Text>
              </View>
            </View>

            {/* Model-Specific Data */}
            {results.modelSpecificData.mssp && (
              <View style={styles.metricsCard}>
                <Text style={styles.cardTitle}>MSSP Specifics</Text>
                <View style={styles.metricRow}>
                  <Text style={styles.metricLabel}>Regional Adjustment:</Text>
                  <Text style={styles.metricValue}>
                    {formatPercent(results.modelSpecificData.mssp.regionalAdjustment * 100)}
                  </Text>
                </View>
                <View style={styles.metricRow}>
                  <Text style={styles.metricLabel}>Min Savings Rate:</Text>
                  <Text style={styles.metricValue}>
                    {formatPercent(results.modelSpecificData.mssp.minimumSavingsRate)}
                  </Text>
                </View>
                <View style={styles.metricRow}>
                  <Text style={styles.metricLabel}>Max Savings Rate:</Text>
                  <Text style={styles.metricValue}>
                    {formatPercent(results.modelSpecificData.mssp.maximumSavingsRate)}
                  </Text>
                </View>
              </View>
            )}

            {results.modelSpecificData.acoReach && (
              <View style={styles.metricsCard}>
                <Text style={styles.cardTitle}>ACO REACH Specifics</Text>
                {results.modelSpecificData.acoReach.discount > 0 && (
                  <View style={styles.metricRow}>
                    <Text style={styles.metricLabel}>Benchmark Discount:</Text>
                    <Text style={styles.metricValue}>
                      {formatPercent(results.modelSpecificData.acoReach.discount * 100)}
                    </Text>
                  </View>
                )}
                <View style={styles.metricRow}>
                  <Text style={styles.metricLabel}>Risk Corridor:</Text>
                  <Text style={styles.metricValue}>
                    {results.modelSpecificData.acoReach.riskCorridor.tier}
                  </Text>
                </View>
                <View style={styles.metricRow}>
                  <Text style={styles.metricLabel}>Retention Rate:</Text>
                  <Text style={styles.metricValue}>
                    {formatPercent(results.modelSpecificData.acoReach.riskCorridor.retentionRate * 100)}
                  </Text>
                </View>
                <View style={styles.metricRow}>
                  <Text style={styles.metricLabel}>Capitation Payments:</Text>
                  <Text style={styles.metricValue}>
                    {formatCurrency(results.modelSpecificData.acoReach.capitationPayments)}
                  </Text>
                </View>
              </View>
            )}

            {/* Recommendations */}
            <View style={styles.metricsCard}>
              <Text style={styles.cardTitle}>Recommendations</Text>
              {results.recommendedActions.map((action, index) => (
                <View key={index} style={styles.recommendationItem}>
                  <Text style={styles.recommendationBullet}>•</Text>
                  <Text style={styles.recommendationText}>{action}</Text>
                </View>
              ))}
            </View>
          </View>
        )}

        {/* Model Comparison Results */}
        {comparison && showComparison && (
          <View style={styles.resultsSection}>
            <Text style={styles.resultsTitle}>Model Comparison</Text>
            <Text style={styles.resultsSubtitle}>{comparison.mssp.aco.name}</Text>
            
            {/* Recommendation */}
            <View style={[
              styles.performanceCard,
              comparison.recommendation === 'MSSP' && styles.averagePerformer,
              comparison.recommendation === 'ACO_REACH' && styles.highPerformer
            ]}>
              <Text style={styles.performanceTitle}>Recommendation</Text>
              <Text style={styles.performanceCategory}>
                {comparison.recommendation === 'MSSP' ? 'Medicare Shared Savings Program' : 
                 comparison.recommendation === 'ACO_REACH' ? 'ACO REACH' : 'Neither Model'}
              </Text>
            </View>

            {/* Side-by-Side Comparison */}
            <View style={styles.comparisonContainer}>
              <View style={styles.comparisonColumn}>
                <Text style={styles.comparisonHeader}>MSSP Enhanced</Text>
                <View style={styles.comparisonMetric}>
                  <Text style={styles.comparisonLabel}>Savings Rate:</Text>
                  <Text style={[
                    styles.comparisonValue,
                    comparison.mssp.financialMetrics.savingsRate > 0 ? styles.positive : styles.negative
                  ]}>
                    {formatPercent(comparison.mssp.financialMetrics.savingsRate)}
                  </Text>
                </View>
                <View style={styles.comparisonMetric}>
                  <Text style={styles.comparisonLabel}>Shared Savings:</Text>
                  <Text style={styles.comparisonValue}>
                    {formatCurrency(comparison.mssp.financialMetrics.earnedSharedSavings)}
                  </Text>
                </View>
                <View style={styles.comparisonMetric}>
                  <Text style={styles.comparisonLabel}>Quality Score:</Text>
                  <Text style={styles.comparisonValue}>
                    {comparison.mssp.qualityMetrics.healthEquityAdjustedScore}/100
                  </Text>
                </View>
                <View style={styles.comparisonMetric}>
                  <Text style={styles.comparisonLabel}>Risk Level:</Text>
                  <Text style={styles.comparisonValue}>Moderate</Text>
                </View>
              </View>

              <View style={styles.comparisonDivider} />

              <View style={styles.comparisonColumn}>
                <Text style={styles.comparisonHeader}>ACO REACH Pro</Text>
                <View style={styles.comparisonMetric}>
                  <Text style={styles.comparisonLabel}>Savings Rate:</Text>
                  <Text style={[
                    styles.comparisonValue,
                    comparison.acoReach.financialMetrics.savingsRate > 0 ? styles.positive : styles.negative
                  ]}>
                    {formatPercent(comparison.acoReach.financialMetrics.savingsRate)}
                  </Text>
                </View>
                <View style={styles.comparisonMetric}>
                  <Text style={styles.comparisonLabel}>Shared Savings:</Text>
                  <Text style={styles.comparisonValue}>
                    {formatCurrency(comparison.acoReach.financialMetrics.earnedSharedSavings)}
                  </Text>
                </View>
                <View style={styles.comparisonMetric}>
                  <Text style={styles.comparisonLabel}>Quality Score:</Text>
                  <Text style={styles.comparisonValue}>
                    {comparison.acoReach.qualityMetrics.healthEquityAdjustedScore}/100
                  </Text>
                </View>
                <View style={styles.comparisonMetric}>
                  <Text style={styles.comparisonLabel}>Risk Level:</Text>
                  <Text style={styles.comparisonValue}>Higher</Text>
                </View>
              </View>
            </View>

            {/* Comparison Factors */}
            <View style={styles.metricsCard}>
              <Text style={styles.cardTitle}>Decision Factors</Text>
              <View style={styles.metricRow}>
                <Text style={styles.metricLabel}>Financial Risk:</Text>
                <Text style={styles.metricValue}>
                  {comparison.comparisonFactors.financialRisk === 'MSSP' ? 'MSSP Lower Risk' : 
                   comparison.comparisonFactors.financialRisk === 'ACO_REACH' ? 'ACO REACH Lower Risk' : 'Equal Risk'}
                </Text>
              </View>
              <View style={styles.metricRow}>
                <Text style={styles.metricLabel}>Market Position:</Text>
                <Text style={styles.metricValue}>
                  {comparison.comparisonFactors.marketPosition === 'MSSP' ? 'MSSP Advantage' : 
                   comparison.comparisonFactors.marketPosition === 'ACO_REACH' ? 'ACO REACH Advantage' : 'Equal Position'}
                </Text>
              </View>
              <View style={styles.metricRow}>
                <Text style={styles.metricLabel}>Operational Readiness:</Text>
                <Text style={styles.metricValue}>
                  {comparison.comparisonFactors.operationalReadiness === 'MSSP' ? 'MSSP Ready' : 
                   comparison.comparisonFactors.operationalReadiness === 'ACO_REACH' ? 'ACO REACH Ready' : 'Both Ready'}
                </Text>
              </View>
            </View>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}
    backgroundColor: '#1a1a1a',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#444',
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#00ffff',
    marginBottom: 12,
    textAlign: 'center',
  },
  subCardTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#0080ff',
    marginTop: 12,
    marginBottom: 8,
  },
  metricRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 6,
  },
  metricLabel: {
    fontSize: 14,
    color: '#bbb',
    flex: 1,
  },
  metricValue: {
    fontSize: 14,
    color: '#fff',
    fontWeight: '600',
    textAlign: 'right',
  },
  positive: {
    color: '#00ff00',
  },
  negative: {
    color: '#ff4000',
  },
  highlight: {
    color: '#00ffff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  recommendationItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  recommendationBullet: {
    color: '#00ffff',
    fontSize: 16,
    marginRight: 8,
    marginTop: 2,
  },
  recommendationText: {
    flex: 1,
    color: '#bbb',
    fontSize: 14,
    lineHeight: 20,
  },
  comparisonContainer: {
    flexDirection: 'row',
    backgroundColor: '#1a1a1a',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#444',
  },
  comparisonColumn: {
    flex: 1,
  },
  comparisonDivider: {
    width: 1,
    backgroundColor: '#444',
    marginHorizontal: 16,
  },
  comparisonHeader: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#00ffff',
    textAlign: 'center',
    marginBottom: 12,
  },
  comparisonMetric: {
    marginBottom: 8,
  },
  comparisonLabel: {
    fontSize: 12,
    color: '#bbb',
    marginBottom: 2,
  },
  comparisonValue: {
    fontSize: 14,
    color: '#fff',
    fontWeight: '600',
  },
});
