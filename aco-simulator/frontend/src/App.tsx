import React from 'react';
import { ThemeProvider, CssBaseline, Box } from '@mui/material';
import { healthcareTheme } from './theme';
import { SimulationPage } from './pages/Simulation/SimulationPage';

function App() {
  return (
    <ThemeProvider theme={healthcareTheme}>
      <CssBaseline />
      <Box sx={{ 
        minHeight: '100vh',
        backgroundColor: 'background.default',
      }}>
        <SimulationPage />
      </Box>
    </ThemeProvider>
  );
}

export default App;
