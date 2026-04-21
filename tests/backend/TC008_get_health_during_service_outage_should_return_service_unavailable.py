import requests

BASE_URL = "http://localhost:5000"

def test_get_health_during_service_outage_should_return_service_unavailable():
    url = f"{BASE_URL}/api/health"
    try:
        response = requests.get(url, timeout=30)
    except requests.RequestException as e:
        assert False, f"Request to {url} failed: {e}"
    else:
        # Since the requirement is to simulate a service outage or degraded state,
        # we expect the service to respond with HTTP 503 status.
        assert response.status_code == 503, f"Expected 503 status code, got {response.status_code}. Response text: {response.text}"

test_get_health_during_service_outage_should_return_service_unavailable()