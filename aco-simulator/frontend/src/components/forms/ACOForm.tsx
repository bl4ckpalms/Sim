import React from 'react';
import {
  Box,
  Grid,
  Button,
  Divider,
  FormControlLabel,
  Switch,
} from '@mui/material';
import { ValidatedTextField } from './ValidatedTextField';
import { HealthcareCard } from '../common/Card';
import AccountBalanceIcon from '@mui/icons-material/AccountBalance';
import TrendingUpIcon from '@mui/icons-material/TrendingUp';

interface ACOFormData {
  organizationName: string;
  totalBeneficiaries: number;
  benchmarkYear: number;
  performanceYear: number;
  sharedSavingsRate: number;
  qualityScore: number;
  enableRiskAdjustment: boolean;
}

interface ACOFormProps {
  onSubmit: (data: ACOFormData) => void;
  initialData?: Partial<ACOFormData>;
  loading?: boolean;
}

const MIN_BENCHMARK_YEAR = 2010;

/**
 * ACO configuration form component for healthcare organizations
 * Provides validated input fields for ACO simulation parameters
 */
export const ACOForm: React.FC<ACOFormProps> = ({
  onSubmit,
  initialData = {},
  loading = false,
}) => {
  const [formData, setFormData] = React.useState<ACOFormData>({
    organizationName: '',
    totalBeneficiaries: 0,
    benchmarkYear: new Date().getFullYear() - 1,
    performanceYear: new Date().getFullYear(),
    sharedSavingsRate: 50,
    qualityScore: 85,
    enableRiskAdjustment: true,
    ...initialData,
  });

  const [errors, setErrors] = React.useState<Record<string, string>>({});

  const handleChange =
    (field: keyof ACOFormData) =>
    (event: React.ChangeEvent<HTMLInputElement>) => {
      const value = event.target.value;
      const numericFields: (keyof ACOFormData)[] = [
        'totalBeneficiaries',
        'benchmarkYear',
        'performanceYear',
        'sharedSavingsRate',
        'qualityScore',
      ];

      setFormData(prev => ({
        ...prev,
        [field]: numericFields.includes(field) ? Number(value) : value,
      }));

      // Clear error when user starts typing
      if (errors[field]) {
        setErrors(prev => ({ ...prev, [field]: '' }));
      }
    };

  const handleSwitchChange =
    (field: keyof ACOFormData) =>
    (event: React.ChangeEvent<HTMLInputElement>) => {
      setFormData(prev => ({
        ...prev,
        [field]: event.target.checked,
      }));
    };

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!formData.organizationName.trim()) {
      newErrors['organizationName'] = 'Organization name is required';
    }

    if (formData.totalBeneficiaries <= 0) {
      newErrors['totalBeneficiaries'] = 'Must have at least 1 beneficiary';
    }

    if (formData.sharedSavingsRate < 0 || formData.sharedSavingsRate > 100) {
      newErrors['sharedSavingsRate'] =
        'Shared savings rate must be between 0-100%';
    }

    if (formData.qualityScore < 0 || formData.qualityScore > 100) {
      newErrors['qualityScore'] = 'Quality score must be between 0-100';
    }

    if (
      formData.benchmarkYear < MIN_BENCHMARK_YEAR ||
      formData.benchmarkYear > new Date().getFullYear()
    ) {
      newErrors['benchmarkYear'] =
        `Benchmark year must be between ${MIN_BENCHMARK_YEAR}-current year`;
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

  return (
    <HealthcareCard
      title='ACO Configuration'
      subtitle='Configure your Accountable Care Organization parameters'
      icon={<AccountBalanceIcon />}
    >
      <Box component='form' onSubmit={handleSubmit} noValidate>
        <Grid container spacing={3}>
          <Grid item xs={12} md={6}>
            <ValidatedTextField
              label='Organization Name'
              value={formData.organizationName}
              onChange={handleChange('organizationName')}
              error={errors['organizationName'] !== undefined && errors['organizationName'] !== ''}
              helperText={errors['organizationName'] ?? ''}
              required
              fullWidth
              validation={{
                minLength: 2,
                maxLength: 100,
              }}
            />
          </Grid>

          <Grid item xs={12} md={6}>
            <ValidatedTextField
              label='Total Beneficiaries'
              type='number'
              value={formData.totalBeneficiaries.toString()}
              onChange={handleChange('totalBeneficiaries')}
              error={errors['totalBeneficiaries'] !== undefined && errors['totalBeneficiaries'] !== ''}
              helperText={errors['totalBeneficiaries'] ?? ''}
              required
              fullWidth
              validation={{
                custom: value => {
                  const num = Number(value);
                  if (isNaN(num) || num <= 0) {
                    return 'Must be a positive number';
                  }
                  return null;
                },
              }}
            />
          </Grid>

          <Grid item xs={12} md={6}>
            <ValidatedTextField
              label='Benchmark Year'
              type='number'
              value={formData.benchmarkYear.toString()}
              onChange={handleChange('benchmarkYear')}
              error={errors['benchmarkYear'] !== undefined && errors['benchmarkYear'] !== ''}
              helperText={errors['benchmarkYear'] ?? ''}
              required
              fullWidth
            />
          </Grid>

          <Grid item xs={12} md={6}>
            <ValidatedTextField
              label='Performance Year'
              type='number'
              value={formData.performanceYear.toString()}
              onChange={handleChange('performanceYear')}
              required
              fullWidth
            />
          </Grid>

          <Grid item xs={12} md={6}>
            <ValidatedTextField
              label='Shared Savings Rate (%)'
              type='number'
              value={formData.sharedSavingsRate.toString()}
              onChange={handleChange('sharedSavingsRate')}
              error={errors['sharedSavingsRate'] !== undefined && errors['sharedSavingsRate'] !== ''}
              helperText={errors['sharedSavingsRate'] ?? ''}
              required
              fullWidth
              inputProps={{ min: 0, max: 100, step: 0.1 }}
            />
          </Grid>

          <Grid item xs={12} md={6}>
            <ValidatedTextField
              label='Quality Score (%)'
              type='number'
              value={formData.qualityScore.toString()}
              onChange={handleChange('qualityScore')}
              error={errors['qualityScore'] !== undefined && errors['qualityScore'] !== ''}
              helperText={errors['qualityScore'] ?? ''}
              required
              fullWidth
              inputProps={{ min: 0, max: 100, step: 0.1 }}
            />
          </Grid>

          <Grid item xs={12}>
            <FormControlLabel
              control={
                <Switch
                  checked={formData.enableRiskAdjustment}
                  onChange={handleSwitchChange('enableRiskAdjustment')}
                  color='primary'
                />
              }
              label='Enable Risk Adjustment'
            />
          </Grid>

          <Grid item xs={12}>
            <Divider sx={{ my: 2 }} />
            <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 2 }}>
              <Button
                type='submit'
                variant='contained'
                color='primary'
                disabled={loading}
                startIcon={<TrendingUpIcon />}
              >
                {loading ? 'Processing...' : 'Run Simulation'}
              </Button>
            </Box>
          </Grid>
        </Grid>
      </Box>
    </HealthcareCard>
  );
};

export default ACOForm;
