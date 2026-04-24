import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';

import Navigation from './components/Navigation';
import Dashboard from './pages/Dashboard';
import StockAnalysis from './pages/StockAnalysis';
import PortfolioView from './pages/PortfolioView';
import UploadPortfolio from './pages/UploadPortfolio';
import MyPortfolio from './pages/MyPortfolio';
import UploadAndAnalyze from './pages/UploadAndAnalyze';
import PortfolioAnalysis from './pages/PortfolioAnalysis';

const theme = createTheme({
  palette: {
    mode: 'light',
    primary: {
      main: '#1976d2',
    },
    secondary: {
      main: '#dc004e',
    },
    success: {
      main: '#4caf50',
    },
    error: {
      main: '#f44336',
    },
  },
  typography: {
    fontFamily: '"Roboto", "Helvetica", "Arial", sans-serif',
    h4: {
      fontWeight: 600,
    },
    h6: {
      fontWeight: 500,
    },
  },
});

function App() {
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <Router>
        <div className="app-container">
          <Navigation />
          <div className="content-wrapper">
            <Routes>
              <Route path="/" element={<Dashboard />} />
              <Route path="/upload" element={<UploadAndAnalyze />} />
              <Route path="/portfolio-analysis" element={<PortfolioAnalysis />} />
              <Route path="/my-portfolio" element={<MyPortfolio />} />
              <Route path="/portfolio" element={<PortfolioView />} />
              <Route path="/stock/:symbol" element={<StockAnalysis />} />
            </Routes>
          </div>
        </div>
      </Router>
    </ThemeProvider>
  );
}

export default App;
