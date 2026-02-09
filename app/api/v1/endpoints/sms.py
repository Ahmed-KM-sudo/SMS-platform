"""
API endpoints for direct SMS sending.
These endpoints allow sending SMS messages immediately without using the queue.
"""
import logging
from typing import List

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.api.v1.schemas.sms import (
    SendSMSToContactRequest,
    SendSMSToPhoneRequest,
    SendSMSResponse,
    BulkSendSMSRequest,
    BulkSendSMSResponse
)
from app.services.direct_sms_service import DirectSMSService
from app.db.session import get_db
from app.db.models import Agent
from app.core.security import get_current_user

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

router = APIRouter()


@router.post("/send-to-contact", response_model=SendSMSResponse)
async def send_sms_to_contact(
    request: SendSMSToContactRequest,
    db: Session = Depends(get_db),
    current_user: Agent = Depends(get_current_user)
):
    """
    Send an SMS message directly to an existing contact.
    
    The message will be sent immediately via Twilio without going through the queue.
    The contact must exist and have opted in to receive messages.
    """
    try:
        sms_service = DirectSMSService(db)
        result = sms_service.send_sms_to_contact(
            contact_id=request.contact_id,
            message_content=request.message,
            sender_id=request.sender_id,
            force_send=request.force_send
        )
        
        return SendSMSResponse(**result)
        
    except ValueError as e:
        logger.warning(f"Validation error sending SMS: {e}")
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(e)
        )
    except Exception as e:
        logger.error(f"Error sending SMS to contact: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to send SMS: {str(e)}"
        )


@router.post("/send-to-phone", response_model=SendSMSResponse)
async def send_sms_to_phone(
    request: SendSMSToPhoneRequest,
    db: Session = Depends(get_db),
    current_user: Agent = Depends(get_current_user)
):
    """
    Send an SMS message directly to a phone number.
    
    This endpoint allows sending messages to any valid phone number,
    even if the recipient is not in the contacts database.
    """
    try:
        sms_service = DirectSMSService(db)
        result = sms_service.send_sms_to_phone(
            phone_number=request.phone_number,
            message_content=request.message,
            sender_id=request.sender_id
        )
        
        return SendSMSResponse(**result)
        
    except ValueError as e:
        logger.warning(f"Validation error sending SMS: {e}")
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(e)
        )
    except Exception as e:
        logger.error(f"Error sending SMS to phone: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to send SMS: {str(e)}"
        )


@router.post("/send-bulk", response_model=BulkSendSMSResponse)
async def send_bulk_sms(
    request: BulkSendSMSRequest,
    db: Session = Depends(get_db),
    current_user: Agent = Depends(get_current_user)
):
    """
    Send an SMS message to multiple contacts at once.
    
    The messages are sent sequentially to each contact.
    Results are returned for each contact individually.
    """
    sms_service = DirectSMSService(db)
    results = []
    success_count = 0
    failed_count = 0
    
    for contact_id in request.contact_ids:
        try:
            result = sms_service.send_sms_to_contact(
                contact_id=contact_id,
                message_content=request.message,
                sender_id=request.sender_id
            )
            
            results.append(SendSMSResponse(**result))
            
            if result.get('success'):
                success_count += 1
            else:
                failed_count += 1
                
        except ValueError as e:
            failed_count += 1
            results.append(SendSMSResponse(
                success=False,
                status='failed',
                contact_id=contact_id,
                error=str(e)
            ))
        except Exception as e:
            failed_count += 1
            results.append(SendSMSResponse(
                success=False,
                status='failed',
                contact_id=contact_id,
                error=f"Unexpected error: {str(e)}"
            ))
    
    return BulkSendSMSResponse(
        total=len(request.contact_ids),
        success_count=success_count,
        failed_count=failed_count,
        results=results
    )


@router.get("/test-connection")
async def test_sms_connection(
    db: Session = Depends(get_db),
    current_user: Agent = Depends(get_current_user)
):
    """
    Test the Twilio connection and configuration.
    
    This endpoint verifies that the Twilio credentials are valid
    and the service is properly configured.
    """
    try:
        sms_service = DirectSMSService(db)
        # Access the provider to test initialization
        provider = sms_service.provider
        
        return {
            "success": True,
            "message": "Twilio connection is configured correctly",
            "from_number": provider.twilio_phone_number
        }
    except Exception as e:
        logger.error(f"Twilio connection test failed: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Twilio connection failed: {str(e)}"
        )
