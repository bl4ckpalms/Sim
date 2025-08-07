import React from 'react';
import { CircularProgress, Box, Typography } from '@mui/material';
import { styled } from '@mui/material/styles';

interface LoadingSpinnerProps {
  size?: number;
  message?: string;
  fullScreen?: boolean;
  className?: string;
}

const LoadingContainer = styled(Box)<{ fullScreen: boolean }>(({ theme, fullScreen }) => ({
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  justifyContent: 'center',
  gap: theme.spacing(2),
  ...(fullScreen && {
    position: 'fixed',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: theme.palette.background.default,
    zIndex: theme.zIndex.modal,
  }),
  ...(fullScreen === false && {
    padding: theme.spacing(4),
    minHeight: 200,
  }),
}));

const LoadingMessage = styled(Typography)(({ theme }) => ({
  color: theme.palette.text.secondary,
  textAlign: 'center',
}));

/**
 * LoadingSpinner component for async operations in healthcare applications
 * Provides visual feedback during data loading with accessibility support
 */
export const LoadingSpinner: React.FC<LoadingSpinnerProps> = ({
  size = 40,
  message = 'Loading healthcare data...',
  fullScreen = false,
  className,
}) => {
  return (
    <LoadingContainer fullScreen={fullScreen} className={className}>
      <CircularProgress
        size={size}
        aria-label={message}
        aria-busy="true"
        aria-live="polite"
      />
      {message && (
        <LoadingMessage variant="body2" role="status">
          {message}
        </LoadingMessage>
      )}
    </LoadingContainer>
  );
};

export default LoadingSpinner;