"""
Script to add test data for pagination testing
"""
import sys
import os
from pathlib import Path

# Add parent directory to path
sys.path.insert(0, str(Path(__file__).parent.parent))

from sqlalchemy.orm import Session
from app.db.session import SessionLocal
from app.db.models import Contact, ContactList, MessageTemplate, Campaign, SMSQueue, Agent
from datetime import datetime, timedelta
import random

def create_test_contacts(db: Session, count: int = 30):
    """Create test contacts"""
    print(f"Creating {count} test contacts...")
    
    phones = []
    for i in range(count):
        contact = Contact(
            nom=f"TestContact{i+1}",
            prenom=f"User{i+1}",
            numero_telephone=f"+21261234{5000 + i}",
            email=f"test{i+1}@example.com",
            type_client=random.choice(["customer", "individual", "business"]),
            zone_geographique=random.choice(["casablanca", "rabat", "marrakech", "tanger", "fes"]),
            statut_opt_in=True
        )
        db.add(contact)
        phones.append(contact.numero_telephone)
    
    db.commit()
    print(f"✓ Created {count} contacts")
    return phones

def create_test_contact_lists(db: Session, count: int = 15):
    """Create test contact lists"""
    print(f"Creating {count} test contact lists...")
    
    # Get all contacts
    contacts = db.query(Contact).all()
    
    for i in range(count):
        contact_list = ContactList(
            nom_liste=f"TestList{i+1}",
            type_client=random.choice(["customer", "individual", "business", "general"]),
            zone_geographique=random.choice(["casablanca", "rabat", "marrakech", "tanger", "fes", "agadir", "meknes"])
        )
        db.add(contact_list)
        db.flush()
        
        # Add random contacts to the list
        num_contacts = random.randint(1, min(10, len(contacts)))
        selected_contacts = random.sample(contacts, num_contacts)
        contact_list.contacts.extend(selected_contacts)
    
    db.commit()
    print(f"✓ Created {count} contact lists")

def create_test_templates(db: Session, count: int = 20):
    """Create test templates"""
    print(f"Creating {count} test templates...")
    
    # Get first agent for created_by field
    agent = db.query(Agent).first()
    agent_id = agent.id_agent if agent else None
    
    if not agent_id:
        print("⚠ Warning: No agent found. Templates will be created without created_by.")
    
    template_types = [
        ("Welcome", "Bienvenue chez {{company}}! Votre compte est maintenant actif."),
        ("Promotion", "Offre spéciale: {{discount}}% de réduction sur {{product}}!"),
        ("Reminder", "Rappel: Votre rendez-vous est prévu le {{date}} à {{time}}."),
        ("Confirmation", "Merci {{name}}! Votre commande #{{order_id}} a été confirmée."),
        ("Alert", "ALERTE: {{message}}. Contactez-nous au {{phone}}."),
    ]
    
    for i in range(count):
        template_type, base_content = random.choice(template_types)
        template = MessageTemplate(
            nom_modele=f"{template_type}Template{i+1}",
            contenu_modele=base_content,
            created_by=agent_id
        )
        db.add(template)
    
    db.commit()
    print(f"✓ Created {count} templates")

def create_test_campaigns(db: Session, count: int = 25):
    """Create test campaigns"""
    print(f"Creating {count} test campaigns...")
    
    # Get templates and contact lists
    templates = db.query(MessageTemplate).all()
    contact_lists = db.query(ContactList).all()
    
    if not templates or not contact_lists:
        print("⚠ Need templates and contact lists first!")
        return
    
    statuses = ["draft", "active", "paused", "finished", "scheduled"]
    
    for i in range(count):
        campaign = Campaign(
            nom_campagne=f"Test Campaign {i+1}",
            description=f"Description for campaign {i+1}",
            id_modele=random.choice(templates).id_modele,
            id_contact_list=random.choice(contact_lists).id_contact_list,
            statut=random.choice(statuses),
            date_envoi_prevue=datetime.utcnow() + timedelta(days=random.randint(-30, 30)),
            date_creation=datetime.utcnow() - timedelta(days=random.randint(1, 180))
        )
        db.add(campaign)
    
    db.commit()
    print(f"✓ Created {count} campaigns")

def create_test_messages(db: Session, count: int = 50):
    """Create test messages in queue"""
    print(f"Creating {count} test messages...")
    
    # Get contacts and campaigns
    contacts = db.query(Contact).all()
    campaigns = db.query(Campaign).all()
    
    if not contacts:
        print("⚠ Need contacts first!")
        return
    
    statuses = ["pending", "sent", "delivered", "failed", "cancelled"]
    priorities = [1, 2, 3]
    
    for i in range(count):
        contact = random.choice(contacts)
        message = SMSQueue(
            contact_id=contact.id_contact,
            contact_phone=contact.telephone,
            message_content=f"Test message {i+1}: Lorem ipsum dolor sit amet, consectetur adipiscing elit.",
            status=random.choice(statuses),
            priority=random.choice(priorities),
            attempts=random.randint(0, 3),
            max_attempts=3,
            campaign_id=random.choice(campaigns).id_campagne if campaigns and random.random() > 0.3 else None,
            created_at=datetime.utcnow() - timedelta(days=random.randint(0, 30), hours=random.randint(0, 23)),
            scheduled_at=datetime.utcnow() + timedelta(hours=random.randint(-24, 48)) if random.random() > 0.5 else None
        )
        
        # Set processed_at for sent/delivered/failed messages
        if message.status in ["sent", "delivered", "failed"]:
            message.processed_at = message.created_at + timedelta(minutes=random.randint(1, 60))
        
        db.add(message)
    
    db.commit()
    print(f"✓ Created {count} messages")

def main():
    print("=" * 60)
    print("Adding Test Data for Pagination Testing")
    print("=" * 60)
    
    db = SessionLocal()
    
    try:
        # Create test data
        create_test_contacts(db, count=30)
        create_test_contact_lists(db, count=15)
        create_test_templates(db, count=20)
        # Skip campaigns and messages for now - they have complex dependencies
        # create_test_campaigns(db, count=25)
        # create_test_messages(db, count=50)
        
        print("\n" + "=" * 60)
        print("✓ All test data created successfully!")
        print("=" * 60)
        print("\nSummary:")
        print(f"  - Contacts: {db.query(Contact).count()}")
        print(f"  - Contact Lists: {db.query(ContactList).count()}")
        print(f"  - Templates: {db.query(MessageTemplate).count()}")
        # print(f"  - Campaigns: {db.query(Campaign).count()}")
        # print(f"  - Messages: {db.query(SMSQueue).count()}")
        print("\nYou can now test pagination in the frontend!")
        
    except Exception as e:
        print(f"\n❌ Error: {e}")
        import traceback
        traceback.print_exc()
        db.rollback()
    finally:
        db.close()

if __name__ == "__main__":
    main()
