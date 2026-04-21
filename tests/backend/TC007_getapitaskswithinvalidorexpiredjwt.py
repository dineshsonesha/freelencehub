import requests

BASE_URL = "http://localhost:5000"
INVALID_JWT = "Bearer invalid.or.expired.jwt.token"
TIMEOUT = 30

def test_get_api_tasks_with_invalid_or_expired_jwt():
    url = f"{BASE_URL}/api/tasks"
    headers = {
        "Authorization": INVALID_JWT
    }
    try:
        response = requests.get(url, headers=headers, timeout=TIMEOUT)
        assert response.status_code == 401, f"Expected 401 Unauthorized but got {response.status_code}"
        json_resp = response.json()
        # The error message should indicate token invalidity or expiration
        assert "error" in json_resp or "message" in json_resp, "Response should contain error or message key"
        error_message = json_resp.get("error") or json_resp.get("message")
        assert isinstance(error_message, str) and error_message.lower() != "", "Error message should be a non-empty string"
    except requests.RequestException as e:
        assert False, f"Request failed: {e}"

test_get_api_tasks_with_invalid_or_expired_jwt()