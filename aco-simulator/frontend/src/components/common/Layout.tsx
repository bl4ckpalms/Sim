import React from 'react';
import {
  Box,
  Container,
  Paper,
  useTheme,
  useMediaQuery,
  AppBar,
  Toolbar,
  Typography,
  CssBaseline,
} from '@mui/material';
import { styled } from '@mui/material/styles';

interface LayoutProps {
  children: React.ReactNode;
  title?: string;
  maxWidth?: 'xs' | 'sm' | 'md' | 'lg' | 'xl' | false;
  showAppBar?: boolean;
  className?: string;
}

const StyledContainer = styled(Container)(({ theme }) => ({
  paddingTop: theme.spacing(3),
  paddingBottom: theme.spacing(3),
  minHeight: '100vh',
  display: 'flex',
  flexDirection: 'column',
}));

const ContentPaper = styled(Paper)(({ theme }) => ({
  padding: theme.spacing(3),
  marginBottom: theme.spacing(3),
  borderRadius: theme.spacing(1),
  boxShadow: theme.shadows[2],
  [theme.breakpoints.down('sm')]: {
    padding: theme.spacing(2),
  },
}));

const StyledAppBar = styled(AppBar)(({ theme }) => ({
  backgroundColor: theme.palette.primary.main,
  boxShadow: theme.shadows[2],
}));

/**
 * Layout component providing consistent structure for healthcare application pages
 * Includes responsive design, accessibility features, and healthcare-focused styling
 */
export const Layout: React.FC<LayoutProps> = ({
  children,
  title,
  maxWidth = 'lg',
  showAppBar = true,
  className,
}) => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));

  return (
    <Box
      className={className}
      sx={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}
    >
      <CssBaseline />

      {showAppBar && (
        <StyledAppBar position='static' elevation={0}>
          <Toolbar>
            <Typography
              variant={isMobile ? 'h6' : 'h5'}
              component='h1'
              sx={{ flexGrow: 1, fontWeight: 600 }}
            >
              {title ?? 'ACO Simulator'}
            </Typography>
          </Toolbar>
        </StyledAppBar>
      )}

      <StyledContainer maxWidth={maxWidth}>
        <ContentPaper elevation={1}>{children}</ContentPaper>
      </StyledContainer>
    </Box>
  );
};

export default Layout;
