/**
 * SMS API Service
 * Handles direct SMS sending operations
 */
import api from './api';

// Types
export interface SendSMSToContactRequest {
    contact_id: number;
    message: string;
    sender_id?: string;
    force_send?: boolean;
}

export interface SendSMSToPhoneRequest {
    phone_number: string;
    message: string;
    sender_id?: string;
}

export interface SendSMSResponse {
    success: boolean;
    message_id?: number;
    external_message_id?: string;
    status: string;
    provider_status?: string;
    contact_id?: number;
    phone_number?: string;
    error?: string;
}

export interface BulkSendSMSRequest {
    contact_ids: number[];
    message: string;
    sender_id?: string;
}

export interface BulkSendSMSResponse {
    total: number;
    success_count: number;
    failed_count: number;
    results: SendSMSResponse[];
}

export interface TestConnectionResponse {
    success: boolean;
    message: string;
    from_number: string;
}

// API Functions

/**
 * Send SMS to an existing contact
 */
export const sendSMSToContact = async (
    data: SendSMSToContactRequest
): Promise<SendSMSResponse> => {
    const response = await api.post<SendSMSResponse>('/sms/send-to-contact', data);
    return response.data;
};

/**
 * Send SMS to a phone number directly
 */
export const sendSMSToPhone = async (
    data: SendSMSToPhoneRequest
): Promise<SendSMSResponse> => {
    const response = await api.post<SendSMSResponse>('/sms/send-to-phone', data);
    return response.data;
};

/**
 * Send SMS to multiple contacts
 */
export const sendBulkSMS = async (
    data: BulkSendSMSRequest
): Promise<BulkSendSMSResponse> => {
    const response = await api.post<BulkSendSMSResponse>('/sms/send-bulk', data);
    return response.data;
};

/**
 * Test Twilio connection
 */
export const testSMSConnection = async (): Promise<TestConnectionResponse> => {
    const response = await api.get<TestConnectionResponse>('/sms/test-connection');
    return response.data;
};

export default {
    sendSMSToContact,
    sendSMSToPhone,
    sendBulkSMS,
    testSMSConnection,
};
