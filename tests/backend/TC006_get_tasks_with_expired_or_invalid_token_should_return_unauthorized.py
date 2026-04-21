import requests

def test_get_tasks_with_expired_or_invalid_token_should_return_unauthorized():
    base_url = "http://localhost:5000"
    url = f"{base_url}/api/tasks"
    
    # Example invalid/expired token (random string)
    invalid_token = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.invalid_or_expired_token.signature"

    headers = {
        "Authorization": f"Bearer {invalid_token}"
    }

    try:
        response = requests.get(url, headers=headers, timeout=30)
    except requests.RequestException as e:
        assert False, f"Request failed: {e}"

    assert response.status_code == 401, f"Expected 401 Unauthorized, got {response.status_code}"

test_get_tasks_with_expired_or_invalid_token_should_return_unauthorized()