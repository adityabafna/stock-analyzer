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
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  List,
  ListItem,
  ListItemText,
  Divider,
  Accordion,
  AccordionSummary,
  AccordionDetails,
} from '@mui/material';
import TrendingUpIcon from '@mui/icons-material/TrendingUp';
import TrendingDownIcon from '@mui/icons-material/TrendingDown';
import AnalyticsIcon from '@mui/icons-material/Analytics';
import RefreshIcon from '@mui/icons-material/Refresh';
import InfoIcon from '@mui/icons-material/Info';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import ThumbUpIcon from '@mui/icons-material/ThumbUp';
import ThumbDownIcon from '@mui/icons-material/ThumbDown';

function PortfolioAnalysis() {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [portfolioData, setPortfolioData] = useState(null);
  const [selectedStock, setSelectedStock] = useState(null);
  const [analyzingStock, setAnalyzingStock] = useState(false);
  const [stockAnalysis, setStockAnalysis] = useState(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    loadPortfolio();
  }, []);

  const loadPortfolio = () => {
    try {
      const storedData = localStorage.getItem('portfolioData');

      if (!storedData) {
        setError('No portfolio data found. Please upload again.');
        setTimeout(() => navigate('/upload'), 2000);
        return;
      }

      const parsedData = JSON.parse(storedData);
      setPortfolioData(parsedData);
      setError('');
    } catch (err) {
      console.error('Error loading portfolio:', err);
      setError('Failed to load portfolio data.');
    } finally {
      setLoading(false);
    }
  };

  const handleAnalyzeStock = async (symbol) => {
    setSelectedStock(symbol);
    setAnalyzingStock(true);
    setDialogOpen(true);
    setStockAnalysis(null);

    try {
      const API_BASE = "http://localhost:5000";

      const response = await axios.get(`${API_BASE}/api/stock/${symbol}/detailed-analysis`, {
        params: { period: '1y' }
      });

      console.log('=== API Response for', symbol, '===');
      console.log('Full response:', response.data);
      console.log('Has recommendation?', !!response.data.recommendation);
      console.log('Has indicators?', !!response.data.indicators);
      console.log('Has signals?', !!response.data.signals);
      console.log('Has historical_data?', !!response.data.historical_data);

      const data = response.data;

      console.log("RAW API RESPONSE:", data);

      // 🚨 FIX: handle array response issue
      if (Array.isArray(data)) {
        console.error("❌ Backend returned ARRAY instead of OBJECT");

        setStockAnalysis({
          error: "Invalid API response format (array received)",
          raw: data
        });
      } else {
        setStockAnalysis(data);
      }
    } catch (err) {
      console.error('Error analyzing stock:', err);
      console.error('Error response:', err.response?.data);
      setStockAnalysis({
        error: err.response?.data?.error || 'Failed to analyze stock. Please try again.',
        suggestion: err.response?.data?.suggestion
      });
    } finally {
      setAnalyzingStock(false);
    }
  };

  const handleCloseDialog = () => {
    setDialogOpen(false);
    setSelectedStock(null);
    setStockAnalysis(null);
  };

  const formatCurrency = (value) => {
    return `₹${value.toLocaleString('en-IN', { maximumFractionDigits: 2 })}`;
  };

  const formatPercentage = (value) => {
    return `${value >= 0 ? '+' : ''}${value.toFixed(2)}%`;
  };

  const getActionColor = (action) => {
    switch (action) {
      case 'BUY':
        return 'success';
      case 'SELL':
        return 'error';
      case 'HOLD':
        return 'warning';
      default:
        return 'default';
    }
  };

  const getRiskColor = (risk) => {
    switch (risk) {
      case 'LOW':
        return 'success';
      case 'MEDIUM':
        return 'warning';
      case 'HIGH':
        return 'error';
      default:
        return 'default';
    }
  };

  if (loading) {
    return (
      <Container maxWidth="lg" sx={{ mt: 4, textAlign: 'center' }}>
        <CircularProgress size={60} />
        <Typography variant="h6" sx={{ mt: 2 }}>
          Loading your portfolio...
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

  const { summary, top_winners, top_losers, stocks } = portfolioData;

  return (
    <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
      {/* Header */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h4">
          Portfolio Analysis
        </Typography>
        <IconButton onClick={loadPortfolio} color="primary">
          <RefreshIcon />
        </IconButton>
      </Box>

      {/* Summary Cards */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} sm={6} md={3}>
          <Card elevation={3}>
            <CardContent>
              <Typography color="text.secondary" gutterBottom>
                Total Invested
              </Typography>
              <Typography variant="h5">
                {formatCurrency(summary.total_invested)}
              </Typography>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Card elevation={3}>
            <CardContent>
              <Typography color="text.secondary" gutterBottom>
                Current Value
              </Typography>
              <Typography variant="h5">
                {formatCurrency(summary.total_current_value)}
              </Typography>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Card elevation={3} sx={{ backgroundColor: summary.total_pl >= 0 ? '#e8f5e9' : '#ffebee' }}>
            <CardContent>
              <Typography color="text.secondary" gutterBottom>
                Total P&L
              </Typography>
              <Typography variant="h5" color={summary.total_pl >= 0 ? 'success.main' : 'error.main'}>
                {formatCurrency(summary.total_pl)}
              </Typography>
              <Typography variant="body2" color={summary.total_pl >= 0 ? 'success.main' : 'error.main'}>
                {formatPercentage(summary.total_pl_pct)}
              </Typography>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Card elevation={3}>
            <CardContent>
              <Typography color="text.secondary" gutterBottom>
                Total Stocks
              </Typography>
              <Typography variant="h5">
                {summary.num_stocks}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                {summary.num_winners} Winners • {summary.num_losers} Losers
              </Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Top Performers */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} md={6}>
          <Paper elevation={3} sx={{ p: 3 }}>
            <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center' }}>
              <TrendingUpIcon color="success" sx={{ mr: 1 }} />
              Top Performers
            </Typography>
            <List>
              {top_winners?.map((stock, idx) => (
                <React.Fragment key={idx}>
                  <ListItem>
                    <ListItemText
                      primary={
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <Typography variant="body1" fontWeight="bold">
                            {stock.Symbol}
                          </Typography>
                          <Chip
                            label={formatPercentage(stock.PL_Percentage)}
                            color="success"
                            size="small"
                          />
                        </Box>
                      }
                      secondary={
                        <Box>
                          <Typography variant="body2" color="text.secondary">
                            {stock.StockName}
                          </Typography>
                          <Typography variant="body2" color="success.main">
                            Profit: {formatCurrency(stock.ProfitLoss)}
                          </Typography>
                        </Box>
                      }
                    />
                    <Button
                      size="small"
                      variant="outlined"
                      startIcon={<AnalyticsIcon />}
                      onClick={() => handleAnalyzeStock(stock.Symbol)}
                    >
                      Analyze
                    </Button>
                  </ListItem>
                  {idx < top_winners.length - 1 && <Divider />}
                </React.Fragment>
              ))}
            </List>
          </Paper>
        </Grid>

        <Grid item xs={12} md={6}>
          <Paper elevation={3} sx={{ p: 3 }}>
            <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center' }}>
              <TrendingDownIcon color="error" sx={{ mr: 1 }} />
              Needs Attention
            </Typography>
            <List>
              {top_losers?.map((stock, idx) => (
                <React.Fragment key={idx}>
                  <ListItem>
                    <ListItemText
                      primary={
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <Typography variant="body1" fontWeight="bold">
                            {stock.Symbol}
                          </Typography>
                          <Chip
                            label={formatPercentage(stock.PL_Percentage)}
                            color="error"
                            size="small"
                          />
                        </Box>
                      }
                      secondary={
                        <Box>
                          <Typography variant="body2" color="text.secondary">
                            {stock.StockName}
                          </Typography>
                          <Typography variant="body2" color="error.main">
                            Loss: {formatCurrency(stock.ProfitLoss)}
                          </Typography>
                        </Box>
                      }
                    />
                    <Button
                      size="small"
                      variant="outlined"
                      color="error"
                      startIcon={<AnalyticsIcon />}
                      onClick={() => handleAnalyzeStock(stock.Symbol)}
                    >
                      Analyze
                    </Button>
                  </ListItem>
                  {idx < top_losers.length - 1 && <Divider />}
                </React.Fragment>
              ))}
            </List>
          </Paper>
        </Grid>
      </Grid>

      {/* All Holdings Table */}
      <Paper elevation={3} sx={{ p: 3 }}>
        <Typography variant="h6" gutterBottom>
          All Holdings
        </Typography>
        <TableContainer>
          <Table size="small">
            <TableHead>
              <TableRow>
                <TableCell><strong>Stock</strong></TableCell>
                <TableCell align="right"><strong>Qty</strong></TableCell>
                <TableCell align="right"><strong>Buy Price</strong></TableCell>
                <TableCell align="right"><strong>Current</strong></TableCell>
                <TableCell align="right"><strong>P&L</strong></TableCell>
                <TableCell align="center"><strong>Action</strong></TableCell>
              </TableRow>
            </TableHead>
          <TableBody>
            {stocks && stocks.length > 0 ? (
              stocks.map((stock, idx) => (
                <TableRow key={idx} hover>
                  <TableCell>
                    <Typography variant="body2" fontWeight="bold">
                      {stock.Symbol}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      {stock.StockName}
                    </Typography>
                  </TableCell>

                  <TableCell align="right">{stock.Quantity}</TableCell>

                  <TableCell align="right">
                    {formatCurrency(stock.BuyPrice)}
                  </TableCell>

                  <TableCell align="right">
                    <Typography
                      variant="body2"
                      color={
                        stock.CurrentPrice >= stock.BuyPrice
                          ? 'success.main'
                          : 'error.main'
                      }
                    >
                      {formatCurrency(stock.CurrentPrice)}
                    </Typography>
                  </TableCell>

                  <TableCell align="right">
                    <Box>
                      <Typography
                        variant="body2"
                        color={
                          stock.ProfitLoss >= 0
                            ? 'success.main'
                            : 'error.main'
                        }
                        fontWeight="bold"
                      >
                        {formatCurrency(stock.ProfitLoss)}
                      </Typography>

                      <Chip
                        label={formatPercentage(stock.PL_Percentage)}
                        color={stock.ProfitLoss >= 0 ? 'success' : 'error'}
                        size="small"
                      />
                    </Box>
                  </TableCell>

                  <TableCell align="center">
                    <Button
                      variant="contained"
                      size="small"
                      startIcon={<AnalyticsIcon />}
                      onClick={() => handleAnalyzeStock(stock.Symbol)}
                    >
                      Analyze
                    </Button>
                  </TableCell>
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={6} align="center">
                  No stocks found
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </TableContainer>
      </Paper>


      {/* Analysis Dialog */}
      <Dialog
        open={dialogOpen}
        onClose={handleCloseDialog}
        maxWidth="md"
        fullWidth
      >
        <DialogTitle>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <Typography variant="h6">
              Detailed Analysis: {selectedStock}
            </Typography>
            <IconButton onClick={handleCloseDialog} size="small">
              <InfoIcon />
            </IconButton>
          </Box>
        </DialogTitle>
        <DialogContent dividers>
          {analyzingStock ? (
            <Box sx={{ textAlign: 'center', py: 4 }}>
              <CircularProgress />
              <Typography variant="body1" sx={{ mt: 2 }}>
                Analyzing {selectedStock}...
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Fetching data and calculating indicators...
              </Typography>
            </Box>
          ) : stockAnalysis?.error ? (
            <Alert severity="error">
              <Typography variant="h6" gutterBottom>Unable to Analyze {selectedStock}</Typography>
              <Typography variant="body2">{stockAnalysis.error}</Typography>
              {stockAnalysis.suggestion && (
                <Typography variant="body2" sx={{ mt: 1 }}>
                  <strong>Suggestion:</strong> {stockAnalysis.suggestion}
                </Typography>
              )}
            </Alert>
          ) : stockAnalysis && stockAnalysis.recommendation ? (
            <Box>
              {/* Recommendation Summary */}
              <Card sx={{ mb: 3, backgroundColor: getActionColor(stockAnalysis?.recommendation?.action) === 'success' ? '#e8f5e9' : getActionColor(stockAnalysis?.recommendation?.action) === 'error' ? '#ffebee' : '#fff3e0' }}>
                <CardContent>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                    <Typography variant="h5">
                      Recommendation
                    </Typography>
                    <Chip
                      label={stockAnalysis?.recommendation?.action || 'N/A'}
                      color={getActionColor(stockAnalysis?.recommendation?.action)}
                      size="large"
                    />
                  </Box>
                  <Typography variant="body1" paragraph>
                    {stockAnalysis?.recommendation?.summary || 'No recommendation available'}
                  </Typography>
                  <Grid container spacing={2}>
                    <Grid item xs={6}>
                      <Typography variant="body2" color="text.secondary">
                        Confidence
                      </Typography>
                      <Typography variant="h6">
                        {stockAnalysis?.recommendation?.confidence || 'N/A'}
                      </Typography>
                    </Grid>
                    <Grid item xs={6}>
                      <Typography variant="body2" color="text.secondary">
                        Risk Level
                      </Typography>
                      <Chip
                        label={stockAnalysis?.recommendation?.risk_level || 'N/A'}
                        color={getRiskColor(stockAnalysis?.recommendation?.risk_level)}
                        size="small"
                      />
                    </Grid>
                    <Grid item xs={6}>
                      <Typography variant="body2" color="text.secondary">
                        Technical Score
                      </Typography>
                      <Typography variant="h6">
                        {stockAnalysis?.recommendation?.technical_score || 0}/100
                      </Typography>
                    </Grid>
                    <Grid item xs={6}>
                      <Typography variant="body2" color="text.secondary">
                        Current Price
                      </Typography>
                      <Typography variant="h6">
                        {formatCurrency(stockAnalysis?.current_price || 0)}
                      </Typography>
                    </Grid>
                  </Grid>
                </CardContent>
              </Card>

              {/* Pros and Cons */}
              <Grid container spacing={2} sx={{ mb: 3 }}>
                <Grid item xs={12} md={6}>
                  <Paper variant="outlined" sx={{ p: 2, backgroundColor: '#e8f5e9' }}>
                    <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center' }}>
                      <ThumbUpIcon color="success" sx={{ mr: 1 }} />
                      Pros ({stockAnalysis?.recommendation?.pros?.length || 0})
                    </Typography>
                    <List dense>
                      {stockAnalysis?.recommendation?.pros && stockAnalysis.recommendation.pros.length > 0 ? (
                        stockAnalysis.recommendation.pros.map((pro, idx) => (
                          <ListItem key={idx}>
                            <ListItemText primary={pro} />
                          </ListItem>
                        ))
                      ) : (
                        <ListItem>
                          <ListItemText primary="No significant bullish signals detected" />
                        </ListItem>
                      )}
                    </List>
                  </Paper>
                </Grid>
                <Grid item xs={12} md={6}>
                  <Paper variant="outlined" sx={{ p: 2, backgroundColor: '#ffebee' }}>
                    <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center' }}>
                      <ThumbDownIcon color="error" sx={{ mr: 1 }} />
                      Cons ({stockAnalysis?.recommendation?.cons?.length || 0})
                    </Typography>
                    <List dense>
                      {stockAnalysis?.recommendation?.cons && stockAnalysis.recommendation.cons.length > 0 ? (
                        stockAnalysis.recommendation.cons.map((con, idx) => (
                          <ListItem key={idx}>
                            <ListItemText primary={con} />
                          </ListItem>
                        ))
                      ) : (
                        <ListItem>
                          <ListItemText primary="No significant bearish signals detected" />
                        </ListItem>
                      )}
                    </List>
                  </Paper>
                </Grid>
              </Grid>

              {/* Detailed Reasoning */}
              {stockAnalysis?.recommendation?.detailed_reasoning && stockAnalysis.recommendation.detailed_reasoning.length > 0 && (
                <>
                  <Typography variant="h6" gutterBottom>
                    Detailed Technical Analysis
                  </Typography>
                  {stockAnalysis.recommendation.detailed_reasoning.map((reason, idx) => (
                    <Accordion key={idx}>
                      <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', width: '100%', pr: 2 }}>
                          <Typography>{reason.indicator}</Typography>
                          <Chip
                            label={reason.interpretation}
                            color={
                              reason.interpretation === 'BULLISH' ? 'success' :
                              reason.interpretation === 'BEARISH' ? 'error' : 'default'
                            }
                            size="small"
                          />
                        </Box>
                      </AccordionSummary>
                      <AccordionDetails>
                        <Typography variant="body2" paragraph>
                          <strong>Value:</strong> {reason.value}
                        </Typography>
                        <Typography variant="body2">
                          <strong>Reason:</strong> {reason.reason}
                        </Typography>
                      </AccordionDetails>
                    </Accordion>
                  ))}
                </>
              )}

              {/* Key Levels */}
              {stockAnalysis?.recommendation?.key_levels && (
                <Paper variant="outlined" sx={{ p: 2, mt: 3 }}>
                  <Typography variant="h6" gutterBottom>
                    Key Price Levels
                  </Typography>
                  <Grid container spacing={2}>
                    <Grid item xs={6}>
                      <Typography variant="body2" color="text.secondary">
                        Nearest Support
                      </Typography>
                      <Typography variant="h6" color="success.main">
                        {stockAnalysis.recommendation.key_levels.nearest_support ?
                          formatCurrency(stockAnalysis.recommendation.key_levels.nearest_support) : 'N/A'}
                      </Typography>
                    </Grid>
                    <Grid item xs={6}>
                      <Typography variant="body2" color="text.secondary">
                        Nearest Resistance
                      </Typography>
                      <Typography variant="h6" color="error.main">
                        {stockAnalysis.recommendation.key_levels.nearest_resistance ?
                          formatCurrency(stockAnalysis.recommendation.key_levels.nearest_resistance) : 'N/A'}
                      </Typography>
                    </Grid>
                    <Grid item xs={6}>
                      <Typography variant="body2" color="text.secondary">
                        50-Day SMA
                      </Typography>
                      <Typography variant="body1">
                        {stockAnalysis.recommendation.key_levels.sma_50 ?
                          formatCurrency(stockAnalysis.recommendation.key_levels.sma_50) : 'N/A'}
                      </Typography>
                    </Grid>
                    <Grid item xs={6}>
                      <Typography variant="body2" color="text.secondary">
                        200-Day SMA
                      </Typography>
                      <Typography variant="body1">
                        {stockAnalysis.recommendation.key_levels.sma_200 ?
                          formatCurrency(stockAnalysis.recommendation.key_levels.sma_200) : 'N/A'}
                      </Typography>
                    </Grid>
                  </Grid>
                </Paper>
              )}
            </Box>
          ) : (
            <Alert severity="warning">
              <Typography variant="h6" gutterBottom>
                Analysis Data Incomplete
              </Typography>
              <Typography variant="body2" paragraph>
                The backend returned data, but it's missing the recommendation field.
              </Typography>
              {stockAnalysis && (
                <Box sx={{ mt: 2, p: 2, backgroundColor: '#f5f5f5', borderRadius: 1 }}>
                  <Typography variant="body2" fontFamily="monospace">
                    Received fields: {Object.keys(stockAnalysis).join(', ')}
                  </Typography>
                  <Typography variant="body2" fontFamily="monospace" sx={{ mt: 1 }}>
                    Has recommendation? {stockAnalysis.recommendation ? 'YES' : 'NO'}
                  </Typography>
                </Box>
              )}
              <Typography variant="body2" color="error" sx={{ mt: 2 }}>
                Backend server may need restart. Close terminal windows and run CLEAN_START.bat
              </Typography>
            </Alert>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseDialog}>Close</Button>
          <Button
            variant="contained"
            onClick={() => navigate(`/stock/${selectedStock}`)}
          >
            View Full Chart Analysis
          </Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
}

export default PortfolioAnalysis;
