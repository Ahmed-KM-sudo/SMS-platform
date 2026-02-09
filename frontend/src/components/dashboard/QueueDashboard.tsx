import React, { useState, useEffect } from 'react';
import { 
  Clock, 
  AlertCircle,
  AlertTriangle,
  CheckCircle, 
  XCircle, 
  RotateCcw, 
  Trash2, 
  Filter,
  RefreshCw,
  Activity,
  TrendingUp,
  Users,
  MessageSquare,
  Eye,
  Download,
  Search,
  Calendar,
  MoreVertical
} from 'lucide-react';
import { 
  useQueueStats, 
  useQueueItems, 
  useCancelQueueItem, 
  useRetryQueueItem 
} from '../../hooks/useQueue';
import { QueueItem } from '../../services/queueApi';
import { MessageStatusBadge, PriorityBadge, MessageStatusProgress } from '../common/MessageStatusIndicators';
import MessageDetailModal, { MessageDetails } from '../messages/MessageDetailModal';
import toast from 'react-hot-toast';
import { useTranslation } from '../../hooks/useTranslation';

const QueueDashboard: React.FC = () => {
  const { t } = useTranslation();
  const [statusFilter, setStatusFilter] = useState<string>('');
  const [campaignFilter, setCampaignFilter] = useState<string>('');
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedItems, setSelectedItems] = useState<number[]>([]);
  const [selectedMessage, setSelectedMessage] = useState<MessageDetails | null>(null);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
  const itemsPerPage = 20;
  const AUTO_REFRESH_INTERVAL = 15; // seconds
  const [refreshCountdown, setRefreshCountdown] = useState<number>(AUTO_REFRESH_INTERVAL);

  // Hooks
  const { data: stats, isLoading: statsLoading, error: statsError, refetch: refetchStats } = useQueueStats();
  const { 
    data: queueItems, 
    isLoading: itemsLoading,
    error: itemsError,
    refetch: refetchItems 
  } = useQueueItems({
    status_filter: statusFilter || undefined,
    campaign_id: campaignFilter ? parseInt(campaignFilter) : undefined,
    limit: itemsPerPage,
    offset: (currentPage - 1) * itemsPerPage,
  });

  const cancelMutation = useCancelQueueItem();
  const retryMutation = useRetryQueueItem();

  // Handle item selection
  const toggleSelectItem = (itemId: number) => {
    setSelectedItems(prev => 
      prev.includes(itemId) 
        ? prev.filter(id => id !== itemId)
        : [...prev, itemId]
    );
  };

  const selectAllItems = () => {
    if (!queueItems) return;
    const allIds = queueItems.map(item => item.id);
    setSelectedItems(selectedItems.length === allIds.length ? [] : allIds);
  };

  // Convert QueueItem to MessageDetails for modal
  const convertQueueItemToMessage = (item: QueueItem): MessageDetails => ({
    id: item.id,
    content: item.message_content,
    phone: item.contact_phone,
    status: item.status,
    priority: item.priority,
    attempts: item.attempts,
    max_attempts: item.max_attempts,
    created_at: item.created_at,
    scheduled_at: item.scheduled_at,
    processed_at: item.processed_at,
    external_message_id: item.external_message_id,
    error_message: item.error_message,
    contact_id: item.contact_id,
    campaign_id: item.campaign_id,
    queue_item_id: item.id
  });

  const handleViewDetails = (item: QueueItem) => {
    console.log('View details clicked for item:', item.id);
    const messageDetails = convertQueueItemToMessage(item);
    console.log('Converted message details:', messageDetails);
    setSelectedMessage(messageDetails);
    setIsDetailModalOpen(true);
  };



  // Handle actions
  const handleCancel = async (itemId: number) => {
    console.log('Cancel clicked for item:', itemId);
    if (window.confirm(t('confirmCancel'))) {
      try {
        console.log('Calling cancelMutation for item:', itemId);
        await cancelMutation.mutateAsync(itemId);
        console.log('Cancel successful');
        setSelectedItems(prev => prev.filter(id => id !== itemId));
        refetchItems();
        refetchStats();
      } catch (error) {
        console.error('Failed to cancel message:', error);
      }
    }
  };

  const handleRetry = async (itemId: number) => {
    console.log('Retry clicked for item:', itemId);
    if (window.confirm(t('confirmRetry'))) {
      try {
        console.log('Calling retryMutation for item:', itemId);
        await retryMutation.mutateAsync(itemId);
        console.log('Retry successful');
        setSelectedItems(prev => prev.filter(id => id !== itemId));
        refetchItems();
        refetchStats();
      } catch (error) {
        console.error('Failed to retry message:', error);
      }
    }
  };

  const handleBulkCancel = async () => {
    if (selectedItems.length === 0) {
      toast.error(t('noItemsSelected'));
      return;
    }
    
    if (window.confirm(t('confirmBulkCancel').replace('{count}', selectedItems.length.toString()))) {
      try {
        await Promise.all(selectedItems.map(itemId => cancelMutation.mutateAsync(itemId)));
        setSelectedItems([]);
        refetchItems();
        refetchStats();
      } catch (error) {
        console.error('Failed to cancel messages:', error);
      }
    }
  };

  const handleBulkRetry = async () => {
    if (selectedItems.length === 0) {
      toast.error(t('noItemsSelected'));
      return;
    }
    
    const retryableItems = queueItems?.filter(item => 
      selectedItems.includes(item.id) && item.status === 'failed'
    ) || [];

    if (retryableItems.length === 0) {
      toast.error(t('noFailedSelected'));
      return;
    }

    if (window.confirm(t('confirmBulkRetry').replace('{count}', retryableItems.length.toString()))) {
      try {
        await Promise.all(retryableItems.map(item => retryMutation.mutateAsync(item.id)));
        setSelectedItems([]);
        refetchItems();
        refetchStats();
      } catch (error) {
        console.error('Failed to retry messages:', error);
      }
    }
  };

  const handleRefresh = () => {
    console.log('Refreshing queue data...');
    refetchStats();
    refetchItems();
    toast.success(t('queueRefreshed'));
  };

  // Auto-refresh countdown timer
  useEffect(() => {
    const interval = setInterval(() => {
      setRefreshCountdown(prev => {
        if (prev <= 1) {
          handleRefresh();
          return AUTO_REFRESH_INTERVAL;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  const getStatusLabel = (status: string) => {
    // Provide a short label for compact status pill
    switch (status) {
      case 'pending': return t('pending');
      case 'processing': return t('processing');
      case 'sent': return t('sent');
      case 'delivered': return t('delivered');
      case 'failed': return t('failed');
      case 'cancelled': return t('cancelled');
      default: return status;
    }
  };

  const getStatusPillColor = (status: string) => {
    // Color-coded status pills for quick visual scanning
    switch (status) {
      case 'sent':
      case 'delivered':
        return 'bg-green-100 dark:bg-green-900/30 text-green-800 dark:text-green-300';
      case 'processing':
        return 'bg-yellow-100 dark:bg-yellow-900/30 text-yellow-800 dark:text-yellow-300';
      case 'failed':
        return 'bg-red-100 dark:bg-red-900/30 text-red-800 dark:text-red-300';
      case 'cancelled':
        return 'bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400';
      case 'pending':
      default:
        return 'bg-blue-100 dark:bg-blue-900/30 text-blue-800 dark:text-blue-300';
    }
  };

  // Export queue data to CSV
  const handleExport = () => {
    if (!queueItems || queueItems.length === 0) {
      toast.error(t('noDataToExport'));
      return;
    }

    console.log('Exporting queue data...');
    
    const csvHeaders = [
      'ID',
      'Phone',
      'Message Content',
      'Status',
      'Priority',
      'Attempts',
      'Max Attempts',
      'Created At',
      'Scheduled At',
      'Processed At',
      'Error Message',
      'External Message ID'
    ];

    const csvData = queueItems.map(item => [
      item.id,
      item.contact_phone,
      `"${item.message_content.replace(/"/g, '""')}"`, // Escape quotes
      item.status,
      item.priority,
      item.attempts,
      item.max_attempts,
      item.created_at,
      item.scheduled_at || '',
      item.processed_at || '',
      item.error_message ? `"${item.error_message.replace(/"/g, '""')}"` : '',
      item.external_message_id || ''
    ]);

    const csvContent = [
      csvHeaders.join(','),
      ...csvData.map(row => row.join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    
    link.setAttribute('href', url);
    link.setAttribute('download', `queue_export_${new Date().toISOString().split('T')[0]}.csv`);
    link.style.visibility = 'hidden';
    
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    
    toast.success('Queue data exported successfully');
  };

  // Copy to clipboard function
  const copyToClipboard = async (text: string, label: string) => {
    try {
      await navigator.clipboard.writeText(text);
      toast.success(`${label} ${t('copied')}`);
    } catch (err) {
      console.error('Failed to copy:', err);
      toast.error('Failed to copy to clipboard');
    }
  };

  // Clear all filters
  const handleClearFilters = () => {
    console.log('Clearing all filters...');
    setSearchTerm('');
    setStatusFilter('');
    setCampaignFilter('');
    setCurrentPage(1);
    toast.success('Filters cleared');
  };

  // Format date
  const formatDate = (dateString?: string) => {
    if (!dateString) return 'N/A';
    const date = new Date(dateString);
    return date.toLocaleDateString() + ' ' + date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
            {t('queueManagement')}
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            {t('queueOverview')}
          </p>
        </div>
        <div className="flex items-center space-x-3">
          <button
            onClick={handleExport}
            disabled={!queueItems || queueItems.length === 0}
            className="flex items-center px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed"
            title={t('exportQueue')}
          >
            <Download className="h-4 w-4 mr-2" />
            {t('exportQueue')}
          </button>
          <button
            onClick={handleRefresh}
            disabled={statsLoading || itemsLoading}
            className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50"
            title={t('refreshQueue')}
          >
            <RefreshCw className={`h-4 w-4 mr-2 ${(statsLoading || itemsLoading) ? 'animate-spin' : ''}`} />
            {t('refreshQueue')}
          </button>
        </div>
      </div>

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6 border border-gray-200 dark:border-gray-700">
          <div className="flex items-center">
            <Clock className="h-8 w-8 text-yellow-500" />
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600 dark:text-gray-400">{t('pending')}</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">
                {statsLoading ? (
                  <span className="inline-block h-8 w-16 bg-gray-200 dark:bg-gray-700 rounded animate-pulse"></span>
                ) : (
                  stats?.total_pending || 0
                )}
              </p>
            </div>
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6 border border-gray-200 dark:border-gray-700">
          <div className="flex items-center">
            <Activity className="h-8 w-8 text-blue-500" />
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600 dark:text-gray-400">{t('processing')}</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">
                {statsLoading ? (
                  <span className="inline-block h-8 w-16 bg-gray-200 dark:bg-gray-700 rounded animate-pulse"></span>
                ) : (
                  stats?.total_processing || 0
                )}
              </p>
            </div>
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6 border border-gray-200 dark:border-gray-700">
          <div className="flex items-center">
            <CheckCircle className="h-8 w-8 text-green-500" />
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600 dark:text-gray-400">{t('sent')}</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">
                {statsLoading ? (
                  <span className="inline-block h-8 w-16 bg-gray-200 dark:bg-gray-700 rounded animate-pulse"></span>
                ) : (
                  stats?.total_sent || 0
                )}
              </p>
            </div>
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6 border border-gray-200 dark:border-gray-700">
          <div className="flex items-center">
            <XCircle className="h-8 w-8 text-red-500" />
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600 dark:text-gray-400">{t('failed')}</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">
                {statsLoading ? (
                  <span className="inline-block h-8 w-16 bg-gray-200 dark:bg-gray-700 rounded animate-pulse"></span>
                ) : (
                  stats?.total_failed || 0
                )}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Performance Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6 border border-gray-200 dark:border-gray-700">
          <div className="flex items-center">
            <TrendingUp className="h-6 w-6 text-green-500" />
            <div className="ml-3">
              <p className="text-sm font-medium text-gray-600 dark:text-gray-400">{t('successRate')}</p>
              <p className="text-xl font-bold text-gray-900 dark:text-white">
                {statsLoading ? (
                  <span className="inline-block h-7 w-14 bg-gray-200 dark:bg-gray-700 rounded animate-pulse"></span>
                ) : (
                  `${(stats?.success_rate || 0).toFixed(1)}%`
                )}
              </p>
            </div>
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6 border border-gray-200 dark:border-gray-700">
          <div className="flex items-center">
            <RotateCcw className="h-6 w-6 text-yellow-500" />
            <div className="ml-3">
              <p className="text-sm font-medium text-gray-600 dark:text-gray-400">{t('retryingMessages')}</p>
              <p className="text-xl font-bold text-gray-900 dark:text-white">
                {statsLoading ? (
                  <span className="inline-block h-7 w-14 bg-gray-200 dark:bg-gray-700 rounded animate-pulse"></span>
                ) : (
                  `${(stats?.retry_rate || 0).toFixed(1)}%`
                )}
              </p>
            </div>
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6 border border-gray-200 dark:border-gray-700">
          <div className="flex items-center">
            <Clock className="h-6 w-6 text-blue-500" />
            <div className="ml-3">
              <p className="text-sm font-medium text-gray-600 dark:text-gray-400">{t('inProgress')}</p>
              <p className="text-xl font-bold text-gray-900 dark:text-white">
                {statsLoading ? (
                  <span className="inline-block h-7 w-14 bg-gray-200 dark:bg-gray-700 rounded animate-pulse"></span>
                ) : (
                  `${(stats?.average_processing_time || 0).toFixed(1)}s`
                )}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Enhanced Filters and Search */}
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6 border border-gray-200 dark:border-gray-700">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center space-x-2">
            <Filter className="h-5 w-5 text-gray-500" />
            <h3 className="text-lg font-medium text-gray-900 dark:text-white">{t('filterByStatus')}</h3>
          </div>
          
          <div className="flex items-center space-x-3">
            {(searchTerm || statusFilter || campaignFilter) && (
              <button
                onClick={handleClearFilters}
                className="px-3 py-1 text-sm text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white border border-gray-300 dark:border-gray-600 rounded hover:bg-gray-50 dark:hover:bg-gray-700"
              >
                {t('adjustFilters')}
              </button>
            )}
            
            {selectedItems.length > 0 && (
              <>
                <span className="text-sm text-gray-600 dark:text-gray-400">
                  {selectedItems.length} {t('selectAll').toLowerCase()}
                </span>
                <button
                  onClick={handleBulkCancel}
                  disabled={cancelMutation.isLoading}
                  className="px-3 py-1 bg-red-600 text-white rounded text-sm hover:bg-red-700 disabled:opacity-50"
                >
                  {t('bulkCancel')}
                </button>
                <button
                  onClick={handleBulkRetry}
                  disabled={retryMutation.isLoading}
                  className="px-3 py-1 bg-blue-600 text-white rounded text-sm hover:bg-blue-700 disabled:opacity-50"
                >
                  {t('bulkRetry')}
                </button>
              </>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {/* Search */}
          <div className="md:col-span-2">
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              {t('search')}
            </label>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
              <input
                type="text"
                placeholder={t('searchPlaceholder')}
                value={searchTerm}
                onChange={(e) => {
                  setSearchTerm(e.target.value);
                  setCurrentPage(1);
                }}
                className="w-full pl-10 pr-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
          </div>

          {/* Status Filter */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              {t('status')}
            </label>
            <select
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value);
                setCurrentPage(1);
              }}
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="">{t('allStatuses')}</option>
              <option value="pending">{t('pending')}</option>
              <option value="processing">{t('processing')}</option>
              <option value="sent">{t('sent')}</option>
              <option value="delivered">{t('delivered')}</option>
              <option value="failed">{t('failed')}</option>
              <option value="cancelled">{t('cancelled')}</option>
            </select>
          </div>

          {/* Campaign Filter */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Campaign ID
            </label>
            <input
              type="number"
              placeholder="Filter by campaign..."
              value={campaignFilter}
              onChange={(e) => {
                setCampaignFilter(e.target.value);
                setCurrentPage(1);
              }}
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
        </div>

          <div className="flex justify-between items-center mt-4">
          <button
            onClick={() => {
              setStatusFilter('');
              setCampaignFilter('');
              setSearchTerm('');
              setCurrentPage(1);
              setSelectedItems([]);
            }}
            className="px-4 py-2 text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white border border-gray-300 dark:border-gray-600 rounded-md hover:bg-gray-50 dark:hover:bg-gray-700"
          >
            {t('clearAllFilters')}
          </button>

          <div className="flex items-center space-x-2 text-sm text-gray-500 dark:text-gray-400">
            <Calendar className="h-4 w-4" />
            <span aria-live="polite">{t('autoRefresh')}: {refreshCountdown}s</span>
            <div className="w-2 h-2 rounded-full" aria-hidden>
              <div className={`w-2 h-2 rounded-full ${refreshCountdown > 5 ? 'bg-green-500 animate-pulse' : 'bg-yellow-400 animate-pulse'}`}></div>
            </div>
          </div>
        </div>
      </div>

      {/* Queue Items Table */}
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md border border-gray-200 dark:border-gray-700">
        <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-700">
          <h3 className="text-lg font-medium text-gray-900 dark:text-white">{t('queueItems')}</h3>
        </div>

        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
            <thead className="bg-gray-50 dark:bg-gray-900">
              <tr>
                <th className="px-6 py-3 text-left">
                  <input
                    type="checkbox"
                    checked={!!queueItems?.length && selectedItems.length === queueItems.length}
                    onChange={selectAllItems}
                    className="rounded border-gray-300 dark:border-gray-600"
                  />
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                  {t('message')}
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                  {t('contact')}
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                  {t('status')} & {t('inProgress')}
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                  {t('priority')}
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                  {t('timing')}
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                  {t('actions')}
                </th>
              </tr>
            </thead>
            <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
              {itemsError || statsError ? (
                // Error state - likely authentication issue
                <tr>
                  <td colSpan={7} className="px-6 py-12">
                    <div className="text-center">
                      <div className="mx-auto h-16 w-16 rounded-full bg-red-100 dark:bg-red-900/30 flex items-center justify-center mb-4">
                        <AlertTriangle className="h-8 w-8 text-red-600 dark:text-red-400" />
                      </div>
                      <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                        {(itemsError as any)?.response?.status === 401 || (statsError as any)?.response?.status === 401
                          ? 'Authentication Required'
                          : 'Error Loading Data'}
                      </h3>
                      <p className="text-gray-600 dark:text-gray-400 mb-4">
                        {(itemsError as any)?.response?.status === 401 || (statsError as any)?.response?.status === 401
                          ? 'Your session has expired. Please log in again to continue.'
                          : 'Failed to load queue data. Please try again.'}
                      </p>
                      <div className="flex items-center justify-center space-x-3">
                        <button
                          onClick={() => window.location.href = '/login'}
                          className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                        >
                          Go to Login
                        </button>
                        <button
                          onClick={() => {
                            refetchItems();
                            refetchStats();
                          }}
                          className="px-4 py-2 bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors"
                        >
                          Try Again
                        </button>
                      </div>
                    </div>
                  </td>
                </tr>
              ) : itemsLoading ? (
                // Skeleton loader rows for better loading UX
                <>
                  {[...Array(5)].map((_, index) => (
                    <tr key={`skeleton-${index}`} className="animate-pulse">
                      <td className="px-6 py-4">
                        <div className="h-4 w-4 bg-gray-200 dark:bg-gray-700 rounded"></div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="space-y-2">
                          <div className="flex items-center space-x-2">
                            <div className="h-4 w-12 bg-gray-200 dark:bg-gray-700 rounded"></div>
                            <div className="h-5 w-16 bg-gray-200 dark:bg-gray-700 rounded-full"></div>
                          </div>
                          <div className="h-3 w-48 bg-gray-200 dark:bg-gray-700 rounded"></div>
                          <div className="h-3 w-24 bg-gray-200 dark:bg-gray-700 rounded"></div>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="h-4 w-32 bg-gray-200 dark:bg-gray-700 rounded"></div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="space-y-2">
                          <div className="h-5 w-20 bg-gray-200 dark:bg-gray-700 rounded-full"></div>
                          <div className="h-2 w-32 bg-gray-200 dark:bg-gray-700 rounded"></div>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="h-5 w-16 bg-gray-200 dark:bg-gray-700 rounded-full"></div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="space-y-1">
                          <div className="h-3 w-28 bg-gray-200 dark:bg-gray-700 rounded"></div>
                          <div className="h-3 w-28 bg-gray-200 dark:bg-gray-700 rounded"></div>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center space-x-2">
                          <div className="h-6 w-6 bg-gray-200 dark:bg-gray-700 rounded"></div>
                          <div className="h-6 w-6 bg-gray-200 dark:bg-gray-700 rounded"></div>
                        </div>
                      </td>
                    </tr>
                  ))}
                </>
              ) : queueItems?.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-6 py-12 text-center">
                    <MessageSquare className="h-12 w-12 mx-auto text-gray-400" />
                    <p className="mt-2 text-gray-500 dark:text-gray-400">{t('noQueueItems')}</p>
                    {(statusFilter || campaignFilter || searchTerm) && (
                      <p className="text-sm text-gray-400 mt-1">{t('adjustFilters')}</p>
                    )}
                  </td>
                </tr>
              ) : (
                queueItems?.map((item: QueueItem) => (
                  <tr 
                    key={item.id} 
                    className={`hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors ${
                      selectedItems.includes(item.id) ? 'bg-blue-50 dark:bg-blue-900/20' : ''
                    }`}
                  >
                    <td className="px-6 py-4">
                      <input
                        type="checkbox"
                        checked={selectedItems.includes(item.id)}
                        onChange={() => toggleSelectItem(item.id)}
                        className="rounded border-gray-300 dark:border-gray-600"
                      />
                    </td>
                    
                    <td className="px-6 py-4">
                      <div className="space-y-2">
                        <div className="flex items-center space-x-2">
                          <span className="text-sm font-medium text-gray-900 dark:text-white">
                            #{item.id}
                          </span>
                          {/* Compact status pill next to id for fast scanning */}
                          <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${getStatusPillColor(item.status)}`}>
                            {getStatusLabel(item.status)}
                          </span>
                          {item.campaign_id && (
                            <span className="text-xs px-2 py-1 bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-300 rounded">
                              {t('campaign')} {item.campaign_id}
                            </span>
                          )}
                        </div>
                        <div className="text-sm text-gray-600 dark:text-gray-400 max-w-xs">
                          <div className="truncate" title={item.message_content}>
                            {item.message_content}
                          </div>
                          <div className="text-xs text-gray-400 mt-1">
                            {item.message_content.length} {t('chars')}
                          </div>
                        </div>
                      </div>
                    </td>
                    
                    <td className="px-6 py-4">
                      <div className="space-y-1">
                        <div className="flex items-center space-x-2">
                          <span className="font-mono text-sm text-gray-900 dark:text-white">
                            {item.contact_phone}
                          </span>
                        </div>
                        <div className="text-xs text-gray-500 dark:text-gray-400">
                          {t('contactId')}: {item.contact_id}
                        </div>
                      </div>
                    </td>
                    
                    <td className="px-6 py-4">
                      <div className="space-y-2">
                        <MessageStatusBadge status={item.status} size="sm" />
                        <MessageStatusProgress
                          status={item.status}
                          attempts={item.attempts}
                          maxAttempts={item.max_attempts}
                          className="max-w-32"
                        />
                        {item.error_message && (
                          <div className="text-xs text-red-600 dark:text-red-400 max-w-32 truncate" title={item.error_message}>
                            {item.error_message}
                          </div>
                        )}
                      </div>
                    </td>
                    
                    <td className="px-6 py-4">
                      <PriorityBadge priority={item.priority} size="sm" />
                    </td>
                    
                    <td className="px-6 py-4">
                      <div className="space-y-1 text-xs text-gray-500 dark:text-gray-400">
                        <div title={item.created_at}>
                          <strong>{t('created')}:</strong> {formatDate(item.created_at)}
                        </div>
                        {item.scheduled_at && (
                          <div title={item.scheduled_at}>
                            <strong>{t('scheduled')}:</strong> {formatDate(item.scheduled_at)}
                          </div>
                        )}
                        {item.processed_at && (
                          <div title={item.processed_at}>
                            <strong>{t('processed')}:</strong> {formatDate(item.processed_at)}
                          </div>
                        )}
                        {item.next_retry_at && (
                          <div title={item.next_retry_at} className="text-yellow-600 dark:text-yellow-400">
                            <strong>{t('nextRetry')}:</strong> {formatDate(item.next_retry_at)}
                          </div>
                        )}
                      </div>
                    </td>
                    
                    <td className="px-6 py-4">
                      <div className="flex items-center space-x-2">
                        <button
                          onClick={() => handleViewDetails(item)}
                          className="p-1 text-blue-600 hover:text-blue-900 dark:text-blue-400 dark:hover:text-blue-300"
                          title={t('viewDetails')}
                          aria-label={t('viewDetails')}
                        >
                          <Eye className="h-4 w-4" />
                        </button>
                        
                        {(item.status === 'pending' || item.status === 'processing') && (
                          <button
                            onClick={() => handleCancel(item.id)}
                            disabled={cancelMutation.isLoading}
                            className="p-1 text-red-600 hover:text-red-900 dark:text-red-400 dark:hover:text-red-300 disabled:opacity-50"
                            title={t('cancelAction')}
                            aria-label={t('cancelAction')}
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        )}
                        
                        {item.status === 'failed' && item.attempts < item.max_attempts && (
                          <button
                            onClick={() => handleRetry(item.id)}
                            disabled={retryMutation.isLoading}
                            className="p-1 text-green-600 hover:text-green-900 dark:text-green-400 dark:hover:text-green-300 disabled:opacity-50"
                            title={t('retryAction')}
                            aria-label={t('retryAction')}
                          >
                            <RotateCcw className="h-4 w-4" />
                          </button>
                        )}

                        <div className="relative group">
                          <button className="p-1 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300">
                            <MoreVertical className="h-4 w-4" />
                          </button>
                          <div className="absolute right-0 mt-2 w-48 bg-white dark:bg-gray-800 rounded-lg shadow-lg border border-gray-200 dark:border-gray-700 invisible group-hover:visible z-10">
                            <div className="py-1">
                              <button 
                                onClick={() => copyToClipboard(item.message_content, t('copyMessage'))}
                                className="block w-full text-left px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700"
                              >
                                {t('copyMessage')}
                              </button>
                              <button 
                                onClick={() => copyToClipboard(item.contact_phone, t('copyPhone'))}
                                className="block w-full text-left px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700"
                              >
                                {t('copyPhone')}
                              </button>
                              {item.external_message_id && (
                                <button 
                                  onClick={() => copyToClipboard(item.external_message_id!, t('copyExternalId'))}
                                  className="block w-full text-left px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700"
                                >
                                  {t('copyExternalId')}
                                </button>
                              )}
                            </div>
                          </div>
                        </div>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {queueItems && queueItems.length > 0 && (
          <div className="px-6 py-4 border-t border-gray-200 dark:border-gray-700">
            <div className="flex items-center justify-between">
              <div className="text-sm text-gray-700 dark:text-gray-300">
                Showing {((currentPage - 1) * itemsPerPage) + 1} to {Math.min(currentPage * itemsPerPage, queueItems.length)} results
              </div>
              <div className="flex space-x-2">
                <button
                  onClick={() => setCurrentPage(currentPage - 1)}
                  disabled={currentPage === 1}
                  className="px-3 py-1 border border-gray-300 dark:border-gray-600 rounded text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 disabled:opacity-50"
                >
                  Previous
                </button>
                <button
                  onClick={() => setCurrentPage(currentPage + 1)}
                  disabled={queueItems.length < itemsPerPage}
                  className="px-3 py-1 border border-gray-300 dark:border-gray-600 rounded text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 disabled:opacity-50"
                >
                  Next
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Message Detail Modal */}
      <MessageDetailModal
        isOpen={isDetailModalOpen}
        onClose={() => {
          setIsDetailModalOpen(false);
          setSelectedMessage(null);
        }}
        messageId={selectedMessage?.id || 0}
        messageDetails={selectedMessage || undefined}
        onRefresh={() => {
          // Refresh both the item details and the queue
          refetchItems();
        }}
        onRetry={selectedMessage ? (messageId) => handleRetry(messageId) : undefined}
        onCancel={selectedMessage ? (messageId) => handleCancel(messageId) : undefined}
      />
    </div>
  );
};

export default QueueDashboard;