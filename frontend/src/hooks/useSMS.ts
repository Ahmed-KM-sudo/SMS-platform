/**
 * Custom hook for SMS operations
 * Uses react-query v3 syntax
 */
import { useMutation, useQuery } from 'react-query';
import {
    sendSMSToContact,
    sendSMSToPhone,
    sendBulkSMS,
    testSMSConnection,
    SendSMSToContactRequest,
    SendSMSToPhoneRequest,
    BulkSendSMSRequest,
    SendSMSResponse,
    BulkSendSMSResponse,
} from '../services/smsApi';
import toast from 'react-hot-toast';

/**
 * Hook to send SMS to a contact
 */
export const useSendSMSToContact = () => {
    return useMutation<SendSMSResponse, Error, SendSMSToContactRequest>(
        (data: SendSMSToContactRequest) => sendSMSToContact(data),
        {
            onSuccess: (response: SendSMSResponse) => {
                if (response.success) {
                    toast.success(`SMS envoyé avec succès à ${response.phone_number || 'contact'}`);
                } else {
                    toast.error(`Échec de l'envoi: ${response.error || 'Erreur inconnue'}`);
                }
            },
            onError: (error: Error) => {
                toast.error(error.message || 'Erreur lors de l\'envoi du SMS');
            },
        }
    );
};

/**
 * Hook to send SMS to a phone number
 */
export const useSendSMSToPhone = () => {
    return useMutation<SendSMSResponse, Error, SendSMSToPhoneRequest>(
        (data: SendSMSToPhoneRequest) => sendSMSToPhone(data),
        {
            onSuccess: (response: SendSMSResponse) => {
                if (response.success) {
                    toast.success(`SMS envoyé avec succès à ${response.phone_number}`);
                } else {
                    toast.error(`Échec de l'envoi: ${response.error || 'Erreur inconnue'}`);
                }
            },
            onError: (error: Error) => {
                toast.error(error.message || 'Erreur lors de l\'envoi du SMS');
            },
        }
    );
};

/**
 * Hook to send SMS to multiple contacts
 */
export const useSendBulkSMS = () => {
    return useMutation<BulkSendSMSResponse, Error, BulkSendSMSRequest>(
        (data: BulkSendSMSRequest) => sendBulkSMS(data),
        {
            onSuccess: (response: BulkSendSMSResponse) => {
                if (response.success_count > 0) {
                    toast.success(`${response.success_count}/${response.total} SMS envoyés avec succès`);
                }
                if (response.failed_count > 0) {
                    toast.error(`${response.failed_count}/${response.total} SMS ont échoué`);
                }
            },
            onError: (error: Error) => {
                toast.error(error.message || 'Erreur lors de l\'envoi des SMS');
            },
        }
    );
};

/**
 * Hook to test SMS connection
 */
export const useTestSMSConnection = () => {
    return useQuery(
        'sms-connection-test',
        testSMSConnection,
        {
            enabled: false, // Only run when manually triggered
            retry: false,
        }
    );
};
