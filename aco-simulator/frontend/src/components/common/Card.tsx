import React from 'react';
import {
  Card as MuiCard,
  CardContent,
  CardHeader,
  CardActions,
  Typography,
  Box,
  Chip,
  IconButton,
} from '@mui/material';
import { styled } from '@mui/material/styles';
import InfoIcon from '@mui/icons-material/Info';
import WarningIcon from '@mui/icons-material/Warning';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';

interface HealthcareCardProps {
  title: string;
  subtitle?: string;
  children: React.ReactNode;
  actions?: React.ReactNode;
  status?: 'success' | 'warning' | 'info' | 'error';
  icon?: React.ReactNode;
  className?: string;
  elevation?: number;
  onInfoClick?: () => void;
}

const BORDER_RADIUS = 1.5;

const StyledCard = styled(MuiCard)(({ theme }) => ({
  borderRadius: theme.spacing(BORDER_RADIUS),
  boxShadow: theme.shadows[2],
  transition: 'box-shadow 0.3s ease-in-out',
  '&:hover': {
    boxShadow: theme.shadows[4],
  },
}));

const StatusChip = styled(Chip)(({ theme }) => ({
  marginLeft: theme.spacing(1),
  '& .MuiChip-icon': {
    fontSize: '1rem',
  },
}));

const CardHeaderContent = styled(Box)(({ theme }) => ({
  display: 'flex',
  alignItems: 'center',
  gap: theme.spacing(1),
}));

/**
 * Healthcare-focused Card component with status indicators and accessibility features
 * Designed for displaying medical data, ACO metrics, and healthcare information
 */
export const HealthcareCard: React.FC<HealthcareCardProps> = ({
  title,
  subtitle,
  children,
  actions,
  status,
  icon,
  className = '',
  elevation = 2,
  onInfoClick,
}) => {
  const getStatusIcon = () => {
    switch (status) {
      case 'success':
        return <CheckCircleIcon />;
      case 'warning':
        return <WarningIcon />;
      case 'error':
        return <WarningIcon />;
      case 'info':
      default:
        return <InfoIcon />;
    }
  };

  const getStatusColor = () => {
    switch (status) {
      case 'success':
        return 'success';
      case 'warning':
        return 'warning';
      case 'error':
        return 'error';
      case 'info':
      default:
        return 'info';
    }
  };

  return (
    <StyledCard className={className} elevation={elevation}>
      <CardHeader
        title={
          <CardHeaderContent>
            {icon !== undefined && icon !== null && (
              <Box sx={{ display: 'flex', alignItems: 'center' }}>{icon}</Box>
            )}
            <Typography variant='h6' component='h2' sx={{ fontWeight: 600 }}>
              {title}
            </Typography>
            {status && (
              <StatusChip
                icon={getStatusIcon()}
                label={status}
                size='small'
                color={getStatusColor()}
                variant='outlined'
              />
            )}
          </CardHeaderContent>
        }
        subheader={subtitle}
        action={
          onInfoClick && (
            <IconButton
              onClick={onInfoClick}
              aria-label='More information'
              size='small'
              color='primary'
            >
              <InfoIcon />
            </IconButton>
          )
        }
      />
      <CardContent>{children}</CardContent>
      {actions !== undefined && actions !== null && <CardActions>{actions}</CardActions>}
    </StyledCard>
  );
};

export default HealthcareCard;
