import React from 'react';
import {
  Box,
  Grid,
  Button,
  Divider,
  FormControlLabel,
  Switch,
  MenuItem,
  Typography,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  Chip,
} from '@mui/material';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import { ValidatedTextField } from './ValidatedTextField';
import { HealthcareCard } from '../common/Card';
import AccountBalanceIcon from '@mui/icons-material/AccountBalance';
import TrendingUpIcon from '@mui/icons-material/TrendingUp';
import { ContractType, ACOConfiguration } from '../../types/aco';

interface EnhancedACOFormProps {
  onSubmit: (data: ACOConfiguration) => void;
  initialData?: Partial<ACOConfiguration>;
  loading?: boolean;
}

const CONTRACT_TYPE_OPTIONS = [
  { value: ContractType.MSSP_BASIC_E, label: 'MSSP Basic Level E', description: 'Shared Savings Program - Basic track with 40% savings rate' },
  { value: ContractType.MSSP_ENHANCED, label: 'MSSP Enhanced', description: 'Shared Savings Program - Enhanced track with 75% savings rate' },
  { value: ContractType.REACH_PROFESSIONAL, label: 'REACH Professional', description: 'Realizing Equity, Access, and Community Health - Professional model' },
  { value: ContractType.REACH_GLOBAL, label: 'REACH Global', description: 'Realizing Equity, Access, and Community Health - Global model' },
];

/**
 * Enhanced ACO configuration form with population breakdown
 * Provides comprehensive configuration for ACO simulation parameters
 */
