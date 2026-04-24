import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { AppBar, Toolbar, Typography, Button, Box } from '@mui/material';
import ShowChartIcon from '@mui/icons-material/ShowChart';
import DashboardIcon from '@mui/icons-material/Dashboard';
import UploadFileIcon from '@mui/icons-material/UploadFile';
import AccountBalanceWalletIcon from '@mui/icons-material/AccountBalanceWallet';

function Navigation() {
  const location = useLocation();

  const isActive = (path) => location.pathname === path;

  return (
    <AppBar position="sticky">
      <Toolbar>
        <ShowChartIcon sx={{ mr: 2 }} />
        <Typography variant="h6" component="div" sx={{ flexGrow: 1 }}>
          Stock Portfolio Analyzer
        </Typography>

        <Box sx={{ display: 'flex', gap: 1 }}>
          <Button
            color="inherit"
            component={Link}
            to="/"
            startIcon={<DashboardIcon />}
            sx={{
              backgroundColor: isActive('/') ? 'rgba(255, 255, 255, 0.2)' : 'transparent',
            }}
          >
            Home
          </Button>

          <Button
            color="inherit"
            component={Link}
            to="/upload"
            startIcon={<UploadFileIcon />}
            sx={{
              backgroundColor: isActive('/upload') ? 'rgba(255, 255, 255, 0.2)' : 'transparent',
            }}
          >
            Upload
          </Button>

          <Button
            color="inherit"
            component={Link}
            to="/portfolio-analysis"
            startIcon={<AccountBalanceWalletIcon />}
            sx={{
              backgroundColor: isActive('/portfolio-analysis') ? 'rgba(255, 255, 255, 0.2)' : 'transparent',
            }}
          >
            My Portfolio
          </Button>
        </Box>
      </Toolbar>
    </AppBar>
  );
}

export default Navigation;
