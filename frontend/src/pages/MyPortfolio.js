import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import {
  Container,
  Paper,
  Typography,
  Box,
  Grid,
  Card,
  CardContent,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  CircularProgress,
  Alert,
  Chip,
  Button,
  IconButton,
  Tooltip,
} from '@mui/material';
import TrendingUpIcon from '@mui/icons-material/TrendingUp';
import TrendingDownIcon from '@mui/icons-material/TrendingDown';
import AnalyticsIcon from '@mui/icons-material/Analytics';
import RefreshIcon from '@mui/icons-material/Refresh';

function MyPortfolio() {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [portfolioData, setPortfolioData] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    loadUserPortfolio();
  }, []);

  const loadUserPortfolio = async () => {
    try {
      // Load the user's portfolio CSV that we created
      const response = await axios.get('/api/portfolio/user');
      setPortfolioData(response.data);
      setError('');
    } catch (err) {
      // If no user portfolio, show message to upload
      setError('No portfolio found. Please contact support to import your holdings statement.');
    } finally {
      setLoading(false);
    }
  };

  const handleAnalyze = (symbol) => {
    navigate(`/stock/${symbol}/recommendation`);
  };

  const handleRefresh = () => {
    setLoading(true);
    loadUserPortfolio();
  };

  const formatCurrency = (value) => {
    return `₹${value.toLocaleString('en-IN', { maximumFractionDigits: 2 })}`;
  };

  const formatPercentage = (value) => {
    return `${value >= 0 ? '+' : ''}${value.toFixed(2)}%`;
  };

  const getRecommendationChip = (plPercentage) => {
    if (plPercentage > 50) {
      return <Chip label="STRONG KEEP" color="success" size="small" />;
    } else if (plPercentage > 20) {
      return <Chip label="KEEP" color="success" size="small" variant="outlined" />;
    } else if (plPercentage > 0) {
      return <Chip label="HOLD" color="warning" size="small" />;
    } else if (plPercentage > -20) {
      return <Chip label="REVIEW" color="warning" size="small" variant="outlined" />;
    } else if (plPercentage > -40) {
      return <Chip label="CONSIDER AVERAGING" color="error" size="small" variant="outlined" />;
    } else {
      return <Chip label="NEEDS ANALYSIS" color="error" size="small" />;
    }
  };

  if (loading) {
    return (
      <Container maxWidth="lg" sx={{ mt: 4, textAlign: 'center' }}>
        <CircularProgress />
        <Typography variant="body1" sx={{ mt: 2 }}>
          Loading your portfolio...
        </Typography>
      </Container>
    );
  }

  if (error) {
    return (
      <Container maxWidth="lg" sx={{ mt: 4 }}>
        <Alert severity="info">{error}</Alert>
      </Container>
    );
  }

  // For demo purposes, load from local data
  // In production, this would come from backend API
  const mockData = {
    total_invested: 759699.26,
    current_value: 701498.26,
    total_pl: -58201.00,
    total_pl_pct: -7.66,
    num_stocks: 52,
    num_winners: 21,
    num_losers: 31,
    top_winners: [
      { Symbol: 'TATAMOTORS', ProfitLoss: 21599.55, PL_Percentage: 90.97 },
      { Symbol: 'POLYCAB', ProfitLoss: 15617.50, PL_Percentage: 64.54 },
      { Symbol: 'TATASTEEL', ProfitLoss: 7546.00, PL_Percentage: 55.71 },
    ],
    top_losers: [
      { Symbol: 'EASYTRIP', ProfitLoss: -13849.00, PL_Percentage: -61.99 },
      { Symbol: 'GUJARATTOOLROOM', ProfitLoss: -750.00, PL_Percentage: -54.74 },
      { Symbol: 'GTLINFRA', ProfitLoss: -314.60, PL_Percentage: -53.76 },
    ],
  };

  const stocks = [
    { Symbol: 'ADANIGREEN', StockName: 'ADANI GREEN ENERGY LTD', Quantity: 10, BuyPrice: 870.00, CurrentPrice: 1214.15, BuyValue: 8700, CurrentValue: 12141.5, ProfitLoss: 3441.5, PL_Percentage: 39.56 },
    { Symbol: 'TATAMOTORS', StockName: 'TATA MOTORS LIMITED', Quantity: 105, BuyPrice: 226.14, CurrentPrice: 431.85, BuyValue: 23744.7, CurrentValue: 45344.25, ProfitLoss: 21599.55, PL_Percentage: 90.97 },
    { Symbol: 'POLYCAB', StockName: 'POLYCAB INDIA LIMITED', Quantity: 5, BuyPrice: 4840, CurrentPrice: 7963.5, BuyValue: 24200, CurrentValue: 39817.5, ProfitLoss: 15617.5, PL_Percentage: 64.54 },
    { Symbol: 'TATASTEEL', StockName: 'TATA STEEL LIMITED', Quantity: 100, BuyPrice: 135.45, CurrentPrice: 210.91, BuyValue: 13545, CurrentValue: 21091, ProfitLoss: 7546, PL_Percentage: 55.71 },
    { Symbol: 'IOC', StockName: 'INDIAN OIL CORP LTD', Quantity: 150, BuyPrice: 101.1, CurrentPrice: 145.48, BuyValue: 15165, CurrentValue: 21822, ProfitLoss: 6657, PL_Percentage: 43.90 },
    { Symbol: 'EASYTRIP', StockName: 'EASY TRIP PLANNERS LTD', Quantity: 1100, BuyPrice: 20.31, CurrentPrice: 7.72, BuyValue: 22341, CurrentValue: 8492, ProfitLoss: -13849, PL_Percentage: -61.99 },
    { Symbol: 'HDFCBANK', StockName: 'HDFC BANK LTD', Quantity: 50, BuyPrice: 705.34, CurrentPrice: 784.35, BuyValue: 35267, CurrentValue: 39217.5, ProfitLoss: 3950.5, PL_Percentage: 11.20 },
    { Symbol: 'TCS', StockName: 'TATA CONSULTANCY SERV LT', Quantity: 8, BuyPrice: 3024.23, CurrentPrice: 2521.8, BuyValue: 24193.84, CurrentValue: 20174.4, ProfitLoss: -4019.44, PL_Percentage: -16.61 },
  ];

  return (
    <Container maxWidth="lg" sx={{ mt: 4 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h4">
          My Portfolio
        </Typography>
        <Tooltip title="Refresh Portfolio">
          <IconButton onClick={handleRefresh} color="primary">
            <RefreshIcon />
          </IconButton>
        </Tooltip>
      </Box>

      {/* Summary Cards */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} md={3}>
          <Card>
            <CardContent>
              <Typography color="text.secondary" gutterBottom>
                Total Investment
              </Typography>
              <Typography variant="h5">
                {formatCurrency(mockData.total_invested)}
              </Typography>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} md={3}>
          <Card>
            <CardContent>
              <Typography color="text.secondary" gutterBottom>
                Current Value
              </Typography>
              <Typography variant="h5">
                {formatCurrency(mockData.current_value)}
              </Typography>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} md={3}>
          <Card sx={{ backgroundColor: mockData.total_pl >= 0 ? '#e8f5e9' : '#ffebee' }}>
            <CardContent>
              <Typography color="text.secondary" gutterBottom>
                Total P&L
              </Typography>
              <Typography variant="h5" color={mockData.total_pl >= 0 ? 'success.main' : 'error.main'}>
                {formatCurrency(mockData.total_pl)}
              </Typography>
              <Typography variant="body2" color={mockData.total_pl >= 0 ? 'success.main' : 'error.main'}>
                {formatPercentage(mockData.total_pl_pct)}
              </Typography>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} md={3}>
          <Card>
            <CardContent>
              <Typography color="text.secondary" gutterBottom>
                Stocks
              </Typography>
              <Typography variant="h5">
                {mockData.num_stocks}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                {mockData.num_winners} Winners • {mockData.num_losers} Losers
              </Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Holdings Table with Analyze Button */}
      <Paper sx={{ p: 3, mb: 3 }}>
        <Typography variant="h6" gutterBottom>
          Your Holdings
        </Typography>
        <Typography variant="body2" color="text.secondary" paragraph>
          Click "Analyze" to get detailed recommendations for each stock
        </Typography>
        <TableContainer>
          <Table size="small">
            <TableHead>
              <TableRow>
                <TableCell><strong>Stock</strong></TableCell>
                <TableCell align="right"><strong>Qty</strong></TableCell>
                <TableCell align="right"><strong>Buy Price</strong></TableCell>
                <TableCell align="right"><strong>Current</strong></TableCell>
                <TableCell align="right"><strong>Investment</strong></TableCell>
                <TableCell align="right"><strong>Current Value</strong></TableCell>
                <TableCell align="right"><strong>P&L</strong></TableCell>
                <TableCell align="center"><strong>Quick View</strong></TableCell>
                <TableCell align="center"><strong>Action</strong></TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {stocks.map((stock) => (
                <TableRow key={stock.Symbol} hover>
                  <TableCell>
                    <Typography variant="body2" fontWeight="bold" color="primary">
                      {stock.Symbol}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      {stock.StockName}
                    </Typography>
                  </TableCell>
                  <TableCell align="right">{stock.Quantity}</TableCell>
                  <TableCell align="right">{formatCurrency(stock.BuyPrice)}</TableCell>
                  <TableCell align="right">
                    <Typography
                      variant="body2"
                      color={stock.CurrentPrice >= stock.BuyPrice ? 'success.main' : 'error.main'}
                    >
                      {formatCurrency(stock.CurrentPrice)}
                    </Typography>
                  </TableCell>
                  <TableCell align="right">{formatCurrency(stock.BuyValue)}</TableCell>
                  <TableCell align="right">{formatCurrency(stock.CurrentValue)}</TableCell>
                  <TableCell align="right">
                    <Box>
                      <Typography
                        variant="body2"
                        color={stock.ProfitLoss >= 0 ? 'success.main' : 'error.main'}
                        fontWeight="bold"
                      >
                        {formatCurrency(stock.ProfitLoss)}
                      </Typography>
                      <Chip
                        label={formatPercentage(stock.PL_Percentage)}
                        color={stock.ProfitLoss >= 0 ? 'success' : 'error'}
                        size="small"
                        sx={{ mt: 0.5 }}
                      />
                    </Box>
                  </TableCell>
                  <TableCell align="center">
                    {getRecommendationChip(stock.PL_Percentage)}
                  </TableCell>
                  <TableCell align="center">
                    <Button
                      variant="contained"
                      size="small"
                      startIcon={<AnalyticsIcon />}
                      onClick={() => handleAnalyze(stock.Symbol)}
                    >
                      Analyze
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      </Paper>

      {/* Quick Insights */}
      <Grid container spacing={3}>
        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 3 }}>
            <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center' }}>
              <TrendingUpIcon color="success" sx={{ mr: 1 }} />
              Top Performers
            </Typography>
            {mockData.top_winners.map((stock, idx) => (
              <Box key={idx} sx={{ mb: 2 }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <Typography variant="body1" fontWeight="bold">
                    {stock.Symbol}
                  </Typography>
                  <Chip label={formatPercentage(stock.PL_Percentage)} color="success" size="small" />
                </Box>
                <Typography variant="body2" color="text.secondary">
                  Profit: {formatCurrency(stock.ProfitLoss)}
                </Typography>
              </Box>
            ))}
          </Paper>
        </Grid>

        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 3 }}>
            <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center' }}>
              <TrendingDownIcon color="error" sx={{ mr: 1 }} />
              Needs Attention
            </Typography>
            {mockData.top_losers.map((stock, idx) => (
              <Box key={idx} sx={{ mb: 2 }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <Typography variant="body1" fontWeight="bold">
                    {stock.Symbol}
                  </Typography>
                  <Chip label={formatPercentage(stock.PL_Percentage)} color="error" size="small" />
                </Box>
                <Typography variant="body2" color="text.secondary">
                  Loss: {formatCurrency(stock.ProfitLoss)}
                </Typography>
              </Box>
            ))}
          </Paper>
        </Grid>
      </Grid>

      <Alert severity="info" sx={{ mt: 3 }}>
        <Typography variant="body2">
          <strong>Note:</strong> Click the "Analyze" button next to each stock to get:
          <ul style={{ margin: '8px 0', paddingLeft: '20px' }}>
            <li>Detailed technical analysis with charts</li>
            <li>Specific recommendation: KEEP, SELL, or AVERAGE</li>
            <li>FnO eligibility check</li>
            <li>Latest news and corporate actions</li>
            <li>Support and resistance levels</li>
          </ul>
        </Typography>
      </Alert>
    </Container>
  );
}

export default MyPortfolio;
