import React, { useState, useEffect } from 'react';
import { 
  X, 
  MessageSquare, 
  User, 
  Calendar, 
  DollarSign, 
  Activity, 
  AlertTriangle,
  ExternalLink,
  Copy,
  RefreshCw,
  Download,
  Phone,
  Building
} from 'lucide-react';
import { format } from 'date-fns';
import { MessageStatusBadge, PriorityBadge, MessageStatusProgress } from '../common/MessageStatusIndicators';
import MessageTimeline, { MessageTimelineData } from './MessageTimeline';

export interface MessageDetails {
  id: number;
  content: string;
  phone: string;
  status: string;
  priority: number;
  attempts: number;
  max_attempts: number;
  created_at: string;
  scheduled_at?: string;
  processed_at?: string;
  delivery_timestamp?: string;
  final_status?: string;
  external_message_id?: string;
  error_message?: string;
  cost?: number;
  campaign_id?: number;
  campaign_name?: string;
  contact_id: number;
  contact_name?: string;
  provider_response?: any;
  queue_item_id?: number;
}

interface MessageDetailModalProps {
  isOpen: boolean;
  onClose: () => void;
  messageId: number;
  messageDetails?: MessageDetails;
  timelineData?: MessageTimelineData;
  isLoading?: boolean;
  onRefresh?: () => void;
  onRetry?: (messageId: number) => void;
  onCancel?: (messageId: number) => void;
}

