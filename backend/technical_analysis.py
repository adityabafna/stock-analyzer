"""
Technical analysis indicators calculation module
"""

import pandas as pd
import numpy as np
from typing import Dict, Tuple, List
import logging

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)


class TechnicalAnalyzer:
    """Calculate technical indicators for stock analysis"""

    def __init__(self):
        pass

    # ===== MOVING AVERAGES =====

    def calculate_sma(self, data: pd.DataFrame, period: int = 20, column: str = 'Close') -> pd.Series:
        """
        Calculate Simple Moving Average

        Args:
            data: DataFrame with stock data
            period: Number of periods
            column: Column to calculate on (default: Close)

        Returns:
            Series with SMA values
        """
        return data[column].rolling(window=period).mean()

    def calculate_ema(self, data: pd.DataFrame, period: int = 20, column: str = 'Close') -> pd.Series:
        """
        Calculate Exponential Moving Average

        Args:
            data: DataFrame with stock data
            period: Number of periods
            column: Column to calculate on (default: Close)

        Returns:
            Series with EMA values
        """
        return data[column].ewm(span=period, adjust=False).mean()

    def calculate_all_mas(self, data: pd.DataFrame) -> pd.DataFrame:
        """
        Calculate multiple moving averages (20, 50, 100, 200 day)

        Args:
            data: DataFrame with stock data

        Returns:
            DataFrame with all MA columns added
        """
        result = data.copy()

        periods = [20, 50, 100, 200]

        for period in periods:
            result[f'SMA_{period}'] = self.calculate_sma(data, period)
            result[f'EMA_{period}'] = self.calculate_ema(data, period)

        return result

    # ===== RSI (RELATIVE STRENGTH INDEX) =====

    def calculate_rsi(self, data: pd.DataFrame, period: int = 14, column: str = 'Close') -> pd.Series:
        """
        Calculate Relative Strength Index

        Formula:
        RSI = 100 - (100 / (1 + RS))
        where RS = Average Gain / Average Loss

        Args:
            data: DataFrame with stock data
            period: RSI period (default: 14)
            column: Column to calculate on

        Returns:
            Series with RSI values (0-100)
        """
        delta = data[column].diff()

        gain = (delta.where(delta > 0, 0)).rolling(window=period).mean()
        loss = (-delta.where(delta < 0, 0)).rolling(window=period).mean()

        rs = gain / loss
        rsi = 100 - (100 / (1 + rs))

        return rsi

    # ===== MACD (MOVING AVERAGE CONVERGENCE DIVERGENCE) =====

    def calculate_macd(
        self,
        data: pd.DataFrame,
        fast: int = 12,
        slow: int = 26,
        signal: int = 9,
        column: str = 'Close'
    ) -> Tuple[pd.Series, pd.Series, pd.Series]:
        """
        Calculate MACD indicator

        Args:
            data: DataFrame with stock data
            fast: Fast EMA period (default: 12)
            slow: Slow EMA period (default: 26)
            signal: Signal line period (default: 9)
            column: Column to calculate on

        Returns:
            Tuple of (MACD line, Signal line, Histogram)
        """
        ema_fast = data[column].ewm(span=fast, adjust=False).mean()
        ema_slow = data[column].ewm(span=slow, adjust=False).mean()

        macd_line = ema_fast - ema_slow
        signal_line = macd_line.ewm(span=signal, adjust=False).mean()
        histogram = macd_line - signal_line

        return macd_line, signal_line, histogram

    # ===== BOLLINGER BANDS =====

    def calculate_bollinger_bands(
        self,
        data: pd.DataFrame,
        period: int = 20,
        std_dev: float = 2.0,
        column: str = 'Close'
    ) -> Tuple[pd.Series, pd.Series, pd.Series]:
        """
        Calculate Bollinger Bands

        Args:
            data: DataFrame with stock data
            period: Moving average period (default: 20)
            std_dev: Standard deviation multiplier (default: 2)
            column: Column to calculate on

        Returns:
            Tuple of (Upper band, Middle band, Lower band)
        """
        middle_band = data[column].rolling(window=period).mean()
        std = data[column].rolling(window=period).std()

        upper_band = middle_band + (std * std_dev)
        lower_band = middle_band - (std * std_dev)

        return upper_band, middle_band, lower_band

    # ===== SUPPORT & RESISTANCE =====

    def find_support_resistance(
        self,
        data: pd.DataFrame,
        window: int = 20,
        column: str = 'Close'
    ) -> Dict[str, List[float]]:
        """
        Find support and resistance levels

        Args:
            data: DataFrame with stock data
            window: Window for finding local min/max
            column: Column to analyze

        Returns:
            Dictionary with 'support' and 'resistance' lists
        """
        # Find local minima (support)
        support_levels = []
        resistance_levels = []

        for i in range(window, len(data) - window):
            # Check if it's a local minimum
            if data[column].iloc[i] == data[column].iloc[i-window:i+window].min():
                support_levels.append(data[column].iloc[i])

            # Check if it's a local maximum
            if data[column].iloc[i] == data[column].iloc[i-window:i+window].max():
                resistance_levels.append(data[column].iloc[i])

        # Cluster nearby levels
        def cluster_levels(levels, threshold=0.02):
            if not levels:
                return []

            levels = sorted(levels)
            clustered = []
            current_cluster = [levels[0]]

            for level in levels[1:]:
                if (level - current_cluster[-1]) / current_cluster[-1] < threshold:
                    current_cluster.append(level)
                else:
                    clustered.append(np.mean(current_cluster))
                    current_cluster = [level]

            clustered.append(np.mean(current_cluster))
            return clustered

        return {
            'support': cluster_levels(support_levels),
            'resistance': cluster_levels(resistance_levels)
        }

    # ===== VOLUME ANALYSIS =====

    def analyze_volume(self, data: pd.DataFrame, period: int = 20) -> pd.DataFrame:
        """
        Analyze volume patterns

        Args:
            data: DataFrame with stock data
            period: Period for volume moving average

        Returns:
            DataFrame with volume analysis columns
        """
        result = data.copy()

        result['Volume_MA'] = data['Volume'].rolling(window=period).mean()
        result['Volume_Ratio'] = data['Volume'] / result['Volume_MA']
        result['High_Volume'] = result['Volume_Ratio'] > 1.5

        return result

    # ===== COMPREHENSIVE ANALYSIS =====

    def analyze_stock(self, data: pd.DataFrame) -> pd.DataFrame:
        """
        Perform comprehensive technical analysis on stock data

        Args:
            data: DataFrame with OHLCV data

        Returns:
            DataFrame with all indicators calculated
        """
        logger.info(f"Performing technical analysis on {len(data)} data points")

        result = data.copy()

        # Moving averages
        result = self.calculate_all_mas(result)

        # RSI
        result['RSI'] = self.calculate_rsi(result)

        # MACD
        macd, signal, hist = self.calculate_macd(result)
        result['MACD'] = macd
        result['MACD_Signal'] = signal
        result['MACD_Hist'] = hist

        # Bollinger Bands
        bb_upper, bb_middle, bb_lower = self.calculate_bollinger_bands(result)
        result['BB_Upper'] = bb_upper
        result['BB_Middle'] = bb_middle
        result['BB_Lower'] = bb_lower

        # Volume analysis
        result = self.analyze_volume(result)

        logger.info("Technical analysis complete")

        return result

    # ===== SIGNAL GENERATION =====

    def generate_signals(self, data: pd.DataFrame) -> Dict[str, str]:
        """
        Generate buy/sell/hold signals based on technical indicators

        Args:
            data: DataFrame with calculated indicators

        Returns:
            Dictionary with signals and reasoning
        """
        if len(data) < 200:
            return {
                'signal': 'INSUFFICIENT_DATA',
                'confidence': 'N/A',
                'reasons': ['Need at least 200 days of data for reliable signals']
            }

        latest = data.iloc[-1]
        prev = data.iloc[-2]

        bullish_signals = []
        bearish_signals = []

        # RSI signals
        if latest['RSI'] < 30:
            bullish_signals.append('RSI oversold (<30)')
        elif latest['RSI'] > 70:
            bearish_signals.append('RSI overbought (>70)')

        # MACD signals
        if latest['MACD'] > latest['MACD_Signal'] and prev['MACD'] <= prev['MACD_Signal']:
            bullish_signals.append('MACD bullish crossover')
        elif latest['MACD'] < latest['MACD_Signal'] and prev['MACD'] >= prev['MACD_Signal']:
            bearish_signals.append('MACD bearish crossover')

        # Moving average signals
        if latest['Close'] > latest['SMA_50'] > latest['SMA_200']:
            bullish_signals.append('Price above 50 & 200 day MA')
        elif latest['Close'] < latest['SMA_50'] < latest['SMA_200']:
            bearish_signals.append('Price below 50 & 200 day MA')

        # Bollinger Bands
        if latest['Close'] < latest['BB_Lower']:
            bullish_signals.append('Price below lower Bollinger Band')
        elif latest['Close'] > latest['BB_Upper']:
            bearish_signals.append('Price above upper Bollinger Band')

        # Volume
        if latest['High_Volume'] and latest['Close'] > prev['Close']:
            bullish_signals.append('High volume with price increase')
        elif latest['High_Volume'] and latest['Close'] < prev['Close']:
            bearish_signals.append('High volume with price decrease')

        # Determine overall signal
        bullish_count = len(bullish_signals)
        bearish_count = len(bearish_signals)

        if bullish_count >= 3 and bullish_count > bearish_count:
            signal = 'STRONG_BUY'
            confidence = 'HIGH'
        elif bullish_count > bearish_count:
            signal = 'BUY'
            confidence = 'MEDIUM'
        elif bearish_count >= 3 and bearish_count > bullish_count:
            signal = 'STRONG_SELL'
            confidence = 'HIGH'
        elif bearish_count > bullish_count:
            signal = 'SELL'
            confidence = 'MEDIUM'
        else:
            signal = 'HOLD'
            confidence = 'LOW'

        return {
            'signal': signal,
            'confidence': confidence,
            'bullish_signals': bullish_signals,
            'bearish_signals': bearish_signals,
            'rsi': round(latest['RSI'], 2),
            'macd': round(latest['MACD'], 2),
            'price_vs_sma_50': 'ABOVE' if latest['Close'] > latest['SMA_50'] else 'BELOW',
            'price_vs_sma_200': 'ABOVE' if latest['Close'] > latest['SMA_200'] else 'BELOW'
        }


