import requests

BASE_URL = "http://localhost:5000"
TIMEOUT = 30

def test_get_health_should_return_health_metrics():
    url = f"{BASE_URL}/api/health"
    try:
        response = requests.get(url, timeout=TIMEOUT)
        assert response.status_code == 200, f"Expected status code 200, got {response.status_code}"
        data = response.json()
        # Basic checks to confirm presence of health metric keys (adjust based on actual response schema)
        assert isinstance(data, dict), "Response JSON should be a dictionary"
        assert "uptime" in data or "status" in data or "metrics" in data, "Health metrics keys missing in response"
    except requests.RequestException as e:
        assert False, f"Request to {url} failed with exception: {e}"

test_get_health_should_return_health_metrics()