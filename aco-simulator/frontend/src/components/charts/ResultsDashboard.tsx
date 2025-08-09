import React from 'react';
import {
  Box,
  Grid,
  Card,
  CardContent,
  Typography,
  Chip,
  LinearProgress,
  Alert,
} from '@mui/material';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  AreaChart,
  Area,
} from 'recharts';
import { SimulationResults } from '../../types/aco';

interface ResultsDashboardProps {
  results: SimulationResults;
  loading?: boolean;
}

const COLORS = ['#1976d2', '#42a5f5', '#66bb6a', '#ffa726', '#ef5350'];

/**
 * Comprehensive results dashboard with interactive charts
 */
export const ResultsDashboard: React.FC<ResultsDashboardProps> = ({
  results,
  loading = false,
}) => {
  if (loading) {
    return (
      <Box sx={{ p: 3 }}>
        <Typography variant="h5" gutterBottom>
          Running Simulation...
        </Typography>
        <LinearProgress />
      </Box>
    );
  }

  if (!results) {
    return (
      <Box sx={{ p: 3 }}>
        <Alert severity="info">
          Run a simulation to see results
        </Alert>
      </Box>
    );
  }

  // Prepare chart data
  const savingsDistributionData = Array.from(
    { length: 50 },
    (_, i) => ({
      bin: i * 1000 - 25000,
      frequency: results.financial_projections.savings_distribution[i] || 0,
    })
  );

  const confidenceIntervalData = [
    {
      percentile: '5th',
      value: results.financial_projections.confidence_intervals.lower_5th,
    },
    {
      percentile: '25th',
      value: results.financial_projections.confidence_intervals.lower_25th,
    },
    {
      percentile: '50th (Median)',
      value: results.financial_projections.confidence_intervals.median,
    },
    {
      percentile: '75th',
      value: results.financial_projections.confidence_intervals.upper_75th,
    },
    {
      percentile: '95th',
      value: results.financial_projections.confidence_intervals.upper_95th,
    },
  ];

  const performanceMetrics = [
    {
      name: 'Expected Savings',
      value: results.financial_projections.expected_savings,
      color: '#4caf50',
    },
    {
      name: 'Expected Losses',
      value: Math.abs(results.financial_projections.expected_losses),
      color: '#f44336',
    },
    {
      name: 'Quality Bonus',
      value: results.quality_impact.quality_bonus,
      color: '#2196f3',
    },
    {
      name: 'Net Impact',
      value: results.financial_projections.expected_savings + results.quality_impact.net_quality_impact,
      color: '#ff9800',
    },
  ];

  return (
    <Box sx={{ p: 3 }}>
      <Typography variant="h4" gutterBottom>
        Simulation Results
      </Typography>
      
      <Typography variant="body1" color="textSecondary" sx={{ mb: 3 }}>
        Monte Carlo simulation completed with {results.iterations.toLocaleString()} iterations
      </Typography>

      {/* Key Metrics */}
      <Grid container spacing={3} sx={{ mb: 3 }}>
        <Grid item xs={12} md={3}>
          <Card>
            <CardContent>
              <Typography variant="h6" color="primary">
                Expected ROI
              </Typography>
              <Typography variant="h4">
                {(results.financial_projections.expected_roi * 100).toFixed(1)}%
              </Typography>
              <Chip 
                label={results.financial_projections.expected_roi > 0 ? 'Positive' : 'Negative'}
                color={results.financial_projections.expected_roi > 0 ? 'success' : 'error'}
                size="small"
              />
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} md={3}>
          <Card>
            <CardContent>
              <Typography variant="h6" color="primary">
                Expected Savings
              </Typography>
              <Typography variant="h4">
                ${results.financial_projections.expected_savings.toLocaleString()}
              </Typography>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} md={3}>
          <Card>
            <CardContent>
              <Typography variant="h6" color="primary">
                Quality Impact
              </Typography>
              <Typography variant="h4">
                ${results.quality_impact.net_quality_impact.toLocaleString()}
              </Typography>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} md={3}>
          <Card>
            <CardContent>
              <Typography variant="h6" color="primary">
                Confidence Level
              </Typography>
              <Typography variant="h4">
                95%
              </Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Charts Grid */}
      <Grid container spacing={3}>
        {/* Savings Distribution */}
        <Grid item xs={12} md={8}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Savings Distribution
              </Typography>
              <ResponsiveContainer width="100%" height={300}>
                <AreaChart data={savingsDistributionData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis 
                    dataKey="bin" 
                    label={{ value: 'Savings Amount ($)', position: 'insideBottom', offset: -5 }}
                  />
                  <YAxis label={{ value: 'Frequency', angle: -90, position: 'insideLeft' }} />
                  <Tooltip 
                    formatter={(value: number) => [value.toLocaleString(), 'Frequency']}
                    labelFormatter={(label: number) => `$${label.toLocaleString()}`}
                  />
                  <Area 
                    type="monotone" 
                    dataKey="frequency" 
                    stroke="#1976d2" 
                    fill="#1976d2" 
                    fillOpacity={0.6}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </Grid>

        {/* Confidence Intervals */}
        <Grid item xs={12} md={4}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Confidence Intervals
              </Typography>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={confidenceIntervalData} layout="horizontal">
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis type="number" />
                  <YAxis dataKey="percentile" type="category" width={80} />
                  <Tooltip 
                    formatter={(value: number) => [`$${value.toLocaleString()}`, 'Value']}
                  />
                  <Bar dataKey="value" fill="#1976d2" />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </Grid>

        {/* Performance Metrics */}
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Financial Performance
              </Typography>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={performanceMetrics}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" />
                  <YAxis />
                  <Tooltip 
                    formatter={(value: number) => [`$${value.toLocaleString()}`, 'Amount']}
                  />
                  <Bar dataKey="value">
                    {performanceMetrics.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </Grid>

        {/* Risk Adjustment */}
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Risk Adjustment Factors
              </Typography>
              <Box sx={{ p: 2 }}>
                <Typography variant="body2" gutterBottom>
                  HCC Score: {results.risk_adjustment.hcc_score.toFixed(3)}
                </Typography>
                <Typography variant="body2" gutterBottom>
                  Regional Factor: {(results.risk_adjustment.regional_factor * 100).toFixed(1)}%
                </Typography>
                <Typography variant="body2" gutterBottom>
                  National Factor: {(results.risk_adjustment.national_factor * 100).toFixed(1)}%
                </Typography>
                <Typography variant="body2" gutterBottom>
                  Final Adjustment: {(results.risk_adjustment.final_adjustment * 100).toFixed(1)}%
                </Typography>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        {/* Recommendations */}
        <Grid item xs={12}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Model Recommendations
              </Typography>
              <Grid container spacing={2}>
                {results.recommendations.map((rec, index) => (
                  <Grid item xs={12} md={4} key={index}>
                    <Card variant="outlined">
                      <CardContent>
                        <Typography variant="h6" color="primary">
                          {rec.model}
                        </Typography>
                        <Typography variant="body2" gutterBottom>
                          Expected ROI: {(rec.expected_roi * 100).toFixed(1)}%
                        </Typography>
                        <Typography variant="body2" gutterBottom>
                          Risk Level: {rec.risk_level}
                        </Typography>
                        <Typography variant="body2">
                          {rec.recommendation}
                        </Typography>
                        <Chip 
                          label={`${(rec.confidence * 100).toFixed(0)}% confidence`}
                          size="small"
                          sx={{ mt: 1 }}
                        />
                      </CardContent>
                    </Card>
                  </Grid>
                ))}
              </Grid>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
};