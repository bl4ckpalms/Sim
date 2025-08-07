import React from 'react';
import {
  Box,
  Typography,
  Grid,
  Card,
  CardContent,
  useTheme,
} from '@mui/material';
import { styled } from '@mui/material/styles';
import TrendingUpIcon from '@mui/icons-material/TrendingUp';
import TrendingDownIcon from '@mui/icons-material/TrendingDown';
import AttachMoneyIcon from '@mui/icons-material/AttachMoney';
import PeopleIcon from '@mui/icons-material/People';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import WarningIcon from '@mui/icons-material/Warning';

interface HealthcareMetric {
  label: string;
  value: string | number;
  unit?: string;
  trend?: 'up' | 'down' | 'neutral';
  change?: number;
  status?: 'success' | 'warning' | 'error' | 'info';
  description?: string;
  icon?: React.ReactNode;
}

interface HealthcareDataDisplayProps {
  metrics: HealthcareMetric[];
  title?: string;
  layout?: 'grid' | 'list' | 'compact';
  showTrends?: boolean;
  className?: string;
}

const BORDER_RADIUS = 1.5;
const METRIC_MARGIN = 0.5;
const QUALITY_THRESHOLD_HIGH = 85;
const QUALITY_THRESHOLD_MEDIUM = 70;

const StyledCard = styled(Card)(({ theme }) => ({
  borderRadius: theme.spacing(BORDER_RADIUS),
  boxShadow: theme.shadows[2],
  transition: 'transform 0.2s ease-in-out, box-shadow 0.2s ease-in-out',
  '&:hover': {
    transform: 'translateY(-2px)',
    boxShadow: theme.shadows[4],
  },
}));

const MetricValue = styled(Typography)(({ theme }) => ({
  fontWeight: 700,
  fontSize: '1.5rem',
  color: theme.palette.text.primary,
}));

const MetricLabel = styled(Typography)(({ theme }) => ({
  color: theme.palette.text.secondary,
  fontSize: '0.875rem',
  marginBottom: theme.spacing(METRIC_MARGIN),
}));

const StatusIndicator = styled(Box)(({ theme }) => ({
  display: 'flex',
  alignItems: 'center',
  gap: theme.spacing(1),
  marginTop: theme.spacing(1),
}));

/**
 * Healthcare data display component for showing medical metrics and KPIs
 * Provides accessible, responsive display of healthcare data with trends and status
 */
