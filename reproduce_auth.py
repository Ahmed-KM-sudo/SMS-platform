import requests
import sys

BASE_URL = "http://127.0.0.1:8000/api/v1/auth"

def test_register():
    print("Testing Register...")
    payload = {
        "nom_agent": "Test User",
        "identifiant": "testuser_" + str(sys.version_info.major), # unique-ish
        "password": "password123",
        "confirmPassword": "password123", # Frontend sends this, backend schema doesn't have it but Pydantic ignores extra fields by default? Wait, let's check schema.
        "role": "agent"
    }
    # Schema in backend is UserRegister, which has: nom_agent, identifiant, email, password, role.
    # It does NOT have confirmPassword.
    # But usually Pydantic ignores extra fields, unless Config.extra = 'forbid'.
    
    # Let's send what frontend sends (mapped):
    # Frontend RegisterForm:
    # api.post('/auth/register', {
    #     nom_agent: data.nom_agent,
    #     identifiant: data.identifiant,
    #     password: data.password,
    #     role: data.role
    # });
    # Ah, frontend does NOT send confirmPassword to backend. It filters it out in onSubmit.
    
    real_payload = {
        "nom_agent": "Test User",
        "identifiant": "testuser123", # Fixed for consistent testing
        "password": "password123",
        "role": "agent"
    }
    
    try:
        response = requests.post(f"{BASE_URL}/register", json=real_payload)
        print(f"Status: {response.status_code}")
        print(f"Response: {response.text}")
        return response.status_code == 201 or "already exists" in response.text
    except Exception as e:
        print(f"Error: {e}")
        return False

def test_login():
    print("\nTesting Login...")
    payload = {
        "identifiant": "testuser123",
        "password": "password123"
    }
    try:
        response = requests.post(f"{BASE_URL}/login", json=payload)
        print(f"Status: {response.status_code}")
        print(f"Response: {response.text}")
        if response.status_code == 200:
            token = response.json().get("access_token")
            print(f"Token received: {token[:10]}...")
            return True
        return False
    except Exception as e:
        print(f"Error: {e}")
        return False

if __name__ == "__main__":
    reg_success = test_register()
    log_success = test_login()
    
    if reg_success and log_success:
        print("\nSUCCESS: Auth flow seems working on backend.")
    else:
        print("\nFAILURE: Auth flow failed on backend.")
