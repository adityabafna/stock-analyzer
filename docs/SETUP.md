# Setup Guide

## Prerequisites
- Python 3.9 or higher
- Node.js 16 or higher (for frontend)
- Internet connection for fetching stock data

## Installation Steps

### 1. Backend Setup

```bash
# Navigate to project directory
cd stock-portfolio-analyzer

# Create virtual environment
python -m venv venv

# Activate virtual environment
# Windows:
venv\Scripts\activate
# Linux/Mac:
source venv/bin/activate

# Install required packages
pip install -r requirements.txt
```

### 2. Frontend Setup

```bash
# Navigate to frontend directory
cd frontend

# Install dependencies
npm install

# Start development server
npm start
```

### 3. Configure Data Sources

Create `.env` file in root directory:
```
# API Keys (if needed)
ALPHA_VANTAGE_API_KEY=your_key_here
ZERODHA_API_KEY=your_key_here
ZERODHA_API_SECRET=your_secret_here

# Data preferences
DEFAULT_MARKET=NSE
CACHE_DURATION_HOURS=1
```

### 4. Import Your Portfolio

Place your portfolio Excel/CSV file in `data/` folder with these columns:
- `Symbol` (NSE symbol, e.g., "RELIANCE.NS" or just "RELIANCE")
- `Quantity` (number of shares)
- `BuyPrice` (purchase price per share)
- `BuyDate` (purchase date in YYYY-MM-DD format)

Example CSV:
```csv
Symbol,Quantity,BuyPrice,BuyDate
RELIANCE,10,2450.50,2024-01-15
TCS,5,3650.00,2024-02-20
INFY,15,1450.75,2024-03-10
```

## Running the Application

### Backend API
```bash
# Activate virtual environment first
cd backend
python app.py
# API will run on http://localhost:5000
```

### Frontend Dashboard
```bash
cd frontend
npm start
# UI will open on http://localhost:3000
```

## Data Fetching Test

Test if stock data is fetching correctly:
```bash
python backend/data_fetcher.py --test RELIANCE.NS
```

## Common Issues

### Issue: Yahoo Finance data not loading
**Solution**: NSE symbols need ".NS" suffix (e.g., "RELIANCE.NS")

### Issue: Historical data incomplete
**Solution**: Some stocks may have limited history. Tool will show available data.

### Issue: API rate limits
**Solution**: Implement caching, reduce fetch frequency, or use premium API tier

## Next Steps
1. Import your portfolio CSV
2. Run initial data fetch
3. Open dashboard to view analysis
4. Explore individual stock pages for detailed indicators
