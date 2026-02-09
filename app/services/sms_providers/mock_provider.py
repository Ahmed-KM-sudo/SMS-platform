import logging
import uuid
from typing import Dict, Any

from app.services.sms_providers.base import BaseSmsProvider

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)


class MockSmsProvider(BaseSmsProvider):
    """
    A mock implementation of BaseSmsProvider for testing and development.
    It logs the SMS content to the console instead of sending it.
    """

    def __init__(self):
        logger.info("MockSmsProvider initialized. SMS messages will be logged to console.")

    def send_sms(
        self, to_number: str, message: str, callback_url: str = None
    ) -> Dict[str, Any]:
        """
        Simulates sending an SMS message.
        """
        logger.info(f"-------- MOCK SMS SEND --------")
        logger.info(f"To: {to_number}")
        logger.info(f"Message: {message}")
        if callback_url:
            logger.info(f"Callback URL: {callback_url}")
        logger.info(f"-------------------------------")
        
        # Simulate a successful send
        sid = f"SM{uuid.uuid4().hex}"
        
        return {
            "sid": sid,
            "status": "queued",
        }

    def get_delivery_status(self, message_sid: str) -> Dict[str, Any]:
        """
        Simulates fetching delivery status.
        Always returns 'delivered' for simplicity.
        """
        logger.info(f"Fetching mock delivery status for SID: {message_sid}")
        return {
            "sid": message_sid,
            "status": "delivered",
            "cost": "0.00",
            "price_unit": "USD",
            "error_code": None,
            "error_message": None,
        }
