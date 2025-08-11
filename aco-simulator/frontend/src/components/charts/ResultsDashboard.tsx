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

  // Prepare chart data from backend response
  const savingsDistributionData = Array.from(
    { length: 50 },
    (_, i) => {
      const binValue = i * 1000 - 25000;
      // Create a simple distribution based on the statistical summary
      const mean = results.summary_statistics.shared_savings.mean;
      const std = results.summary_statistics.shared_savings.std;
      const frequency = Math.exp(-0.5 * Math.pow((binValue - mean) / std, 2)) / (std * Math.sqrt(2 * Math.PI));
      return {
        bin: binValue,
        frequency: frequency * 1000, // Scale for visibility
      };
    }
  );

  const confidenceIntervalData = [
    {
      percentile: '5th',
      value: results.summary_statistics.shared_savings.p5,
    },
    {
      percentile: '25th',
      value: results.summary_statistics.shared_savings.p25,
    },
    {
      percentile: '50th (Median)',
      value: results.summary_statistics.shared_savings.median,
    },
    {
      percentile: '75th',
      value: results.summary_statistics.shared_savings.p75,
    },
    {
      percentile: '95th',
      value: results.summary_statistics.shared_savings.p95,
    },
  ];

  const performanceMetrics = [
    {
      name: 'Expected Savings',
      value: results.summary_statistics.expected_shared_savings,
      color: '#4caf50',
    },
    {
      name: 'Expected Losses',
      value: Math.abs(results.summary_statistics.expected_shared_losses),
      color: '#f44336',
    },
    {
      name: 'Max Potential Savings',
      value: results.risk_metrics.maximum_potential_savings,
      color: '#2196f3',
    },
    {
      name: 'Net Expected',
      value: results.summary_statistics.expected_shared_savings - Math.abs(results.summary_statistics.expected_shared_losses),
      color: '#ff9800',
    },
  ];

  return (
    <Box sx={{ p: 3 }}>
      <Typography variant="h4" gutterBottom>
        Simulation Results
      </Typography>
      
      <Typography variant="body1" color="textSecondary" sx={{ mb: 3 }}>
        Monte Carlo simulation completed with {results.simulation_parameters.iterations.toLocaleString()} iterations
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
                {((results.summary_statistics.expected_shared_savings / (results.summary_statistics.per_capita_expenditures.mean * 10000)) * 100).toFixed(1)}%
              </Typography>
              <Chip
                label={results.summary_statistics.expected_shared_savings > 0 ? 'Positive' : 'Negative'}
                color={results.summary_statistics.expected_shared_savings > 0 ? 'success' : 'error'}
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
                ${results.summary_statistics.expected_shared_savings.toLocaleString()}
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
                ${results.risk_metrics.maximum_potential_savings.toLocaleString()}
              </Typography>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} md={3}>
          <Card>
            <CardContent>
              <Typography variant="h6" color="primary">
                Probability of Savings
              </Typography>
              <Typography variant="h4">
                {(results.summary_statistics.probability_of_savings * 100).toFixed(1)}%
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

        {/* Risk Metrics */}
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Risk Metrics
              </Typography>
              <Box sx={{ p: 2 }}>
                <Typography variant="body2" gutterBottom>
                  Value at Risk (95%): ${results.risk_metrics.value_at_risk_95.savings.toLocaleString()}
                </Typography>
                <Typography variant="body2" gutterBottom>
                  Max Potential Loss: ${results.risk_metrics.maximum_potential_loss.toLocaleString()}
                </Typography>
                <Typography variant="body2" gutterBottom>
                  Max Potential Savings: ${results.risk_metrics.maximum_potential_savings.toLocaleString()}
                </Typography>
                <Typography variant="body2" gutterBottom>
                  Confidence Level: {(results.simulation_parameters.confidence_level * 100).toFixed(0)}%
                </Typography>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        {/* Summary Statistics */}
        <Grid item xs={12}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Statistical Summary
              </Typography>
              <Grid container spacing={2}>
                <Grid item xs={12} md={6}>
                  <Typography variant="body2" gutterBottom>
                    <strong>Shared Savings Statistics:</strong>
                  </Typography>
                  <Typography variant="body2">Mean: ${results.summary_statistics.shared_savings.mean.toLocaleString()}</Typography>
                  <Typography variant="body2">Median: ${results.summary_statistics.shared_savings.median.toLocaleString()}</Typography>
                  <Typography variant="body2">Std Dev: ${results.summary_statistics.shared_savings.std.toLocaleString()}</Typography>
                </Grid>
                <Grid item xs={12} md={6}>
                  <Typography variant="body2" gutterBottom>
                    <strong>Per Capita Expenditures:</strong>
                  </Typography>
                  <Typography variant="body2">Mean: ${results.summary_statistics.per_capita_expenditures.mean.toLocaleString()}</Typography>
                  <Typography variant="body2">Median: ${results.summary_statistics.per_capita_expenditures.median.toLocaleString()}</Typography>
                  <Typography variant="body2">Std Dev: ${results.summary_statistics.per_capita_expenditures.std.toLocaleString()}</Typography>
                </Grid>
              </Grid>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
};