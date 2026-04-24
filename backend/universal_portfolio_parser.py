"""
Universal Portfolio Parser - Works with ANY broker's holding statement
Supports: Groww, Zerodha, Angel One, Upstox, ICICI Direct, HDFC Securities, and more
"""

import pandas as pd
import numpy as np
import re
from datetime import datetime
import logging
from isin_to_symbol import get_symbol_from_isin

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)


class UniversalPortfolioParser:
    """Parse portfolio files from ANY broker"""

    def __init__(self):
        # Define all possible column name variations
        self.column_patterns = {
            'stock_name': [
                'stock name', 'stock', 'scrip name', 'scrip', 'symbol',
                'company name', 'company', 'security name', 'security',
                'instrument name', 'instrument', 'tradingsymbol', 'trading symbol'
            ],
            'isin': [
                'isin', 'isin code', 'isin number', 'isin no'
            ],
            'quantity': [
                'quantity', 'qty', 'shares', 'units', 'holdings', 'holding qty',
                'no. of shares', 'number of shares', 'balance qty', 'holding quantity'
            ],
            'buy_price': [
                'average buy price', 'avg buy price', 'avg price', 'buy price',
                'purchase price', 'average price', 'buy avg', 'avg cost',
                'cost price', 'acquisition price', 'buy value per share'
            ],
            'current_price': [
                'current price', 'ltp', 'last traded price', 'last price',
                'market price', 'closing price', 'close price', 'cmp',
                'current market price', 'latest price', 'live price'
            ],
            'buy_value': [
                'buy value', 'investment', 'invested amount', 'total buy value',
                'cost', 'purchase value', 'acquisition value', 'invested value',
                'total investment', 'buy amount'
            ],
            'current_value': [
                'current value', 'market value', 'present value', 'closing value',
                'total current value', 'portfolio value', 'holding value',
                'current amount', 'market amount'
            ],
            'profit_loss': [
                'unrealised p&l', 'p&l', 'profit/loss', 'profit loss', 'pnl',
                'gain/loss', 'gain loss', 'unrealized pnl', 'net p&l',
                'total p&l', 'overall p&l', 'p/l', 'pl'
            ],
            'profit_loss_pct': [
                'p&l %', 'p&l pct', 'profit/loss %', 'gain/loss %', 'pnl %',
                'return %', 'return', 'percentage gain/loss', '% change'
            ]
        }

        # Broker-specific patterns
        self.broker_patterns = {
            'groww': ['groww', 'holdings statement'],
            'zerodha': ['zerodha', 'kite', 'z-connect'],
            'angel': ['angel one', 'angel broking', 'angel'],
            'upstox': ['upstox'],
            'icici': ['icici direct', 'icici securities'],
            'hdfc': ['hdfc securities'],
            '5paisa': ['5paisa'],
            'sharekhan': ['sharekhan'],
            'kotak': ['kotak securities']
        }

    def detect_broker(self, df, file_path):
        """Detect which broker the file is from"""
        # Convert all text to lowercase for matching
        text_content = ' '.join([str(col).lower() for col in df.columns])
        text_content += ' ' + ' '.join([str(val).lower() for val in df.iloc[:5].values.flatten() if pd.notna(val)])

        for broker, patterns in self.broker_patterns.items():
            for pattern in patterns:
                if pattern in text_content or pattern in file_path.lower():
                    logger.info(f"Detected broker: {broker.upper()}")
                    return broker

        logger.info("Broker not specifically detected, using universal parser")
        return 'universal'

    def find_column(self, df, patterns, case_sensitive=False):
        """Find column matching any of the patterns"""
        df_columns = df.columns if case_sensitive else [str(col).lower().strip() for col in df.columns]

        for pattern in patterns:
            pattern_lower = pattern.lower().strip()
            for idx, col in enumerate(df_columns):
                if pattern_lower in col or col in pattern_lower:
                    return df.columns[idx]  # Return original column name
        return None

    def find_data_start_row(self, df):
        """Find where actual data starts (skip headers)"""
        for idx in range(min(20, len(df))):
            row = df.iloc[idx]
            # Check if this row has numeric data
            numeric_count = sum([1 for val in row if pd.notna(val) and isinstance(val, (int, float))])
            if numeric_count >= 2:  # At least 2 numeric columns
                return idx
        return 0

    def clean_numeric(self, value):
        """Clean and convert to numeric"""
        if pd.isna(value):
            return 0.0

        if isinstance(value, (int, float)):
            return float(value)

        # Remove currency symbols, commas, spaces
        value = str(value).replace('₹', '').replace('Rs', '').replace(',', '').replace(' ', '').strip()

        # Handle negative values in parentheses
        if '(' in value and ')' in value:
            value = '-' + value.replace('(', '').replace(')', '')

        try:
            return float(value)
        except:
            return 0.0

    def extract_symbol_from_name(self, stock_name):
        """Extract NSE symbol from stock name"""
        if pd.isna(stock_name):
            return 'UNKNOWN'

        # CORRECT Symbol mapping based on actual NSE symbols
        symbol_map = {
            'adani green energy ltd': 'ADANIGREEN',
            'alok industries limited': 'ALOKINDS',
            'apollo tyres ltd': 'APOLLOTYRE',
            'arkade developers limited': 'ARKADE',
            'asian paints limited': 'ASIANPAINT',
            'awl agri business limited': 'AWL',
            'canara bank': 'CANBK',
            'coal india ltd': 'COALINDIA',
            'computer age mngt ser ltd': 'CAMS',
            'diligent media corp ltd': 'DILIGENT',
            'easy trip planners ltd': 'EASEMYTRIP',
            'gtl infra.ltd': 'GTLINFRA',
            'gtl infra ltd': 'GTLINFRA',
            'gujarat toolroom ltd': 'GUJFRT',
            'hcl technologies ltd': 'HCLTECH',
            'hdfc bank ltd': 'HDFCBANK',
            'hindustan aeronautics ltd': 'HAL',
            'icici pru life ins co ltd': 'ICICIPRULI',
            'icici prudential life ins co ltd': 'ICICIPRULI',
            'indian energy exc ltd': 'IEX',
            'indian oil corp ltd': 'IOC',
            'indian overseas bank': 'IOB',
            'indraprastha gas ltd': 'IGL',
            'jaiprakash power ven. ltd': 'JPPOWER',
            'jio fin services ltd': 'JIOFIN',
            'lancor holdings limited': 'LANCOR',
            'lws knitwear ltd': 'LWSKNITWEA',
            'magellanic cloud limited': 'MAGELCLOD',
            'nestle india limited': 'NESTLEIND',
            'nexus select trust': 'NEXUS',
            'nhpc ltd': 'NHPC',
            'nip ind etf nifty bees': 'NIFTYBEES',
            'nipponamc - netfsilver': 'NETFSILVER',
            'oil and natural gas corp.': 'ONGC',
            'polycab india limited': 'POLYCAB',
            'power fin corp ltd.': 'PFC',
            'rattanindia power limited': 'RTNPOWER',
            'salasar techno engg. ltd.': 'SALASAR',
            'sanofi india limited': 'SANOFI',
            'shree renuka sugars ltd': 'RENUKA',
            'sunteck realty limited': 'SUNTECK',
            'tanla platforms limited': 'TANLA',
            'tata consultancy serv lt': 'TCS',
            'tata motors limited': 'TATAMOTORS',
            'tata motors pass veh ltd': 'TATAMTRDVR',
            'tata steel limited': 'TATASTEEL',
            'tata technologies limited': 'TATATECH',
            'trident limited': 'TRIDENT',
            'uniparts india limited': 'UNIPARTS',
            'viji finance limited': 'VIJIFINANCE',
            'vip industries ltd': 'VIPIND',
            'wipro ltd': 'WIPRO',
            'yes bank limited': 'YESBANK',
            'zee entertainment ent ltd': 'ZEEL',
        }

        stock_name_lower = str(stock_name).lower().strip()

        # Check direct mapping
        for key, symbol in symbol_map.items():
            if key in stock_name_lower:
                return symbol

        # Extract from name
        name = str(stock_name).upper()
        # Remove common suffixes
        name = re.sub(r'\s+(LIMITED|LTD|LTD\.|CORP|CORPORATION|INC|PLC)\s*$', '', name)

        # If it's already a symbol-like format (all caps, short)
        if len(name) <= 15 and name.replace(' ', '').isalpha():
            return name.replace(' ', '')

        # Take first word if multiple words
        words = name.split()
        if len(words) > 1:
            return words[0]

        return name

    def parse_file(self, file_path):
        """Parse portfolio file from any broker"""
        try:
            logger.info(f"Parsing file: {file_path}")

            # Read file
            if file_path.endswith('.csv'):
                df = pd.read_csv(file_path)
            else:
                # Try reading Excel, checking all sheets
                xl_file = pd.ExcelFile(file_path)
                logger.info(f"Excel sheets found: {xl_file.sheet_names}")

                # Try each sheet
                df = None
                for sheet_name in xl_file.sheet_names:
                    temp_df = pd.read_excel(file_path, sheet_name=sheet_name)

                    # Check if this sheet has portfolio data
                    if len(temp_df) > 0 and len(temp_df.columns) > 3:
                        # Look for stock/quantity columns
                        cols_lower = [str(c).lower() for c in temp_df.columns]
                        if any('stock' in c or 'scrip' in c or 'symbol' in c for c in cols_lower):
                            df = temp_df
                            logger.info(f"Using sheet: {sheet_name}")
                            break

                if df is None:
                    df = pd.read_excel(file_path, sheet_name=0)

            # Detect broker
            broker = self.detect_broker(df, file_path)

            # Find where data actually starts
            data_start_row = self.find_data_start_row(df)
            if data_start_row > 0:
                logger.info(f"Data starts at row {data_start_row}, skipping header rows")
                df = pd.read_excel(file_path, skiprows=data_start_row) if not file_path.endswith('.csv') else pd.read_csv(file_path, skiprows=data_start_row)

            # Find columns
            stock_col = self.find_column(df, self.column_patterns['stock_name'])
            quantity_col = self.find_column(df, self.column_patterns['quantity'])
            buy_price_col = self.find_column(df, self.column_patterns['buy_price'])
            current_price_col = self.find_column(df, self.column_patterns['current_price'])
            buy_value_col = self.find_column(df, self.column_patterns['buy_value'])
            current_value_col = self.find_column(df, self.column_patterns['current_value'])
            pl_col = self.find_column(df, self.column_patterns['profit_loss'])
            isin_col = self.find_column(df, self.column_patterns['isin'])

            logger.info(f"Detected columns:")
            logger.info(f"  Stock: {stock_col}")
            logger.info(f"  Quantity: {quantity_col}")
            logger.info(f"  Buy Price: {buy_price_col}")
            logger.info(f"  Current Price: {current_price_col}")

            if not stock_col or not quantity_col:
                return None, "Could not identify stock name and quantity columns. Please check file format."

            # Filter rows with valid data
            df = df[df[stock_col].notna()]

            # Remove summary rows (often have text like 'total', 'grand total', etc.)
            df = df[~df[stock_col].astype(str).str.lower().str.contains('total|summary|grand', na=False)]

            # Extract data - USE ISIN FIRST, then fallback to name
            symbols = []
            for idx, row in df.iterrows():
                symbol = None

                # Priority 1: Use ISIN (most accurate)
                if isin_col and pd.notna(row[isin_col]):
                    symbol = get_symbol_from_isin(row[isin_col])
                    if symbol:
                        logger.info(f"Mapped {row[stock_col]} via ISIN -> {symbol}")

                # Priority 2: Use name mapping
                if not symbol:
                    symbol = self.extract_symbol_from_name(row[stock_col])
                    logger.info(f"Mapped {row[stock_col]} via name -> {symbol}")

                symbols.append(symbol)

            portfolio_data = {
                'Symbol': symbols,
                'StockName': df[stock_col],
                'Quantity': df[quantity_col].apply(self.clean_numeric).astype(int),
            }

            # Add ISIN if available
            if isin_col:
                portfolio_data['ISIN'] = df[isin_col]
            else:
                portfolio_data['ISIN'] = ''

            # Handle prices - calculate if missing
            if buy_price_col:
                portfolio_data['BuyPrice'] = df[buy_price_col].apply(self.clean_numeric)
            elif buy_value_col:
                # Calculate from buy value / quantity
                portfolio_data['BuyPrice'] = df[buy_value_col].apply(self.clean_numeric) / portfolio_data['Quantity']
            else:
                portfolio_data['BuyPrice'] = 0.0

            if current_price_col:
                portfolio_data['CurrentPrice'] = df[current_price_col].apply(self.clean_numeric)
            elif current_value_col:
                # Calculate from current value / quantity
                portfolio_data['CurrentPrice'] = df[current_value_col].apply(self.clean_numeric) / portfolio_data['Quantity']
            else:
                portfolio_data['CurrentPrice'] = 0.0

            # Handle values
            if buy_value_col:
                portfolio_data['BuyValue'] = df[buy_value_col].apply(self.clean_numeric)
            else:
                portfolio_data['BuyValue'] = portfolio_data['BuyPrice'] * portfolio_data['Quantity']

            if current_value_col:
                portfolio_data['CurrentValue'] = df[current_value_col].apply(self.clean_numeric)
            else:
                portfolio_data['CurrentValue'] = portfolio_data['CurrentPrice'] * portfolio_data['Quantity']

            # Handle P&L
            if pl_col:
                portfolio_data['ProfitLoss'] = df[pl_col].apply(self.clean_numeric)
            else:
                portfolio_data['ProfitLoss'] = portfolio_data['CurrentValue'] - portfolio_data['BuyValue']

            # Create dataframe
            portfolio_df = pd.DataFrame(portfolio_data)

            # Calculate P&L percentage
            portfolio_df['PL_Percentage'] = (portfolio_df['ProfitLoss'] / portfolio_df['BuyValue']) * 100
            portfolio_df['PL_Percentage'] = portfolio_df['PL_Percentage'].replace([np.inf, -np.inf], 0)

            # Add default buy date
            portfolio_df['BuyDate'] = '2024-01-01'

            # Remove rows with zero quantity
            portfolio_df = portfolio_df[portfolio_df['Quantity'] > 0]

            logger.info(f"Successfully parsed {len(portfolio_df)} stocks from {broker} file")

            return portfolio_df, None

        except Exception as e:
            error_msg = f"Error parsing file: {str(e)}"
            logger.error(error_msg)
            import traceback
            traceback.print_exc()
            return None, error_msg


def test_parser():
    """Test the universal parser"""
    parser = UniversalPortfolioParser()

    # Test with your file
    file_path = r"C:\Users\aditya.bafna\Downloads\Stocks_Holdings_Statement_9902940712_2026-04-23.xlsx"

    df, error = parser.parse_file(file_path)

    if error:
        print(f"Error: {error}")
    else:
        print(f"\n✓ Successfully parsed {len(df)} stocks\n")
        print(df[['Symbol', 'StockName', 'Quantity', 'CurrentPrice', 'ProfitLoss']].head(10))

        total_invested = df['BuyValue'].sum()
        total_current = df['CurrentValue'].sum()
        total_pl = df['ProfitLoss'].sum()

        print(f"\nPortfolio Summary:")
        print(f"  Total Invested: ₹{total_invested:,.2f}")
        print(f"  Current Value: ₹{total_current:,.2f}")
        print(f"  Total P&L: ₹{total_pl:,.2f}")


if __name__ == "__main__":
    test_parser()
