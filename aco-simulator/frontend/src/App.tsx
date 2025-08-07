import React, { Suspense } from 'react';
import { Container, Typography, Box, Card, CardContent, CircularProgress } from '@mui/material';
import { HealthcareThemeProvider } from './theme/ThemeProvider';
import { ErrorBoundary } from './components/common/ErrorBoundary';

/**
 * Loading fallback component for Suspense boundaries
 */
const LoadingFallback: React.FC = () => (
  <Box
    display="flex"
    flexDirection="column"
    alignItems="center"
    justifyContent="center"
    minHeight="200px"
    p={3}
  >
    <CircularProgress size={40} sx={{ mb: 2 }} />
    <Typography variant="body2" color="text.secondary">
      Loading healthcare application...
    </Typography>
  </Box>
);

/**
 * Main Application Content Component
 * 
 * Separated from App component to allow for proper error boundary wrapping
 */
const AppContent: React.FC = () => {
  return (
    <Container maxWidth='lg' sx={{ py: 4 }}>
      <Box sx={{ textAlign: 'center', mb: 4 }}>
        <Typography variant='h1' component='h1' gutterBottom>
          ACO Simulator
        </Typography>
        <Typography
          variant='h2'
          component='h2'
          color='text.secondary'
          gutterBottom
        >
          Healthcare Value-Based Care Decision Support
        </Typography>
      </Box>

      <Card elevation={2}>
        <CardContent sx={{ p: 4 }}>
          <Typography variant='h3' component='h3' gutterBottom>
            Welcome to the ACO Simulator
          </Typography>
          <Typography variant='body1' paragraph>
            This application helps healthcare organizations evaluate
            Accountable Care Organization (ACO) contracts through advanced
            financial modeling and Monte Carlo simulation.
          </Typography>
          <Typography variant='body2' color='text.secondary'>
            The healthcare-focused application has been successfully configured
            with:
          </Typography>
          <Box component='ul' sx={{ mt: 2, pl: 3 }}>
            <Typography component='li' variant='body2'>
              Professional healthcare color palette with WCAG 2.1 AA
              compliance
            </Typography>
            <Typography component='li' variant='body2'>
              Responsive breakpoints optimized for desktop and tablet
              interfaces
            </Typography>
            <Typography component='li' variant='body2'>
              Healthcare-appropriate typography system for medical data
              readability
            </Typography>
            <Typography component='li' variant='body2'>
              Accessible components with proper focus indicators and touch
              targets
            </Typography>
            <Typography component='li' variant='body2'>
              Comprehensive security suite with CSP, XSS protection, and secure cookies
            </Typography>
            <Typography component='li' variant='body2'>
              Global error boundaries with healthcare-safe error handling
            </Typography>
            <Typography component='li' variant='body2'>
              Build optimization with code splitting and lazy loading preparation
            </Typography>
          </Box>
        </CardContent>
      </Card>
    </Container>
  );
};

/**
 * Main Application Component
 *
 * Root component for the ACO Simulator frontend application.
 * Implements comprehensive error handling, loading states, and healthcare-focused architecture.
 * 
 * Features:
 * - Global error boundary for healthcare-safe error handling
 * - Suspense boundaries for code splitting and lazy loading
 * - Healthcare-focused Material-UI theme provider
 * - Proper TypeScript interfaces and accessibility support
 */
const App: React.FC = () => {
  return (
    <ErrorBoundary>
      <HealthcareThemeProvider>
        <Suspense fallback={<LoadingFallback />}>
          <AppContent />
        </Suspense>
      </HealthcareThemeProvider>
    </ErrorBoundary>
  );
};

export default App;
