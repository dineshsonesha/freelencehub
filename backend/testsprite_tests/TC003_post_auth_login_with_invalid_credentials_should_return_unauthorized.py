import requests

BASE_URL = "http://localhost:5000"
LOGIN_ENDPOINT = "/api/auth/login"
TIMEOUT = 30

def test_post_auth_login_with_invalid_credentials_should_return_unauthorized():
    url = BASE_URL + LOGIN_ENDPOINT
    payload = {
        "username": "invalid_user",
        "password": "wrong_password"
    }
    headers = {
        "Content-Type": "application/json"
    }
    try:
        response = requests.post(url, json=payload, headers=headers, timeout=TIMEOUT)
    except requests.RequestException as e:
        assert False, f"Request to {url} failed: {e}"

    assert response.status_code == 401, f"Expected status code 401, got {response.status_code}"
    # Optional: Check response content for error message
    try:
        resp_json = response.json()
        assert 'error' in resp_json or 'message' in resp_json, "Response JSON should contain error or message field"
    except ValueError:
        # If response is not JSON, that's unexpected but not mandatory to fail test on
        pass

test_post_auth_login_with_invalid_credentials_should_return_unauthorized()