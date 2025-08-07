import React from 'react';
import {
  AppBar,
  Toolbar,
  Typography,
  Button,
  Box,
  IconButton,
  Menu,
  MenuItem,
  useTheme,
  useMediaQuery,
  Drawer,
  List,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
} from '@mui/material';
import { styled } from '@mui/material/styles';
import MenuIcon from '@mui/icons-material/Menu';
import DashboardIcon from '@mui/icons-material/Dashboard';
import AssessmentIcon from '@mui/icons-material/Assessment';
import SettingsIcon from '@mui/icons-material/Settings';
import HelpIcon from '@mui/icons-material/Help';
import AccountCircleIcon from '@mui/icons-material/AccountCircle';

interface NavigationItem {
  label: string;
  path: string;
  icon: React.ReactNode;
  description?: string;
}

interface NavigationProps {
  currentPath?: string;
  onNavigate?: (path: string) => void;
  userName?: string;
  userRole?: string;
}

const StyledAppBar = styled(AppBar)(({ theme }) => ({
  backgroundColor: theme.palette.primary.main,
  boxShadow: theme.shadows[2],
  zIndex: theme.zIndex.drawer + 1,
}));

// LogoTypography component is available for future use
// const LogoTypography = styled(Typography)(({ theme }) => ({
//   flexGrow: 1,
//   fontWeight: 700,
//   color: theme.palette.common.white,
//   textDecoration: 'none',
// }));

const NavButton = styled(Button)(({ theme }) => ({
  color: theme.palette.common.white,
  marginLeft: theme.spacing(1),
  '&:hover': {
    backgroundColor: theme.palette.primary.dark,
  },
}));

const MobileMenuButton = styled(IconButton)(({ theme }) => ({
  color: theme.palette.common.white,
  marginRight: theme.spacing(2),
}));

const DrawerContainer = styled(Box)(({ theme }) => ({
  width: 280,
  paddingTop: theme.spacing(8),
}));

const navigationItems: NavigationItem[] = [
  {
    label: 'Dashboard',
    path: '/dashboard',
    icon: <DashboardIcon />,
    description: 'View ACO performance overview',
  },
  {
    label: 'Simulation',
    path: '/simulation',
    icon: <AssessmentIcon />,
    description: 'Run new ACO simulations',
  },
  {
    label: 'Results',
    path: '/results',
    icon: <SettingsIcon />,
    description: 'View simulation results',
  },
  {
    label: 'Help',
    path: '/help',
    icon: <HelpIcon />,
    description: 'Documentation and support',
  },
];

/**
 * Accessible navigation component for healthcare application
 * Includes responsive design, keyboard navigation, and screen reader support
 */
export const Navigation: React.FC<NavigationProps> = ({
  currentPath = '/dashboard',
  onNavigate,
  userName = 'User',
  userRole = 'Healthcare Provider',
}) => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const [mobileOpen, setMobileOpen] = React.useState(false);
  const [anchorEl, setAnchorEl] = React.useState<null | HTMLElement>(null);

  const handleDrawerToggle = () => {
    setMobileOpen(!mobileOpen);
  };

  const handleMenuOpen = (event: React.MouseEvent<HTMLElement>) => {
    setAnchorEl(event.currentTarget);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
  };

  const handleNavigation = (path: string) => {
    if (onNavigate) {
      onNavigate(path);
    }
    setMobileOpen(false);
  };

  const drawer = (
    <DrawerContainer>
      <List>
        {navigationItems.map(item => (
          <ListItem key={item.path} disablePadding>
            <ListItemButton
              selected={currentPath === item.path}
              onClick={() => handleNavigation(item.path)}
              aria-label={`Navigate to ${item.label}`}
              aria-description={item.description}
            >
              <ListItemIcon sx={{ color: 'primary.main' }}>
                {item.icon}
              </ListItemIcon>
              <ListItemText primary={item.label} secondary={item.description} />
            </ListItemButton>
          </ListItem>
        ))}
      </List>
    </DrawerContainer>
  );

  const desktopNavigation = (
    <Box sx={{ display: 'flex', alignItems: 'center' }}>
      {navigationItems.map(item => (
        <NavButton
          key={item.path}
          onClick={() => handleNavigation(item.path)}
          aria-label={`Navigate to ${item.label}`}
          aria-current={currentPath === item.path ? 'page' : undefined}
          variant={currentPath === item.path ? 'outlined' : 'text'}
          size='small'
        >
          {item.label}
        </NavButton>
      ))}
    </Box>
  );

  return (
    <>
      <StyledAppBar position='fixed'>
        <Toolbar>
          {isMobile && (
            <MobileMenuButton
              edge='start'
              onClick={handleDrawerToggle}
              aria-label='Toggle navigation menu'
              aria-controls='mobile-navigation'
              aria-expanded={mobileOpen}
            >
              <MenuIcon />
            </MobileMenuButton>
          )}

          <Box
            component='button'
            onClick={() => handleNavigation('/')}
            aria-label='ACO Simulator Home'
            sx={{
              cursor: 'pointer',
              border: 'none',
              background: 'none',
              padding: 0,
              fontSize: '1.25rem',
              fontWeight: 700,
              color: 'white',
              textDecoration: 'none',
              fontFamily: 'Roboto, Helvetica, Arial, sans-serif',
            }}
          >
            ACO Simulator
          </Box>

          {!isMobile && desktopNavigation}

          <Box sx={{ flexGrow: 1 }} />

          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <Typography variant='body2' sx={{ color: 'white' }}>
              {userName}
            </Typography>
            <IconButton
              onClick={handleMenuOpen}
              aria-label='User account menu'
              aria-controls='user-menu'
              aria-haspopup='true'
              size='small'
              sx={{ color: 'white' }}
            >
              <AccountCircleIcon />
            </IconButton>
          </Box>
        </Toolbar>
      </StyledAppBar>

      <Menu
        id='user-menu'
        anchorEl={anchorEl}
        open={Boolean(anchorEl)}
        onClose={handleMenuClose}
        MenuListProps={{
          'aria-labelledby': 'user-menu-button',
        }}
      >
        <MenuItem onClick={handleMenuClose} disabled>
          <Typography variant='body2'>{userRole}</Typography>
        </MenuItem>
        <MenuItem onClick={handleMenuClose}>Profile</MenuItem>
        <MenuItem onClick={handleMenuClose}>Settings</MenuItem>
        <MenuItem onClick={handleMenuClose}>Logout</MenuItem>
      </Menu>

      {isMobile && (
        <Drawer
          variant='temporary'
          open={mobileOpen}
          onClose={handleDrawerToggle}
          ModalProps={{
            keepMounted: true, // Better open performance on mobile
          }}
          sx={{
            display: { xs: 'block', sm: 'block', md: 'none' },
            '& .MuiDrawer-paper': { boxSizing: 'border-box', width: 280 },
          }}
        >
          {drawer}
        </Drawer>
      )}
    </>
  );
};

export default Navigation;
