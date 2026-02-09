import logging
from typing import Dict, Any
from twilio.rest import Client
from twilio.base.exceptions import TwilioRestException

from app.core.config import settings
from app.services.sms_providers.base import BaseSmsProvider

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)


class TwilioApiError(Exception):
    """Custom exception for Twilio API errors."""
    pass


class TwilioProvider(BaseSmsProvider):
    """
    A concrete implementation of BaseSmsProvider for sending SMS via Twilio.
    """

    def __init__(self):
        try:
            if not all([settings.TWILIO_ACCOUNT_SID, settings.TWILIO_AUTH_TOKEN, settings.TWILIO_PHONE_NUMBER]):
                raise ValueError("Twilio credentials are not fully configured in settings.")

            self.client = Client(settings.TWILIO_ACCOUNT_SID, settings.TWILIO_AUTH_TOKEN)
            self.twilio_phone_number = settings.TWILIO_PHONE_NUMBER
            logger.info("TwilioProvider initialized successfully.")
        except ValueError as e:
            logger.error(f"Error initializing TwilioProvider: {e}")
            raise

    def send_sms(
        self, to_number: str, message: str, callback_url: str = None
    ) -> Dict[str, Any]:
        """
        Sends an SMS message using the Twilio API.
        
        Args:
            to_number: The recipient phone number
            message: The SMS message body
            callback_url: Optional status callback URL (must be publicly accessible, not localhost)
        """
        logger.info(f"Attempting to send SMS to {to_number} via Twilio.")
        try:
            # Build message parameters
            message_params = {
                "to": to_number,
                "from_": self.twilio_phone_number,
                "body": message,
            }
            
            # Only add callback URL if it's a valid public URL (not localhost)
            if callback_url and not any(x in callback_url for x in ['localhost', '127.0.0.1', '0.0.0.0']):
                message_params["status_callback"] = callback_url
            
            message_instance = self.client.messages.create(**message_params)
            logger.info(f"SMS submitted to Twilio for {to_number}. SID: {message_instance.sid}")
            return {
                "sid": message_instance.sid,
                "status": message_instance.status,
            }
        except TwilioRestException as e:
            logger.error(f"Twilio API error while sending SMS to {to_number}: {e}")
            
            # Try to get a clean error message from the exception attributes first
            clean_msg = getattr(e, 'msg', '') or str(e)
            
            # Remove ANSI escape codes (colors) if present in the string representation
            import re
            ansi_escape = re.compile(r'\x1B(?:[@-Z\\-_]|\[[0-?]*[ -/]*[@-~])')
            clean_msg = ansi_escape.sub('', clean_msg)
            
            error_msg = f"Twilio Error: {clean_msg}"
            
            # Handle specific error codes with helpful tips
            if e.code == 21659:
                error_msg = (
                    f"The 'From' number ({self.twilio_phone_number}) is not a valid Twilio number "
                    "or is not enabled for SMS. Please check your TWILIO_PHONE_NUMBER in .env."
                )
            elif e.code == 21408:
                error_msg = (
                    f"Permission to send SMS to {to_number} is not enabled. "
                    "Please enable Geographic Permissions in your Twilio Console."
                )
            elif e.code == 21608:
                error_msg = (
                    "This number is unverified. Trial accounts can only send to verified numbers. "
                    "Please verify this phone number in your Twilio Console."
                )
            elif e.code == 21211:
                error_msg = f"The phone number {to_number} is invalid."
                
            raise TwilioApiError(error_msg)

    def get_delivery_status(self, message_sid: str) -> Dict[str, Any]:
        """
        Fetches the delivery status of a message from Twilio.
        """
        logger.info(f"Fetching delivery status for SID: {message_sid}")
        try:
            message_instance = self.client.messages(message_sid).fetch()
            logger.info(f"Successfully fetched status for SID {message_sid}: {message_instance.status}")
            return {
                "sid": message_instance.sid,
                "status": message_instance.status,
                "cost": message_instance.price,
                "price_unit": message_instance.price_unit,
                "error_code": message_instance.error_code,
                "error_message": message_instance.error_message,
            }
        except TwilioRestException as e:
            logger.error(f"Twilio API error fetching status for SID {message_sid}: {e}")
            raise TwilioApiError(f"Failed to fetch status from Twilio. Reason: {e}")
