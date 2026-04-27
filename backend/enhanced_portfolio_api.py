"""
Enhanced Portfolio API with better upload handling and detailed recommendations
"""

from flask import Flask, jsonify, request, send_from_directory
from flask_cors import CORS
import os
import pandas as pd
from datetime import datetime
import logging
def safe_round(value):
    try:
        return round(value, 2) if pd.notna(value) else None
    except:
        return None
from data_fetcher import StockDataFetcher
from technical_analysis import TechnicalAnalyzer
from universal_portfolio_parser import UniversalPortfolioParser

# Setup logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# Initialize Flask app
app = Flask(__name__)
CORS(app, resources={r"/*": {"origins": "*"}})  # Allow all origins for network access

# Initialize components
fetcher = StockDataFetcher()
analyzer = TechnicalAnalyzer()
parser = UniversalPortfolioParser()

# Configuration
UPLOAD_FOLDER = os.path.join(os.path.dirname(__file__), '..', 'data', 'uploads')
ALLOWED_EXTENSIONS = {'csv', 'xlsx', 'xls'}
os.makedirs(UPLOAD_FOLDER, exist_ok=True)

# User portfolio storage (in production, use database)
USER_PORTFOLIOS = {}

def allowed_file(filename):
    return '.' in filename and filename.rsplit('.', 1)[1].lower() in ALLOWED_EXTENSIONS


