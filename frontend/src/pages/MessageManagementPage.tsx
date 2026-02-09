import React, { useState } from 'react';
import { useQueryClient } from 'react-query';
import { Activity, FileText, BarChart3 } from 'lucide-react';
import QueueDashboard from '../components/dashboard/QueueDashboard';
import MessageLogsDashboard from '../components/messages/MessageLogsDashboard';
import MessageAnalytics from '../components/analytics/MessageAnalytics';
import { WebSocketStatusIndicator } from '../components/WebSocketStatusIndicator';
import { 
  useMessageWebSocket, 
  MessageStatusUpdate, 
  QueueStatsUpdate 
} from '../hooks/useMessageWebSocket';

const MessageManagementPage: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'queue' | 'logs' | 'analytics'>('queue');
  const queryClient = useQueryClient();

  // WebSocket integration for real-time updates
  // Temporarily disabled to avoid console errors if WebSocket server is not running
  const { connectionStatus } = useMessageWebSocket({
    onMessageStatusUpdate: (update: MessageStatusUpdate) => {
      // Invalidate relevant queries to refresh data
      queryClient.invalidateQueries(['queue']);
      queryClient.invalidateQueries(['message-logs']);
      queryClient.invalidateQueries(['messages']);
    },
    onQueueStatsUpdate: (stats: QueueStatsUpdate) => {
      // Update queue statistics
      queryClient.setQueryData(['queue-stats'], stats);
      queryClient.invalidateQueries(['queue']);
    },
    showNotifications: false, // Disabled to avoid spam
    autoReconnect: false // Disabled to avoid reconnection attempts
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
            Message Management
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            Manage your SMS queue, view message logs, and analyze performance
          </p>
        </div>
        
        {/* WebSocket Status */}
        <div className="flex items-center space-x-4">
          <WebSocketStatusIndicator status={connectionStatus} />
        </div>
      </div>

      {/* Tab Navigation */}
      <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700">
        <div className="border-b border-gray-200 dark:border-gray-700">
          <nav className="flex space-x-8 px-6" aria-label="Tabs">
            <button
              onClick={() => setActiveTab('queue')}
              className={`py-4 px-1 border-b-2 font-medium text-sm ${
                activeTab === 'queue'
                  ? 'border-blue-500 text-blue-600 dark:text-blue-400'
                  : 'border-transparent text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300 hover:border-gray-300'
              }`}
            >
              <div className="flex items-center space-x-2">
                <Activity className="h-5 w-5" />
                <span>Queue Dashboard</span>
              </div>
            </button>
            
            <button
              onClick={() => setActiveTab('logs')}
              className={`py-4 px-1 border-b-2 font-medium text-sm ${
                activeTab === 'logs'
                  ? 'border-blue-500 text-blue-600 dark:text-blue-400'
                  : 'border-transparent text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300 hover:border-gray-300'
              }`}
            >
              <div className="flex items-center space-x-2">
                <FileText className="h-5 w-5" />
                <span>Message Logs</span>
              </div>
            </button>
            
            <button
              onClick={() => setActiveTab('analytics')}
              className={`py-4 px-1 border-b-2 font-medium text-sm ${
                activeTab === 'analytics'
                  ? 'border-blue-500 text-blue-600 dark:text-blue-400'
                  : 'border-transparent text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300 hover:border-gray-300'
              }`}
            >
              <div className="flex items-center space-x-2">
                <BarChart3 className="h-5 w-5" />
                <span>Analytics</span>
              </div>
            </button>
          </nav>
        </div>

        {/* Tab Content */}
        <div className="p-6">
          {activeTab === 'queue' && (
            <QueueDashboard />
          )}
          
          {activeTab === 'logs' && (
            <MessageLogsDashboard />
          )}
          
          {activeTab === 'analytics' && (
            <MessageAnalytics />
          )}
        </div>
      </div>
    </div>
  );
};

export default MessageManagementPage;