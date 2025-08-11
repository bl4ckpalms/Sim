import React, { useState } from 'react';
import {
  Box,
  Container,
  Typography,
  Stepper,
  Step,
  StepLabel,
  Button,
  Paper,
  Alert,
  CircularProgress,
} from '@mui/material';
import { EnhancedACOForm } from '../../components/forms/EnhancedACOForm';
import { PopulationInputInterface } from '../../components/forms/PopulationInputInterface';
import { ResultsDashboard } from '../../components/charts/ResultsDashboard';
import { ModelComparisonInterface } from '../../components/charts/ModelComparisonInterface';
import { pdfExportService } from '../../utils/pdfExport';
import { ACOConfiguration, SimulationResults, ContractType } from '../../types/aco';
import { simulationService } from '../../services/api/simulationService';

const STEPS = [
  'Configure ACO',
  'Population Details',
  'Run Simulation',
  'View Results',
  'Compare Models',
];

/**
 * Main simulation page that orchestrates the entire ACO simulation workflow
 */
export const SimulationPage: React.FC = () => {
  const [activeStep, setActiveStep] = useState(0);
  const [configuration, setConfiguration] = useState<ACOConfiguration>({
    aco_name: '',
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
  });
  const [results, setResults] = useState<SimulationResults | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedModel, setSelectedModel] = useState<ContractType>(configuration.contract_type);

  const handleNext = () => {
    setActiveStep((prevActiveStep) => prevActiveStep + 1);
  };

  const handleBack = () => {
    setActiveStep((prevActiveStep) => prevActiveStep - 1);
  };

  const handleConfigurationSubmit = (config: ACOConfiguration) => {
    setConfiguration(config);
    handleNext();
  };

  const handlePopulationChange = (population: any) => {
    setConfiguration(prev => ({ ...prev, population }));
  };

  const handleRunSimulation = async () => {
    setLoading(true);
    setError(null);

    try {
      const simulationResults = await simulationService.runSimulation(configuration);
      setResults(simulationResults);
      handleNext();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to run simulation');
    } finally {
      setLoading(false);
    }
  };

  const handleExportPDF = async () => {
    if (!results) return;

    try {
      await pdfExportService.exportSimulationResults(results, configuration);
    } catch (err) {
      console.error('Failed to export PDF:', err);
      setError('Failed to export PDF. Please try again.');
    }
  };

  const handleExportCSV = () => {
    if (!results) return;

    const csvData = [
      {
        'ACO Name': configuration.aco_name,
        'Contract Type': configuration.contract_type,
        'Total Beneficiaries': configuration.population.total_beneficiaries,
        'Expected Shared Savings': results.summary_statistics.expected_shared_savings,
        'Expected Shared Losses': results.summary_statistics.expected_shared_losses,
        'Probability of Savings': results.summary_statistics.probability_of_savings,
        'Max Potential Savings': results.risk_metrics.maximum_potential_savings,
        'Max Potential Loss': results.risk_metrics.maximum_potential_loss,
        'Value at Risk (95%)': results.risk_metrics.value_at_risk_95.savings,
        'Iterations': results.simulation_parameters.iterations,
        'Processing Time (ms)': results.processing_time_ms || 0,
      },
    ];

    pdfExportService.exportToCSV(csvData, `aco-simulation-${configuration.aco_name}.csv`);
  };

  const getStepContent = () => {
    switch (activeStep) {
      case 0:
        return (
          <EnhancedACOForm
            onSubmit={handleConfigurationSubmit}
            initialData={configuration}
            loading={loading}
          />
        );
      
      case 1:
        return (
          <Box>
            <Typography variant="h5" gutterBottom>
              Population Details
            </Typography>
            <PopulationInputInterface
              population={configuration.population}
              onChange={handlePopulationChange}
              disabled={loading}
            />
          </Box>
        );
      
      case 2:
        return (
          <Box sx={{ textAlign: 'center', py: 4 }}>
            <Typography variant="h5" gutterBottom>
              Ready to Run Simulation
            </Typography>
            <Typography variant="body1" color="textSecondary" sx={{ mb: 3 }}>
              Review your configuration and run the Monte Carlo simulation
            </Typography>
            {error && (
              <Alert severity="error" sx={{ mb: 2 }}>
                {error}
              </Alert>
            )}
            {loading ? (
              <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2 }}>
                <CircularProgress />
                <Typography>Running simulation with 10,000 iterations...</Typography>
              </Box>
            ) : (
              <Button
                variant="contained"
                size="large"
                onClick={handleRunSimulation}
                disabled={loading}
              >
                Run Simulation
              </Button>
            )}
          </Box>
        );
      
      case 3:
        return (
          <Box>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
              <Typography variant="h5">
                Simulation Results
              </Typography>
              <Box sx={{ display: 'flex', gap: 1 }}>
                <Button variant="outlined" onClick={handleExportPDF}>
                  Export PDF
                </Button>
                <Button variant="outlined" onClick={handleExportCSV}>
                  Export CSV
                </Button>
              </Box>
            </Box>
            {results && (
              <ResultsDashboard
                results={results}
                loading={loading}
              />
            )}
          </Box>
        );
      
      case 4:
        return (
          <Box>
            <Typography variant="h5" gutterBottom>
              Model Comparison
            </Typography>
            {results && (
              <Box sx={{ p: 3 }}>
                <Typography variant="h6" gutterBottom>
                  Current Model Performance: {results.contract_type}
                </Typography>
                <Typography variant="body1" color="textSecondary" sx={{ mb: 2 }}>
                  Expected Shared Savings: ${results.summary_statistics.expected_shared_savings.toLocaleString()}
                </Typography>
                <Typography variant="body1" color="textSecondary" sx={{ mb: 2 }}>
                  Probability of Savings: {(results.summary_statistics.probability_of_savings * 100).toFixed(1)}%
                </Typography>
                <Typography variant="body1" color="textSecondary">
                  This simulation shows the performance of the {results.contract_type} contract model.
                  To compare with other models, run additional simulations with different contract types.
                </Typography>
              </Box>
            )}
          </Box>
        );
      
      default:
        return null;
    }
  };

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      <Paper elevation={3} sx={{ p: 4, mb: 4 }}>
        <Typography variant="h4" gutterBottom align="center">
          ACO Simulation Platform
        </Typography>
        <Typography variant="body1" color="textSecondary" align="center" sx={{ mb: 4 }}>
          Configure and run Monte Carlo simulations for ACO contract evaluation
        </Typography>

        <Stepper activeStep={activeStep} sx={{ mb: 4 }}>
          {STEPS.map((label) => (
            <Step key={label}>
              <StepLabel>{label}</StepLabel>
            </Step>
          ))}
        </Stepper>

        {error && (
          <Alert severity="error" sx={{ mb: 2 }}>
            {error}
          </Alert>
        )}

        <Box sx={{ minHeight: 400 }}>
          {getStepContent()}
        </Box>

        <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 4 }}>
          <Button
            disabled={activeStep === 0 || loading}
            onClick={handleBack}
          >
            Back
          </Button>
          
          <Box sx={{ display: 'flex', gap: 1 }}>
            {activeStep === 1 && (
              <Button
                variant="contained"
                onClick={handleNext}
                disabled={loading}
              >
                Continue to Simulation
              </Button>
            )}
            
            {activeStep === 3 && (
              <Button
                variant="contained"
                onClick={handleNext}
                disabled={loading}
              >
                Compare Models
              </Button>
            )}
            
            {activeStep === 4 && (
              <Button
                variant="contained"
                onClick={() => setActiveStep(0)}
              >
                Run New Simulation
              </Button>
            )}
          </Box>
        </Box>
      </Paper>
    </Container>
  );
};