const MessageDetailModal: React.FC<MessageDetailModalProps> = ({
  isOpen,
  onClose,
  messageId,
  messageDetails,
  timelineData,
  isLoading = false,
  onRefresh,
  onRetry,
  onCancel
}) => {
  const [activeTab, setActiveTab] = useState<'overview' | 'timeline' | 'technical'>('overview');
  const [copyNotification, setCopyNotification] = useState<string | null>(null);

  useEffect(() => {
    // Reset tab when modal opens
    if (isOpen) {
      setActiveTab('overview');
    }
  }, [isOpen]);

  const copyToClipboard = async (text: string, label: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopyNotification(`${label} copied!`);
      setTimeout(() => setCopyNotification(null), 2000);
    } catch (err) {
      console.error('Failed to copy:', err);
    }
  };

  const formatCurrency = (amount?: number) => {
    if (!amount) return 'N/A';
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 4
    }).format(amount);
  };

  const formatDate = (dateString?: string) => {
    if (!dateString) return 'N/A';
    return format(new Date(dateString), 'MMM dd, yyyy HH:mm:ss');
  };

  const canRetry = messageDetails?.status === 'failed' && messageDetails?.attempts < messageDetails?.max_attempts;
  const canCancel = messageDetails?.status === 'pending' || messageDetails?.status === 'processing';

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      <div className="flex items-center justify-center min-h-screen px-4 pt-4 pb-20 text-center sm:block sm:p-0">
        {/* Backdrop */}
        <div 
          className="fixed inset-0 transition-opacity bg-gray-500 bg-opacity-75 dark:bg-gray-900 dark:bg-opacity-75"
          onClick={onClose}
        />

        {/* Modal panel */}
        <div className="inline-block w-full max-w-6xl p-6 my-8 overflow-hidden text-left align-middle transition-all transform bg-white dark:bg-gray-800 shadow-xl rounded-lg border border-gray-200 dark:border-gray-700">
          {/* Header */}
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center space-x-3">
              <MessageSquare className="h-6 w-6 text-blue-600 dark:text-blue-400" />
              <div>
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                  Message Details
                </h3>
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  ID: {messageId}
                </p>
              </div>
            </div>

            <div className="flex items-center space-x-2">
              {onRefresh && (
                <button
                  onClick={onRefresh}
                  disabled={isLoading}
                  className="p-2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 disabled:opacity-50"
                  title="Refresh"
                >
                  <RefreshCw className={`h-5 w-5 ${isLoading ? 'animate-spin' : ''}`} />
                </button>
              )}

              <button
                onClick={onClose}
                className="p-2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
          </div>

          {/* Loading state */}
          {isLoading && (
            <div className="flex items-center justify-center py-12">
              <RefreshCw className="h-8 w-8 animate-spin text-blue-600 dark:text-blue-400" />
              <span className="ml-2 text-gray-600 dark:text-gray-400">Loading message details...</span>
            </div>
          )}

          {/* Content */}
          {!isLoading && messageDetails && (
            <>
              {/* Quick status and actions */}
              <div className="flex items-center justify-between mb-6 p-4 bg-gray-50 dark:bg-gray-900 rounded-lg">
                <div className="flex items-center space-x-4">
                  <MessageStatusBadge status={messageDetails.status} size="lg" />
                  {messageDetails.priority && (
                    <PriorityBadge priority={messageDetails.priority} size="md" />
                  )}
                </div>

                <div className="flex items-center space-x-2">
                  {canRetry && onRetry && (
                    <button
                      onClick={() => onRetry(messageId)}
                      className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 text-sm font-medium"
                    >
                      Retry Message
                    </button>
                  )}
                  
                  {canCancel && onCancel && (
                    <button
                      onClick={() => onCancel(messageId)}
                      className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 text-sm font-medium"
                    >
                      Cancel Message
                    </button>
                  )}

                  <button
                    onClick={() => copyToClipboard(JSON.stringify(messageDetails, null, 2), 'Message data')}
                    className="px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 text-sm font-medium"
                  >
                    <Download className="h-4 w-4 mr-1 inline" />
                    Export
                  </button>
                </div>
              </div>

              {/* Copy notification */}
              {copyNotification && (
                <div className="fixed top-4 right-4 bg-green-500 text-white px-4 py-2 rounded-lg shadow-lg z-50">
                  {copyNotification}
                </div>
              )}

              {/* Tabs */}
              <div className="border-b border-gray-200 dark:border-gray-700 mb-6">
                <nav className="-mb-px flex space-x-8">
                  <button
                    onClick={() => setActiveTab('overview')}
                    className={`py-2 px-1 border-b-2 font-medium text-sm ${
                      activeTab === 'overview'
                        ? 'border-blue-500 text-blue-600 dark:text-blue-400'
                        : 'border-transparent text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300'
                    }`}
                  >
                    Overview
                  </button>
                  
                  <button
                    onClick={() => setActiveTab('timeline')}
                    className={`py-2 px-1 border-b-2 font-medium text-sm ${
                      activeTab === 'timeline'
                        ? 'border-blue-500 text-blue-600 dark:text-blue-400'
                        : 'border-transparent text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300'
                    }`}
                  >
                    Timeline
                  </button>
                  
                  <button
                    onClick={() => setActiveTab('technical')}
                    className={`py-2 px-1 border-b-2 font-medium text-sm ${
                      activeTab === 'technical'
                        ? 'border-blue-500 text-blue-600 dark:text-blue-400'
                        : 'border-transparent text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300'
                    }`}
                  >
                    Technical Details
                  </button>
                </nav>
              </div>

              {/* Tab content */}
              {activeTab === 'overview' && (
                <div className="space-y-6">
                  {/* Message content */}
                  <div className="bg-gray-50 dark:bg-gray-900 rounded-lg p-4">
                    <h4 className="text-sm font-medium text-gray-900 dark:text-white mb-2 flex items-center">
                      <MessageSquare className="h-4 w-4 mr-1" />
                      Message Content
                    </h4>
                    <div className="bg-white dark:bg-gray-800 rounded border p-3">
                      <p className="text-gray-900 dark:text-white whitespace-pre-wrap">
                        {messageDetails.content}
                      </p>
                      <div className="mt-2 flex items-center justify-between text-xs text-gray-500 dark:text-gray-400">
                        <span>{messageDetails.content.length} characters</span>
                        <button
                          onClick={() => copyToClipboard(messageDetails.content, 'Message content')}
                          className="flex items-center space-x-1 hover:text-gray-700 dark:hover:text-gray-300"
                        >
                          <Copy className="h-3 w-3" />
                          <span>Copy</span>
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Contact and campaign info */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-4">
                      <h4 className="text-sm font-medium text-gray-900 dark:text-white flex items-center">
                        <User className="h-4 w-4 mr-1" />
                        Contact Information
                      </h4>
                      <div className="space-y-3">
                        <div className="flex items-center justify-between">
                          <span className="text-sm text-gray-500 dark:text-gray-400">Phone Number</span>
                          <div className="flex items-center space-x-2">
                            <Phone className="h-4 w-4 text-gray-400" />
                            <span className="font-mono text-sm">{messageDetails.phone}</span>
                            <button
                              onClick={() => copyToClipboard(messageDetails.phone, 'Phone number')}
                              className="p-1 hover:bg-gray-100 dark:hover:bg-gray-700 rounded"
                            >
                              <Copy className="h-3 w-3" />
                            </button>
                          </div>
                        </div>
                        
                        <div className="flex items-center justify-between">
                          <span className="text-sm text-gray-500 dark:text-gray-400">Contact ID</span>
                          <span className="font-mono text-sm">{messageDetails.contact_id}</span>
                        </div>

                        {messageDetails.contact_name && (
                          <div className="flex items-center justify-between">
                            <span className="text-sm text-gray-500 dark:text-gray-400">Name</span>
                            <span className="text-sm">{messageDetails.contact_name}</span>
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="space-y-4">
                      <h4 className="text-sm font-medium text-gray-900 dark:text-white flex items-center">
                        <Building className="h-4 w-4 mr-1" />
                        Campaign Information
                      </h4>
                      <div className="space-y-3">
                        {messageDetails.campaign_id && (
                          <div className="flex items-center justify-between">
                            <span className="text-sm text-gray-500 dark:text-gray-400">Campaign ID</span>
                            <span className="font-mono text-sm">{messageDetails.campaign_id}</span>
                          </div>
                        )}

                        {messageDetails.campaign_name && (
                          <div className="flex items-center justify-between">
                            <span className="text-sm text-gray-500 dark:text-gray-400">Campaign Name</span>
                            <span className="text-sm">{messageDetails.campaign_name}</span>
                          </div>
                        )}

                        {messageDetails.queue_item_id && (
                          <div className="flex items-center justify-between">
                            <span className="text-sm text-gray-500 dark:text-gray-400">Queue Item ID</span>
                            <span className="font-mono text-sm">{messageDetails.queue_item_id}</span>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Status and progress */}
                  <div>
                    <h4 className="text-sm font-medium text-gray-900 dark:text-white mb-3 flex items-center">
                      <Activity className="h-4 w-4 mr-1" />
                      Delivery Progress
                    </h4>
                    <MessageStatusProgress
                      status={messageDetails.status}
                      attempts={messageDetails.attempts}
                      maxAttempts={messageDetails.max_attempts}
                    />
                  </div>

                  {/* Timestamps */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="bg-gray-50 dark:bg-gray-900 rounded-lg p-4">
                      <div className="flex items-center text-sm text-gray-500 dark:text-gray-400 mb-1">
                        <Calendar className="h-4 w-4 mr-1" />
                        Created
                      </div>
                      <div className="text-sm font-medium">{formatDate(messageDetails.created_at)}</div>
                    </div>

                    {messageDetails.scheduled_at && (
                      <div className="bg-gray-50 dark:bg-gray-900 rounded-lg p-4">
                        <div className="flex items-center text-sm text-gray-500 dark:text-gray-400 mb-1">
                          <Calendar className="h-4 w-4 mr-1" />
                          Scheduled
                        </div>
                        <div className="text-sm font-medium">{formatDate(messageDetails.scheduled_at)}</div>
                      </div>
                    )}

                    {messageDetails.processed_at && (
                      <div className="bg-gray-50 dark:bg-gray-900 rounded-lg p-4">
                        <div className="flex items-center text-sm text-gray-500 dark:text-gray-400 mb-1">
                          <Calendar className="h-4 w-4 mr-1" />
                          Processed
                        </div>
                        <div className="text-sm font-medium">{formatDate(messageDetails.processed_at)}</div>
                      </div>
                    )}

                    {messageDetails.delivery_timestamp && (
                      <div className="bg-gray-50 dark:bg-gray-900 rounded-lg p-4">
                        <div className="flex items-center text-sm text-gray-500 dark:text-gray-400 mb-1">
                          <Calendar className="h-4 w-4 mr-1" />
                          Delivered
                        </div>
                        <div className="text-sm font-medium">{formatDate(messageDetails.delivery_timestamp)}</div>
                      </div>
                    )}
                  </div>

                  {/* Cost and external ID */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {messageDetails.cost && (
                      <div className="bg-gray-50 dark:bg-gray-900 rounded-lg p-4">
                        <div className="flex items-center text-sm text-gray-500 dark:text-gray-400 mb-1">
                          <DollarSign className="h-4 w-4 mr-1" />
                          Total Cost
                        </div>
                        <div className="text-lg font-semibold text-green-600 dark:text-green-400">
                          {formatCurrency(messageDetails.cost)}
                        </div>
                      </div>
                    )}

                    {messageDetails.external_message_id && (
                      <div className="bg-gray-50 dark:bg-gray-900 rounded-lg p-4">
                        <div className="flex items-center text-sm text-gray-500 dark:text-gray-400 mb-1">
                          <ExternalLink className="h-4 w-4 mr-1" />
                          External Message ID
                        </div>
                        <div className="flex items-center space-x-2">
                          <span className="font-mono text-sm break-all">{messageDetails.external_message_id}</span>
                          <button
                            onClick={() => copyToClipboard(messageDetails.external_message_id!, 'External message ID')}
                            className="p-1 hover:bg-gray-100 dark:hover:bg-gray-700 rounded"
                          >
                            <Copy className="h-3 w-3" />
                          </button>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Error message */}
                  {messageDetails.error_message && (
                    <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-4">
                      <div className="flex items-start space-x-2">
                        <AlertTriangle className="h-5 w-5 text-red-500 mt-0.5 flex-shrink-0" />
                        <div className="min-w-0">
                          <h4 className="text-sm font-medium text-red-800 dark:text-red-300 mb-1">
                            Error Message
                          </h4>
                          <p className="text-sm text-red-700 dark:text-red-400">
                            {messageDetails.error_message}
                          </p>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {activeTab === 'timeline' && timelineData && (
                <MessageTimeline
                  messageId={messageId}
                  timelineData={timelineData}
                  showProviderDetails={true}
                />
              )}

              {activeTab === 'technical' && (
                <div className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* Technical metadata */}
                    <div>
                      <h4 className="text-sm font-medium text-gray-900 dark:text-white mb-3">
                        Technical Metadata
                      </h4>
                      <div className="bg-gray-50 dark:bg-gray-900 rounded-lg p-4 space-y-2 text-sm">
                        <div className="flex justify-between">
                          <span className="text-gray-500 dark:text-gray-400">Message ID</span>
                          <span className="font-mono">{messageDetails.id}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-500 dark:text-gray-400">Status</span>
                          <span className="font-mono">{messageDetails.status}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-500 dark:text-gray-400">Final Status</span>
                          <span className="font-mono">{messageDetails.final_status || 'N/A'}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-500 dark:text-gray-400">Priority</span>
                          <span className="font-mono">{messageDetails.priority}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-500 dark:text-gray-400">Attempts</span>
                          <span className="font-mono">{messageDetails.attempts}/{messageDetails.max_attempts}</span>
                        </div>
                      </div>
                    </div>

                    {/* Provider response */}
                    {messageDetails.provider_response && (
                      <div>
                        <h4 className="text-sm font-medium text-gray-900 dark:text-white mb-3">
                          Provider Response
                        </h4>
                        <div className="bg-gray-50 dark:bg-gray-900 rounded-lg p-4">
                          <pre className="text-xs text-gray-700 dark:text-gray-300 whitespace-pre-wrap overflow-x-auto">
                            {JSON.stringify(messageDetails.provider_response, null, 2)}
                          </pre>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Raw message data */}
                  <div>
                    <h4 className="text-sm font-medium text-gray-900 dark:text-white mb-3">
                      Raw Message Data
                    </h4>
                    <div className="bg-gray-50 dark:bg-gray-900 rounded-lg p-4 relative">
                      <button
                        onClick={() => copyToClipboard(JSON.stringify(messageDetails, null, 2), 'Raw message data')}
                        className="absolute top-2 right-2 p-2 hover:bg-gray-200 dark:hover:bg-gray-700 rounded"
                        title="Copy raw data"
                      >
                        <Copy className="h-4 w-4" />
                      </button>
                      <pre className="text-xs text-gray-700 dark:text-gray-300 whitespace-pre-wrap overflow-x-auto pr-12">
                        {JSON.stringify(messageDetails, null, 2)}
                      </pre>
                    </div>
                  </div>
                </div>
              )}
            </>
          )}

          {/* Error state */}
          {!isLoading && !messageDetails && (
            <div className="text-center py-12">
              <AlertTriangle className="h-12 w-12 text-red-500 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
                Unable to load message details
              </h3>
              <p className="text-gray-500 dark:text-gray-400 mb-4">
                The message details could not be retrieved.
              </p>
              {onRefresh && (
                <button
                  onClick={onRefresh}
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                >
                  Try Again
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default MessageDetailModal;