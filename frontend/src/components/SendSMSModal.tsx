/**
 * Send SMS Modal Component
 * Allows sending SMS messages directly to contacts
 */
import React, { useState, useEffect } from 'react';
import { X, Send, Phone, MessageSquare, User, Loader2, CheckCircle, XCircle, AlertTriangle } from 'lucide-react';
import { useSendSMSToContact, useSendSMSToPhone } from '../hooks/useSMS';
import { Contact } from '../services/contactApi';

interface SendSMSModalProps {
    isOpen: boolean;
    onClose: () => void;
    contact?: Contact | null;
    phoneNumber?: string;
}

const SendSMSModal: React.FC<SendSMSModalProps> = ({
    isOpen,
    onClose,
    contact,
    phoneNumber: initialPhoneNumber,
}) => {
    const [message, setMessage] = useState('');
    const [phoneNumber, setPhoneNumber] = useState(initialPhoneNumber || '');
    const [charCount, setCharCount] = useState(0);
    const [sendStatus, setSendStatus] = useState<'idle' | 'success' | 'error' | 'opt_out'>('idle');
    const [errorMessage, setErrorMessage] = useState('');
    const [forceSend, setForceSend] = useState(false);

    const sendToContactMutation = useSendSMSToContact();
    const sendToPhoneMutation = useSendSMSToPhone();

    // Use isLoading for react-query v3 compatibility
    const isLoading = sendToContactMutation.isLoading || sendToPhoneMutation.isLoading;
    const maxChars = 1600;
    const smsSegments = Math.ceil(message.length / 160) || 1;

    useEffect(() => {
        if (isOpen) {
            setMessage('');
            setCharCount(0);
            setSendStatus('idle');
            setErrorMessage('');
            setForceSend(false);
            if (contact) {
                setPhoneNumber(contact.numero_telephone);
            } else if (initialPhoneNumber) {
                setPhoneNumber(initialPhoneNumber);
            } else {
                setPhoneNumber('');
            }
        }
    }, [isOpen, contact, initialPhoneNumber]);

    useEffect(() => {
        setCharCount(message.length);
    }, [message]);

    const handleSend = async () => {
        if (!message.trim()) return;

        setSendStatus('idle');
        setErrorMessage('');

        try {
            if (contact) {
                // Send to contact
                const result = await sendToContactMutation.mutateAsync({
                    contact_id: contact.id_contact,
                    message: message.trim(),
                    force_send: forceSend,
                });

                if (result.success) {
                    setSendStatus('success');
                    setTimeout(() => {
                        onClose();
                    }, 1500);
                } else {
                    setSendStatus('error');
                    setErrorMessage(result.error || 'Erreur inconnue');
                }
            } else if (phoneNumber) {
                // Send to phone number
                const result = await sendToPhoneMutation.mutateAsync({
                    phone_number: phoneNumber,
                    message: message.trim(),
                });

                if (result.success) {
                    setSendStatus('success');
                    setTimeout(() => {
                        onClose();
                    }, 1500);
                } else {
                    setSendStatus('error');
                    setErrorMessage(result.error || 'Erreur inconnue');
                }
            }
        } catch (error: any) {
            // Check if it's an opt-out error
            const errMsg = error?.response?.data?.detail || error?.message || 'Échec de l\'envoi';

            if (errMsg.includes('opt-in') || errMsg.includes('désactivé')) {
                setSendStatus('opt_out');
                setErrorMessage(errMsg);
            } else {
                setSendStatus('error');
                setErrorMessage(errMsg);
            }
        }
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-50 overflow-y-auto">
            {/* Backdrop */}
            <div
                className="fixed inset-0 bg-black/50 backdrop-blur-sm transition-opacity"
                onClick={onClose}
            />

            {/* Modal */}
            <div className="flex min-h-full items-center justify-center p-4">
                <div className="relative w-full max-w-lg transform overflow-hidden rounded-2xl bg-white shadow-2xl transition-all dark:bg-gray-800">
                    {/* Header */}
                    <div className="bg-gradient-to-r from-indigo-500 to-purple-600 px-6 py-4">
                        <div className="flex items-center justify-between">
                            <div className="flex items-center space-x-3">
                                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-white/20">
                                    <MessageSquare className="h-5 w-5 text-white" />
                                </div>
                                <div>
                                    <h2 className="text-xl font-bold text-white">Envoyer un SMS</h2>
                                    <p className="text-sm text-white/80">
                                        {contact ? `À ${contact.prenom} ${contact.nom}` : 'Nouveau message'}
                                    </p>
                                </div>
                            </div>
                            <button
                                onClick={onClose}
                                className="rounded-full p-2 text-white/80 hover:bg-white/20 hover:text-white transition-colors"
                            >
                                <X className="h-5 w-5" />
                            </button>
                        </div>
                    </div>

                    {/* Content */}
                    <div className="p-6 space-y-5">
                        {/* Recipient */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                <User className="inline h-4 w-4 mr-1" />
                                Destinataire
                            </label>
                            {contact ? (
                                <div className="flex items-center space-x-3 p-3 bg-gray-50 dark:bg-gray-700 rounded-lg">
                                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-r from-indigo-500 to-purple-600 text-white font-semibold">
                                        {contact.prenom.charAt(0)}{contact.nom.charAt(0)}
                                    </div>
                                    <div>
                                        <p className="font-medium text-gray-900 dark:text-white">
                                            {contact.prenom} {contact.nom}
                                        </p>
                                        <p className="text-sm text-gray-500 dark:text-gray-400">
                                            <Phone className="inline h-3 w-3 mr-1" />
                                            {contact.numero_telephone}
                                        </p>
                                    </div>
                                </div>
                            ) : (
                                <div className="relative">
                                    <Phone className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
                                    <input
                                        type="tel"
                                        value={phoneNumber}
                                        onChange={(e) => setPhoneNumber(e.target.value)}
                                        placeholder="+33 6 12 34 56 78"
                                        className="w-full pl-10 pr-4 py-3 border border-gray-200 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 dark:bg-gray-700 dark:text-white transition-colors"
                                    />
                                </div>
                            )}
                        </div>

                        {/* Message */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                <MessageSquare className="inline h-4 w-4 mr-1" />
                                Message
                            </label>
                            <textarea
                                value={message}
                                onChange={(e) => setMessage(e.target.value)}
                                placeholder="Tapez votre message ici..."
                                maxLength={maxChars}
                                rows={5}
                                className="w-full px-4 py-3 border border-gray-200 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 dark:bg-gray-700 dark:text-white resize-none transition-colors"
                            />
                            <div className="flex justify-between mt-2 text-sm">
                                <span className={`${charCount > maxChars * 0.9 ? 'text-orange-500' : 'text-gray-500 dark:text-gray-400'}`}>
                                    {charCount} / {maxChars} caractères
                                </span>
                                <span className="text-gray-500 dark:text-gray-400">
                                    {smsSegments} segment{smsSegments > 1 ? 's' : ''} SMS
                                </span>
                            </div>
                        </div>

                        {/* Status Messages */}
                        {sendStatus === 'success' && (
                            <div className="flex items-center space-x-2 p-3 bg-green-50 dark:bg-green-900/30 text-green-700 dark:text-green-400 rounded-lg">
                                <CheckCircle className="h-5 w-5" />
                                <span>SMS envoyé avec succès!</span>
                            </div>
                        )}

                        {sendStatus === 'opt_out' && (
                            <div className="p-4 bg-orange-50 dark:bg-orange-900/30 rounded-lg">
                                <div className="flex items-start space-x-2 text-orange-700 dark:text-orange-400">
                                    <AlertTriangle className="h-5 w-5 flex-shrink-0 mt-0.5" />
                                    <div>
                                        <p className="font-medium">Ce contact a désactivé la réception de SMS</p>
                                        <p className="text-sm mt-1">Vous pouvez forcer l'envoi ou modifier les préférences du contact.</p>
                                    </div>
                                </div>
                                <label className="flex items-center mt-3 cursor-pointer">
                                    <input
                                        type="checkbox"
                                        checked={forceSend}
                                        onChange={(e) => setForceSend(e.target.checked)}
                                        className="w-4 h-4 text-indigo-600 border-gray-300 rounded focus:ring-indigo-500"
                                    />
                                    <span className="ml-2 text-sm text-gray-700 dark:text-gray-300">
                                        Envoyer quand même (ignorer le statut opt-in)
                                    </span>
                                </label>
                            </div>
                        )}

                        {sendStatus === 'error' && (
                            <div className="flex items-start space-x-2 p-3 bg-red-50 dark:bg-red-900/30 text-red-700 dark:text-red-400 rounded-lg">
                                <XCircle className="h-5 w-5 flex-shrink-0 mt-0.5" />
                                <div>
                                    <p className="font-medium">Échec de l'envoi du SMS</p>
                                    <p className="text-sm">{errorMessage}</p>
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Footer */}
                    <div className="flex justify-end space-x-3 px-6 py-4 bg-gray-50 dark:bg-gray-700/50 border-t border-gray-100 dark:border-gray-700">
                        <button
                            onClick={onClose}
                            disabled={isLoading}
                            className="px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-300 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-600 transition-colors disabled:opacity-50"
                        >
                            Annuler
                        </button>
                        <button
                            onClick={handleSend}
                            disabled={isLoading || !message.trim() || (!contact && !phoneNumber) || (sendStatus === 'opt_out' && !forceSend)}
                            className="inline-flex items-center px-4 py-2 text-sm font-medium text-white bg-gradient-to-r from-indigo-500 to-purple-600 rounded-lg hover:from-indigo-600 hover:to-purple-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            {isLoading ? (
                                <>
                                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                                    Envoi en cours...
                                </>
                            ) : (
                                <>
                                    <Send className="h-4 w-4 mr-2" />
                                    {sendStatus === 'opt_out' && forceSend ? 'Forcer l\'envoi' : 'Envoyer le SMS'}
                                </>
                            )}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default SendSMSModal;
