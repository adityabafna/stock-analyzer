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
  IconButton,
} from '@mui/material';
import TrendingUpIcon from '@mui/icons-material/TrendingUp';
import TrendingDownIcon from '@mui/icons-material/TrendingDown';
import VisibilityIcon from '@mui/icons-material/Visibility';

function PortfolioView() {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [portfolioData, setPortfolioData] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    fetchPortfolioData();
  }, []);

  const fetchPortfolioData = async () => {
    try {
      const response = await axios.get('/api/portfolio/analysis');
      setPortfolioData(response.data);
      setError('');
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to load portfolio. Please upload a portfolio first.');
    } finally {
      setLoading(false);
    }
  };

  const formatCurrency = (value) => {
    return `₹${value.toLocaleString('en-IN', { maximumFractionDigits: 2 })}`;
  };

  const formatPercentage = (value) => {
    return `${value >= 0 ? '+' : ''}${value.toFixed(2)}%`;
  };

  if (loading) {
    return (
      <Container maxWidth="lg" sx={{ mt: 4, textAlign: 'center' }}>
        <CircularProgress />
        <Typography variant="body1" sx={{ mt: 2 }}>
          Loading portfolio data...
        </Typography>
      </Container>
    );
  }

  if (error) {
    return (
      <Container maxWidth="lg" sx={{ mt: 4 }}>
        <Alert severity="error">{error}</Alert>
      </Container>
    );
  }

  return (
    <Container maxWidth="lg" sx={{ mt: 4 }}>
      <Typography variant="h4" gutterBottom>
        Portfolio Analysis
      </Typography>

      {/* Summary Cards */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} md={3}>
          <Card>
            <CardContent>
              <Typography color="text.secondary" gutterBottom>
                Total Investment
              </Typography>
              <Typography variant="h5">
                {formatCurrency(portfolioData.total_investment)}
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
                {formatCurrency(portfolioData.total_current_value)}
              </Typography>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} md={3}>
          <Card sx={{ backgroundColor: portfolioData.total_profit_loss >= 0 ? '#e8f5e9' : '#ffebee' }}>
            <CardContent>
              <Typography color="text.secondary" gutterBottom>
                Total P&L
              </Typography>
              <Typography variant="h5" color={portfolioData.total_profit_loss >= 0 ? 'success.main' : 'error.main'}>
                {formatCurrency(portfolioData.total_profit_loss)}
              </Typography>
              <Typography variant="body2" color={portfolioData.total_profit_loss >= 0 ? 'success.main' : 'error.main'}>
                {formatPercentage(portfolioData.total_profit_loss_pct)}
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
                {portfolioData.num_stocks}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                {portfolioData.num_winners} Winners • {portfolioData.num_losers} Losers
              </Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Top Winners */}
      {portfolioData.top_winners.length > 0 && (
        <Paper sx={{ p: 3, mb: 3 }}>
          <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center' }}>
            <TrendingUpIcon color="success" sx={{ mr: 1 }} />
            Top Performing Stocks
          </Typography>
          <Grid container spacing={2}>
            {portfolioData.top_winners.map((stock) => (
              <Grid item xs={12} sm={6} md={4} key={stock.Symbol}>
                <Card variant="outlined">
                  <CardContent>
                    <Typography variant="h6" color="primary">
                      {stock.Symbol.replace('.NS', '')}
                    </Typography>
                    <Typography variant="h6" color="success.main">
                      {formatPercentage(stock.ProfitLoss_Pct)}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      {formatCurrency(stock.ProfitLoss)}
                    </Typography>
                  </CardContent>
                </Card>
              </Grid>
            ))}
          </Grid>
        </Paper>
      )}

      {/* Top Losers */}
      {portfolioData.top_losers.length > 0 && (
        <Paper sx={{ p: 3, mb: 3 }}>
          <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center' }}>
            <TrendingDownIcon color="error" sx={{ mr: 1 }} />
            Underperforming Stocks
          </Typography>
          <Grid container spacing={2}>
            {portfolioData.top_losers.map((stock) => (
              <Grid item xs={12} sm={6} md={4} key={stock.Symbol}>
                <Card variant="outlined">
                  <CardContent>
                    <Typography variant="h6" color="primary">
                      {stock.Symbol.replace('.NS', '')}
                    </Typography>
                    <Typography variant="h6" color="error.main">
                      {formatPercentage(stock.ProfitLoss_Pct)}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      {formatCurrency(stock.ProfitLoss)}
                    </Typography>
                  </CardContent>
                </Card>
              </Grid>
            ))}
          </Grid>
        </Paper>
      )}

      {/* Detailed Portfolio Table */}
      <Paper sx={{ p: 3 }}>
        <Typography variant="h6" gutterBottom>
          Portfolio Holdings
        </Typography>
        <TableContainer>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell><strong>Symbol</strong></TableCell>
                <TableCell align="right"><strong>Quantity</strong></TableCell>
                <TableCell align="right"><strong>Buy Price</strong></TableCell>
                <TableCell align="right"><strong>Current Price</strong></TableCell>
                <TableCell align="right"><strong>Investment</strong></TableCell>
                <TableCell align="right"><strong>Current Value</strong></TableCell>
                <TableCell align="right"><strong>P&L</strong></TableCell>
                <TableCell align="right"><strong>P&L %</strong></TableCell>
                <TableCell align="center"><strong>Action</strong></TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {portfolioData.portfolio.map((stock) => (
                <TableRow key={stock.Symbol} hover>
                  <TableCell>
                    <Typography variant="body2" fontWeight="bold" color="primary">
                      {stock.Symbol.replace('.NS', '')}
                    </Typography>
                  </TableCell>
                  <TableCell align="right">{stock.Quantity}</TableCell>
                  <TableCell align="right">{formatCurrency(stock.BuyPrice)}</TableCell>
                  <TableCell align="right">{formatCurrency(stock.CurrentPrice)}</TableCell>
                  <TableCell align="right">{formatCurrency(stock.Investment)}</TableCell>
                  <TableCell align="right">{formatCurrency(stock.CurrentValue)}</TableCell>
                  <TableCell align="right">
                    <Typography color={stock.ProfitLoss >= 0 ? 'success.main' : 'error.main'}>
                      {formatCurrency(stock.ProfitLoss)}
                    </Typography>
                  </TableCell>
                  <TableCell align="right">
                    <Chip
                      label={formatPercentage(stock.ProfitLoss_Pct)}
                      color={stock.ProfitLoss >= 0 ? 'success' : 'error'}
                      size="small"
                    />
                  </TableCell>
                  <TableCell align="center">
                    <IconButton
                      size="small"
                      color="primary"
                      onClick={() => navigate(`/stock/${stock.Symbol.replace('.NS', '')}`)}
                    >
                      <VisibilityIcon />
                    </IconButton>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      </Paper>
    </Container>
  );
}

export default PortfolioView;
