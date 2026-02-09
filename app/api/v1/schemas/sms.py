"""
Schemas for direct SMS sending functionality.
"""
from pydantic import BaseModel, Field
from typing import Optional
from datetime import datetime


class SendSMSToContactRequest(BaseModel):
    """Request schema for sending SMS to an existing contact."""
    contact_id: int = Field(..., description="ID of the contact to send the message to")
    message: str = Field(..., min_length=1, max_length=1600, description="SMS message content (max 1600 characters)")
    sender_id: Optional[str] = Field(None, description="Optional custom sender ID")
    force_send: bool = Field(False, description="If True, send even if contact has opted out")


class SendSMSToPhoneRequest(BaseModel):
    """Request schema for sending SMS to a phone number directly."""
    phone_number: str = Field(..., description="Phone number to send the message to")
    message: str = Field(..., min_length=1, max_length=1600, description="SMS message content")
    sender_id: Optional[str] = Field(None, description="Optional custom sender ID")


class SendSMSResponse(BaseModel):
    """Response schema for SMS sending operations."""
    success: bool
    message_id: Optional[int] = None
    external_message_id: Optional[str] = None
    status: str
    provider_status: Optional[str] = None
    contact_id: Optional[int] = None
    phone_number: Optional[str] = None
    error: Optional[str] = None


class BulkSendSMSRequest(BaseModel):
    """Request schema for sending SMS to multiple contacts."""
    contact_ids: list[int] = Field(..., description="List of contact IDs to send the message to")
    message: str = Field(..., min_length=1, max_length=1600, description="SMS message content")
    sender_id: Optional[str] = Field(None, description="Optional custom sender ID")


class BulkSendSMSResponse(BaseModel):
    """Response schema for bulk SMS operations."""
    total: int
    success_count: int
    failed_count: int
    results: list[SendSMSResponse]
