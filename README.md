# Credit Risk Intelligence Platform

An explainable credit risk assessment platform combining market data and news sentiment with ML scoring, visual analytics, and an interactive dashboard.

## Features

- **Real-time Credit Scoring**: Ensemble ML (Random Forest + Gradient Boosting)
- **Explainable AI**: SHAP-based feature importance and per-feature contributions
- **Data Integration**:
  - Yahoo Finance market data (prices, returns, volatility)
  - Financial news sentiment via VADER from RSS feeds
- **Interactive Dashboard**: Bootstrap + Chart.js with SPA routing
- **Agency Rating Comparison**: Compare model outputs vs agency scales
- **Theming**: Money theme with Mulberry accent and Deep Mulberry headings

## Architecture

```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   Data Sources  │    │   Backend API   │    │   Frontend UI   │
│                 │    │                 │    │                 │
│ • Yahoo Finance │────│ • FastAPI       │────│ • HTML/CSS/JS   │
│ • RSS Feeds     │    │ • ML Ensemble   │    │ • Bootstrap     │
│ • VADER         │    │ • SHAP Explain  │    │ • Chart.js      │
└─────────────────┘    └─────────────────┘    └─────────────────┘
```

## Quick Start

### Prerequisites

- Python 3.11+
- Modern web browser

### Local Development

1. **Clone the repository**
   ```bash
   git clone https://github.com/Vinishraghav/CredTech.git
   cd CredTech
   ```

2. **Set up environment variables**
   ```bash
   cp .env.example .env
   # Edit .env with your configuration
   ```

3. **Start the backend**
   ```bash
   # Option A (recommended): project root helper
   python start_app.py

   # Option B: manual
   cd backend
   pip install -r requirements.txt
   uvicorn app.api:app --reload
   ```

4. **Open the frontend**
   - Open `frontend/index.html` in your browser
   - Or serve it locally (from `frontend/`): `python -m http.server 3000`

5. **Access the application**
   - Frontend: http://localhost:3000 (or file:// path)
   - Backend API: http://localhost:8000
   - API Docs (Swagger): http://localhost:8000/docs

## API Endpoints

### Core Endpoints (sample)
- `GET /issuers` - List available tickers
- `GET /score/{ticker}` - Get credit score and top features
- `GET /scores/{ticker}/timeseries` - Historical score data
- `GET /features/{ticker}/timeseries` - Feature time series
- `GET /events/{ticker}` - Recent events and news
- `GET /ratings/{ticker}` - Agency rating information

### Example Response
```json
{
  "predicted": 0.75,
  "top_features": [
    {"feature": "ret_7d", "contribution": 0.15},
    {"feature": "vol_30d", "contribution": -0.08}
  ],
  "summary": "Credit score based on recent market data and sentiment analysis."
}
```

## Data Sources

### Market Data (Yahoo Finance)
- Stock prices and returns
- Volatility metrics
- Trading volumes
- Market capitalization

### News & Sentiment (RSS + VADER)
- News articles and headlines
- VADER sentiment analysis
- Event categorization
- Impact assessment

## ML Pipeline

1. **Data Collection**: Automated fetching from Yahoo Finance and RSS feeds
2. **Feature Engineering**: Financial and sentiment features
3. **Model Training**: Ensemble (RandomForest + GradientBoosting)
4. **Explainability**: SHAP values for feature importance
5. **Monitoring**: Basic performance checks and logs

## Deployment

### Backend Deployment (Render/Railway/Heroku)

1. **Prepare for deployment**
   ```bash
   cd backend
   # Ensure requirements.txt is up to date
   pip freeze > requirements.txt
   ```

2. **Deploy to Render**
   - Connect your GitHub repo to Render
   - Set build command: `pip install -r requirements.txt`
   - Set start command: `uvicorn app.api:app --host 0.0.0.0 --port $PORT`
   - Set environment variables from `.env.example`

### Frontend Deployment (Netlify/Vercel/GitHub Pages)

1. **Update API URL**
   - Edit `frontend/js/api.js`
   - Change `API_BASE_URL` to your deployed backend URL

2. **Deploy to Netlify**
   - Drag and drop the `frontend/` folder to Netlify
   - Or connect your GitHub repo and set publish directory to `frontend/`

### Environment Variables

Key environment variables for production:

```env
# Data Configuration
DATA_DIR=./data
TICKERS=AAPL,MSFT,GOOGL,AMZN,TSLA

# API Configuration
SEC_USER_AGENT=your-email@company.com
REFRESH_MINUTES=30
```

For frontend deployment, update the API URL in `frontend/js/api.js`:
```javascript
export const API_BASE_URL = 'https://your-backend-url.onrender.com';
```

## Project Structure

```
CredTech/
├── backend/                      # FastAPI backend
│   ├── app/
│   │   ├── api.py               # Main API endpoints
│   │   ├── data_fetcher.py      # Yahoo Finance integration
│   │   ├── ml_model.py          # Ensemble model + SHAP
│   │   └── ...                  # Other modules
│   └── requirements.txt         # Python dependencies
├── frontend/                     # Static frontend
│   ├── index.html               # Shell (sidebar + routed view)
│   ├── style.css                # Custom styles & themes
│   └── js/
│       ├── api.js               # API client (API_BASE_URL here)
│       ├── router.js            # SPA router
│       └── views/               # View modules (dashboard, analytics, ...)
├── data/                         # Sample data for demos
├── start_app.py                  # Helper to start backend
├── netlify.toml                  # Frontend deploy config
├── .env.example                  # Environment template
└── README.md                     # This file
```

## Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## Acknowledgments

- Yahoo Finance for market data
- SEC Edgar for company filings
- Reuters for news feeds
- SHAP library for explainable AI
- FastAPI, Bootstrap, and Chart.js communities
