import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Container,
  Paper,
  Typography,
  TextField,
  Button,
  Box,
  Grid,
  Card,
  CardContent,
} from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import TrendingUpIcon from '@mui/icons-material/TrendingUp';

function Dashboard() {
  const [searchSymbol, setSearchSymbol] = useState('');
  const navigate = useNavigate();

  const popularStocks = [
    { symbol: 'RELIANCE', name: 'Reliance Industries' },
    { symbol: 'TCS', name: 'Tata Consultancy Services' },
    { symbol: 'INFY', name: 'Infosys' },
    { symbol: 'HDFCBANK', name: 'HDFC Bank' },
    { symbol: 'ICICIBANK', name: 'ICICI Bank' },
    { symbol: 'TATAMOTORS', name: 'Tata Motors' },
    { symbol: 'ITC', name: 'ITC Limited' },
    { symbol: 'WIPRO', name: 'Wipro' },
  ];

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchSymbol.trim()) {
      navigate(`/stock/${searchSymbol.toUpperCase()}`);
    }
  };

  const handleStockClick = (symbol) => {
    navigate(`/stock/${symbol}`);
  };

  return (
    <Container maxWidth="lg" sx={{ mt: 4 }}>
      <Paper elevation={3} sx={{ p: 4, mb: 4 }}>
        <Typography variant="h4" gutterBottom align="center">
          Welcome to Stock Portfolio Analyzer
        </Typography>
        <Typography variant="body1" align="center" color="text.secondary" paragraph>
          Analyze your Indian stock portfolio with advanced technical indicators
        </Typography>

        <Box component="form" onSubmit={handleSearch} sx={{ mt: 4 }}>
          <Grid container spacing={2} justifyContent="center">
            <Grid item xs={12} md={8}>
              <TextField
                fullWidth
                label="Enter Stock Symbol"
                placeholder="e.g., RELIANCE, TCS, INFY"
                value={searchSymbol}
                onChange={(e) => setSearchSymbol(e.target.value)}
                variant="outlined"
              />
            </Grid>
            <Grid item xs={12} md={4}>
              <Button
                fullWidth
                variant="contained"
                size="large"
                type="submit"
                startIcon={<SearchIcon />}
                sx={{ height: '56px' }}
              >
                Analyze Stock
              </Button>
            </Grid>
          </Grid>
        </Box>
      </Paper>

      <Typography variant="h5" gutterBottom sx={{ mt: 4, mb: 2 }}>
        <TrendingUpIcon sx={{ mr: 1, verticalAlign: 'middle' }} />
        Popular Indian Stocks
      </Typography>

      <Grid container spacing={2}>
        {popularStocks.map((stock) => (
          <Grid item xs={12} sm={6} md={3} key={stock.symbol}>
            <Card
              sx={{
                cursor: 'pointer',
                transition: 'transform 0.2s, box-shadow 0.2s',
                '&:hover': {
                  transform: 'translateY(-4px)',
                  boxShadow: 4,
                },
              }}
              onClick={() => handleStockClick(stock.symbol)}
            >
              <CardContent>
                <Typography variant="h6" component="div" color="primary">
                  {stock.symbol}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  {stock.name}
                </Typography>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>

      <Paper elevation={2} sx={{ p: 3, mt: 4, backgroundColor: '#f5f5f5' }}>
        <Typography variant="h6" gutterBottom>
          Getting Started
        </Typography>
        <Typography variant="body2" paragraph>
          1. <strong>Upload Portfolio:</strong> Go to the Upload page to import your stock holdings from CSV/Excel
        </Typography>
        <Typography variant="body2" paragraph>
          2. <strong>View Analysis:</strong> Check the Portfolio page for comprehensive analysis of your holdings
        </Typography>
        <Typography variant="body2" paragraph>
          3. <strong>Individual Stocks:</strong> Click on any stock to view detailed technical analysis with indicators
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mt: 2, fontStyle: 'italic' }}>
          <strong>Disclaimer:</strong> This tool provides technical analysis for educational purposes only.
          It does NOT provide financial advice. All investment decisions should be made based on your own research.
        </Typography>
      </Paper>
    </Container>
  );
}

export default Dashboard;
