import requests

BASE_URL = "http://localhost:5000"

def test_get_tasks_without_authorization_should_return_unauthorized():
    url = f"{BASE_URL}/api/tasks"
    try:
        response = requests.get(url, timeout=30)
        assert response.status_code == 401, f"Expected 401 Unauthorized but got {response.status_code}"
    except requests.RequestException as e:
        assert False, f"Request failed: {e}"

test_get_tasks_without_authorization_should_return_unauthorized()