def get_detailed_recommendation(symbol, stock_data, analyzed_data, signals):
    """Generate detailed recommendation with pros, cons, and reasoning"""

    latest = analyzed_data.iloc[-1]
    prev = analyzed_data.iloc[-2] if len(analyzed_data) > 1 else latest

    recommendation = {
        'symbol': symbol,
        'action': 'HOLD',
        'confidence': 'MEDIUM',
        'summary': '',
        'pros': [],
        'cons': [],
        'technical_score': 0,
        'risk_level': 'MEDIUM',
        'detailed_reasoning': [],
        'key_levels': {},
        'indicators_snapshot': {}
    }

    # Calculate technical score
    score = 0
    max_score = 10

    # RSI Analysis
    if latest['RSI'] < 30:
        score += 2
        recommendation['pros'].append(f"RSI Oversold at {latest['RSI']:.1f} - Potential bounce")
        recommendation['detailed_reasoning'].append({
            'indicator': 'RSI',
            'value': round(latest['RSI'], 2),
            'interpretation': 'BULLISH',
            'reason': 'RSI below 30 indicates oversold condition, often precedes price recovery'
        })
    elif latest['RSI'] > 70:
        score -= 2
        recommendation['cons'].append(f"RSI Overbought at {latest['RSI']:.1f} - Correction risk")
        recommendation['detailed_reasoning'].append({
            'indicator': 'RSI',
            'value': round(latest['RSI'], 2),
            'interpretation': 'BEARISH',
            'reason': 'RSI above 70 suggests overbought, high chance of pullback'
        })
    else:
        recommendation['detailed_reasoning'].append({
            'indicator': 'RSI',
            'value': round(latest['RSI'], 2),
            'interpretation': 'NEUTRAL',
            'reason': f'RSI at {latest["RSI"]:.1f} is in neutral zone (30-70)'
        })

    # MACD Analysis
    if latest['MACD'] > latest['MACD_Signal'] and prev['MACD'] <= prev['MACD_Signal']:
        score += 2
        recommendation['pros'].append("MACD Bullish Crossover - Momentum turning positive")
        recommendation['detailed_reasoning'].append({
            'indicator': 'MACD',
            'value': round(latest['MACD'], 2),
            'interpretation': 'BULLISH',
            'reason': 'MACD crossed above signal line, indicating positive momentum shift'
        })
    elif latest['MACD'] < latest['MACD_Signal'] and prev['MACD'] >= prev['MACD_Signal']:
        score -= 2
        recommendation['cons'].append("MACD Bearish Crossover - Momentum weakening")
        recommendation['detailed_reasoning'].append({
            'indicator': 'MACD',
            'value': round(latest['MACD'], 2),
            'interpretation': 'BEARISH',
            'reason': 'MACD crossed below signal line, momentum turning negative'
        })

    # Moving Averages
    if latest['Close'] > latest['SMA_50'] > latest['SMA_200']:
        score += 2
        recommendation['pros'].append("Price above 50 & 200 MA - Strong uptrend")
        recommendation['detailed_reasoning'].append({
            'indicator': 'Moving Averages',
            'value': f"Price: {latest['Close']:.2f}, SMA50: {latest['SMA_50']:.2f}, SMA200: {latest['SMA_200']:.2f}",
            'interpretation': 'BULLISH',
            'reason': 'Price trading above key moving averages indicates strong uptrend'
        })
    elif latest['Close'] < latest['SMA_50'] < latest['SMA_200']:
        score -= 2
        recommendation['cons'].append("Price below 50 & 200 MA - Downtrend intact")
        recommendation['detailed_reasoning'].append({
            'indicator': 'Moving Averages',
            'value': f"Price: {latest['Close']:.2f}, SMA50: {latest['SMA_50']:.2f}, SMA200: {latest['SMA_200']:.2f}",
            'interpretation': 'BEARISH',
            'reason': 'Price below key moving averages confirms downtrend'
        })

    # Bollinger Bands
    if latest['Close'] < latest['BB_Lower']:
        score += 1
        recommendation['pros'].append("Price below Lower Bollinger Band - Oversold")
        recommendation['detailed_reasoning'].append({
            'indicator': 'Bollinger Bands',
            'value': f"Price: {latest['Close']:.2f}, Lower Band: {latest['BB_Lower']:.2f}",
            'interpretation': 'BULLISH',
            'reason': 'Price touching lower band often leads to mean reversion'
        })
    elif latest['Close'] > latest['BB_Upper']:
        score -= 1
        recommendation['cons'].append("Price above Upper Bollinger Band - Overbought")
        recommendation['detailed_reasoning'].append({
            'indicator': 'Bollinger Bands',
            'value': f"Price: {latest['Close']:.2f}, Upper Band: {latest['BB_Upper']:.2f}",
            'interpretation': 'BEARISH',
            'reason': 'Price above upper band suggests overextension'
        })

    # Volume Analysis
    if latest['High_Volume'] and latest['Close'] > prev['Close']:
        score += 1
        recommendation['pros'].append("High volume with price increase - Strong buying")
        recommendation['detailed_reasoning'].append({
            'indicator': 'Volume',
            'value': f"{latest['Volume']:,.0f} (Ratio: {latest['Volume_Ratio']:.2f})",
            'interpretation': 'BULLISH',
            'reason': 'Above average volume on up day shows strong buying interest'
        })
    elif latest['High_Volume'] and latest['Close'] < prev['Close']:
        score -= 1
        recommendation['cons'].append("High volume with price decrease - Distribution")
        recommendation['detailed_reasoning'].append({
            'indicator': 'Volume',
            'value': f"{latest['Volume']:,.0f} (Ratio: {latest['Volume_Ratio']:.2f})",
            'interpretation': 'BEARISH',
            'reason': 'High volume selling pressure indicates distribution'
        })

    # Normalize score
    recommendation['technical_score'] = round((score / max_score) * 100, 2)

    # Determine action
    if score >= 5:
        recommendation['action'] = 'BUY'
        recommendation['confidence'] = 'HIGH'
        recommendation['summary'] = 'Strong technical indicators support buying at current levels'
    elif score >= 3:
        recommendation['action'] = 'BUY'
        recommendation['confidence'] = 'MEDIUM'
        recommendation['summary'] = 'Positive indicators suggest accumulation opportunity'
    elif score >= 1:
        recommendation['action'] = 'HOLD'
        recommendation['confidence'] = 'MEDIUM'
        recommendation['summary'] = 'Mixed signals, maintain position and monitor'
    elif score >= -2:
        recommendation['action'] = 'HOLD'
        recommendation['confidence'] = 'LOW'
        recommendation['summary'] = 'Weak signals, consider reducing exposure on rallies'
    elif score >= -4:
        recommendation['action'] = 'SELL'
        recommendation['confidence'] = 'MEDIUM'
        recommendation['summary'] = 'Negative indicators suggest booking profits/cutting losses'
    else:
        recommendation['action'] = 'SELL'
        recommendation['confidence'] = 'HIGH'
        recommendation['summary'] = 'Multiple bearish signals, exit recommended'

    # Risk level
    if latest['RSI'] > 70 or latest['Close'] > latest['BB_Upper']:
        recommendation['risk_level'] = 'HIGH'
    elif latest['RSI'] < 30 or latest['Close'] < latest['BB_Lower']:
        recommendation['risk_level'] = 'LOW'
    else:
        recommendation['risk_level'] = 'MEDIUM'

    # Key levels
    support_resistance = analyzer.find_support_resistance(stock_data)
    recommendation['key_levels'] = {
        'current_price': safe_round(latest['Close']),
        'nearest_support': safe_round(support_resistance['support'][-1]) if support_resistance['support'] else None,
        'nearest_resistance': safe_round(support_resistance['resistance'][0]) if support_resistance['resistance'] else None,
        'sma_50': safe_round(latest['SMA_50']),
        'sma_200': safe_round(latest['SMA_200'])
    }

    # Indicators snapshot
    recommendation['indicators_snapshot'] = {
        'RSI': safe_round(latest['RSI']),
        'MACD': safe_round(latest['MACD']),
        'MACD_Signal': safe_round(latest['MACD_Signal']),
        'SMA_20': safe_round(latest['SMA_20']),
        'SMA_50': safe_round(latest['SMA_50']),
        'SMA_200': safe_round(latest['SMA_200']),
        'BB_Upper': safe_round(latest['BB_Upper']),
        'BB_Lower': safe_round(latest['BB_Lower']),
        'Volume_Ratio': safe_round(latest['Volume_Ratio'])
    }

    return recommendation


