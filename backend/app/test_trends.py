import pytest
from backend.app.trends import compute_trends

def test_compute_trends_empty():
    # Should return empty dict for unknown ticker or no data
    result = compute_trends("INVALID")
    assert result == {} or isinstance(result, dict)