# Test function
def test_analyzer():
    """Test the technical analyzer with sample data"""
    from data_fetcher import StockDataFetcher

    fetcher = StockDataFetcher()
    analyzer = TechnicalAnalyzer()

    symbol = "RELIANCE"
    print(f"Testing Technical Analyzer with {symbol}")
    print("=" * 60)

    # Fetch data
    data, error = fetcher.fetch_stock_data(symbol, period="1y")

    if error:
        print(f"Error: {error}")
        return

    # Analyze
    analyzed_data = analyzer.analyze_stock(data)

    # Show latest values
    latest = analyzed_data.iloc[-1]
    print(f"\nLatest indicators for {symbol}:")
    print(f"  Close: ₹{latest['Close']:.2f}")
    print(f"  SMA 50: ₹{latest['SMA_50']:.2f}")
    print(f"  SMA 200: ₹{latest['SMA_200']:.2f}")
    print(f"  RSI: {latest['RSI']:.2f}")
    print(f"  MACD: {latest['MACD']:.2f}")

    # Generate signals
    signals = analyzer.generate_signals(analyzed_data)
    print(f"\nSignal Analysis:")
    print(f"  Signal: {signals['signal']}")
    print(f"  Confidence: {signals['confidence']}")
    print(f"  Bullish signals: {signals['bullish_signals']}")
    print(f"  Bearish signals: {signals['bearish_signals']}")


if __name__ == "__main__":
    test_analyzer()
