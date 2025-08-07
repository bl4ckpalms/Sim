import React from 'react';
import {
  Box,
  Typography,
  Divider,
  Paper,
} from '@mui/material';

interface FormSectionProps {
  title: string;
  description?: string;
  children: React.ReactNode;
  className?: string;
  elevation?: number;
}

/**
 * FormSection component for organizing healthcare forms
 * Provides consistent section styling and structure for complex forms
 */
export const FormSection: React.FC<FormSectionProps> = ({
  title,
  description,
  children,
  className,
  elevation = 2,
}) => {
  return (
    <Paper
      elevation={elevation}
      sx={{
        p: 3,
        mb: 3,
        borderRadius: 2,
      }}
      className={className}
    >
      <Box mb={2}>
        <Typography variant="h6" component="h3" gutterBottom fontWeight={600}>
          {title}
        </Typography>
        {description && (
          <Typography variant="body2" color="text.secondary">
            {description}
          </Typography>
        )}
      </Box>
      <Divider sx={{ mb: 2 }} />
      <Box>
        {children}
      </Box>
    </Paper>
  );
};

export default FormSection;