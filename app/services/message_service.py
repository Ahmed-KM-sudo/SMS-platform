import logging
from datetime import datetime, timezone
from sqlalchemy.orm import Session
from app.db.models import Message
from app.services.sms_providers.twilio_provider import TwilioProvider, TwilioApiError
from app.core.config import settings

logger = logging.getLogger(__name__)

def get_message(db: Session, message_id: int):
    return db.query(Message).filter(Message.id_message == message_id).first()

def get_messages(db: Session, skip: int = 0, limit: int = 100):
    return db.query(Message).offset(skip).limit(limit).all()

def get_messages_by_campaign(db: Session, campaign_id: int, skip: int = 0, limit: int = 100):
    return db.query(Message).filter(Message.id_campagne == campaign_id).offset(skip).limit(limit).all()

def resend_message(db: Session, message_id: int):
    """
    Resend a message to the recipient using Twilio.
    This actually sends the message via the SMS provider.
    """
    db_message = get_message(db, message_id)
    if not db_message:
        return None
    
    # Get the contact's phone number
    contact = db_message.contact
    if not contact:
        logger.error(f"Contact not found for message {message_id}")
        return None
    
    try:
        # Initialize Twilio provider
        provider = TwilioProvider()
        
        # Build callback URL
        callback_url = f"{settings.BASE_URL}/api/v1/webhooks/sms/status/{message_id}"
        
        # Send the message
        logger.info(f"Resending message {message_id} to {contact.numero_telephone}")
        
        response = provider.send_sms(
            to_number=contact.numero_telephone,
            message=db_message.contenu,
            callback_url=callback_url
        )
        
        # Update message with success info
        db_message.statut_livraison = "sent"
        db_message.date_envoi = datetime.now(timezone.utc)
        db_message.external_message_id = response.get("sid")
        db_message.error_message = None
        db_message.delivery_attempts = (db_message.delivery_attempts or 0) + 1
        
        db.commit()
        db.refresh(db_message)
        
        logger.info(f"Message {message_id} resent successfully. SID: {response.get('sid')}")
        return db_message
        
    except TwilioApiError as e:
        # Update message with failure info
        db_message.statut_livraison = "failed"
        db_message.error_message = str(e)
        db_message.delivery_attempts = (db_message.delivery_attempts or 0) + 1
        
        db.commit()
        db.refresh(db_message)
        
        logger.error(f"Failed to resend message {message_id}: {e}")
        return db_message
    except Exception as e:
        logger.error(f"Unexpected error resending message {message_id}: {e}")
        db_message.statut_livraison = "failed"
        db_message.error_message = f"Unexpected error: {str(e)}"
        db.commit()
        db.refresh(db_message)
        return db_message

