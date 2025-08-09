import React from 'react';
import {
  Alert,
  AlertTitle,
  Box,
  Collapse,
  IconButton,
} from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import { styled } from '@mui/material/styles';

export type AlertSeverity = 'success' | 'info' | 'warning' | 'error';

interface AlertBannerProps {
  severity: AlertSeverity;
  title?: string;
  message: string;
  action?: React.ReactNode;
  onClose?: () => void;
  className?: string;
  dismissible?: boolean;
  open?: boolean;
}

const StyledAlert = styled(Alert)(({ theme }) => ({
  borderRadius: theme.spacing(1),
  marginBottom: theme.spacing(2),
  '& .MuiAlert-icon': {
    fontSize: '1.5rem',
  },
}));

const AlertContainer = styled(Box)(() => ({
  width: '100%',
}));

/**
 * AlertBanner component for healthcare notifications and alerts
 * Provides consistent styling and accessibility for important messages
 */
export const AlertBanner: React.FC<AlertBannerProps> = ({
  severity,
  title,
  message,
  action,
  onClose,
  className,
  dismissible = false,
  open = true,
}) => {
  const [isOpen, setIsOpen] = React.useState(open);

  React.useEffect(() => {
    setIsOpen(open);
  }, [open]);

  const handleClose = () => {
    setIsOpen(false);
    onClose?.();
  };

  const getAlertTitle = () => {
    if (title) return title;
    
    switch (severity) {
      case 'success':
        return 'Success';
      case 'info':
        return 'Information';
      case 'warning':
        return 'Warning';
      case 'error':
        return 'Error';
      default:
        return undefined;
    }
  };

  const alertAction = dismissible ? (
    <IconButton
      aria-label="close"
      color="inherit"
      size="small"
      onClick={handleClose}
    >
      <CloseIcon fontSize="inherit" />
    </IconButton>
  ) : action;

  if (!isOpen) {
    return null;
  }

  return (
    <AlertContainer className={className}>
      <Collapse in={isOpen}>
        <StyledAlert
          severity={severity}
          action={alertAction}
          role="alert"
          aria-live="polite"
          aria-atomic="true"
        >
          {getAlertTitle() && (
            <AlertTitle>{getAlertTitle()}</AlertTitle>
          )}
          {message}
        </StyledAlert>
      </Collapse>
    </AlertContainer>
  );
};

export default AlertBanner;