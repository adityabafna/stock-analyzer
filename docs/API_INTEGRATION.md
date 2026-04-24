# API Integration Guide for Indian Stock Market

## Data Sources Overview

### 1. Yahoo Finance (via yfinance) - RECOMMENDED
**Pros**:
- Free
- No API key required
- Good historical data
- Works well with NSE/BSE

**Cons**:
- Rate limiting
- Occasional data gaps
- No official support

**Usage**:
```python
import yfinance as yf

# NSE stock (add .NS suffix)
stock = yf.Ticker("RELIANCE.NS")
hist = stock.history(period="1y")

# BSE stock (add .BO suffix)
stock_bse = yf.Ticker("500325.BO")
```

**Symbol Format**:
- NSE: `SYMBOL.NS` (e.g., "RELIANCE.NS", "TCS.NS")
- BSE: `BSECODE.BO` (e.g., "500325.BO" for Reliance)

### 2. Alpha Vantage
**Pros**:
- Official API
- Reliable
- Good documentation

**Cons**:
- Free tier: 5 API calls/minute, 500/day
- NSE support limited

**Usage**:
```python
import requests

API_KEY = "your_key"
url = f"https://www.alphavantage.co/query?function=TIME_SERIES_DAILY&symbol=RELIANCE.BSE&apikey={API_KEY}"
```

### 3. NSE Official API
**Pros**:
- Official source
- Real-time data

**Cons**:
- Frequent API changes
- No official documentation
- Rate limiting

**Usage**: Requires custom implementation with headers/cookies

### 4. Zerodha Kite Connect
**Pros**:
- Professional grade
- Real-time data
- Historical data
- Official Indian broker

**Cons**:
- Requires Zerodha account
- Paid (₹2000/month)
- Need API subscription

**Usage**:
```python
from kiteconnect import KiteConnect

kite = KiteConnect(api_key="your_key")
# Requires login flow
```

## Recommended Approach

### For This Project: Yahoo Finance (yfinance)
**Reasoning**:
1. Free and no API key needed
2. Sufficient for technical analysis (historical data)
3. Works well with NSE stocks
4. Easy to implement

### Implementation Strategy

```python
# backend/data_fetcher.py structure

import yfinance as yf
import pandas as pd
from datetime import datetime, timedelta

class StockDataFetcher:
    def __init__(self):
        self.cache = {}
        
    def fetch_stock_data(self, symbol, period="1y", interval="1d"):
        """
        Fetch stock data with caching
        
        Args:
            symbol: NSE symbol (e.g., "RELIANCE.NS")
            period: "1d", "5d", "1mo", "3mo", "6mo", "1y", "2y", "5y", "max"
            interval: "1m", "5m", "15m", "1h", "1d", "1wk", "1mo"
        """
        # Check cache
        cache_key = f"{symbol}_{period}_{interval}"
        if cache_key in self.cache:
            cached_time, data = self.cache[cache_key]
            if datetime.now() - cached_time < timedelta(hours=1):
                return data
        
        # Fetch fresh data
        stock = yf.Ticker(symbol)
        data = stock.history(period=period, interval=interval)
        
        # Cache it
        self.cache[cache_key] = (datetime.now(), data)
        return data
    
    def fetch_current_price(self, symbol):
        """Get latest price"""
        stock = yf.Ticker(symbol)
        return stock.info.get('currentPrice') or stock.history(period="1d")['Close'].iloc[-1]
```

## Data Fields Available

From yfinance, you'll get:
- **Open**: Opening price
- **High**: Day's high
- **Low**: Day's low
- **Close**: Closing price
- **Volume**: Trading volume
- **Dividends**: Dividend payments
- **Stock Splits**: Split information

## Error Handling

```python
def safe_fetch(symbol):
    try:
        data = yf.Ticker(symbol).history(period="1y")
        if data.empty:
            return None, f"No data found for {symbol}"
        return data, None
    except Exception as e:
        return None, f"Error fetching {symbol}: {str(e)}"
```

## Rate Limiting Best Practices

1. **Cache aggressively**: Don't fetch same data repeatedly
2. **Batch requests**: Fetch multiple stocks with delay
3. **User feedback**: Show loading states
4. **Fallback**: Handle failures gracefully

## Symbol Conversion

```python
# Helper to convert common stock names to NSE symbols
SYMBOL_MAP = {
    "reliance": "RELIANCE.NS",
    "tcs": "TCS.NS",
    "infosys": "INFY.NS",
    "hdfcbank": "HDFCBANK.NS",
    # Add more as needed
}

def normalize_symbol(symbol):
    """Convert user input to proper NSE symbol"""
    symbol = symbol.upper().strip()
    if not symbol.endswith(".NS") and not symbol.endswith(".BO"):
        symbol = f"{symbol}.NS"
    return symbol
```

## Testing Data Fetch

Create `backend/test_data_fetch.py`:
```python
from data_fetcher import StockDataFetcher

fetcher = StockDataFetcher()

# Test with popular Indian stocks
test_symbols = ["RELIANCE.NS", "TCS.NS", "INFY.NS", "HDFCBANK.NS"]

for symbol in test_symbols:
    data, error = fetcher.safe_fetch(symbol)
    if error:
        print(f"❌ {symbol}: {error}")
    else:
        print(f"✅ {symbol}: {len(data)} days of data")
        print(f"   Latest close: ₹{data['Close'].iloc[-1]:.2f}")
```
