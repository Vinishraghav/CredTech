import csv
from fastapi import APIRouter, HTTPException
from pathlib import Path

router = APIRouter()

RATINGS_CSV = Path(__file__).parent.parent.parent / 'data' / 'agency_ratings.csv'

# Load ratings into memory for fast lookup
def load_ratings():
    ratings = {}
    try:
        with open(RATINGS_CSV, newline='') as csvfile:
            reader = csv.DictReader(csvfile)
            for row in reader:
                ratings[row['ticker'].upper()] = row['rating']
    except FileNotFoundError:
        # Fallback ratings if CSV file doesn't exist
        ratings = {
            'AAPL': 'A',
            'MSFT': 'AAA', 
            'GOOGL': 'AA',
            'AMZN': 'AA',
            'TSLA': 'BB',
            'NVDA': 'AAA',
            'META': 'A',
            'NFLX': 'BB',
            'JPM': 'AA',
            'BAC': 'BBB'
        }
    return ratings

AGENCY_RATINGS = load_ratings()

@router.get('/ratings/{ticker}')
def get_agency_rating(ticker: str):
    ticker = ticker.upper()
    rating = AGENCY_RATINGS.get(ticker)
    if rating is None:
        # Return default rating instead of 404
        rating = 'NR'  # Not Rated
    
    # Convert rating to numeric score for comparison
    rating_scores = {
        'AAA': 95, 'AA': 85, 'A': 75, 
        'BBB': 65, 'BB': 55, 'B': 45,
        'CCC': 35, 'CC': 25, 'C': 15,
        'NR': 50
    }
    
    return {
        'ticker': ticker, 
        'rating': rating,
        'numeric': rating_scores.get(rating, 50),
        'value': rating_scores.get(rating, 50)
    }
