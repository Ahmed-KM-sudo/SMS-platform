import requests
import json
import sys

BASE_URL = "http://localhost:8000/api/v1"

def test_api_flow():
    print("🚀 Starting End-to-End API Test...")
    
    # 1. Login
    print("\n1️⃣  Testing Login...")
    login_url = f"{BASE_URL}/auth/login"
    login_payload = {
        "username": "admin",
        "password": "admin123"
    }
    
    try:
        session = requests.Session()
        response = session.post(login_url, data=login_payload) # OAuth2 uses form data usually, but let's check schema
        
        if response.status_code != 200:
            print(f"❌ Login Failed: {response.status_code}")
            print(response.text)
            return

        token_data = response.json()
        access_token = token_data.get("access_token")
        if not access_token:
            print("❌ No access token received")
            return
            
        print("✅ Login Successful! Token received.")
        headers = {"Authorization": f"Bearer {access_token}"}
        
        # 2. Create Contact
        print("\n2️⃣  Testing Create Contact via API...")
        create_url = f"{BASE_URL}/contacts/"
        contact_payload = {
            "nom": "API_TEST",
            "prenom": "User",
            "numero_telephone": "+33699999999",
            "email": "api_test@example.com",
            "statut_opt_in": True,
            "type_client": "Standard"
        }
        
        # Check if exists first to avoid duplicate error
        # In a real test we might delete first, but let's just try to create
        # If it fails with 400 (duplicate), that actually confirms the API is reachable!
        
        response = session.post(create_url, json=contact_payload, headers=headers)
        
        if response.status_code == 200:
            print("✅ Contact Created Successfully via API!")
            print(json.dumps(response.json(), indent=2))
        elif response.status_code == 400 and "already exists" in response.text:
            print("✅ API Reachable! (Contact already exists)")
        else:
            print(f"❌ Create Contact Failed: {response.status_code}")
            print(response.text)
            
    except Exception as e:
        print(f"❌ Connection Error: {e}")
        print("Is the backend running?")

if __name__ == "__main__":
    test_api_flow()
