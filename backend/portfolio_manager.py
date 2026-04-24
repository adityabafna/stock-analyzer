"""
Portfolio management module for importing and analyzing user's stock holdings
"""

import pandas as pd
import numpy as np
from datetime import datetime
from typing import Dict, List, Optional, Tuple
import logging
from pathlib import Path

from data_fetcher import StockDataFetcher
from technical_analysis import TechnicalAnalyzer

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)


class PortfolioManager:
    """Manages stock portfolio data and analysis"""

    def __init__(self, data_fetcher: Optional[StockDataFetcher] = None,
                 analyzer: Optional[TechnicalAnalyzer] = None):
        self.fetcher = data_fetcher or StockDataFetcher()
        self.analyzer = analyzer or TechnicalAnalyzer()
        self.portfolio_df = None

    def load_portfolio_from_csv(self, file_path: str) -> Tuple[bool, Optional[str]]:
        """
        Load portfolio from CSV file

        Expected CSV columns:
        - Symbol: Stock symbol (e.g., "RELIANCE" or "RELIANCE.NS")
        - Quantity: Number of shares
        - BuyPrice: Purchase price per share
        - BuyDate: Purchase date (YYYY-MM-DD format)

        Args:
            file_path: Path to CSV file

        Returns:
            Tuple of (success, error_message)
        """
        try:
            # Read CSV
            df = pd.read_csv(file_path)

            # Validate required columns
            required_cols = ['Symbol', 'Quantity', 'BuyPrice', 'BuyDate']
            missing_cols = [col for col in required_cols if col not in df.columns]

            if missing_cols:
                error = f"Missing required columns: {', '.join(missing_cols)}"
                logger.error(error)
                return False, error

            # Normalize symbols
            df['Symbol'] = df['Symbol'].apply(self.fetcher.normalize_symbol)

            # Convert date column
            df['BuyDate'] = pd.to_datetime(df['BuyDate'])

            # Calculate investment
            df['Investment'] = df['Quantity'] * df['BuyPrice']

            self.portfolio_df = df
            logger.info(f"Successfully loaded portfolio with {len(df)} stocks")

            return True, None

        except Exception as e:
            error = f"Error loading portfolio: {str(e)}"
            logger.error(error)
            return False, error

    def load_portfolio_from_excel(self, file_path: str, sheet_name: str = 0) -> Tuple[bool, Optional[str]]:
        """
        Load portfolio from Excel file

        Args:
            file_path: Path to Excel file
            sheet_name: Sheet name or index (default: 0)

        Returns:
            Tuple of (success, error_message)
        """
        try:
            # Read Excel
            df = pd.read_excel(file_path, sheet_name=sheet_name)

            # Validate required columns
            required_cols = ['Symbol', 'Quantity', 'BuyPrice', 'BuyDate']
            missing_cols = [col for col in required_cols if col not in df.columns]

            if missing_cols:
                error = f"Missing required columns: {', '.join(missing_cols)}"
                logger.error(error)
                return False, error

            # Normalize symbols
            df['Symbol'] = df['Symbol'].apply(self.fetcher.normalize_symbol)

            # Convert date column
            df['BuyDate'] = pd.to_datetime(df['BuyDate'])

            # Calculate investment
            df['Investment'] = df['Quantity'] * df['BuyPrice']

            self.portfolio_df = df
            logger.info(f"Successfully loaded portfolio with {len(df)} stocks")

            return True, None

        except Exception as e:
            error = f"Error loading portfolio: {str(e)}"
            logger.error(error)
            return False, error

    def update_current_prices(self) -> Tuple[bool, Optional[str]]:
        """
        Fetch current prices for all stocks in portfolio

        Returns:
            Tuple of (success, error_message)
        """
        if self.portfolio_df is None:
            return False, "No portfolio loaded"

        try:
            current_prices = []
            errors = []

            for symbol in self.portfolio_df['Symbol']:
                price, error = self.fetcher.fetch_current_price(symbol)

                if error:
                    errors.append(f"{symbol}: {error}")
                    current_prices.append(None)
                else:
                    current_prices.append(price)

            self.portfolio_df['CurrentPrice'] = current_prices

            # Calculate current value and P&L
            self.portfolio_df['CurrentValue'] = (
                self.portfolio_df['Quantity'] * self.portfolio_df['CurrentPrice']
            )
            self.portfolio_df['ProfitLoss'] = (
                self.portfolio_df['CurrentValue'] - self.portfolio_df['Investment']
            )
            self.portfolio_df['ProfitLoss_Pct'] = (
                (self.portfolio_df['ProfitLoss'] / self.portfolio_df['Investment']) * 100
            )

            if errors:
                error_msg = f"Some stocks failed: {'; '.join(errors)}"
                logger.warning(error_msg)
                return True, error_msg

            logger.info("Successfully updated all current prices")
            return True, None

        except Exception as e:
            error = f"Error updating prices: {str(e)}"
            logger.error(error)
            return False, error

    def analyze_portfolio(self) -> Dict:
        """
        Perform comprehensive analysis on entire portfolio

        Returns:
            Dictionary with portfolio analytics
        """
        if self.portfolio_df is None:
            return {'error': 'No portfolio loaded'}

        # Update prices first
        self.update_current_prices()

        # Calculate portfolio metrics
        total_investment = self.portfolio_df['Investment'].sum()
        total_current_value = self.portfolio_df['CurrentValue'].sum()
        total_pl = self.portfolio_df['ProfitLoss'].sum()
        total_pl_pct = (total_pl / total_investment) * 100

        # Calculate allocation
        self.portfolio_df['Allocation_Pct'] = (
            (self.portfolio_df['CurrentValue'] / total_current_value) * 100
        )

        # Winners and losers
        winners = self.portfolio_df[self.portfolio_df['ProfitLoss'] > 0].sort_values(
            'ProfitLoss_Pct', ascending=False
        )
        losers = self.portfolio_df[self.portfolio_df['ProfitLoss'] < 0].sort_values(
            'ProfitLoss_Pct'
        )

        return {
            'total_investment': round(total_investment, 2),
            'total_current_value': round(total_current_value, 2),
            'total_profit_loss': round(total_pl, 2),
            'total_profit_loss_pct': round(total_pl_pct, 2),
            'num_stocks': len(self.portfolio_df),
            'num_winners': len(winners),
            'num_losers': len(losers),
            'top_winners': winners.head(5)[['Symbol', 'ProfitLoss', 'ProfitLoss_Pct']].to_dict('records'),
            'top_losers': losers.head(5)[['Symbol', 'ProfitLoss', 'ProfitLoss_Pct']].to_dict('records'),
            'portfolio': self.portfolio_df.to_dict('records')
        }

    def analyze_individual_stock(self, symbol: str, period: str = "1y") -> Dict:
        """
        Perform detailed technical analysis on individual stock

        Args:
            symbol: Stock symbol
            period: Time period for analysis

        Returns:
            Dictionary with stock analysis
        """
        symbol = self.fetcher.normalize_symbol(symbol)

        # Fetch data
        data, error = self.fetcher.fetch_stock_data(symbol, period=period)

        if error:
            return {'error': error}

        # Perform technical analysis
        analyzed_data = self.analyzer.analyze_stock(data)

        # Generate signals
        signals = self.analyzer.generate_signals(analyzed_data)

        # Get stock info
        info, _ = self.fetcher.fetch_stock_info(symbol)

        # Find support/resistance
        support_resistance = self.analyzer.find_support_resistance(data)

        latest = analyzed_data.iloc[-1]

        return {
            'symbol': symbol,
            'name': info.get('name', symbol) if info else symbol,
            'current_price': round(latest['Close'], 2),
            'indicators': {
                'rsi': round(latest['RSI'], 2),
                'macd': round(latest['MACD'], 2),
                'macd_signal': round(latest['MACD_Signal'], 2),
                'sma_20': round(latest['SMA_20'], 2),
                'sma_50': round(latest['SMA_50'], 2),
                'sma_200': round(latest['SMA_200'], 2),
                'bb_upper': round(latest['BB_Upper'], 2),
                'bb_lower': round(latest['BB_Lower'], 2),
            },
            'signals': signals,
            'support_levels': [round(x, 2) for x in support_resistance['support'][-3:]],
            'resistance_levels': [round(x, 2) for x in support_resistance['resistance'][-3:]],
            'historical_data': analyzed_data.tail(30).to_dict('records')
        }

    def get_portfolio_summary(self) -> pd.DataFrame:
        """
        Get summary DataFrame of portfolio

        Returns:
            DataFrame with portfolio summary
        """
        if self.portfolio_df is None:
            return pd.DataFrame()

        return self.portfolio_df[[
            'Symbol', 'Quantity', 'BuyPrice', 'CurrentPrice',
            'Investment', 'CurrentValue', 'ProfitLoss', 'ProfitLoss_Pct',
            'Allocation_Pct'
        ]].copy()

    def export_portfolio(self, file_path: str, format: str = 'csv') -> Tuple[bool, Optional[str]]:
        """
        Export portfolio to file

        Args:
            file_path: Output file path
            format: 'csv' or 'excel'

        Returns:
            Tuple of (success, error_message)
        """
        if self.portfolio_df is None:
            return False, "No portfolio loaded"

        try:
            if format == 'csv':
                self.portfolio_df.to_csv(file_path, index=False)
            elif format == 'excel':
                self.portfolio_df.to_excel(file_path, index=False)
            else:
                return False, f"Unknown format: {format}"

            logger.info(f"Portfolio exported to {file_path}")
            return True, None

        except Exception as e:
            error = f"Error exporting portfolio: {str(e)}"
            logger.error(error)
            return False, error


