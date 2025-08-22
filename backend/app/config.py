import os
from dotenv import load_dotenv


load_dotenv()


DATA_DIR = os.getenv("DATA_DIR", "data")
SEC_USER_AGENT = os.getenv("SEC_USER_AGENT", "example@example.com")
TICKERS = [t.strip().upper() for t in os.getenv("TICKERS", "AAPL,MSFT").split(",") if t.strip()]
REFRESH_MINUTES = int(os.getenv("REFRESH_MINUTES", "30"))

os.makedirs(DATA_DIR, exist_ok=True)


