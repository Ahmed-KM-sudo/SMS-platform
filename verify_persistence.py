import sys
import os
sys.path.append(os.getcwd())

from app.db.session import SessionLocal
from app.db.models import Contact

def test_persistence():
    print("Testing database persistence...")
    db = SessionLocal()
    try:
        # Create a test contact
        test_phone = "+33612345678"
        print(f"Creating test contact with phone: {test_phone}")
        
        # Check if exists first and delete
        existing = db.query(Contact).filter(Contact.numero_telephone == test_phone).first()
        if existing:
            print("Found existing test contact, deleting...")
            db.delete(existing)
            db.commit()
            
        new_contact = Contact(
            nom="Test Persistence",
            prenom="User",
            numero_telephone=test_phone,
            email="test@persistence.com",
            statut_opt_in=True
        )
        db.add(new_contact)
        db.commit()
        db.refresh(new_contact)
        print(f"Created contact ID: {new_contact.id_contact}")
        
        # Close session and open new one to verify persistence
        db.close()
        
        print("Opening new db session to verify...")
        new_db = SessionLocal()
        retrieved = new_db.query(Contact).filter(Contact.numero_telephone == test_phone).first()
        
        if retrieved:
            print(f"✅ SUCCESS: Data persisted! Found contact ID: {retrieved.id_contact}")
            print(f"Name: {retrieved.nom} {retrieved.prenom}")
        else:
            print("❌ FAILURE: Data NOT found in new session.")
            
    except Exception as e:
        print(f"❌ ERROR: {e}")
    finally:
        db.close()

if __name__ == "__main__":
    test_persistence()