# Test function
def test_portfolio_manager():
    """Test portfolio manager with sample data"""
    import os

    # Create sample portfolio CSV
    sample_data = """Symbol,Quantity,BuyPrice,BuyDate
RELIANCE,10,2450.50,2024-01-15
TCS,5,3650.00,2024-02-20
INFY,15,1450.75,2024-03-10
HDFCBANK,8,1580.25,2024-01-25
"""

    sample_file = "sample_portfolio.csv"
    with open(sample_file, 'w') as f:
        f.write(sample_data)

    print("Testing Portfolio Manager")
    print("=" * 60)

    manager = PortfolioManager()

    # Load portfolio
    success, error = manager.load_portfolio_from_csv(sample_file)
    if not success:
        print(f"Error loading portfolio: {error}")
        return

    print("✅ Portfolio loaded successfully")

    # Analyze portfolio
    print("\nAnalyzing portfolio...")
    analysis = manager.analyze_portfolio()

    print(f"\nPortfolio Summary:")
    print(f"  Total Investment: ₹{analysis['total_investment']:,.2f}")
    print(f"  Current Value: ₹{analysis['total_current_value']:,.2f}")
    print(f"  Profit/Loss: ₹{analysis['total_profit_loss']:,.2f} ({analysis['total_profit_loss_pct']:.2f}%)")
    print(f"  Number of stocks: {analysis['num_stocks']}")

    print(f"\nTop Winners:")
    for stock in analysis['top_winners']:
        print(f"  {stock['Symbol']}: ₹{stock['ProfitLoss']:.2f} ({stock['ProfitLoss_Pct']:.2f}%)")

    # Analyze individual stock
    print(f"\nDetailed analysis for RELIANCE:")
    stock_analysis = manager.analyze_individual_stock('RELIANCE')

    if 'error' not in stock_analysis:
        print(f"  Current Price: ₹{stock_analysis['current_price']}")
        print(f"  Signal: {stock_analysis['signals']['signal']}")
        print(f"  RSI: {stock_analysis['indicators']['rsi']}")
        print(f"  Support levels: {stock_analysis['support_levels']}")
        print(f"  Resistance levels: {stock_analysis['resistance_levels']}")

    # Cleanup
    os.remove(sample_file)


if __name__ == "__main__":
    test_portfolio_manager()
