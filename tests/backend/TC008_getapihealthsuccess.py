import requests

BASE_URL = "http://localhost:5000"
TIMEOUT = 30

def test_getapihealthsuccess():
    url = f"{BASE_URL}/api/health"
    try:
        response = requests.get(url, timeout=TIMEOUT)
        assert response.status_code == 200, f"Expected status code 200, got {response.status_code}"
        json_data = response.json()
        assert isinstance(json_data, dict), "Response is not a JSON object"
        # Check required health metrics fields
        assert "uptime" in json_data, "'uptime' not found in response"
        assert isinstance(json_data["uptime"], (int, float)), "'uptime' is not a number"
        assert "dbStatus" in json_data, "'dbStatus' not found in response"
        assert isinstance(json_data["dbStatus"], str), "'dbStatus' is not a string"
        assert "version" in json_data, "'version' not found in response"
        assert isinstance(json_data["version"], str), "'version' is not a string"
    except requests.RequestException as e:
        assert False, f"Request failed with exception: {e}"

test_getapihealthsuccess()