# ===== API ENDPOINTS =====

@app.route('/', methods=['GET'])
def home():
    """Home page"""
    return jsonify({
        'app': 'Stock Portfolio Analyzer',
        'version': '2.0',
        'status': 'running',
        'endpoints': {
            'upload': '/api/portfolio/upload',
            'analysis': '/api/portfolio/analyze',
            'stock_analysis': '/api/stock/<symbol>/detailed-analysis'
        }
    })


@app.route('/api/health', methods=['GET'])
def health_check():
    """Health check endpoint"""
    return jsonify({
        'status': 'healthy',
        'timestamp': datetime.now().isoformat()
    })


@app.route('/api/portfolio/upload', methods=['POST'])
def upload_portfolio():
    """Upload and parse portfolio file from ANY broker"""
    if 'file' not in request.files:
        return jsonify({'error': 'No file provided'}), 400

    file = request.files['file']

    if file.filename == '':
        return jsonify({'error': 'No file selected'}), 400

    if file and allowed_file(file.filename):
        # Save file
        filename = f"portfolio_{datetime.now().strftime('%Y%m%d_%H%M%S')}.{file.filename.rsplit('.', 1)[1].lower()}"
        filepath = os.path.join(UPLOAD_FOLDER, filename)
        file.save(filepath)

        # Parse portfolio using universal parser
        portfolio_df, error = parser.parse_file(filepath)

        if error:
            return jsonify({'error': f'Failed to parse portfolio: {error}'}), 400

        # Store in memory (in production, use database)
        user_id = 'default_user'  # In production, get from auth
        USER_PORTFOLIOS[user_id] = {
            'dataframe': portfolio_df,
            'uploaded_at': datetime.now().isoformat(),
            'filename': file.filename
        }

        # Calculate summary
        total_invested = portfolio_df['BuyValue'].sum()
        total_current = portfolio_df['CurrentValue'].sum()
        total_pl = portfolio_df['ProfitLoss'].sum()
        total_pl_pct = (total_pl / total_invested) * 100

        return jsonify({
            'success': True,
            'message': 'Portfolio uploaded successfully',
            'stats': {
                'num_stocks': len(portfolio_df),
                'total_invested': round(total_invested, 2),
                'total_current_value': round(total_current, 2),
                'total_pl': round(total_pl, 2),
                'total_pl_pct': round(total_pl_pct, 2),
                'winners': len(portfolio_df[portfolio_df['ProfitLoss'] > 0]),
                'losers': len(portfolio_df[portfolio_df['ProfitLoss'] < 0])
            }
        })

    return jsonify({'error': 'Invalid file type. Please upload CSV or Excel file'}), 400


