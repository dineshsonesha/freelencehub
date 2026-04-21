import requests

BASE_URL = "http://localhost:5000"
LOGIN_ENDPOINT = "/api/auth/login"
TASKS_ENDPOINT = "/api/tasks"
TIMEOUT = 30

def test_getapitaskswithvalidjwt():
    # Login with valid seeded user credentials to get JWT token
    login_payload = {
        "username": "testuser",
        "password": "testpass"
    }
    try:
        login_resp = requests.post(
            BASE_URL + LOGIN_ENDPOINT,
            json=login_payload,
            timeout=TIMEOUT
        )
        assert login_resp.status_code == 200, f"Login failed with status {login_resp.status_code}"
        login_json = login_resp.json()
        assert "token" in login_json and isinstance(login_json["token"], str) and len(login_json["token"]) > 0, "JWT token missing or invalid in login response"
        token = login_json["token"]

        headers = {
            "Authorization": f"Bearer {token}"
        }
        tasks_resp = requests.get(
            BASE_URL + TASKS_ENDPOINT,
            headers=headers,
            timeout=TIMEOUT
        )
        assert tasks_resp.status_code == 200, f"Expected HTTP 200 but got {tasks_resp.status_code}"
        tasks_json = tasks_resp.json()
        # Assert that the response is a list (expected: list of tasks)
        assert isinstance(tasks_json, list), f"Expected a list of tasks, got {type(tasks_json)}"
    except requests.RequestException as e:
        assert False, f"RequestException occurred: {str(e)}"

test_getapitaskswithvalidjwt()
