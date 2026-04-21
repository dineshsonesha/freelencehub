import requests

BASE_URL = "http://localhost:5000"
TIMEOUT = 30

def test_getapitaskswithoutauthorizationheader():
    url = f"{BASE_URL}/api/tasks"
    try:
        response = requests.get(url, timeout=TIMEOUT)
    except requests.RequestException as e:
        assert False, f"Request failed: {e}"

    assert response.status_code == 401, (
        f"Expected status code 401 Unauthorized, got {response.status_code}"
    )

test_getapitaskswithoutauthorizationheader()