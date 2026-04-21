import requests

BASE_URL = "http://localhost:5000"

def test_get_users_should_return_list_of_users():
    url = f"{BASE_URL}/api/users"
    try:
        response = requests.get(url, timeout=30)
        assert response.status_code == 200, f"Expected status code 200, got {response.status_code}"
        json_data = response.json()
        assert isinstance(json_data, list), "Expected response body to be a list of users"
    except requests.RequestException as e:
        assert False, f"Request to {url} failed with exception: {e}"

test_get_users_should_return_list_of_users()