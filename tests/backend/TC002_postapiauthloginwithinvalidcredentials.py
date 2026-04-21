import requests

BASE_URL = "http://localhost:5000"

def test_postapiauthloginwithinvalidcredentials():
    url = f"{BASE_URL}/api/auth/login"
    headers = {
        "Content-Type": "application/json"
    }
    payload = {
        "username": "invaliduser",
        "password": "wrongpassword"
    }
    try:
        response = requests.post(url, json=payload, headers=headers, timeout=30)
        assert response.status_code == 401, f"Expected 401 Unauthorized, got {response.status_code}"
        data = response.json()
        assert "error" in data or "message" in data, "Response should contain an error message"
        error_msg = data.get("error") or data.get("message")
        assert isinstance(error_msg, str) and len(error_msg) > 0, "Error message should be a non-empty string"
    except requests.RequestException as e:
        assert False, f"Request failed with exception: {e}"

test_postapiauthloginwithinvalidcredentials()