# Credit Risk Intelligence Platform

A lightweight credit risk assessment platform that combines traditional financial metrics with alternative data sources to provide explainable credit intelligence.

## Features

- **Real-time Credit Scoring**: ML-powered credit risk assessment using multiple data sources
- **Explainable AI**: SHAP-based feature importance and contribution analysis
- **Multi-source Data Integration**: 
  - Yahoo Finance market data
  - SEC Edgar company filings
  - Reuters news sentiment analysis
- **Interactive Dashboard**: Clean HTML/CSS/JS UI with Bootstrap and Chart.js
- **Agency Rating Comparison**: Compare model predictions with traditional rating agencies
- **Event Timeline**: Track significant events and their impact on credit risk

## Architecture

```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   Data Sources  │    │   Backend API   │    │   Frontend UI   │
│                 │    │                 │    │                 │
│ • Yahoo Finance │────│ • FastAPI       │────│ • HTML/CSS/JS   │
│ • SEC Edgar     │    │ • ML Pipeline   │    │ • Bootstrap     │
│ • Reuters RSS   │    │ • SHAP Explain  │    │ • Chart.js      │
└─────────────────┘    └─────────────────┘    └─────────────────┘
```

## Quick Start

### Prerequisites

- Python 3.11+
- Modern web browser

### Local Development

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd CredTech
   ```

2. **Set up environment variables**
   ```bash
   cp .env.example .env
   # Edit .env with your configuration
   ```

3. **Start the backend**
   ```bash
   cd backend
   pip install -r requirements.txt
   uvicorn app.api:app --reload
   ```

4. **Open the frontend**
   - Open `frontend/index.html` in your browser
   - Or serve it locally: `python -m http.server 3000` (from frontend directory)

5. **Access the application**
   - Frontend: http://localhost:3000 (or file:// path)
   - Backend API: http://localhost:8000
   - API Documentation: http://localhost:8000/docs

## API Endpoints

### Core Endpoints
- `GET /issuers` - List available tickers
- `GET /score/{ticker}` - Get credit score and top features
- `GET /scores/{ticker}/timeseries` - Historical score data
- `GET /features/{ticker}/timeseries` - Feature time series
- `GET /events/{ticker}` - Recent events and news
- `GET /alerts` - System alerts and notifications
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

### Company Fundamentals (SEC Edgar)
- Financial statements
- Balance sheet ratios
- Income statement metrics
- Cash flow indicators

### News & Sentiment (Reuters RSS)
- News articles and headlines
- VADER sentiment analysis
- Event categorization
- Impact assessment

## ML Pipeline

1. **Data Collection**: Automated fetching from multiple sources
2. **Feature Engineering**: 50+ financial and alternative features
3. **Model Training**: Ensemble methods with cross-validation
4. **Explainability**: SHAP values for feature importance
5. **Monitoring**: Continuous model performance tracking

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
   - Edit `frontend/script.js`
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

For frontend deployment, update the API URL in `script.js`:
```javascript
const API_BASE_URL = 'https://your-backend-url.onrender.com';
```

## Project Structure

```
CredTech/
├── backend/                 # FastAPI backend
│   ├── app/
│   │   ├── api.py          # Main API endpoints
│   │   ├── config.py       # Configuration
│   │   └── ...             # Other modules
│   └── requirements.txt    # Python dependencies
├── frontend/               # Static frontend
│   ├── index.html         # Main HTML file
│   ├── style.css          # Custom styles
│   └── script.js          # JavaScript logic
├── data/                  # Data storage
├── .env.example          # Environment template
└── README.md             # This file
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