@app.route('/api/portfolio/analyze', methods=['GET'])
def analyze_portfolio():
    """Get full portfolio analysis"""
    user_id = 'default_user'

    if user_id not in USER_PORTFOLIOS:
        return jsonify({'error': 'No portfolio found. Please upload your portfolio first.'}), 404

    portfolio_df = USER_PORTFOLIOS[user_id]['dataframe']

    # Calculate metrics
    total_invested = portfolio_df['BuyValue'].sum()
    total_current = portfolio_df['CurrentValue'].sum()
    total_pl = portfolio_df['ProfitLoss'].sum()
    total_pl_pct = (total_pl / total_invested) * 100

    winners = portfolio_df[portfolio_df['ProfitLoss'] > 0].sort_values('PL_Percentage', ascending=False)
    losers = portfolio_df[portfolio_df['ProfitLoss'] < 0].sort_values('PL_Percentage')

    return jsonify({
        'summary': {
            'total_invested': round(total_invested, 2),
            'total_current_value': round(total_current, 2),
            'total_pl': round(total_pl, 2),
            'total_pl_pct': round(total_pl_pct, 2),
            'num_stocks': len(portfolio_df),
            'num_winners': len(winners),
            'num_losers': len(losers)
        },
        'all_stocks': portfolio_df.to_dict('records'),   # 🔥 IMPORTANT CHANGE
        'top_winners': winners.head(5)[['Symbol', 'StockName', 'ProfitLoss', 'PL_Percentage']].to_dict('records'),
        'top_losers': losers.head(5)[['Symbol', 'StockName', 'ProfitLoss', 'PL_Percentage']].to_dict('records')
}   )


