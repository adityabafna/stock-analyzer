# Technical Indicators Reference

## Overview
This document explains the technical indicators used in the Stock Portfolio Analyzer and how they help in analysis.

## Implemented Indicators

### 1. Moving Averages (MA)
**What**: Average price over a specific period
**Types**:
- **SMA** (Simple Moving Average): Arithmetic mean
- **EMA** (Exponential Moving Average): Gives more weight to recent prices
- **DMA** (Displaced Moving Average): SMA shifted forward/backward

**Periods Used**:
- Short-term: 20-day
- Medium-term: 50-day
- Long-term: 100-day, 200-day

**Signals**:
- Golden Cross: 50-day MA crosses above 200-day MA (bullish)
- Death Cross: 50-day MA crosses below 200-day MA (bearish)
- Price above/below MA indicates trend direction

### 2. Relative Strength Index (RSI)
**What**: Momentum oscillator measuring speed and magnitude of price changes
**Range**: 0-100
**Formula**: RSI = 100 - [100 / (1 + RS)], where RS = Average Gain / Average Loss

**Signals**:
- Above 70: Overbought (potential sell signal)
- Below 30: Oversold (potential buy signal)
- Divergence: Price makes new high/low but RSI doesn't (reversal signal)

### 3. MACD (Moving Average Convergence Divergence)
**What**: Trend-following momentum indicator
**Components**:
- MACD Line: 12-day EMA - 26-day EMA
- Signal Line: 9-day EMA of MACD Line
- Histogram: MACD Line - Signal Line

**Signals**:
- MACD crosses above Signal: Bullish
- MACD crosses below Signal: Bearish
- Histogram expansion: Strong trend
- Histogram contraction: Weakening trend

### 4. Bollinger Bands
**What**: Volatility bands around a moving average
**Components**:
- Middle Band: 20-day SMA
- Upper Band: Middle + (2 × Standard Deviation)
- Lower Band: Middle - (2 × Standard Deviation)

**Signals**:
- Price near upper band: Potentially overbought
- Price near lower band: Potentially oversold
- Band squeeze: Low volatility, potential breakout coming
- Band expansion: High volatility

### 5. Volume Analysis
**What**: Trading volume patterns
**Signals**:
- Price up + High volume: Strong bullish trend
- Price up + Low volume: Weak trend, potential reversal
- Price down + High volume: Strong bearish trend
- Volume spike: Potential trend change

### 6. Support & Resistance Levels
**What**: Price levels where stock historically bounces or gets rejected
**Detection**:
- Local minima for support
- Local maxima for resistance
- High volume price levels
- Previous breakout points

**Signals**:
- Price near support: Potential buy zone
- Price near resistance: Potential sell zone
- Breakout above resistance: Strong bullish signal
- Breakdown below support: Strong bearish signal

## Signal Confluence
**Best Practice**: Don't rely on single indicator
**Confluence Approach**:
- Look for 3+ indicators agreeing
- Example Strong Buy Signal:
  - RSI moving out of oversold
  - MACD bullish crossover
  - Price above 50-day MA
  - Volume increasing
  - Near support level

## Timeframe Analysis
**Multi-Timeframe Confirmation**:
- Check signals across multiple timeframes (daily, weekly, monthly)
- Stronger signal when multiple timeframes align
- Short-term for entry/exit timing
- Long-term for overall trend direction

## Limitations
1. **Lagging Nature**: Most indicators use past data
2. **False Signals**: No indicator is 100% accurate
3. **Market Conditions**: Work better in trending vs. sideways markets
4. **Fundamental Events**: Cannot predict news, earnings, policy changes
5. **Black Swan Events**: Cannot predict unexpected market crashes

## Recommended Combinations

### For Trend Following
- 50/200-day MA + MACD + Volume

### For Momentum Trading
- RSI + MACD + Volume

### For Range-Bound Markets
- Bollinger Bands + RSI + Support/Resistance

### For Long-Term Investing
- 200-day MA + Support/Resistance + Fundamental Analysis (external)
