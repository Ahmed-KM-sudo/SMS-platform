from app.core.security import get_password_hash, verify_password

try:
    pwd = "password123"
    hashed = get_password_hash(pwd)
    print(f"Hash success: {hashed[:10]}...")
    valid = verify_password(pwd, hashed)
    print(f"Verify success: {valid}")
except Exception as e:
    print(f"Security check failed: {e}")
    import traceback
    traceback.print_exc()