@app.route('/api/stock/<symbol>/detailed-analysis', methods=['GET'])
def get_detailed_stock_analysis(symbol):
    """Get detailed analysis with recommendations for a specific stock"""
    period = request.args.get('period', '1y')

    try:
        logger.info(f"Analyzing stock: {symbol}")

        # Normalize symbol (add .NS if not present)
        if not symbol.endswith('.NS') and not symbol.endswith('.BO'):
            symbol = f"{symbol}.NS"

        logger.info(f"Normalized symbol: {symbol}")

        # Fetch stock data
        data, error = fetcher.fetch_stock_data(symbol, period=period)

        if error or data is None or len(data) == 0:
            error_msg = error or f"No data available for {symbol}. This stock might be delisted or symbol is incorrect."
            logger.error(f"Data fetch failed: {error_msg}")
            return jsonify({
                'error': error_msg,
                'symbol': symbol,
                'suggestion': 'Try uploading your portfolio again or check if this stock is still trading.'
            }), 400

        logger.info(f"Fetched {len(data)} data points for {symbol}")

        # Perform technical analysis
        analyzed_data = analyzer.analyze_stock(data)
        logger.info(f"Technical analysis complete")

        # Generate signals
        signals = analyzer.generate_signals(analyzed_data)
        logger.info(f"Signals generated: {signals.get('signal', 'N/A')}")

        # Detect support and resistance levels
        support_resistance = analyzer.find_support_resistance(analyzed_data)
        support_levels = [round(x, 2) for x in support_resistance['support'][-3:]] if support_resistance['support'] else []
        resistance_levels = [round(x, 2) for x in support_resistance['resistance'][-3:]] if support_resistance['resistance'] else []

        # Get detailed recommendation
        recommendation = get_detailed_recommendation(symbol, data, analyzed_data, signals)
        logger.info(f"Recommendation generated: {recommendation.get('action', 'N/A')}")

        # Get stock info
        info, _ = fetcher.fetch_stock_info(symbol)

        # Prepare chart data (last 90 days)
        chart_data = analyzed_data.tail(90).reset_index()
        chart_data['Date'] = chart_data['Date'].astype(str)

        # Get latest values for indicators
        latest = analyzed_data.iloc[-1]

        # Prepare indicators in the format frontend expects
        indicators_data = {
            'rsi': safe_round(latest['RSI']),
            'macd': safe_round(latest['MACD']),
            'macd_signal': safe_round(latest['MACD_Signal']),
            'sma_20': safe_round(latest['SMA_20']),
            'sma_50': safe_round(latest['SMA_50']),
            'sma_100': safe_round(latest['SMA_100']) if 'SMA_100' in latest else None,
            'sma_200': safe_round(latest['SMA_200']) if 'SMA_200' in latest else None,
            'bb_upper': safe_round(latest['BB_Upper']),
            'bb_lower': safe_round(latest['BB_Lower']),
            'volume': int(latest['Volume']) if pd.notna(latest['Volume']) else 0
        }

        # Prepare signals data with bullish/bearish lists
        signals_data = {
            'signal': signals.get('signal', 'HOLD'),
            'confidence': signals.get('confidence', 'LOW'),
            'bullish_signals': signals.get('bullish_signals', []),
            'bearish_signals': signals.get('bearish_signals', [])
        }

        response_data = {
            'symbol': symbol.replace('.NS', ''),
            'name': info.get('name', symbol) if info else symbol.replace('.NS', ''),
            'current_price': round(analyzed_data.iloc[-1]['Close'], 2),
            'recommendation': recommendation,
            'indicators': indicators_data,
            'signals': signals_data,
            'support_levels': support_levels,
            'resistance_levels': resistance_levels,
            'historical_data': chart_data.to_dict('records'),
            'chart_data': chart_data.to_dict('records'),
            'info': info or {}
        }

        # Log what we're returning for debugging
        logger.info(f"Analysis successful for {symbol}")
        logger.info(f"Response includes: indicators={indicators_data is not None}, signals={signals_data is not None}, historical_data={len(chart_data) if chart_data is not None else 0} records")

        print("========== FINAL RESPONSE ==========")
        print(type(response_data))
        print(response_data.keys() if isinstance(response_data, dict) else "NOT A DICT")
        print("===================================")

        def clean_nan(obj):
            if isinstance(obj, dict):
                return {k: clean_nan(v) for k, v in obj.items()}
            elif isinstance(obj, list):
                return [clean_nan(v) for v in obj]
            elif pd.isna(obj):
                return None
            return obj

        cleaned_response = clean_nan(response_data)

        return jsonify(cleaned_response)

    except Exception as e:
        logger.error(f"Error analyzing {symbol}: {str(e)}")
        import traceback
        traceback.print_exc()
        return jsonify({
            'error': f'Failed to analyze {symbol}: {str(e)}',
            'symbol': symbol,
            'suggestion': 'This stock might not have enough historical data or the symbol is incorrect.'
        }), 500


if __name__ == '__main__':
    import socket
    hostname = socket.gethostname()
    local_ip = socket.gethostbyname(hostname)

    port = 5000

    print("=" * 80)
    print("  Stock Portfolio Analyzer - Backend Server")
    print("=" * 80)
    print(f"  Local access:    http://localhost:{port}")
    print(f"  Network access:  http://{local_ip}:{port}")
    print(f"  Office access:   http://{hostname}.local:{port}")
    print("=" * 80)
    print("  Press Ctrl+C to stop the server")
    print("=" * 80)

    app.run(host='0.0.0.0', port=port, debug=True)