export const HealthcareDataDisplay: React.FC<HealthcareDataDisplayProps> = ({
  metrics,
  title,
  layout = 'grid',
  showTrends = true,
  className,
}) => {
  const theme = useTheme();

  const getTrendIcon = (trend?: 'up' | 'down' | 'neutral') => {
    switch (trend) {
      case 'up':
        return <TrendingUpIcon color='success' />;
      case 'down':
        return <TrendingDownIcon color='error' />;
      default:
        return null;
    }
  };

  const getStatusColor = (status?: string) => {
    switch (status) {
      case 'success':
        return theme.palette.success.main;
      case 'warning':
        return theme.palette.warning.main;
      case 'error':
        return theme.palette.error.main;
      case 'info':
        return theme.palette.info.main;
      default:
        return theme.palette.text.secondary;
    }
  };

  const getStatusIcon = (status?: string) => {
    switch (status) {
      case 'success':
        return <CheckCircleIcon color='success' />;
      case 'warning':
        return <WarningIcon color='warning' />;
      case 'error':
        return <WarningIcon color='error' />;
      default:
        return null;
    }
  };

  const formatValue = (value: string | number, unit?: string) => {
    if (typeof value === 'number') {
      return value.toLocaleString() + (unit !== undefined && unit !== '' ? ` ${unit}` : '');
    }
    return String(value) + (unit !== undefined && unit !== '' ? ` ${unit}` : '');
  };

  const renderMetric = (metric: HealthcareMetric, index: number) => {
    const cardContent = (
      <CardContent>
        <Box display='flex' alignItems='center' justifyContent='space-between'>
          <Box>
            <MetricLabel variant='body2'>{metric.label}</MetricLabel>
            <MetricValue variant='h4'>
              {formatValue(metric.value, metric.unit)}
            </MetricValue>
          </Box>
          {metric.icon !== undefined && metric.icon !== null && (
            <Box color={getStatusColor(metric.status)}>{metric.icon}</Box>
          )}
        </Box>

        {showTrends === true && metric.change !== undefined && (
          <StatusIndicator>
            {getTrendIcon(metric.trend)}
            <Typography
              variant='body2'
              color={metric.trend === 'up' ? 'success.main' : 'error.main'}
              fontWeight='bold'
            >
              {metric.change > 0 ? '+' : ''}
              {metric.change}%
            </Typography>
          </StatusIndicator>
        )}

        {metric.description !== undefined && metric.description !== null && metric.description !== '' && (
          <Typography variant='body2' color='textSecondary' sx={{ mt: 1 }}>
            {metric.description}
          </Typography>
        )}

        {metric.status !== undefined && metric.status !== null && (
          <StatusIndicator>
            {getStatusIcon(metric.status)}
            <Typography variant='body2' color={getStatusColor(metric.status)}>
              {metric.status.charAt(0).toUpperCase() + metric.status.slice(1)}
            </Typography>
          </StatusIndicator>
        )}
      </CardContent>
    );

    if (layout === 'list') {
      return (
        <Box key={index} sx={{ mb: 2 }}>
          <StyledCard>{cardContent}</StyledCard>
        </Box>
      );
    }

    if (layout === 'compact') {
      return (
        <Box key={index} sx={{ p: 1 }}>
          <Box
            display='flex'
            alignItems='center'
            justifyContent='space-between'
          >
            <Typography variant='body2'>{metric.label}</Typography>
            <Typography variant='h6' fontWeight='bold'>
              {formatValue(metric.value, metric.unit)}
            </Typography>
          </Box>
        </Box>
      );
    }

    return (
      <Grid item xs={12} sm={6} md={4} lg={3} key={index}>
        <StyledCard>{cardContent}</StyledCard>
      </Grid>
    );
  };

  return (
    <Box className={className}>
      {title !== undefined && title !== null && title !== '' && (
        <Typography variant='h5' component='h2' gutterBottom fontWeight='bold'>
          {title}
        </Typography>
      )}

      {layout === 'grid' ? (
        <Grid container spacing={3}>
          {metrics.map(renderMetric)}
        </Grid>
      ) : (
        <Box>{metrics.map(renderMetric)}</Box>
      )}
    </Box>
  );
};

// Predefined healthcare metrics for common use cases
export const createACOMetrics = (
  beneficiaries: number,
  savings: number,
  qualityScore: number,
  riskScore: number
): HealthcareMetric[] => [
  {
    label: 'Total Beneficiaries',
    value: beneficiaries,
    icon: <PeopleIcon />,
    description: 'Number of assigned beneficiaries',
  },
  {
    label: 'Shared Savings',
    value: savings,
    unit: '$',
    trend: savings > 0 ? 'up' : 'down',
    icon: <AttachMoneyIcon />,
    description: 'Total shared savings generated',
  },
  {
    label: 'Quality Score',
    value: qualityScore,
    unit: '%',
    status:
      qualityScore >= QUALITY_THRESHOLD_HIGH ? 'success' :
      qualityScore >= QUALITY_THRESHOLD_MEDIUM ? 'warning' : 'error',
    icon: <CheckCircleIcon />,
    description: 'Overall quality performance score',
  },
  {
    label: 'Risk Adjustment Factor',
    value: riskScore,
    status: 'info',
    description: 'Risk adjustment multiplier',
  },
];

export default HealthcareDataDisplay;
