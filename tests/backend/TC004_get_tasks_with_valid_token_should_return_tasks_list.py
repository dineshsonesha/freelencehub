import requests

BASE_URL = "http://localhost:5000"
LOGIN_ENDPOINT = f"{BASE_URL}/api/auth/login"
TASKS_ENDPOINT = f"{BASE_URL}/api/tasks"

VALID_USER_CREDENTIALS = {
    "username": "testuser",
    "password": "testpassword"
}

def get_jwt_token():
    try:
        response = requests.post(LOGIN_ENDPOINT, json=VALID_USER_CREDENTIALS, timeout=30)
        response.raise_for_status()
        data = response.json()
        token = data.get("token") or data.get("access_token")
        assert token, "JWT token not found in login response"
        return token
    except (requests.RequestException, AssertionError) as e:
        raise RuntimeError(f"Failed to obtain JWT token: {e}")

def test_get_tasks_with_valid_token_should_return_tasks_list():
    token = get_jwt_token()
    headers = {
        "Authorization": f"Bearer {token}"
    }
    try:
        response = requests.get(TASKS_ENDPOINT, headers=headers, timeout=30)
        response.raise_for_status()
        assert response.status_code == 200, f"Expected status code 200 but got {response.status_code}"
        tasks_list = response.json()
        assert isinstance(tasks_list, list), f"Expected a list of tasks but got {type(tasks_list)}"
    except requests.HTTPError as http_err:
        assert False, f"HTTP error occurred: {http_err}"
    except Exception as err:
        assert False, f"An error occurred: {err}"

test_get_tasks_with_valid_token_should_return_tasks_list()