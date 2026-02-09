import sys
import os
sys.path.append(os.getcwd())

from sqlalchemy.orm import Session
from app.db.session import SessionLocal
from app.db.models import Agent
from app.core.security import get_password_hash

def create_admin():
    db = SessionLocal()
    try:
        # Check if admin exists
        current_admin = db.query(Agent).filter(Agent.identifiant == "admin").first()
        if current_admin:
            print("Admin user already exists")
            return

        admin_user = Agent(
            nom_agent="Administrator",
            identifiant="admin",
            email="admin@example.com",
            mot_de_passe=get_password_hash("admin123"),
            role="admin",
            is_active=True
        )
        db.add(admin_user)
        db.commit()
        print("Admin user created successfully")
        print("Username: admin")
        print("Password: admin123")
    except Exception as e:
        print(f"Error creating admin: {e}")
    finally:
        db.close()

if __name__ == "__main__":
    create_admin()
