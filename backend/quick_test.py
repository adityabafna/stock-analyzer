"""Quick test to verify response structure"""
import requests
import time

print("Testing API...")

# Wait a bit for server to be ready
time.sleep(2)

try:
    response = requests.get('http://localhost:5000/api/stock/RELIANCE/detailed-analysis?period=1y', timeout=10)

    if response.status_code == 200:
        data = response.json()
        print(f"Status: {response.status_code} OK")
        print(f"Has recommendation? {('recommendation' in data)}")
        print(f"Has indicators? {('indicators' in data)}")
        print(f"Has signals? {('signals' in data)}")
        print(f"Has historical_data? {('historical_data' in data)}")

        if all(k in data for k in ['recommendation', 'indicators', 'signals', 'historical_data']):
            print("SUCCESS - All fields present!")
        else:
            print("FAILED - Missing fields!")
            print(f"Present keys: {list(data.keys())}")
    else:
        print(f"ERROR: Status {response.status_code}")
        print(response.text)
except Exception as e:
    print(f"ERROR: {e}")
