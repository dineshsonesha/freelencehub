import requests
import time

BASE_URL = "http://localhost:5000"
HEALTH_ENDPOINT = f"{BASE_URL}/api/health"
USERS_ENDPOINT = f"{BASE_URL}/api/users"

def test_getapihealthservicedown():
    """
    Simulate dependent service (database) downtime and verify GET /api/health returns HTTP 503
    """
    def is_db_down():
        try:
            r = requests.get(USERS_ENDPOINT, timeout=10)
            if r.status_code == 500:
                return True
        except requests.RequestException:
            # If connection error or timeout, consider DB down for this test context
            return True
        return False

    # Poll /api/users until database is reported as down or timeout after 60 seconds
    timeout = time.time() + 60
    while time.time() < timeout:
        if is_db_down():
            break
        time.sleep(2)
    else:
        raise RuntimeError("Failed to simulate database downtime: /api/users did not return 500")

    response = requests.get(HEALTH_ENDPOINT, timeout=30)
    assert response.status_code == 503, f"Expected 503 Service Unavailable, got {response.status_code}"


test_getapihealthservicedown()
