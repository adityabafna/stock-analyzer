# Project Instructions for Claude Code

## Project Purpose
Build a technical analysis tool for Indian stock market portfolio management. This system helps analyze stocks using multiple technical indicators and visualizations, NOT for providing specific investment advice.

## Core Principles
1. **Data-Driven**: All insights must be based on actual market data and technical indicators
2. **Transparency**: Clearly show which indicators triggered signals
3. **No False Promises**: Never claim prediction accuracy percentages
4. **Educational Focus**: Help users understand technical analysis, not make decisions for them

## Technical Approach

### Phase 1: Foundation (Current)
- Set up project structure
- Create data fetching module for Indian stocks (NSE/BSE)
- Import and parse user's portfolio CSV
- Basic portfolio dashboard

### Phase 2: Technical Analysis Engine
- Implement technical indicators:
  - Moving Averages (20, 50, 100, 200 day)
  - RSI (14-day)
  - MACD (12, 26, 9)
  - Bollinger Bands
  - Volume indicators
- Multi-timeframe analysis (1D, 1W, 1M, 3M, 1Y)

### Phase 3: Visualization
- Interactive charts using Chart.js or Recharts
- Candlestick charts with indicator overlays
- Portfolio performance dashboard
- Comparative analysis views

### Phase 4: Signal Detection
- Confluence-based signals (multiple indicators agreeing)
- Support/Resistance level detection
- Trend strength analysis
- Risk assessment

## Data Sources for Indian Market
- Primary: `yfinance` library (works with NSE symbols like "RELIANCE.NS")
- Alternative: NSE official API, Alpha Vantage, Zerodha Kite Connect
- Historical data: Minimum 1 year for meaningful technical analysis

## Code Standards
- Python: Use type hints, pandas for data manipulation
- React: Functional components with hooks
- All calculations must be documented with formulas
- Error handling for API failures and missing data

## User Portfolio Integration
- Accept CSV/Excel with columns: Symbol, Quantity, Buy Price, Buy Date
- Calculate current value, P&L, allocation percentage
- Enable easy addition/removal of stocks

## What We DON'T Do
- Provide specific buy/sell recommendations
- Claim future price predictions
- Guarantee any level of accuracy
- Give financial advice

## What We DO
- Show technical indicator values
- Visualize historical patterns
- Highlight when multiple indicators show similar signals
- Provide educational context for technical analysis

## Next Steps
1. Confirm tech stack preferences with user
2. Get sample of portfolio data format
3. Set up data fetching for Indian stocks
4. Build basic dashboard
