import React from 'react';
import {
  Box,
  Grid,
  Typography,
  Card,
  CardContent,
  Slider,
  TextField,
  Chip,
  IconButton,
  Tooltip,
  Divider,
} from '@mui/material';
import InfoIcon from '@mui/icons-material/Info';
import { PatientPopulation } from '../../types/aco';

interface PopulationInputInterfaceProps {
  population: PatientPopulation;
  onChange: (population: PatientPopulation) => void;
  disabled?: boolean;
}

const POPULATION_CATEGORIES = [
  {
    key: 'aged_dual' as const,
    label: 'Aged Dual Eligible',
    description: 'Medicare beneficiaries who are also eligible for Medicaid',
    color: '#1976d2',
    min: 0,
    max: 10000,
    step: 50,
  },
  {
    key: 'aged_non_dual' as const,
    label: 'Aged Non-Dual',
    description: 'Medicare beneficiaries not eligible for Medicaid',
    color: '#42a5f5',
    min: 0,
    max: 10000,
    step: 50,
  },
  {
    key: 'disabled' as const,
    label: 'Disabled',
    description: 'Medicare beneficiaries under 65 with disabilities',
    color: '#66bb6a',
    min: 0,
    max: 5000,
    step: 25,
  },
  {
    key: 'esrd' as const,
    label: 'ESRD',
    description: 'Medicare beneficiaries with End-Stage Renal Disease',
    color: '#ffa726',
    min: 0,
    max: 1000,
    step: 10,
  },
];

/**
 * Interactive population input interface with sliders and real-time validation
 */
export const PopulationInputInterface: React.FC<PopulationInputInterfaceProps> = ({
  population,
  onChange,
  disabled = false,
}) => {
  const handleSliderChange = (category: keyof PatientPopulation, value: number) => {
    const newPopulation = {
      ...population,
      [category]: value,
    };

    // Recalculate total
    const total = newPopulation.aged_dual + newPopulation.aged_non_dual + 
                  newPopulation.disabled + newPopulation.esrd;
    
    newPopulation.total_beneficiaries = total;
    
    onChange(newPopulation);
  };

  const handleTextChange = (category: keyof PatientPopulation, value: string) => {
    const numValue = parseInt(value) || 0;
    handleSliderChange(category, numValue);
  };

  const handleRiskScoreChange = (value: number) => {
    onChange({
      ...population,
      average_risk_score: value,
    });
  };

  const getPercentage = (count: number) => {
    if (population.total_beneficiaries === 0) return '0.0';
    return ((count / population.total_beneficiaries) * 100).toFixed(1);
  };

  const getTotalBeneficiaries = () => {
    return population.aged_dual + population.aged_non_dual + 
           population.disabled + population.esrd;
  };

  return (
    <Box>
      <Typography variant="h6" gutterBottom>
        Population Configuration
      </Typography>
      
      <Typography variant="body2" color="textSecondary" sx={{ mb: 3 }}>
        Adjust the beneficiary population breakdown using the sliders below. The total will be calculated automatically.
      </Typography>

      <Grid container spacing={3}>
        {/* Population Sliders */}
        <Grid item xs={12} md={8}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Beneficiary Categories
              </Typography>
              
              {POPULATION_CATEGORIES.map((category) => (
                <Box key={category.key} sx={{ mb: 3 }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                    <Typography variant="body1" sx={{ flexGrow: 1 }}>
                      {category.label}
                    </Typography>
                    <Chip 
                      label={`${getPercentage(population[category.key])}%`} 
                      size="small"
                      sx={{ backgroundColor: category.color, color: 'white' }}
                    />
                    <Tooltip title={category.description}>
                      <IconButton size="small" sx={{ ml: 1 }}>
                        <InfoIcon fontSize="small" />
                      </IconButton>
                    </Tooltip>
                  </Box>
                  
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                    <Slider
                      value={population[category.key]}
                      onChange={(_, value) => handleSliderChange(category.key, value as number)}
                      min={category.min}
                      max={category.max}
                      step={category.step}
                      disabled={disabled}
                      sx={{
                        color: category.color,
                        '& .MuiSlider-thumb': {
                          backgroundColor: category.color,
                        },
                      }}
                    />
                    <TextField
                      type="number"
                      value={population[category.key]}
                      onChange={(e) => handleTextChange(category.key, e.target.value)}
                      size="small"
                      disabled={disabled}
                      inputProps={{
                        min: category.min,
                        max: category.max,
                        step: category.step,
                        style: { textAlign: 'center', width: '80px' },
                      }}
                    />
                  </Box>
                </Box>
              ))}
            </CardContent>
          </Card>
        </Grid>

        {/* Summary Panel */}
        <Grid item xs={12} md={4}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Population Summary
              </Typography>
              
              <Box sx={{ mb: 2 }}>
                <Typography variant="h4" color="primary" align="center">
                  {getTotalBeneficiaries().toLocaleString()}
                </Typography>
                <Typography variant="body2" color="textSecondary" align="center">
                  Total Beneficiaries
                </Typography>
              </Box>

              <Box sx={{ mb: 3 }}>
                {POPULATION_CATEGORIES.map((category) => (
                  <Box key={category.key} sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                    <Typography variant="body2">{category.label}:</Typography>
                    <Typography variant="body2" fontWeight="bold">
                      {population[category.key].toLocaleString()} ({getPercentage(population[category.key])}%)
                    </Typography>
                  </Box>
                ))}
              </Box>

              <Divider sx={{ my: 2 }} />

              <Typography variant="body2" gutterBottom>
                Average Risk Score
              </Typography>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                <Slider
                  value={population.average_risk_score}
                  onChange={(_, value) => handleRiskScoreChange(value as number)}
                  min={0.5}
                  max={5.0}
                  step={0.01}
                  disabled={disabled}
                  sx={{ flexGrow: 1 }}
                />
                <TextField
                  type="number"
                  value={population.average_risk_score}
                  onChange={(e) => handleRiskScoreChange(parseFloat(e.target.value) || 0)}
                  size="small"
                  disabled={disabled}
                  inputProps={{
                    min: 0.5,
                    max: 5.0,
                    step: 0.01,
                    style: { textAlign: 'center', width: '60px' },
                  }}
                />
              </Box>
              <Typography variant="caption" color="textSecondary">
                HCC Risk Adjustment Factor
              </Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
};