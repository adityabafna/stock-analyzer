import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import {
  Container,
  Paper,
  Typography,
  Button,
  Box,
  Alert,
  CircularProgress,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
} from '@mui/material';
import CloudUploadIcon from '@mui/icons-material/CloudUpload';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';

function UploadPortfolio() {
  const [selectedFile, setSelectedFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const navigate = useNavigate();

  const handleFileSelect = (event) => {
    const file = event.target.files[0];
    if (file) {
      const validTypes = ['text/csv', 'application/vnd.ms-excel', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'];
      if (validTypes.includes(file.type) || file.name.endsWith('.csv') || file.name.endsWith('.xlsx') || file.name.endsWith('.xls')) {
        setSelectedFile(file);
        setError('');
      } else {
        setError('Please select a valid CSV or Excel file');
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
    setSuccess('');

    const formData = new FormData();
    formData.append('file', selectedFile);

    try {
      const response = await axios.post('/api/portfolio/upload', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      setSuccess(`Portfolio uploaded successfully! Found ${response.data.num_stocks} stocks.`);
      setSelectedFile(null);

      // Navigate to portfolio page after 2 seconds
      setTimeout(() => {
        navigate('/portfolio');
      }, 2000);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to upload portfolio');
    } finally {
      setUploading(false);
    }
  };

  const sampleData = [
    { Symbol: 'RELIANCE', Quantity: 10, BuyPrice: 2450.50, BuyDate: '2024-01-15' },
    { Symbol: 'TCS', Quantity: 5, BuyPrice: 3650.00, BuyDate: '2024-02-20' },
    { Symbol: 'INFY', Quantity: 15, BuyPrice: 1450.75, BuyDate: '2024-03-10' },
  ];

  return (
    <Container maxWidth="md" sx={{ mt: 4 }}>
      <Paper elevation={3} sx={{ p: 4 }}>
        <Typography variant="h4" gutterBottom>
          Upload Portfolio
        </Typography>
        <Typography variant="body1" color="text.secondary" paragraph>
          Upload your stock holdings in CSV or Excel format to analyze your portfolio
        </Typography>

        {error && (
          <Alert severity="error" sx={{ mb: 2 }}>
            {error}
          </Alert>
        )}

        {success && (
          <Alert severity="success" icon={<CheckCircleIcon />} sx={{ mb: 2 }}>
            {success}
          </Alert>
        )}

        <Box sx={{ my: 4 }}>
          <input
            accept=".csv,.xlsx,.xls"
            style={{ display: 'none' }}
            id="file-upload"
            type="file"
            onChange={handleFileSelect}
          />
          <label htmlFor="file-upload">
            <Button
              variant="outlined"
              component="span"
              startIcon={<CloudUploadIcon />}
              fullWidth
              size="large"
            >
              Select File
            </Button>
          </label>

          {selectedFile && (
            <Alert severity="info" sx={{ mt: 2 }}>
              Selected: {selectedFile.name}
            </Alert>
          )}

          <Button
            variant="contained"
            fullWidth
            size="large"
            onClick={handleUpload}
            disabled={!selectedFile || uploading}
            sx={{ mt: 2 }}
            startIcon={uploading ? <CircularProgress size={20} /> : <CloudUploadIcon />}
          >
            {uploading ? 'Uploading...' : 'Upload Portfolio'}
          </Button>
        </Box>

        <Box sx={{ mt: 4 }}>
          <Typography variant="h6" gutterBottom>
            File Format Requirements
          </Typography>
          <Typography variant="body2" paragraph>
            Your CSV or Excel file should have the following columns:
          </Typography>

          <TableContainer component={Paper} variant="outlined">
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell><strong>Column Name</strong></TableCell>
                  <TableCell><strong>Description</strong></TableCell>
                  <TableCell><strong>Example</strong></TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                <TableRow>
                  <TableCell>Symbol</TableCell>
                  <TableCell>Stock symbol (NSE)</TableCell>
                  <TableCell>RELIANCE, TCS</TableCell>
                </TableRow>
                <TableRow>
                  <TableCell>Quantity</TableCell>
                  <TableCell>Number of shares</TableCell>
                  <TableCell>10, 25</TableCell>
                </TableRow>
                <TableRow>
                  <TableCell>BuyPrice</TableCell>
                  <TableCell>Purchase price per share</TableCell>
                  <TableCell>2450.50</TableCell>
                </TableRow>
                <TableRow>
                  <TableCell>BuyDate</TableCell>
                  <TableCell>Purchase date (YYYY-MM-DD)</TableCell>
                  <TableCell>2024-01-15</TableCell>
                </TableRow>
              </TableBody>
            </Table>
          </TableContainer>

          <Typography variant="h6" gutterBottom sx={{ mt: 3 }}>
            Sample Data
          </Typography>
          <TableContainer component={Paper} variant="outlined">
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell><strong>Symbol</strong></TableCell>
                  <TableCell><strong>Quantity</strong></TableCell>
                  <TableCell><strong>BuyPrice</strong></TableCell>
                  <TableCell><strong>BuyDate</strong></TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {sampleData.map((row, index) => (
                  <TableRow key={index}>
                    <TableCell>{row.Symbol}</TableCell>
                    <TableCell>{row.Quantity}</TableCell>
                    <TableCell>{row.BuyPrice}</TableCell>
                    <TableCell>{row.BuyDate}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>

          <Button
            variant="text"
            size="small"
            sx={{ mt: 2 }}
            onClick={() => {
              const csvContent = 'Symbol,Quantity,BuyPrice,BuyDate\n' +
                sampleData.map(row => `${row.Symbol},${row.Quantity},${row.BuyPrice},${row.BuyDate}`).join('\n');
              const blob = new Blob([csvContent], { type: 'text/csv' });
              const url = URL.createObjectURL(blob);
              const link = document.createElement('a');
              link.href = url;
              link.download = 'sample_portfolio.csv';
              link.click();
            }}
          >
            Download Sample CSV
          </Button>
        </Box>
      </Paper>
    </Container>
  );
}

export default UploadPortfolio;
