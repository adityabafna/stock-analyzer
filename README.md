# Stock Portfolio Analyzer

A comprehensive technical analysis tool for Indian stock market portfolio management.

## Overview
This system analyzes your stock portfolio using multiple technical indicators, visualizes trends, and provides data-driven insights to help you make informed investment decisions.

## Features (Planned)

### Core Analysis
- **Multi-timeframe Analysis**: Hour, Day, Week, Month charts
- **Technical Indicators**: 
  - Moving Averages (SMA, EMA, DMA)
  - RSI (Relative Strength Index)
  - MACD (Moving Average Convergence Divergence)
  - Bollinger Bands
  - Volume Analysis
  - Support/Resistance Levels
- **Portfolio Dashboard**: View all your holdings with current performance
- **Signal Detection**: Identify potential buy/sell signals based on indicator confluence

### Data Sources
- NSE/BSE real-time and historical data
- Integration with Indian stock market APIs (Yahoo Finance, Alpha Vantage, or NSE API)

### UI Components
- Interactive charts with multiple indicators overlay
- Portfolio summary dashboard
- Individual stock analysis pages
- Watchlist and recommendations

## Tech Stack (Proposed)
- **Backend**: Python (pandas, yfinance, ta-lib for technical analysis)
- **Frontend**: React with Chart.js or Recharts for visualizations
- **Data Storage**: SQLite for local data, CSV import for portfolio

## Project Structure
```
stock-portfolio-analyzer/
├── backend/
│   ├── data_fetcher.py      # Fetch stock data from APIs
│   ├── technical_analysis.py # Calculate indicators
│   ├── portfolio_manager.py  # Manage portfolio data
│   └── signal_generator.py   # Generate buy/sell signals
├── frontend/
│   ├── src/
│   │   ├── components/       # React components
│   │   ├── pages/            # Dashboard, Analysis pages
│   │   └── utils/            # Helper functions
├── data/
│   └── portfolio.csv         # Your stock holdings
└── docs/
    ├── TECHNICAL_INDICATORS.md
    └── API_INTEGRATION.md
```

## Getting Started
See [SETUP.md](./docs/SETUP.md) for installation and configuration instructions.

## Disclaimer
This tool is for educational and analytical purposes only. It does NOT provide financial advice. All investment decisions should be made based on your own research and risk tolerance. Past performance does not guarantee future results.
