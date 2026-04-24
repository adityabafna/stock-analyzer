"""
Stock data fetching module using yfinance for Indian stock market (NSE/BSE)
"""

import yfinance as yf
import pandas as pd
from datetime import datetime, timedelta
from typing import Optional, Tuple, Dict
import logging

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)


class StockDataFetcher:
    """Fetches stock data from Yahoo Finance with caching"""

    def __init__(self, cache_duration_hours: int = 1):
        self.cache: Dict[str, Tuple[datetime, pd.DataFrame]] = {}
        self.cache_duration = timedelta(hours=cache_duration_hours)

    def normalize_symbol(self, symbol: str) -> str:
        """
        Convert user input to proper NSE symbol format

        Args:
            symbol: Stock symbol (e.g., "RELIANCE" or "RELIANCE.NS")

        Returns:
            Normalized symbol (e.g., "RELIANCE.NS")
        """
        symbol = symbol.upper().strip()

        # If already has exchange suffix, return as-is
        if symbol.endswith(".NS") or symbol.endswith(".BO"):
            return symbol

        # Default to NSE
        return f"{symbol}.NS"

    def fetch_stock_data(
        self,
        symbol: str,
        period: str = "1y",
        interval: str = "1d"
    ) -> Tuple[Optional[pd.DataFrame], Optional[str]]:
        """
        Fetch historical stock data with caching

        Args:
            symbol: NSE symbol (e.g., "RELIANCE.NS")
            period: Valid periods: 1d,5d,1mo,3mo,6mo,1y,2y,5y,10y,ytd,max
            interval: Valid intervals: 1m,2m,5m,15m,30m,60m,90m,1h,1d,5d,1wk,1mo,3mo

        Returns:
            Tuple of (DataFrame with OHLCV data, error message if any)
        """
        # Normalize symbol
        symbol = self.normalize_symbol(symbol)

        # Check cache
        cache_key = f"{symbol}_{period}_{interval}"
        if cache_key in self.cache:
            cached_time, data = self.cache[cache_key]
            if datetime.now() - cached_time < self.cache_duration:
                logger.info(f"Cache hit for {symbol}")
                return data.copy(), None

        try:
            logger.info(f"Fetching data for {symbol} (period={period}, interval={interval})")
            stock = yf.Ticker(symbol)
            data = stock.history(period=period, interval=interval)

            if data.empty:
                error_msg = f"No data found for {symbol}. Check if symbol is correct."
                logger.error(error_msg)
                return None, error_msg

            # Cache the result
            self.cache[cache_key] = (datetime.now(), data.copy())
            logger.info(f"Successfully fetched {len(data)} records for {symbol}")

            return data, None

        except Exception as e:
            error_msg = f"Error fetching {symbol}: {str(e)}"
            logger.error(error_msg)
            return None, error_msg

    def fetch_current_price(self, symbol: str) -> Tuple[Optional[float], Optional[str]]:
        """
        Get the latest price for a stock

        Args:
            symbol: Stock symbol

        Returns:
            Tuple of (current price, error message if any)
        """
        symbol = self.normalize_symbol(symbol)

        try:
            stock = yf.Ticker(symbol)

            # Try to get current price from info
            info = stock.info
            current_price = info.get('currentPrice') or info.get('regularMarketPrice')

            if current_price:
                return current_price, None

            # Fallback: get latest close price
            hist = stock.history(period="1d")
            if not hist.empty:
                return hist['Close'].iloc[-1], None

            return None, f"Could not fetch price for {symbol}"

        except Exception as e:
            error_msg = f"Error fetching price for {symbol}: {str(e)}"
            logger.error(error_msg)
            return None, error_msg

    def fetch_stock_info(self, symbol: str) -> Tuple[Optional[Dict], Optional[str]]:
        """
        Get stock information (company name, sector, etc.)

        Args:
            symbol: Stock symbol

        Returns:
            Tuple of (info dict, error message if any)
        """
        symbol = self.normalize_symbol(symbol)

        try:
            stock = yf.Ticker(symbol)
            info = stock.info

            # Extract relevant info
            stock_info = {
                'symbol': symbol,
                'name': info.get('longName', info.get('shortName', symbol)),
                'sector': info.get('sector', 'N/A'),
                'industry': info.get('industry', 'N/A'),
                'market_cap': info.get('marketCap', 0),
                'pe_ratio': info.get('trailingPE', None),
                'dividend_yield': info.get('dividendYield', None),
                'fifty_two_week_high': info.get('fiftyTwoWeekHigh', None),
                'fifty_two_week_low': info.get('fiftyTwoWeekLow', None),
            }

            return stock_info, None

        except Exception as e:
            error_msg = f"Error fetching info for {symbol}: {str(e)}"
            logger.error(error_msg)
            return None, error_msg

    def fetch_multiple_stocks(
        self,
        symbols: list,
        period: str = "1y",
        interval: str = "1d"
    ) -> Dict[str, Tuple[Optional[pd.DataFrame], Optional[str]]]:
        """
        Fetch data for multiple stocks

        Args:
            symbols: List of stock symbols
            period: Time period
            interval: Data interval

        Returns:
            Dictionary with symbol as key and (data, error) tuple as value
        """
        results = {}

        for symbol in symbols:
            data, error = self.fetch_stock_data(symbol, period, interval)
            results[symbol] = (data, error)

        return results

    def clear_cache(self):
        """Clear all cached data"""
        self.cache.clear()
        logger.info("Cache cleared")


# Test function
def test_fetcher():
    """Test the data fetcher with popular Indian stocks"""
    fetcher = StockDataFetcher()

    test_symbols = ["RELIANCE", "TCS", "INFY", "HDFCBANK", "TATAMOTORS"]

    print("Testing Stock Data Fetcher")
    print("=" * 60)

    for symbol in test_symbols:
        print(f"\nTesting {symbol}...")

        # Fetch historical data
        data, error = fetcher.fetch_stock_data(symbol, period="1mo")

        if error:
            print(f"  ❌ Error: {error}")
            continue

        print(f"  ✅ Successfully fetched {len(data)} days of data")

        # Fetch current price
        price, error = fetcher.fetch_current_price(symbol)
        if price:
            print(f"  💰 Current price: ₹{price:.2f}")

        # Fetch stock info
        info, error = fetcher.fetch_stock_info(symbol)
        if info:
            print(f"  🏢 Company: {info['name']}")
            print(f"  📊 Sector: {info['sector']}")


if __name__ == "__main__":
    test_fetcher()
