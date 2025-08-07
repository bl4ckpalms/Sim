import React from 'react';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  Area,
  AreaChart,
} from 'recharts';
import { Box, Typography, useTheme } from '@mui/material';
import { styled } from '@mui/material/styles';

export type ChartType = 'line' | 'bar' | 'pie' | 'area';

export interface ChartDataPoint {
  name: string;
  value: number;
  [key: string]: string | number | undefined;
}

interface HealthcareChartProps {
  data: ChartDataPoint[];
  type: ChartType;
  title?: string;
  xAxisLabel?: string;
  yAxisLabel?: string;
  height?: number;
  colors?: string[];
  showLegend?: boolean;
  showTooltip?: boolean;
  className?: string;
}

const ChartContainer = styled(Box)(({ theme }) => ({
  width: '100%',
  height: '100%',
  padding: theme.spacing(2),
  borderRadius: theme.spacing(1),
  backgroundColor: theme.palette.background.paper,
}));

const CHART_PADDING = 40;

const ChartTitle = styled(Typography)(({ theme }) => ({
  marginBottom: theme.spacing(2),
  fontWeight: 600,
  color: theme.palette.text.primary,
})) as typeof Typography;

const StyledTooltip = styled(Box)(({ theme }) => ({
  backgroundColor: theme.palette.background.paper,
  border: `1px solid ${theme.palette.divider}`,
  borderRadius: theme.spacing(1),
  padding: theme.spacing(1),
  boxShadow: theme.shadows[2],
}));

/**
 * Healthcare-focused chart component with accessibility features
 * Supports multiple chart types optimized for medical data visualization
 */
export const HealthcareChart: React.FC<HealthcareChartProps> = ({
  data,
  type,
  title,
  xAxisLabel,
  yAxisLabel,
  height = 400,
  colors = ['#1976d2', '#4caf50', '#f44336', '#ff9800', '#9c27b0'],
  showLegend = true,
  showTooltip = true,
  className,
}) => {
  const theme = useTheme();

  const defaultColors = [
    theme.palette.primary.main,
    theme.palette.secondary.main,
    theme.palette.error.main,
    theme.palette.warning.main,
    theme.palette.info.main,
  ];

  const chartColors = colors.length > 0 ? colors : defaultColors;

  const CustomTooltip = ({ active, payload, label }: {
    active?: boolean;
    payload?: Array<{
      color: string;
      name: string;
      value: number;
    }>;
    label?: string;
  }) => {
    if (active === true && Array.isArray(payload) && payload.length > 0) {
      return (
        <StyledTooltip>
          <Typography variant='body2' fontWeight='bold'>
            {label ?? ''}
          </Typography>
          {payload.map((entry, index: number) => (
            <Typography key={index} variant='body2' color={entry.color}>
              {`${entry.name}: ${entry.value.toLocaleString()}`}
            </Typography>
          ))}
        </StyledTooltip>
      );
    }
    return null;
  };

  const renderChart = () => {
    switch (type) {
      case 'line':
        return (
          <ResponsiveContainer width='100%' height={height}>
            <LineChart
              data={data}
              margin={{ top: 5, right: 30, left: 20, bottom: 5 }}
            >
              <CartesianGrid
                strokeDasharray='3 3'
                stroke={theme.palette.divider}
              />
              <XAxis
                dataKey='name'
                stroke={theme.palette.text.secondary}
                label={{
                  value: xAxisLabel,
                  position: 'insideBottom',
                  offset: -5,
                }}
              />
              <YAxis
                stroke={theme.palette.text.secondary}
                label={{
                  value: yAxisLabel,
                  angle: -90,
                  position: 'insideLeft',
                }}
              />
              {showTooltip && <Tooltip content={<CustomTooltip />} />}
              {showLegend && <Legend />}
              <Line
                type='monotone'
                dataKey='value'
                stroke={chartColors[0]}
                strokeWidth={2}
                dot={{ fill: chartColors[0], strokeWidth: 2, r: 4 }}
                activeDot={{ r: 6 }}
              />
            </LineChart>
          </ResponsiveContainer>
        );

      case 'bar':
        return (
          <ResponsiveContainer width='100%' height={height}>
            <BarChart
              data={data}
              margin={{ top: 5, right: 30, left: 20, bottom: 5 }}
            >
              <CartesianGrid
                strokeDasharray='3 3'
                stroke={theme.palette.divider}
              />
              <XAxis
                dataKey='name'
                stroke={theme.palette.text.secondary}
                label={{
                  value: xAxisLabel,
                  position: 'insideBottom',
                  offset: -5,
                }}
              />
              <YAxis
                stroke={theme.palette.text.secondary}
                label={{
                  value: yAxisLabel,
                  angle: -90,
                  position: 'insideLeft',
                }}
              />
              {showTooltip && <Tooltip content={<CustomTooltip />} />}
              {showLegend && <Legend />}
              <Bar
                dataKey='value'
                fill={chartColors[0]}
                radius={[4, 4, 0, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        );

      case 'area':
        return (
          <ResponsiveContainer width='100%' height={height}>
            <AreaChart
              data={data}
              margin={{ top: 5, right: 30, left: 20, bottom: 5 }}
            >
              <CartesianGrid
                strokeDasharray='3 3'
                stroke={theme.palette.divider}
              />
              <XAxis
                dataKey='name'
                stroke={theme.palette.text.secondary}
                label={{
                  value: xAxisLabel,
                  position: 'insideBottom',
                  offset: -5,
                }}
              />
              <YAxis
                stroke={theme.palette.text.secondary}
                label={{
                  value: yAxisLabel,
                  angle: -90,
                  position: 'insideLeft',
                }}
              />
              {showTooltip && <Tooltip content={<CustomTooltip />} />}
              {showLegend && <Legend />}
              <Area
                type='monotone'
                dataKey='value'
                stroke={chartColors[0]}
                fill={chartColors[0]}
                fillOpacity={0.3}
              />
            </AreaChart>
          </ResponsiveContainer>
        );

      case 'pie':
        return (
          <ResponsiveContainer width='100%' height={height}>
            <PieChart>
              {showTooltip && <Tooltip content={<CustomTooltip />} />}
              {showLegend && <Legend />}
              <Pie
                data={data}
                cx='50%'
                cy='50%'
                labelLine={false}
                label={({ name, percent }) =>
                  `${name} ${(percent * 100).toFixed(0)}%`
                }
                outerRadius={Math.min(height, 400) / 2 - CHART_PADDING}
                fill='#8884d8'
                dataKey='value'
              >
                {data.map((entry, index) => (
                  <Cell
                    key={`cell-${index}`}
                    fill={chartColors[index % chartColors.length]}
                  />
                ))}
              </Pie>
            </PieChart>
          </ResponsiveContainer>
        );

      default:
        return (
          <Box
            display='flex'
            alignItems='center'
            justifyContent='center'
            height={height}
          >
            <Typography variant='body1' color='textSecondary'>
              Invalid chart type
            </Typography>
          </Box>
        );
    }
  };

  return (
    <ChartContainer className={className}>
      {title !== undefined && title !== '' && (
        <ChartTitle variant='h6' component='h3'>
          {title}
        </ChartTitle>
      )}
      {renderChart()}
    </ChartContainer>
  );
};

export default HealthcareChart;
