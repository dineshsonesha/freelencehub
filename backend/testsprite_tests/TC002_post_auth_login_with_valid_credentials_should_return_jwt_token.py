import requests

BASE_URL = "http://localhost:5000"
LOGIN_ENDPOINT = "/api/auth/login"
TIMEOUT = 30

def test_post_auth_login_with_valid_credentials_should_return_jwt_token():
    url = BASE_URL + LOGIN_ENDPOINT
    headers = {
        "Content-Type": "application/json"
    }
    # Assuming known valid credentials for testing
    payload = {
        "username": "testuser",
        "password": "TestPassword123!"
    }
    try:
        response = requests.post(url, json=payload, headers=headers, timeout=TIMEOUT)
    except requests.exceptions.RequestException as e:
        assert False, f"Request to {url} failed: {e}"

    assert response.status_code == 200, f"Expected status code 200, got {response.status_code}"

    try:
        json_data = response.json()
    except ValueError:
        assert False, "Response is not valid JSON"

    assert "token" in json_data, "Response JSON does not contain 'token'"

    token = json_data["token"]
    assert isinstance(token, str) and len(token) > 0, "Token is empty or not a string"

test_post_auth_login_with_valid_credentials_should_return_jwt_token()
