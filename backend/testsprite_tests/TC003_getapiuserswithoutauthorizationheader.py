import requests

BASE_URL = "http://localhost:5000"
TIMEOUT = 30

def test_get_api_users_without_authorization_header():
    url = f"{BASE_URL}/api/users"
    try:
        response = requests.get(url, timeout=TIMEOUT)
        assert response.status_code == 200, f"Expected status code 200 but got {response.status_code}"
        users = response.json()
        assert isinstance(users, list), "Response is not a list of users"
        # Check that 'validuser' is present in the users list by username or identifier
        users_usernames = [user.get("username") if isinstance(user, dict) else None for user in users]
        assert "validuser" in users_usernames, "'validuser' not found in users list"
    except requests.RequestException as e:
        assert False, f"Request failed: {e}"

test_get_api_users_without_authorization_header()