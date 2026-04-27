import React, { useState } from 'react';
import axios from 'axios';
import {
  Container,
  Paper,
  Typography,
  Button,
  Box,
  Alert,
  CircularProgress,
  Card,
  CardContent,
  Grid,
  LinearProgress,
  Stepper,
  Step,
  StepLabel,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
} from '@mui/material';
import CloudUploadIcon from '@mui/icons-material/CloudUpload';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import ErrorIcon from '@mui/icons-material/Error';
import DescriptionIcon from '@mui/icons-material/Description';
import { useNavigate } from 'react-router-dom';

function UploadAndAnalyze() {
  const [selectedFile, setSelectedFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [portfolioStats, setPortfolioStats] = useState(null);
  const [activeStep, setActiveStep] = useState(0);
  const navigate = useNavigate();

  const steps = ['Select File', 'Upload', 'Analysis Complete'];

  const handleFileSelect = (event) => {
    const file = event.target.files[0];
    if (file) {
      const validTypes = [
        'text/csv',
        'application/vnd.ms-excel',
        'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
      ];

      const isValidType = validTypes.includes(file.type) ||
        file.name.endsWith('.csv') ||
        file.name.endsWith('.xlsx') ||
        file.name.endsWith('.xls');

      if (isValidType) {
        setSelectedFile(file);
        setError('');
        setActiveStep(1);
      } else {
        setError('Please select a valid CSV or Excel file (.csv, .xlsx, .xls)');
        setSelectedFile(null);
      }
    }
  };

  const handleUpload = async () => {
    if (!selectedFile) {
      setError('Please select a file first');
      return;
    }

    setUploading(true);
    setError('');
    setSuccess(false);
    setUploadProgress(0);

    const formData = new FormData();
    formData.append('file', selectedFile);

    try {
      const response = await axios.post('http://localhost:5000/api/portfolio/upload', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
        onUploadProgress: (progressEvent) => {
          const percentCompleted = Math.round((progressEvent.loaded * 100) / progressEvent.total);
          setUploadProgress(percentCompleted);
        },
      });

      setSuccess(true);
      setPortfolioStats(response.data.stats);
      setActiveStep(2);

      // Navigate to analysis page after 2 seconds
      const analysisResponse = await axios.get('http://localhost:5000/api/portfolio/analyze');

      localStorage.setItem('portfolioData', JSON.stringify(analysisResponse.data));

      navigate('/portfolio-analysis');
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to upload portfolio. Please check the file format.');
      setActiveStep(1);
    } finally {
      setUploading(false);
    }
  };

  const formatCurrency = (value) => {
    return `₹${value.toLocaleString('en-IN', { maximumFractionDigits: 2 })}`;
  };

  return (
    <Container maxWidth="md" sx={{ mt: 4, mb: 4 }}>
      {/* Header */}
      <Paper elevation={3} sx={{ p: 4, mb: 3, background: 'linear-gradient(135deg, #1976d2 0%, #1565c0 100%)', color: 'white' }}>
        <Typography variant="h4" gutterBottom align="center">
          📊 Upload Your Portfolio
        </Typography>
        <Typography variant="body1" align="center">
          Works with ANY broker: Groww, Zerodha, Angel One, Upstox, ICICI, HDFC & more!
        </Typography>
      </Paper>

      {/* Progress Stepper */}
      <Paper elevation={2} sx={{ p: 3, mb: 3 }}>
        <Stepper activeStep={activeStep} alternativeLabel>
          {steps.map((label) => (
            <Step key={label}>
              <StepLabel>{label}</StepLabel>
            </Step>
          ))}
        </Stepper>
      </Paper>

      {/* Error Alert */}
      {error && (
        <Alert severity="error" sx={{ mb: 3 }} icon={<ErrorIcon />}>
          {error}
        </Alert>
      )}

      {/* Success Alert */}
      {success && portfolioStats && (
        <Alert severity="success" sx={{ mb: 3 }} icon={<CheckCircleIcon />}>
          <Typography variant="h6" gutterBottom>
            Portfolio uploaded successfully!
          </Typography>
          <Typography variant="body2">
            Redirecting to analysis page...
          </Typography>
        </Alert>
      )}

      {/* Upload Section */}
      {!success && (
        <Paper elevation={3} sx={{ p: 4, mb: 3 }}>
          <Box sx={{ textAlign: 'center', mb: 3 }}>
            <input
              accept=".csv,.xlsx,.xls"
              style={{ display: 'none' }}
              id="file-upload-button"
              type="file"
              onChange={handleFileSelect}
            />
            <label htmlFor="file-upload-button">
              <Button
                variant="outlined"
                component="span"
                size="large"
                startIcon={<CloudUploadIcon />}
                sx={{
                  py: 2,
                  px: 4,
                  borderWidth: 2,
                  '&:hover': { borderWidth: 2 }
                }}
              >
                Select Portfolio File
              </Button>
            </label>
          </Box>

          {selectedFile && (
            <Card variant="outlined" sx={{ mb: 3 }}>
              <CardContent>
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                  <DescriptionIcon color="primary" sx={{ mr: 2, fontSize: 40 }} />
                  <Box>
                    <Typography variant="h6">{selectedFile.name}</Typography>
                    <Typography variant="body2" color="text.secondary">
                      {(selectedFile.size / 1024).toFixed(2)} KB
                    </Typography>
                  </Box>
                </Box>

                {uploading && (
                  <Box sx={{ mb: 2 }}>
                    <LinearProgress variant="determinate" value={uploadProgress} />
                    <Typography variant="body2" color="text.secondary" align="center" sx={{ mt: 1 }}>
                      Uploading... {uploadProgress}%
                    </Typography>
                  </Box>
                )}

                <Button
                  variant="contained"
                  size="large"
                  fullWidth
                  onClick={handleUpload}
                  disabled={uploading}
                  startIcon={uploading ? <CircularProgress size={20} /> : <CloudUploadIcon />}
                >
                  {uploading ? 'Processing...' : 'Upload and Analyze'}
                </Button>
              </CardContent>
            </Card>
          )}
        </Paper>
      )}

      {/* Portfolio Stats */}
      {success && portfolioStats && (
        <Paper elevation={3} sx={{ p: 3, mb: 3 }}>
          <Typography variant="h6" gutterBottom sx={{ mb: 3 }}>
            Portfolio Summary
          </Typography>

          <Grid container spacing={3}>
            <Grid item xs={12} sm={6}>
              <Card variant="outlined">
                <CardContent>
                  <Typography color="text.secondary" gutterBottom>
                    Total Invested
                  </Typography>
                  <Typography variant="h5">
                    {formatCurrency(portfolioStats.total_invested)}
                  </Typography>
                </CardContent>
              </Card>
            </Grid>

            <Grid item xs={12} sm={6}>
              <Card variant="outlined">
                <CardContent>
                  <Typography color="text.secondary" gutterBottom>
                    Current Value
                  </Typography>
                  <Typography variant="h5">
                    {formatCurrency(portfolioStats.total_current_value)}
                  </Typography>
                </CardContent>
              </Card>
            </Grid>

            <Grid item xs={12} sm={6}>
              <Card variant="outlined" sx={{ backgroundColor: portfolioStats.total_pl >= 0 ? '#e8f5e9' : '#ffebee' }}>
                <CardContent>
                  <Typography color="text.secondary" gutterBottom>
                    Profit/Loss
                  </Typography>
                  <Typography variant="h5" color={portfolioStats.total_pl >= 0 ? 'success.main' : 'error.main'}>
                    {formatCurrency(portfolioStats.total_pl)}
                  </Typography>
                  <Typography variant="body2" color={portfolioStats.total_pl >= 0 ? 'success.main' : 'error.main'}>
                    {portfolioStats.total_pl_pct >= 0 ? '+' : ''}{portfolioStats.total_pl_pct.toFixed(2)}%
                  </Typography>
                </CardContent>
              </Card>
            </Grid>

            <Grid item xs={12} sm={6}>
              <Card variant="outlined">
                <CardContent>
                  <Typography color="text.secondary" gutterBottom>
                    Stocks
                  </Typography>
                  <Typography variant="h5">
                    {portfolioStats.num_stocks}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    {portfolioStats.winners} Winners • {portfolioStats.losers} Losers
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
          </Grid>
        </Paper>
      )}

      {/* Instructions */}
      {!success && (
        <Paper elevation={2} sx={{ p: 3 }}>
          <Typography variant="h6" gutterBottom>
            📝 Supported Brokers & Formats
          </Typography>

          <Typography variant="body2" paragraph>
            Upload your holdings statement from ANY of these brokers:
          </Typography>

          <List dense>
            <ListItem>
              <ListItemIcon>
                <CheckCircleIcon color="success" />
              </ListItemIcon>
              <ListItemText
                primary="Groww"
                secondary="Holdings Statement (Excel/CSV)"
              />
            </ListItem>

            <ListItem>
              <ListItemIcon>
                <CheckCircleIcon color="success" />
              </ListItemIcon>
              <ListItemText
                primary="Zerodha (Kite)"
                secondary="Holdings Report (Excel/CSV)"
              />
            </ListItem>

            <ListItem>
              <ListItemIcon>
                <CheckCircleIcon color="success" />
              </ListItemIcon>
              <ListItemText
                primary="Angel One (Angel Broking)"
                secondary="Portfolio Statement (Excel/CSV)"
              />
            </ListItem>

            <ListItem>
              <ListItemIcon>
                <CheckCircleIcon color="success" />
              </ListItemIcon>
              <ListItemText
                primary="Upstox"
                secondary="Holdings Report (Excel/CSV)"
              />
            </ListItem>

            <ListItem>
              <ListItemIcon>
                <CheckCircleIcon color="success" />
              </ListItemIcon>
              <ListItemText
                primary="ICICI Direct / HDFC Securities"
                secondary="Portfolio Statement (Excel/CSV)"
              />
            </ListItem>

            <ListItem>
              <ListItemIcon>
                <CheckCircleIcon color="success" />
              </ListItemIcon>
              <ListItemText
                primary="Any Other Broker"
                secondary="As long as it has stock name, quantity, and prices!"
              />
            </ListItem>
          </List>

          <Alert severity="info" sx={{ mt: 2 }}>
            <Typography variant="body2">
              <strong>Supported formats:</strong> .csv, .xlsx, .xls
            </Typography>
          </Alert>
        </Paper>
      )}
    </Container>
  );
}

export default UploadAndAnalyze;
