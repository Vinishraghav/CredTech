import pytest
from backend.app.agency_ratings import load_ratings

def test_load_ratings():
    ratings = load_ratings()
    assert isinstance(ratings, dict)
    assert "AAPL" in ratings
    assert ratings["AAPL"] == "A"