export const EnhancedACOForm: React.FC<EnhancedACOFormProps> = ({
  onSubmit,
  initialData = {},
  loading = false,
}) => {
  const [formData, setFormData] = React.useState<ACOConfiguration>({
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
    ...initialData,
  });

  const [errors, setErrors] = React.useState<Record<string, string>>({});
  const [expanded, setExpanded] = React.useState<string>('basic');

  const handleChange = (field: string, value: any) => {
    setFormData(prev => {
      const newData = { ...prev };
      
      if (field === 'aco_name') {
        newData.aco_name = value;
      } else if (field === 'contract_type') {
        newData.contract_type = value;
      } else if (field === 'county_fips') {
        newData.county_fips = value;
      } else if (field === 'quality_score.total_score') {
        newData.quality_score.total_score = value;
      } else if (field === 'quality_score.meets_quality_standard') {
        newData.quality_score.meets_quality_standard = value;
      } else if (field === 'quality_score.quality_bonus_eligible') {
        newData.quality_score.quality_bonus_eligible = value;
      } else if (field === 'benchmark.historical_benchmark') {
        newData.benchmark.historical_benchmark = value;
      } else if (field === 'benchmark.updated_benchmark') {
        newData.benchmark.updated_benchmark = value;
      } else if (field === 'benchmark.regional_adjustment') {
        newData.benchmark.regional_adjustment = value;
      } else if (field === 'benchmark.national_trend') {
        newData.benchmark.national_trend = value;
      } else if (field === 'population.average_risk_score') {
        newData.population.average_risk_score = value;
      }
      
      return newData;
    });

    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: '' }));
    }
  };

  const handlePopulationChange = (category: keyof typeof formData.population, value: number) => {
    const newPopulation = {
      ...formData.population,
      [category]: value,
    };

    // Recalculate total beneficiaries
    const total = newPopulation.aged_dual + newPopulation.aged_non_dual + 
                  newPopulation.disabled + newPopulation.esrd;
    
    newPopulation.total_beneficiaries = total;
    
    setFormData(prev => ({
      ...prev,
      population: newPopulation,
    }));
  };

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!formData.aco_name.trim()) {
      newErrors['aco_name'] = 'ACO name is required';
    }

    if (formData.population.total_beneficiaries <= 0) {
      newErrors['population.total_beneficiaries'] = 'Must have at least 1 beneficiary';
    }

    if (formData.quality_score.total_score < 0 || formData.quality_score.total_score > 100) {
      newErrors['quality_score.total_score'] = 'Quality score must be between 0-100';
    }

    if (formData.benchmark.historical_benchmark <= 0) {
      newErrors['benchmark.historical_benchmark'] = 'Historical benchmark must be positive';
    }

    if (formData.population.average_risk_score <= 0) {
      newErrors['population.average_risk_score'] = 'Risk score must be positive';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    if (validateForm()) {
      onSubmit(formData);
    }
  };

  const getPopulationPercentage = (count: number) => {
    return ((count / formData.population.total_beneficiaries) * 100).toFixed(1);
  };

  const populationBreakdown = [
    { key: 'aged_dual', label: 'Aged Dual Eligible', color: '#1976d2' },
    { key: 'aged_non_dual', label: 'Aged Non-Dual', color: '#42a5f5' },
    { key: 'disabled', label: 'Disabled', color: '#66bb6a' },
    { key: 'esrd', label: 'ESRD', color: '#ffa726' },
  ];

  return (
    <HealthcareCard
      title="ACO Configuration"
      subtitle="Configure your Accountable Care Organization for simulation"
      icon={<AccountBalanceIcon />}
    >
      <Box component="form" onSubmit={handleSubmit} noValidate>
        <Grid container spacing={3}>
          {/* Basic Information */}
          <Grid item xs={12}>
            <Accordion 
              expanded={expanded === 'basic'} 
              onChange={(_, isExpanded) => setExpanded(isExpanded ? 'basic' : '')}
            >
              <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                <Typography variant="h6">Basic Information</Typography>
              </AccordionSummary>
              <AccordionDetails>
                <Grid container spacing={3}>
                  <Grid item xs={12} md={8}>
                    <ValidatedTextField
                      label="ACO Name"
                      value={formData.aco_name}
                      onChange={(e) => handleChange('aco_name', e.target.value)}
                      error={!!errors['aco_name']}
                      helperText={errors['aco_name'] || ''}
                      required
                      fullWidth
                    />
                  </Grid>
                  <Grid item xs={12} md={4}>
                    <ValidatedTextField
                      label="County FIPS Code"
                      value={formData.county_fips || ''}
                      onChange={(e) => handleChange('county_fips', e.target.value)}
                      helperText="5-digit county code (e.g., 06013)"
                      fullWidth
                    />
                  </Grid>
                  <Grid item xs={12}>
                    <ValidatedTextField
                      select
                      label="Contract Type"
                      value={formData.contract_type}
                      onChange={(e) => handleChange('contract_type', e.target.value)}
                      required
                      fullWidth
                    >
                      {CONTRACT_TYPE_OPTIONS.map((option) => (
                        <MenuItem key={option.value} value={option.value}>
                          <Box>
                            <Typography variant="body1">{option.label}</Typography>
                            <Typography variant="caption" color="textSecondary">
                              {option.description}
                            </Typography>
                          </Box>
                        </MenuItem>
                      ))}
                    </ValidatedTextField>
                  </Grid>
                </Grid>
              </AccordionDetails>
            </Accordion>
          </Grid>

          {/* Population Breakdown */}
          <Grid item xs={12}>
            <Accordion 
              expanded={expanded === 'population'} 
              onChange={(_, isExpanded) => setExpanded(isExpanded ? 'population' : '')}
            >
              <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                <Typography variant="h6">Population Breakdown</Typography>
                <Chip 
                  label={`${formData.population.total_beneficiaries.toLocaleString()} total beneficiaries`} 
                  size="small" 
                  sx={{ ml: 2 }}
                />
              </AccordionSummary>
              <AccordionDetails>
                <Grid container spacing={3}>
                  {populationBreakdown.map(({ key, label, color }) => (
                    <Grid item xs={12} md={6} key={key}>
                      <ValidatedTextField
                        label={`${label} Beneficiaries`}
                        type="number"
                        value={formData.population[key as keyof typeof formData.population]}
                        onChange={(e) => handlePopulationChange(key as keyof typeof formData.population, Number(e.target.value))}
                        required
                        fullWidth
                        InputProps={{
                          endAdornment: (
                            <Chip 
                              label={`${getPopulationPercentage(formData.population[key as keyof typeof formData.population])}%`} 
                              size="small"
                              sx={{ backgroundColor: color, color: 'white' }}
                            />
                          ),
                        }}
                      />
                    </Grid>
                  ))}
                  <Grid item xs={12} md={6}>
                    <ValidatedTextField
                      label="Average Risk Score"
                      type="number"
                      value={formData.population.average_risk_score}
                      onChange={(e) => handleChange('population.average_risk_score', Number(e.target.value))}
                      required
                      fullWidth
                      inputProps={{ step: 0.01, min: 0.5, max: 5.0 }}
                      helperText="Hierarchical Condition Category (HCC) risk score"
                    />
                  </Grid>
                </Grid>
              </AccordionDetails>
            </Accordion>
          </Grid>

          {/* Financial Parameters */}
          <Grid item xs={12}>
            <Accordion 
              expanded={expanded === 'financial'} 
              onChange={(_, isExpanded) => setExpanded(isExpanded ? 'financial' : '')}
            >
              <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                <Typography variant="h6">Financial Parameters</Typography>
              </AccordionSummary>
              <AccordionDetails>
                <Grid container spacing={3}>
                  <Grid item xs={12} md={6}>
                    <ValidatedTextField
                      label="Historical Benchmark ($)"
                      type="number"
                      value={formData.benchmark.historical_benchmark}
                      onChange={(e) => handleChange('benchmark.historical_benchmark', Number(e.target.value))}
                      required
                      fullWidth
                      inputProps={{ min: 0, step: 0.01 }}
                    />
                  </Grid>
                  <Grid item xs={12} md={6}>
                    <ValidatedTextField
                      label="Updated Benchmark ($)"
                      type="number"
                      value={formData.benchmark.updated_benchmark}
                      onChange={(e) => handleChange('benchmark.updated_benchmark', Number(e.target.value))}
                      required
                      fullWidth
                      inputProps={{ min: 0, step: 0.01 }}
                    />
                  </Grid>
                  <Grid item xs={12} md={6}>
                    <ValidatedTextField
                      label="Regional Adjustment (%)"
                      type="number"
                      value={formData.benchmark.regional_adjustment * 100}
                      onChange={(e) => handleChange('benchmark.regional_adjustment', Number(e.target.value) / 100)}
                      required
                      fullWidth
                      inputProps={{ min: -50, max: 50, step: 0.1 }}
                    />
                  </Grid>
                  <Grid item xs={12} md={6}>
                    <ValidatedTextField
                      label="National Trend (%)"
                      type="number"
                      value={formData.benchmark.national_trend * 100}
                      onChange={(e) => handleChange('benchmark.national_trend', Number(e.target.value) / 100)}
                      required
                      fullWidth
                      inputProps={{ min: -20, max: 20, step: 0.1 }}
                    />
                  </Grid>
                </Grid>
              </AccordionDetails>
            </Accordion>
          </Grid>

          {/* Quality Parameters */}
          <Grid item xs={12}>
            <Accordion 
              expanded={expanded === 'quality'} 
              onChange={(_, isExpanded) => setExpanded(isExpanded ? 'quality' : '')}
            >
              <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                <Typography variant="h6">Quality Parameters</Typography>
              </AccordionSummary>
              <AccordionDetails>
                <Grid container spacing={3}>
                  <Grid item xs={12} md={6}>
                    <ValidatedTextField
                      label="Quality Score (%)"
                      type="number"
                      value={formData.quality_score.total_score}
                      onChange={(e) => handleChange('quality_score.total_score', Number(e.target.value))}
                      required
                      fullWidth
                      inputProps={{ min: 0, max: 100, step: 0.1 }}
                    />
                  </Grid>
                  <Grid item xs={12} md={6}>
                    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, mt: 1 }}>
                      <FormControlLabel
                        control={
                          <Switch
                            checked={formData.quality_score.meets_quality_standard}
                            onChange={(e) => handleChange('quality_score.meets_quality_standard', e.target.checked)}
                            color="primary"
                          />
                        }
                        label="Meets Quality Standard"
                      />
                      <FormControlLabel
                        control={
                          <Switch
                            checked={formData.quality_score.quality_bonus_eligible}
                            onChange={(e) => handleChange('quality_score.quality_bonus_eligible', e.target.checked)}
                            color="primary"
                          />
                        }
                        label="Quality Bonus Eligible"
                      />
                    </Box>
                  </Grid>
                </Grid>
              </AccordionDetails>
            </Accordion>
          </Grid>

          {/* Submit Button */}
          <Grid item xs={12}>
            <Divider sx={{ my: 2 }} />
            <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 2 }}>
              <Button
                type="submit"
                variant="contained"
                color="primary"
                disabled={loading}
                startIcon={<TrendingUpIcon />}
                size="large"
              >
                {loading ? 'Running Simulation...' : 'Run Monte Carlo Simulation'}
              </Button>
            </Box>
          </Grid>
        </Grid>
      </Box>
    </HealthcareCard>
  );
};

export default EnhancedACOForm;