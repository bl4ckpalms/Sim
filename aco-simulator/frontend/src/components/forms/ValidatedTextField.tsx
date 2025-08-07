import React from 'react';
import {
  TextField,
  TextFieldProps,
  FormControl,
  InputAdornment,
} from '@mui/material';
import { styled } from '@mui/material/styles';

interface ValidatedTextFieldProps
  extends Omit<TextFieldProps, 'error' | 'helperText'> {
  error?: string | boolean;
  helperText?: string;
  required?: boolean;
  validation?: {
    minLength?: number;
    maxLength?: number;
    pattern?: RegExp;
    custom?: (value: string) => string | null;
  };
  leftAdornment?: React.ReactNode;
  rightAdornment?: React.ReactNode;
}

const StyledFormControl = styled(FormControl)(({ theme }) => ({
  marginBottom: theme.spacing(2),
  '& .MuiInputBase-root': {
    borderRadius: theme.spacing(1),
  },
}));

const StyledTextField = styled(TextField)(({ theme }) => ({
  '& .MuiOutlinedInput-root': {
    '& fieldset': {
      borderColor: theme.palette.divider,
    },
    '&:hover fieldset': {
      borderColor: theme.palette.primary.main,
    },
    '&.Mui-focused fieldset': {
      borderColor: theme.palette.primary.main,
    },
  },
}));

/**
 * Validated text field component for healthcare forms
 * Provides built-in validation for healthcare-specific data formats
 */
export const ValidatedTextField: React.FC<ValidatedTextFieldProps> = ({
  error = false,
  helperText = '',
  required = false,
  validation,
  leftAdornment,
  rightAdornment,
  label,
  ...props
}) => {
  const [internalError, setInternalError] = React.useState<string>('');
  const [internalHelperText, setInternalHelperText] =
    React.useState<string>('');

  const validateValue = (value: string): string | null => {
    if (required === true && (value === undefined || value === null || value.trim() === '')) {
      return 'This field is required';
    }

    if (validation?.minLength !== undefined && value.length < validation.minLength) {
      return `Minimum ${validation.minLength} characters required`;
    }

    if (validation?.maxLength !== undefined && value.length > validation.maxLength) {
      return `Maximum ${validation.maxLength} characters allowed`;
    }

    if (validation?.pattern !== undefined && !validation.pattern.test(value)) {
      return 'Invalid format';
    }

    if (validation?.custom !== undefined) {
      return validation.custom(value);
    }

    return null;
  };

  const handleBlur = (event: React.FocusEvent<HTMLInputElement>) => {
    const errorMessage = validateValue(event.target.value);
    setInternalError(errorMessage ?? '');
    setInternalHelperText(errorMessage ?? helperText ?? '');

    if (props.onBlur !== undefined) {
      props.onBlur(event);
    }
  };

  const handleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    // Clear error on change
    if (internalError !== '') {
      setInternalError('');
      setInternalHelperText(helperText ?? '');
    }

    if (props.onChange !== undefined) {
      props.onChange(event);
    }
  };

  const hasError = Boolean(error) || Boolean(internalError);
  const displayHelperText = error ?? internalHelperText ?? helperText ?? '';

  return (
    <StyledFormControl fullWidth error={hasError}>
      <StyledTextField
        {...props}
        label={label}
        error={hasError}
        helperText={displayHelperText}
        required={required}
        onBlur={handleBlur}
        onChange={handleChange}
        InputProps={{
          startAdornment: leftAdornment !== undefined && leftAdornment !== null ? (
            <InputAdornment position='start'>{leftAdornment}</InputAdornment>
          ) : undefined,
          endAdornment: rightAdornment !== undefined && rightAdornment !== null ? (
            <InputAdornment position='end'>{rightAdornment}</InputAdornment>
          ) : undefined,
          ...props.InputProps,
        }}
        inputProps={{
          'aria-invalid': hasError,
          'aria-describedby': hasError === true
            ? `${props.id ?? 'textfield'}-helper-text`
            : undefined,
          ...props.inputProps,
        }}
      />
    </StyledFormControl>
  );
};

export default ValidatedTextField;
