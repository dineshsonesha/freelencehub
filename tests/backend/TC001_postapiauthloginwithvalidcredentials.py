import requests

BASE_URL = "http://localhost:5000"
LOGIN_ENDPOINT = "/api/auth/login"
TIMEOUT = 30

def test_postapiauthloginwithvalidcredentials():
    url = f"{BASE_URL}{LOGIN_ENDPOINT}"
    headers = {
        "Content-Type": "application/json"
    }
    payload = {
        "username": "validuser",
        "password": "validuser"
    }
    try:
        response = requests.post(url, json=payload, headers=headers, timeout=TIMEOUT)
    except requests.RequestException as e:
        assert False, f"Request failed: {e}"

    assert response.status_code == 200, f"Expected status code 200 but got {response.status_code}"
    json_resp = None
    try:
        json_resp = response.json()
    except ValueError:
        assert False, "Response is not a valid JSON"

    assert "token" in json_resp, "Response JSON does not contain 'token'"
    token = json_resp["token"]
    assert isinstance(token, str) and len(token) > 10, "JWT token is not valid or missing"

test_postapiauthloginwithvalidcredentials()