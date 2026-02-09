import sys
import os
from passlib.context import CryptContext
from datetime import datetime, timezone

# Add project root to path
sys.path.append(os.path.abspath(os.path.join(os.path.dirname(__file__), '..')))

from app.db.session import SessionLocal
from app.db.models import Agent, MessageTemplate, Contact, MailingList, Campaign, ContactList

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

def seed_complete_data():
    db = SessionLocal()
    try:
        print("=" * 60)
        print("SEEDING COMPLETE DATABASE WITH CAMPAIGN-READY DATA")
        print("=" * 60)
        
        # Create admin user
        admin_user = db.query(Agent).filter(Agent.identifiant == 'admin').first()
        if not admin_user:
            hashed_password = pwd_context.hash("admin123")
            admin_user = Agent(
                nom_agent="Admin User",
                identifiant="admin",
                mot_de_passe=hashed_password,
                role="admin",
                is_active=True
            )
            db.add(admin_user)
            db.commit()
            db.refresh(admin_user)
            print("✅ Admin user created (username: admin, password: admin123)")
        else:
            print("✅ Admin user already exists")

        # Create message templates
        templates_data = [
            {
                "nom": "Summer Sale",
                "contenu": "Hi {prenom}, welcome to our summer sale! Get 30% off on all items. Visit us today!",
                "variables": {"prenom": "string"}
            },
            {
                "nom": "Order Notification",
                "contenu": "Hello {prenom} {nom}, your order #{numero} has been shipped and will arrive soon.",
                "variables": {"prenom": "string", "nom": "string", "numero": "string"}
            },
            {
                "nom": "Appointment Reminder",
                "contenu": "Hi {prenom}, reminder: you have an appointment tomorrow at 10:00 AM. See you then!",
                "variables": {"prenom": "string"}
            }
        ]
        
        templates = []
        for template_data in templates_data:
            template = db.query(MessageTemplate).filter(
                MessageTemplate.nom_modele == template_data["nom"]
            ).first()
            if not template:
                template = MessageTemplate(
                    nom_modele=template_data["nom"],
                    contenu_modele=template_data["contenu"],
                    variables=template_data["variables"],
                    creator=admin_user
                )
                db.add(template)
                print(f"✅ Template '{template_data['nom']}' created")
            else:
                print(f"✅ Template '{template_data['nom']}' already exists")
            templates.append(template)
        
        db.commit()
        
        # Create contacts with valid phone numbers (French format for testing)
        contacts_data = [
            {"nom": "Dupont", "prenom": "Jean", "phone": "+33612345678", "email": "jean.dupont@example.fr"},
            {"nom": "Martin", "prenom": "Marie", "phone": "+33623456789", "email": "marie.martin@example.fr"},
            {"nom": "Bernard", "prenom": "Pierre", "phone": "+33634567890", "email": "pierre.bernard@example.fr"},
            {"nom": "Dubois", "prenom": "Sophie", "phone": "+33645678901", "email": "sophie.dubois@example.fr"},
            {"nom": "Thomas", "prenom": "Luc", "phone": "+33656789012", "email": "luc.thomas@example.fr"},
            {"nom": "Robert", "prenom": "Julie", "phone": "+33667890123", "email": "julie.robert@example.fr"},
            {"nom": "Petit", "prenom": "Marc", "phone": "+33678901234", "email": "marc.petit@example.fr"},
            {"nom": "Durand", "prenom": "Anne", "phone": "+33689012345", "email": "anne.durand@example.fr"},
        ]
        
        contacts = []
        for contact_data in contacts_data:
            contact = db.query(Contact).filter(
                Contact.numero_telephone == contact_data["phone"]
            ).first()
            if not contact:
                contact = Contact(
                    nom=contact_data["nom"],
                    prenom=contact_data["prenom"],
                    numero_telephone=contact_data["phone"],
                    email=contact_data["email"],
                    statut_opt_in=True  # Important: Opt-in enabled
                )
                db.add(contact)
                print(f"✅ Contact {contact_data['prenom']} {contact_data['nom']} created")
            else:
                # Ensure existing contacts are opted in
                if not contact.statut_opt_in:
                    contact.statut_opt_in = True
                    print(f"✅ Contact {contact_data['prenom']} {contact_data['nom']} updated (opted-in)")
                else:
                    print(f"✅ Contact {contact_data['prenom']} {contact_data['nom']} already exists")
            contacts.append(contact)
        
        db.commit()
        
        # Create Contact Lists (different from Mailing Lists)
        contact_list = db.query(ContactList).filter(ContactList.nom_liste == "Test Contacts").first()
        if not contact_list:
            contact_list = ContactList(
                nom_liste="Test Contacts",
                type_client="general",
                zone_geographique="France"
            )
            db.add(contact_list)
            db.commit()
            print("✅ Contact list 'Test Contacts' created")
        else:
            print("✅ Contact list 'Test Contacts' already exists")
        
        # Create Mailing Lists with contacts
        mailing_lists_data = [
            {
                "nom": "VIP Customers",
                "description": "Our most valued customers",
                "contacts": contacts[:4]  # First 4 contacts
            },
            {
                "nom": "Newsletter Subscribers",
                "description": "Users subscribed to our newsletter",
                "contacts": contacts[2:6]  # Middle contacts (overlap with VIP)
            },
            {
                "nom": "Promotional List",
                "description": "Contacts for promotional campaigns",
                "contacts": contacts[4:]  # Last 4 contacts
            }
        ]
        
        mailing_lists = []
        for ml_data in mailing_lists_data:
            mailing_list = db.query(MailingList).filter(
                MailingList.nom_liste == ml_data["nom"]
            ).first()
            if not mailing_list:
                mailing_list = MailingList(
                    nom_liste=ml_data["nom"],
                    description=ml_data["description"]
                )
                mailing_list.contacts = ml_data["contacts"]
                db.add(mailing_list)
                print(f"✅ Mailing list '{ml_data['nom']}' created with {len(ml_data['contacts'])} contacts")
            else:
                # Update contacts if mailing list exists
                mailing_list.contacts = ml_data["contacts"]
                print(f"✅ Mailing list '{ml_data['nom']}' updated with {len(ml_data['contacts'])} contacts")
            mailing_lists.append(mailing_list)
        
        db.commit()
        
        # Create test campaigns
        campaigns_data = [
            {
                "nom": "Summer Sale 2024",
                "description": "Promotional campaign for summer sale",
                "template": templates[0],
                "mailing_lists": [mailing_lists[0], mailing_lists[2]]  # VIP + Promotional
            },
            {
                "nom": "Order Updates",
                "description": "Order notification campaign",
                "template": templates[1],
                "mailing_lists": [mailing_lists[1]]  # Newsletter subscribers
            },
            {
                "nom": "Weekly Appointments",
                "description": "Appointment reminder campaign",
                "template": templates[2],
                "mailing_lists": [mailing_lists[0]]  # VIP customers
            }
        ]
        
        for campaign_data in campaigns_data:
            campaign = db.query(Campaign).filter(
                Campaign.nom_campagne == campaign_data["nom"]
            ).first()
            if not campaign:
                campaign = Campaign(
                    nom_campagne=campaign_data["nom"],
                    id_modele=campaign_data["template"].id_modele,
                    statut='draft',
                    type_campagne='promotional',
                    date_debut=datetime.now(timezone.utc),
                    date_fin=datetime.now(timezone.utc),
                    id_agent=admin_user.id_agent
                )
                campaign.mailing_lists = campaign_data["mailing_lists"]
                db.add(campaign)
                ml_names = ", ".join([ml.nom_liste for ml in campaign_data["mailing_lists"]])
                print(f"✅ Campaign '{campaign_data['nom']}' created with mailing lists: {ml_names}")
            else:
                campaign.mailing_lists = campaign_data["mailing_lists"]
                ml_names = ", ".join([ml.nom_liste for ml in campaign_data["mailing_lists"]])
                print(f"✅ Campaign '{campaign_data['nom']}' updated with mailing lists: {ml_names}")
        
        db.commit()
        
        print("\n" + "=" * 60)
        print("DATABASE SEEDING COMPLETED SUCCESSFULLY!")
        print("=" * 60)
        print("\n📊 Summary:")
        print(f"  - Templates: {len(templates)}")
        print(f"  - Contacts: {len(contacts)} (all opted-in)")
        print(f"  - Mailing Lists: {len(mailing_lists)}")
        print(f"  - Campaigns: {len(campaigns_data)} (ready to launch)")
        print("\n🚀 You can now:")
        print("  1. Login with username: 'admin', password: 'admin123'")
        print("  2. Navigate to Campaigns")
        print("  3. Click 'Launch' on any campaign")
        print("  4. Messages will be queued and ready to send!")
        print("=" * 60 + "\n")
        
    except Exception as e:
        print(f"\n❌ Error during seeding: {e}")
        db.rollback()
        raise
    finally:
        db.close()

if __name__ == "__main__":
    seed_complete_data()
