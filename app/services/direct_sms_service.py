"""
Direct SMS Service - For sending SMS messages immediately to contacts.
This service bypasses the queue for immediate delivery.
"""
import logging
from datetime import datetime, timezone
from typing import Dict, Any, Optional
from sqlalchemy.orm import Session

from app.db.models import Contact, Message, MailingList, Campaign, MessageLog
from app.services.sms_providers.twilio_provider import TwilioProvider, TwilioApiError
from app.services.sms_providers.mock_provider import MockSmsProvider
from app.utils.phone_validator import validate_and_format_phone_number, InvalidPhoneNumberError
from app.core.config import settings

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)


class DirectSMSService:
    """
    Service for sending SMS messages directly to contacts without using the queue.
    Useful for immediate message delivery and testing.
    """
    
    def __init__(self, db: Session):
        self.db = db
        self._provider = None
    
    @property
    def provider(self):
        """Lazy initialization of the SMS provider."""
        if self._provider is None:
            if settings.SMS_PROVIDER == "mock":
                logger.info("Using Mock SMS Provider")
                self._provider = MockSmsProvider()
            else:
                logger.info("Using Twilio SMS Provider")
                self._provider = TwilioProvider()
        return self._provider
    
    def send_sms_to_contact(
        self,
        contact_id: int,
        message_content: str,
        sender_id: Optional[str] = None,
        campaign_id: Optional[int] = None,
        mailing_list_id: Optional[int] = None,
        force_send: bool = False
    ) -> Dict[str, Any]:
        """
        Send an SMS directly to a contact.
        
        Args:
            contact_id: ID of the contact to send the message to
            message_content: The SMS message content
            sender_id: Optional sender identifier (defaults to Twilio phone number)
            campaign_id: Optional campaign ID to associate with the message
            mailing_list_id: Optional mailing list ID
            force_send: If True, send even if contact has opted out
            
        Returns:
            Dictionary with send result including status, external_id, etc.
            
        Raises:
            ValueError: If contact not found or phone number invalid
            TwilioApiError: If SMS sending fails
        """
        # Get the contact
        contact = self.db.query(Contact).filter(Contact.id_contact == contact_id).first()
        if not contact:
            raise ValueError(f"Contact with ID {contact_id} not found")
        
        # Check opt-in status (skip if force_send is True)
        if not force_send and not contact.statut_opt_in:
            raise ValueError(f"Le contact {contact.prenom} {contact.nom} a désactivé la réception de SMS. Activez l'option opt-in pour ce contact.")
        
        # Validate and format the phone number
        try:
            formatted_phone = validate_and_format_phone_number(
                contact.numero_telephone,
                getattr(settings, 'DEFAULT_COUNTRY_CODE', 'FR')
            )
        except InvalidPhoneNumberError as e:
            raise ValueError(f"Invalid phone number for contact {contact_id}: {e}")
        
        # Use default sender if not provided
        if sender_id is None:
            sender_id = settings.TWILIO_PHONE_NUMBER
        
        # If no campaign/mailing list provided, try to get or create defaults
        if campaign_id is None or mailing_list_id is None:
            campaign, mailing_list = self._get_or_create_direct_message_entities()
            if campaign_id is None:
                campaign_id = campaign.id_campagne
            if mailing_list_id is None:
                mailing_list_id = mailing_list.id_liste
        
        # Create message record
        message = Message(
            contenu=message_content,
            date_envoi=datetime.now(timezone.utc),
            statut_livraison='pending',
            identifiant_expediteur=sender_id,
            id_liste=mailing_list_id,
            id_contact=contact_id,
            id_campagne=campaign_id
        )
        self.db.add(message)
        self.db.commit()
        self.db.refresh(message)
        
        # Build callback URL for status updates
        callback_url = f"{settings.BASE_URL}/api/v1/webhooks/sms/status/{message.id_message}"
        
        try:
            # Send via Twilio
            logger.info(f"Sending SMS to {formatted_phone} (Contact ID: {contact_id})")
            
            response = self.provider.send_sms(
                to_number=formatted_phone,
                message=message_content,
                callback_url=callback_url
            )
            
            # Update message with success info
            external_id = response.get('sid')
            provider_status = response.get('status', 'unknown')
            
            # Map provider status to internal status
            if provider_status in ['queued', 'sending', 'sent']:
                internal_status = 'sent'
            elif provider_status == 'delivered':
                internal_status = 'delivered'
            elif provider_status in ['failed', 'undelivered']:
                internal_status = 'failed'
            else:
                internal_status = 'sent'
            
            message.statut_livraison = internal_status
            message.external_message_id = external_id
            
            # Create log entry
            log_entry = MessageLog(
                message_id=message.id_message,
                status=internal_status,
                provider_status=provider_status,
                provider_response=response,
                external_message_id=external_id,
                attempt_number=1
            )
            self.db.add(log_entry)
            self.db.commit()
            
            logger.info(f"SMS sent successfully to {formatted_phone}. SID: {external_id}")
            
            return {
                'success': True,
                'message_id': message.id_message,
                'external_message_id': external_id,
                'status': internal_status,
                'provider_status': provider_status,
                'contact_id': contact_id,
                'phone_number': formatted_phone
            }
            
        except TwilioApiError as e:
            # Update message with failure info
            message.statut_livraison = 'failed'
            message.error_message = str(e)
            
            # Create failure log entry
            log_entry = MessageLog(
                message_id=message.id_message,
                status='failed',
                provider_status='error',
                error_message=str(e),
                attempt_number=1
            )
            self.db.add(log_entry)
            self.db.commit()
            
            logger.error(f"Failed to send SMS to {formatted_phone}: {e}")
            
            return {
                'success': False,
                'message_id': message.id_message,
                'error': str(e),
                'status': 'failed',
                'contact_id': contact_id,
                'phone_number': formatted_phone
            }
    
    def send_sms_to_phone(
        self,
        phone_number: str,
        message_content: str,
        sender_id: Optional[str] = None
    ) -> Dict[str, Any]:
        """
        Send an SMS directly to a phone number (without requiring a contact record).
        
        Args:
            phone_number: Phone number to send to
            message_content: The SMS message content
            sender_id: Optional sender identifier
            
        Returns:
            Dictionary with send result
        """
        # Validate and format the phone number
        try:
            formatted_phone = validate_and_format_phone_number(
                phone_number,
                getattr(settings, 'DEFAULT_COUNTRY_CODE', 'FR')
            )
        except InvalidPhoneNumberError as e:
            raise ValueError(f"Invalid phone number: {e}")
        
        # Use default sender if not provided
        if sender_id is None:
            sender_id = settings.TWILIO_PHONE_NUMBER
        
        # Build a generic callback URL
        callback_url = f"{settings.BASE_URL}/api/v1/webhooks/sms/status/direct"
        
        try:
            logger.info(f"Sending direct SMS to {formatted_phone}")
            
            response = self.provider.send_sms(
                to_number=formatted_phone,
                message=message_content,
                callback_url=callback_url
            )
            
            external_id = response.get('sid')
            provider_status = response.get('status', 'unknown')
            
            logger.info(f"Direct SMS sent successfully to {formatted_phone}. SID: {external_id}")
            
            return {
                'success': True,
                'external_message_id': external_id,
                'status': 'sent',
                'provider_status': provider_status,
                'phone_number': formatted_phone
            }
            
        except TwilioApiError as e:
            logger.error(f"Failed to send direct SMS to {formatted_phone}: {e}")
            
            return {
                'success': False,
                'error': str(e),
                'status': 'failed',
                'phone_number': formatted_phone
            }
    
    def _get_or_create_direct_message_entities(self):
        """
        Get or create default campaign and mailing list for direct messages.
        """
        # Look for existing direct message campaign
        campaign = self.db.query(Campaign).filter(
            Campaign.nom_campagne == 'Direct Messages'
        ).first()
        
        if not campaign:
            # Get the first admin agent
            from app.db.models import Agent
            agent = self.db.query(Agent).filter(Agent.role == 'admin').first()
            if not agent:
                agent = self.db.query(Agent).first()
            
            if not agent:
                raise ValueError("No agent found to create direct message campaign")
            
            # Create the direct message campaign
            campaign = Campaign(
                nom_campagne='Direct Messages',
                date_debut=datetime.now(timezone.utc),
                date_fin=datetime(2099, 12, 31, tzinfo=timezone.utc),
                statut='active',
                type_campagne='informational',
                id_agent=agent.id_agent
            )
            self.db.add(campaign)
            self.db.commit()
            self.db.refresh(campaign)
        
        # Look for existing direct mailing list
        mailing_list = self.db.query(MailingList).filter(
            MailingList.nom_liste == 'Direct Messages List'
        ).first()
        
        if not mailing_list:
            mailing_list = MailingList(
                nom_liste='Direct Messages List',
                description='Default list for direct SMS messages',
                id_campagne=campaign.id_campagne
            )
            self.db.add(mailing_list)
            self.db.commit()
            self.db.refresh(mailing_list)
        
        return campaign, mailing_list
    
    def get_contact_by_phone(self, phone_number: str) -> Optional[Contact]:
        """
        Find a contact by phone number.
        """
        # Try exact match first
        contact = self.db.query(Contact).filter(
            Contact.numero_telephone == phone_number
        ).first()
        
        if contact:
            return contact
        
        # Try formatted version
        try:
            formatted = validate_and_format_phone_number(
                phone_number,
                getattr(settings, 'DEFAULT_COUNTRY_CODE', 'FR')
            )
            contact = self.db.query(Contact).filter(
                Contact.numero_telephone == formatted
            ).first()
        except InvalidPhoneNumberError:
            pass
        
        return contact
