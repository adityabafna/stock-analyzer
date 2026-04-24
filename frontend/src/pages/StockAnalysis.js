import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import axios from 'axios';
import {
  Container,
  Paper,
  Typography,
  Box,
  Grid,
  Card,
  CardContent,
  CircularProgress,
  Alert,
  Chip,
  Divider,
  ToggleButtonGroup,
  ToggleButton,
} from '@mui/material';
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  Area,
  AreaChart,
  ReferenceLine,
} from 'recharts';
import TrendingUpIcon from '@mui/icons-material/TrendingUp';
import TrendingDownIcon from '@mui/icons-material/TrendingDown';
import ShowChartIcon from '@mui/icons-material/ShowChart';

function StockAnalysis() {
  const { symbol } = useParams();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [stockData, setStockData] = useState(null);
  const [period, setPeriod] = useState('1y');

  useEffect(() => {
    if (symbol) {
      fetchStockData();
    }
  }, [symbol, period]);

  const fetchStockData = async () => {
    setLoading(true);
    setError('');

    try {
      const response = await axios.get(`/api/stock/${symbol}/detailed-analysis`, {
        params: { period }
      });

      console.log('=== StockAnalysis API Response ===');
      console.log('Symbol:', symbol);
      console.log('Period:', period);
      console.log('Response data:', response.data);
      console.log('Has indicators?', !!response.data.indicators);
      console.log('Has signals?', !!response.data.signals);
      console.log('Has historical_data?', !!response.data.historical_data);

      setStockData(response.data);
    } catch (err) {
      console.error('StockAnalysis fetch error:', err);
      setError(err.response?.data?.error || 'Failed to load stock data');
    } finally {
      setLoading(false);
    }
  };

  const formatCurrency = (value) => {
    return `₹${value.toLocaleString('en-IN', { maximumFractionDigits: 2 })}`;
  };

  const getSignalColor = (signal) => {
    switch (signal) {
      case 'STRONG_BUY':
        return 'success';
      case 'BUY':
        return 'success';
      case 'STRONG_SELL':
        return 'error';
      case 'SELL':
        return 'error';
      case 'HOLD':
        return 'warning';
      default:
        return 'default';
    }
  };

  const getSignalIcon = (signal) => {
    if (signal.includes('BUY')) {
      return <TrendingUpIcon fontSize="small" />;
    } else if (signal.includes('SELL')) {
      return <TrendingDownIcon fontSize="small" />;
    }
    return <ShowChartIcon fontSize="small" />;
  };

  if (loading) {
    return (
      <Container maxWidth="lg" sx={{ mt: 4, textAlign: 'center' }}>
        <CircularProgress />
        <Typography variant="body1" sx={{ mt: 2 }}>
          Analyzing {symbol}...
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

  if (!stockData) {
    return (
      <Container maxWidth="lg" sx={{ mt: 4 }}>
        <Alert severity="warning">No data available</Alert>
      </Container>
    );
  }

  const { name, current_price, indicators, signals, support_levels, resistance_levels, historical_data } = stockData;

  // Null safety checks with detailed error
  if (!indicators || !signals || !historical_data) {
    const missing = [];
    if (!indicators) missing.push('indicators');
    if (!signals) missing.push('signals');
    if (!historical_data) missing.push('historical_data');

    console.error('Missing data fields:', missing);
    console.error('Received data:', stockData);

    return (
      <Container maxWidth="lg" sx={{ mt: 4 }}>
        <Alert severity="error">
          <Typography variant="h6" gutterBottom>Incomplete data received</Typography>
          <Typography variant="body2">Missing: {missing.join(', ')}</Typography>
          <Typography variant="body2" sx={{ mt: 1 }}>
            Check browser console (F12) for details. The backend may need to restart.
          </Typography>
        </Alert>
      </Container>
    );
  }

  // Prepare chart data
  const chartData = historical_data.map(item => ({
    date: new Date(item.Date).toLocaleDateString(),
    close: item.Close,
    sma20: item.SMA_20,
    sma50: item.SMA_50,
    rsi: item.RSI,
    volume: item.Volume,
    macd: item.MACD,
    macd_signal: item.MACD_Signal,
    bb_upper: item.BB_Upper,
    bb_lower: item.BB_Lower,
  }));

  return (
    <Container maxWidth="lg" sx={{ mt: 4 }}>
      {/* Header */}
      <Paper elevation={3} sx={{ p: 3, mb: 3 }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
          <Box>
            <Typography variant="h4" component="div">
              {symbol}
            </Typography>
            <Typography variant="body1" color="text.secondary">
              {name}
            </Typography>
          </Box>
          <Box sx={{ textAlign: 'right' }}>
            <Typography variant="h4" color="primary">
              {formatCurrency(current_price)}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Current Price
            </Typography>
          </Box>
        </Box>

        <Divider sx={{ my: 2 }} />

        <Box sx={{ display: 'flex', justifyContent: 'center', mb: 2 }}>
          <ToggleButtonGroup
            value={period}
            exclusive
            onChange={(e, newPeriod) => newPeriod && setPeriod(newPeriod)}
            size="small"
          >
            <ToggleButton value="1mo">1 Month</ToggleButton>
            <ToggleButton value="3mo">3 Months</ToggleButton>
            <ToggleButton value="6mo">6 Months</ToggleButton>
            <ToggleButton value="1y">1 Year</ToggleButton>
            <ToggleButton value="2y">2 Years</ToggleButton>
          </ToggleButtonGroup>
        </Box>

        {/* Signal Analysis */}
        <Card variant="outlined" sx={{ backgroundColor: getSignalColor(signals.signal) === 'success' ? '#e8f5e9' : getSignalColor(signals.signal) === 'error' ? '#ffebee' : '#fff3e0' }}>
          <CardContent>
            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <Typography variant="h6">
                Signal Analysis
              </Typography>
              <Chip
                icon={getSignalIcon(signals.signal)}
                label={signals.signal.replace('_', ' ')}
                color={getSignalColor(signals.signal)}
              />
            </Box>
            <Typography variant="body2" sx={{ mt: 1 }}>
              Confidence: <strong>{signals.confidence}</strong>
            </Typography>

            {signals.bullish_signals && signals.bullish_signals.length > 0 && (
              <Box sx={{ mt: 2 }}>
                <Typography variant="body2" color="success.main" fontWeight="bold">
                  Bullish Signals:
                </Typography>
                <ul style={{ margin: '4px 0', paddingLeft: '20px' }}>
                  {signals.bullish_signals.map((sig, idx) => (
                    <li key={idx}>
                      <Typography variant="body2">{sig}</Typography>
                    </li>
                  ))}
                </ul>
              </Box>
            )}

            {signals.bearish_signals && signals.bearish_signals.length > 0 && (
              <Box sx={{ mt: 2 }}>
                <Typography variant="body2" color="error.main" fontWeight="bold">
                  Bearish Signals:
                </Typography>
                <ul style={{ margin: '4px 0', paddingLeft: '20px' }}>
                  {signals.bearish_signals.map((sig, idx) => (
                    <li key={idx}>
                      <Typography variant="body2">{sig}</Typography>
                    </li>
                  ))}
                </ul>
              </Box>
            )}
          </CardContent>
        </Card>
      </Paper>

      {/* Technical Indicators */}
      <Grid container spacing={3} sx={{ mb: 3 }}>
        <Grid item xs={12} md={3}>
          <Card>
            <CardContent>
              <Typography color="text.secondary" gutterBottom variant="body2">
                RSI (14-day)
              </Typography>
              <Typography variant="h5">
                {indicators.rsi}
              </Typography>
              <Typography variant="body2" color={indicators.rsi > 70 ? 'error.main' : indicators.rsi < 30 ? 'success.main' : 'text.secondary'}>
                {indicators.rsi > 70 ? 'Overbought' : indicators.rsi < 30 ? 'Oversold' : 'Neutral'}
              </Typography>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} md={3}>
          <Card>
            <CardContent>
              <Typography color="text.secondary" gutterBottom variant="body2">
                MACD
              </Typography>
              <Typography variant="h5">
                {indicators.macd}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Signal: {indicators.macd_signal}
              </Typography>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} md={3}>
          <Card>
            <CardContent>
              <Typography color="text.secondary" gutterBottom variant="body2">
                50-Day SMA
              </Typography>
              <Typography variant="h5">
                {formatCurrency(indicators.sma_50)}
              </Typography>
              <Typography variant="body2" color={(current_price > indicators.sma_50) ? 'success.main' : 'error.main'}>
                Price {(current_price > indicators.sma_50) ? 'ABOVE' : 'BELOW'}
              </Typography>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} md={3}>
          <Card>
            <CardContent>
              <Typography color="text.secondary" gutterBottom variant="body2">
                200-Day SMA
              </Typography>
              <Typography variant="h5">
                {indicators.sma_200 ? formatCurrency(indicators.sma_200) : 'N/A'}
              </Typography>
              <Typography variant="body2" color={indicators.sma_200 && (current_price > indicators.sma_200) ? 'success.main' : 'error.main'}>
                {indicators.sma_200 ? `Price ${(current_price > indicators.sma_200) ? 'ABOVE' : 'BELOW'}` : 'N/A'}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Price Chart with Moving Averages */}
      <Paper sx={{ p: 3, mb: 3 }}>
        <Typography variant="h6" gutterBottom>
          Price Chart with Moving Averages
        </Typography>
        <ResponsiveContainer width="100%" height={400}>
          <AreaChart data={chartData}>
            <defs>
              <linearGradient id="colorClose" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#1976d2" stopOpacity={0.8}/>
                <stop offset="95%" stopColor="#1976d2" stopOpacity={0}/>
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="date" tick={{ fontSize: 12 }} />
            <YAxis domain={['auto', 'auto']} tick={{ fontSize: 12 }} />
            <Tooltip />
            <Legend />
            <Area type="monotone" dataKey="close" stroke="#1976d2" fillOpacity={1} fill="url(#colorClose)" name="Close Price" />
            <Line type="monotone" dataKey="sma20" stroke="#4caf50" strokeWidth={2} dot={false} name="SMA 20" />
            <Line type="monotone" dataKey="sma50" stroke="#ff9800" strokeWidth={2} dot={false} name="SMA 50" />

            {/* Support levels */}
            {support_levels && support_levels.map((level, idx) => (
              <ReferenceLine key={`support-${idx}`} y={level} stroke="green" strokeDasharray="3 3" />
            ))}

            {/* Resistance levels */}
            {resistance_levels && resistance_levels.map((level, idx) => (
              <ReferenceLine key={`resistance-${idx}`} y={level} stroke="red" strokeDasharray="3 3" />
            ))}
          </AreaChart>
        </ResponsiveContainer>
      </Paper>

      {/* RSI Chart */}
      <Paper sx={{ p: 3, mb: 3 }}>
        <Typography variant="h6" gutterBottom>
          Relative Strength Index (RSI)
        </Typography>
        <ResponsiveContainer width="100%" height={250}>
          <LineChart data={chartData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="date" tick={{ fontSize: 12 }} />
            <YAxis domain={[0, 100]} tick={{ fontSize: 12 }} />
            <Tooltip />
            <Legend />
            <ReferenceLine y={70} stroke="red" strokeDasharray="3 3" label="Overbought" />
            <ReferenceLine y={30} stroke="green" strokeDasharray="3 3" label="Oversold" />
            <Line type="monotone" dataKey="rsi" stroke="#9c27b0" strokeWidth={2} dot={false} name="RSI" />
          </LineChart>
        </ResponsiveContainer>
      </Paper>

      {/* MACD Chart */}
      <Paper sx={{ p: 3, mb: 3 }}>
        <Typography variant="h6" gutterBottom>
          MACD (Moving Average Convergence Divergence)
        </Typography>
        <ResponsiveContainer width="100%" height={250}>
          <LineChart data={chartData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="date" tick={{ fontSize: 12 }} />
            <YAxis tick={{ fontSize: 12 }} />
            <Tooltip />
            <Legend />
            <ReferenceLine y={0} stroke="#000" />
            <Line type="monotone" dataKey="macd" stroke="#2196f3" strokeWidth={2} dot={false} name="MACD" />
            <Line type="monotone" dataKey="macd_signal" stroke="#f44336" strokeWidth={2} dot={false} name="Signal" />
          </LineChart>
        </ResponsiveContainer>
      </Paper>

      {/* Volume Chart */}
      <Paper sx={{ p: 3, mb: 3 }}>
        <Typography variant="h6" gutterBottom>
          Trading Volume
        </Typography>
        <ResponsiveContainer width="100%" height={250}>
          <BarChart data={chartData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="date" tick={{ fontSize: 12 }} />
            <YAxis tick={{ fontSize: 12 }} />
            <Tooltip />
            <Legend />
            <Bar dataKey="volume" fill="#607d8b" name="Volume" />
          </BarChart>
        </ResponsiveContainer>
      </Paper>

      {/* Support & Resistance Levels */}
      <Grid container spacing={3} sx={{ mb: 3 }}>
        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 3 }}>
            <Typography variant="h6" gutterBottom color="success.main">
              Support Levels
            </Typography>
            {support_levels && support_levels.length > 0 ? (
              support_levels.map((level, idx) => (
                <Chip
                  key={idx}
                  label={formatCurrency(level)}
                  color="success"
                  variant="outlined"
                  sx={{ m: 0.5 }}
                />
              ))
            ) : (
              <Typography variant="body2" color="text.secondary">
                No significant support levels detected
              </Typography>
            )}
          </Paper>
        </Grid>

        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 3 }}>
            <Typography variant="h6" gutterBottom color="error.main">
              Resistance Levels
            </Typography>
            {resistance_levels && resistance_levels.length > 0 ? (
              resistance_levels.map((level, idx) => (
                <Chip
                  key={idx}
                  label={formatCurrency(level)}
                  color="error"
                  variant="outlined"
                  sx={{ m: 0.5 }}
                />
              ))
            ) : (
              <Typography variant="body2" color="text.secondary">
                No significant resistance levels detected
              </Typography>
            )}
          </Paper>
        </Grid>
      </Grid>

      <Alert severity="info" sx={{ mb: 3 }}>
        <Typography variant="body2">
          <strong>Disclaimer:</strong> This analysis is based on technical indicators and historical data.
          It is for educational purposes only and should not be considered as financial advice.
          Always do your own research and consult with a financial advisor before making investment decisions.
        </Typography>
      </Alert>
    </Container>
  );
}

export default StockAnalysis;
