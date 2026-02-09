import React, { useState } from 'react';
import { format, formatDistanceToNow } from 'date-fns';
import { 
  Clock, 
  ChevronDown, 
  ChevronRight, 
  Activity, 
  DollarSign, 
  AlertCircle,
  CheckCircle,
  XCircle,
  Info,
  Eye,
  ExternalLink
} from 'lucide-react';
import { MessageStatusBadge, getStatusIcon } from '../common/MessageStatusIndicators';

export interface TimelineEvent {
  id: number;
  timestamp: string;
  status: string;
  provider_status?: string;
  attempt_number: number;
  error_code?: string;
  error_message?: string;
  external_message_id?: string;
  cost?: number;
  processing_duration?: number;
  provider_response?: any;
}

export interface MessageTimelineData {
  message_id: number;
  events: TimelineEvent[];
}

interface MessageTimelineProps {
  messageId: number;
  timelineData: MessageTimelineData;
  showProviderDetails?: boolean;
  className?: string;
}

interface TimelineEventItemProps {
  event: TimelineEvent;
  isFirst: boolean;
  isLast: boolean;
  showProviderDetails: boolean;
}

const TimelineEventItem: React.FC<TimelineEventItemProps> = ({
  event,
  isFirst,
  isLast,
  showProviderDetails
}) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const StatusIcon = getStatusIcon(event.status);

  const formatCurrency = (amount?: number) => {
    if (!amount) return null;
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 4
    }).format(amount);
  };

  const formatDuration = (ms?: number) => {
    if (!ms) return null;
    if (ms < 1000) return `${ms}ms`;
    return `${(ms / 1000).toFixed(2)}s`;
  };

  const hasProviderDetails = event.provider_response || event.provider_status;
  const hasErrorDetails = event.error_code || event.error_message;

  return (
    <div className="relative">
      {/* Timeline line */}
      {!isLast && (
        <div className="absolute left-6 top-12 w-0.5 h-full bg-gray-200 dark:bg-gray-700" />
      )}

      <div className="flex items-start space-x-4">
        {/* Timeline marker */}
        <div className={`
          flex-shrink-0 w-12 h-12 rounded-full border-2 flex items-center justify-center
          ${isFirst ? 'bg-blue-50 border-blue-200 dark:bg-blue-900/20 dark:border-blue-800' : 
            event.status === 'failed' || event.status === 'bounced' ? 'bg-red-50 border-red-200 dark:bg-red-900/20 dark:border-red-800' :
            event.status === 'delivered' || event.status === 'sent' ? 'bg-green-50 border-green-200 dark:bg-green-900/20 dark:border-green-800' :
            'bg-gray-50 border-gray-200 dark:bg-gray-900/20 dark:border-gray-800'}
        `}>
          <StatusIcon className={`h-5 w-5 ${
            isFirst ? 'text-blue-600 dark:text-blue-400' :
            event.status === 'failed' || event.status === 'bounced' ? 'text-red-600 dark:text-red-400' :
            event.status === 'delivered' || event.status === 'sent' ? 'text-green-600 dark:text-green-400' :
            'text-gray-600 dark:text-gray-400'
          }`} />
        </div>

        {/* Event content */}
        <div className="flex-1 min-w-0">
          <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-4 shadow-sm">
            {/* Header */}
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center space-x-3">
                <MessageStatusBadge status={event.status} size="sm" />
                {event.provider_status && (
                  <span className="text-xs px-2 py-1 bg-gray-100 dark:bg-gray-700 rounded text-gray-600 dark:text-gray-400">
                    Provider: {event.provider_status}
                  </span>
                )}
                <span className="text-xs text-gray-500 dark:text-gray-400">
                  Attempt #{event.attempt_number}
                </span>
              </div>

              {(hasProviderDetails || hasErrorDetails) && (
                <button
                  onClick={() => setIsExpanded(!isExpanded)}
                  className="flex items-center text-sm text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300"
                >
                  {isExpanded ? <ChevronDown className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
                  Details
                </button>
              )}
            </div>

            {/* Timestamp */}
            <div className="text-sm text-gray-600 dark:text-gray-400 mb-2">
              <Clock className="inline h-4 w-4 mr-1" />
              {format(new Date(event.timestamp), 'MMM dd, yyyy HH:mm:ss')}
              <span className="ml-2 text-xs">
                ({formatDistanceToNow(new Date(event.timestamp), { addSuffix: true })})
              </span>
            </div>

            {/* Quick info */}
            <div className="flex items-center space-x-4 text-sm">
              {event.processing_duration && (
                <div className="flex items-center text-gray-600 dark:text-gray-400">
                  <Activity className="h-4 w-4 mr-1" />
                  {formatDuration(event.processing_duration)}
                </div>
              )}

              {event.cost && (
                <div className="flex items-center text-green-600 dark:text-green-400">
                  <DollarSign className="h-4 w-4 mr-1" />
                  {formatCurrency(event.cost)}
                </div>
              )}

              {event.external_message_id && (
                <div className="flex items-center text-blue-600 dark:text-blue-400">
                  <ExternalLink className="h-4 w-4 mr-1" />
                  <span className="font-mono text-xs truncate max-w-32" title={event.external_message_id}>
                    {event.external_message_id}
                  </span>
                </div>
              )}
            </div>

            {/* Error summary (always visible if exists) */}
            {hasErrorDetails && (
              <div className="mt-3 p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded">
                <div className="flex items-start space-x-2">
                  <AlertCircle className="h-4 w-4 text-red-500 mt-0.5 flex-shrink-0" />
                  <div className="min-w-0">
                    {event.error_code && (
                      <div className="text-sm font-medium text-red-800 dark:text-red-300">
                        Error Code: {event.error_code}
                      </div>
                    )}
                    {event.error_message && (
                      <div className="text-sm text-red-700 dark:text-red-400 mt-1">
                        {event.error_message}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* Expanded details */}
            {isExpanded && (
              <div className="mt-4 space-y-3">
                {showProviderDetails && event.provider_response && (
                  <div>
                    <h5 className="text-sm font-medium text-gray-900 dark:text-white mb-2 flex items-center">
                      <Eye className="h-4 w-4 mr-1" />
                      Provider Response
                    </h5>
                    <div className="bg-gray-50 dark:bg-gray-900 rounded p-3 border">
                      <pre className="text-xs text-gray-700 dark:text-gray-300 whitespace-pre-wrap overflow-x-auto">
                        {JSON.stringify(event.provider_response, null, 2)}
                      </pre>
                    </div>
                  </div>
                )}

                {/* Technical details */}
                <div>
                  <h5 className="text-sm font-medium text-gray-900 dark:text-white mb-2 flex items-center">
                    <Info className="h-4 w-4 mr-1" />
                    Technical Details
                  </h5>
                  <div className="grid grid-cols-2 gap-3 text-xs">
                    <div className="space-y-1">
                      <div className="text-gray-500 dark:text-gray-400">Event ID</div>
                      <div className="font-mono">{event.id}</div>
                    </div>
                    {event.external_message_id && (
                      <div className="space-y-1">
                        <div className="text-gray-500 dark:text-gray-400">External ID</div>
                        <div className="font-mono break-all">{event.external_message_id}</div>
                      </div>
                    )}
                    <div className="space-y-1">
                      <div className="text-gray-500 dark:text-gray-400">Timestamp</div>
                      <div className="font-mono">{new Date(event.timestamp).toISOString()}</div>
                    </div>
                    {event.processing_duration && (
                      <div className="space-y-1">
                        <div className="text-gray-500 dark:text-gray-400">Processing Time</div>
                        <div className="font-mono">{formatDuration(event.processing_duration)}</div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

const MessageTimeline: React.FC<MessageTimelineProps> = ({
  messageId,
  timelineData,
  showProviderDetails = false,
  className = ''
}) => {
  const [showProviderDetailsToggle, setShowProviderDetailsToggle] = useState(showProviderDetails);

  if (!timelineData.events || timelineData.events.length === 0) {
    return (
      <div className={`bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-8 text-center ${className}`}>
        <Clock className="h-12 w-12 text-gray-400 mx-auto mb-4" />
        <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">No Timeline Data</h3>
        <p className="text-gray-500 dark:text-gray-400">
          No events have been recorded for this message yet.
        </p>
      </div>
    );
  }

  // Sort events by timestamp (newest first for timeline display)
  const sortedEvents = [...timelineData.events].sort((a, b) => 
    new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
  );

  const latestEvent = sortedEvents[0];
  const totalCost = timelineData.events.reduce((sum, event) => sum + (event.cost || 0), 0);
  const totalDuration = timelineData.events.reduce((sum, event) => sum + (event.processing_duration || 0), 0);

  return (
    <div className={`space-y-6 ${className}`}>
      {/* Timeline header */}
      <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
            Message Timeline
          </h3>
          <div className="flex items-center space-x-3">
            <label className="flex items-center space-x-2 text-sm">
              <input
                type="checkbox"
                checked={showProviderDetailsToggle}
                onChange={(e) => setShowProviderDetailsToggle(e.target.checked)}
                className="rounded border-gray-300 dark:border-gray-600"
              />
              <span className="text-gray-600 dark:text-gray-400">Show provider details</span>
            </label>
          </div>
        </div>

        {/* Summary stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-4">
          <div className="bg-gray-50 dark:bg-gray-900 rounded-lg p-3">
            <div className="text-sm text-gray-500 dark:text-gray-400">Current Status</div>
            <MessageStatusBadge status={latestEvent.status} size="sm" className="mt-1" />
          </div>
          
          <div className="bg-gray-50 dark:bg-gray-900 rounded-lg p-3">
            <div className="text-sm text-gray-500 dark:text-gray-400">Total Events</div>
            <div className="text-lg font-semibold text-gray-900 dark:text-white">
              {timelineData.events.length}
            </div>
          </div>

          {totalCost > 0 && (
            <div className="bg-gray-50 dark:bg-gray-900 rounded-lg p-3">
              <div className="text-sm text-gray-500 dark:text-gray-400">Total Cost</div>
              <div className="text-lg font-semibold text-green-600 dark:text-green-400">
                ${totalCost.toFixed(4)}
              </div>
            </div>
          )}

          {totalDuration > 0 && (
            <div className="bg-gray-50 dark:bg-gray-900 rounded-lg p-3">
              <div className="text-sm text-gray-500 dark:text-gray-400">Total Processing</div>
              <div className="text-lg font-semibold text-gray-900 dark:text-white">
                {totalDuration < 1000 ? `${totalDuration}ms` : `${(totalDuration / 1000).toFixed(2)}s`}
              </div>
            </div>
          )}
        </div>

        <div className="text-sm text-gray-500 dark:text-gray-400">
          Message ID: <span className="font-mono">{messageId}</span>
        </div>
      </div>

      {/* Timeline events */}
      <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-6">
        <div className="space-y-6">
          {sortedEvents.map((event, index) => (
            <TimelineEventItem
              key={event.id}
              event={event}
              isFirst={index === 0}
              isLast={index === sortedEvents.length - 1}
              showProviderDetails={showProviderDetailsToggle}
            />
          ))}
        </div>
      </div>
    </div>
  );
};

export default MessageTimeline;