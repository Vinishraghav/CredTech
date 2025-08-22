import pytest
from fastapi.testclient import TestClient
from backend.app.api import app

client = TestClient(app)

def test_agency_ratings():
    resp = client.get("/ratings/AAPL")
    assert resp.status_code == 200
    data = resp.json()
    assert data["ticker"] == "AAPL"
    assert data["rating"] == "A"
    resp = client.get("/ratings/INVALID")
    assert resp.status_code == 404

def test_trends():
    # Should return dict or empty if no data
    resp = client.get("/trends/AAPL")
    assert resp.status_code == 200
    assert isinstance(resp.json(), dict)
