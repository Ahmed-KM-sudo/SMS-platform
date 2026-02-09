import React, { useState, useEffect } from 'react';
import { 
  MessageSquare, 
  Search, 
  Filter, 
  MoreVertical,
  Eye,
  RotateCcw,
  Trash2,
  Download,
  RefreshCw,
  Calendar,
  TrendingUp,
  DollarSign,
  AlertTriangle,
  CheckCircle,
  ArrowUpDown,
  Plus,
  Activity
} from 'lucide-react';
import { format } from 'date-fns';
import { MessageStatusBadge, PriorityBadge, MessageStatusProgress } from '../components/common/MessageStatusIndicators';
import MessageDetailModal, { MessageDetails } from '../components/messages/MessageDetailModal';
import Pagination from '../components/common/Pagination';
import { useQueueItems, useCancelQueueItem, useRetryQueueItem } from '../hooks/useQueue';
import { QueueItem } from '../services/queueApi';
import toast from 'react-hot-toast';

// Extended message interface
export interface MessageRecord {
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
  mailing_list_name?: string;
  provider_name?: string;
  delivery_rate?: number;
  retry_count?: number;
}

interface MessagesPageProps {
  className?: string;
}

const MessagesPage: React.FC<MessagesPageProps> = ({ className = '' }) => {
  // Fetch real queue data
  const { data: queueItems, isLoading, error, refetch } = useQueueItems();
  const cancelMutation = useCancelQueueItem();
  const retryMutation = useRetryQueueItem();
  
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [dateRange, setDateRange] = useState({ start: '', end: '' });
  const [currentPage, setCurrentPage] = useState(0);
  const [sortField, setSortField] = useState<keyof MessageRecord>('created_at');
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('desc');
  const [selectedMessages, setSelectedMessages] = useState<number[]>([]);
  const [selectedMessage, setSelectedMessage] = useState<MessageRecord | null>(null);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
  
  // Convert QueueItems to MessageRecords
  const messages: MessageRecord[] = queueItems?.map((item: QueueItem) => ({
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
    delivery_timestamp: undefined, // Not in QueueItem
    final_status: item.status, // Use current status
    external_message_id: item.external_message_id,
    error_message: item.error_message,
    cost: undefined, // Not in QueueItem
    campaign_id: item.campaign_id,
    campaign_name: undefined, // Not in QueueItem
    contact_id: item.contact_id,
    contact_name: undefined, // Not in QueueItem
    mailing_list_name: undefined, // Not in QueueItem
    provider_name: undefined, // Not in QueueItem
    delivery_rate: undefined, // Not in QueueItem
    retry_count: item.attempts
  })) || [];
  
  const itemsPerPage = 10;

  // Filter and sort messages
  const filteredMessages = messages
    .filter(message => {
      const matchesSearch = !searchTerm || 
        message.content?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        message.phone?.includes(searchTerm) ||
        message.contact_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        message.campaign_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        message.id.toString().includes(searchTerm);
        
      const matchesStatus = !statusFilter || message.status === statusFilter;
      
      return matchesSearch && matchesStatus;
    })
    .sort((a, b) => {
      const aVal = a[sortField];
      const bVal = b[sortField];
      
      if (aVal === undefined || bVal === undefined) return 0;
      
      const direction = sortDirection === 'asc' ? 1 : -1;
      
      if (typeof aVal === 'string' && typeof bVal === 'string') {
        return aVal.localeCompare(bVal) * direction;
      }
      
      return (aVal < bVal ? -1 : aVal > bVal ? 1 : 0) * direction;
    });

  const paginatedMessages = filteredMessages.slice(
    currentPage * itemsPerPage,
    (currentPage + 1) * itemsPerPage
  );

  // Reset page when filters change
  useEffect(() => {
    setCurrentPage(0);
  }, [searchTerm, statusFilter]);

  // Selection handlers
  const toggleSelectMessage = (messageId: number) => {
    setSelectedMessages(prev => 
      prev.includes(messageId) 
        ? prev.filter(id => id !== messageId)
        : [...prev, messageId]
    );
  };

  const selectAllMessages = () => {
    const allIds = paginatedMessages.map(msg => msg.id);
    setSelectedMessages(selectedMessages.length === allIds.length ? [] : allIds);
  };

  // Action handlers
  const handleViewDetails = (message: MessageRecord) => {
    setSelectedMessage(message);
    setIsDetailModalOpen(true);
  };

  const handleRetryMessages = async () => {
    if (selectedMessages.length === 0) return;
    
    const retryableMessages = messages.filter(msg => 
      selectedMessages.includes(msg.id) && 
      msg.status === 'failed' && 
      msg.attempts < msg.max_attempts
    );

    if (retryableMessages.length === 0) {
      toast.error('Aucun message éligible sélectionné pour réessayer');
      return;
    }

    if (window.confirm(`Réessayer ${retryableMessages.length} messages échoués ?`)) {
      try {
        await Promise.all(retryableMessages.map(msg => retryMutation.mutateAsync(msg.id)));
        toast.success(`Réessai initié pour ${retryableMessages.length} messages`);
        setSelectedMessages([]);
        refetch();
      } catch (error) {
        console.error('Failed to retry messages:', error);
        toast.error('Échec du réessai de certains messages');
      }
    }
  };

  const handleDeleteMessages = async () => {
    if (selectedMessages.length === 0) return;
    
    if (window.confirm(`Annuler ${selectedMessages.length} messages sélectionnés ?`)) {
      try {
        await Promise.all(selectedMessages.map(id => cancelMutation.mutateAsync(id)));
        setSelectedMessages([]);
        toast.success(`${selectedMessages.length} messages annulés`);
        refetch();
      } catch (error) {
        console.error('Failed to cancel messages:', error);
        toast.error('Échec de l\'annulation de certains messages');
      }
    }
  };

  const handleSort = (field: keyof MessageRecord) => {
    if (sortField === field) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDirection('desc');
    }
  };

  const handleRefresh = () => {
    refetch();
    toast.success('Messages actualisés');
  };

  const exportMessages = () => {
    const csvContent = [
      // Headers
      [
        'Message ID',
        'Content',
        'Phone',
        'Contact Name',
        'Status',
        'Priority',
        'Campaign',
        'Cost',
        'Attempts',
        'Created At',
        'Delivered At'
      ].join(','),
      // Data
      ...filteredMessages.map(msg => [
        msg.id,
        `"${msg.content.replace(/"/g, '""')}"`, // Escape quotes in CSV
        msg.phone,
        msg.contact_name || '',
        msg.status,
        msg.priority,
        msg.campaign_name || '',
        msg.cost || 0,
        `${msg.attempts}/${msg.max_attempts}`,
        msg.created_at,
        msg.delivery_timestamp || ''
      ].join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `messages-${format(new Date(), 'yyyy-MM-dd')}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.URL.revokeObjectURL(url);
  };

  // Calculate statistics from REAL data
  const totalMessages = filteredMessages.length;
  const deliveredMessages = filteredMessages.filter(msg => 
    msg.status === 'delivered' || msg.status === 'sent'
  ).length;
  const failedMessages = filteredMessages.filter(msg => 
    msg.status === 'failed'
  ).length;
  const pendingMessages = filteredMessages.filter(msg => 
    msg.status === 'pending' || msg.status === 'processing'
  ).length;
  const totalCost = filteredMessages.reduce((sum, msg) => sum + (msg.cost || 0), 0);
  const deliveryRate = totalMessages > 0 ? (deliveredMessages / totalMessages) * 100 : 0;

  return (
    <div className={`space-y-6 ${className}`}>
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white flex items-center">
            <MessageSquare className="h-6 w-6 mr-2 text-blue-600 dark:text-blue-400" />
            Gestion des Messages
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            Surveiller, gérer et analyser tous les messages SMS des campagnes
          </p>
        </div>
        
        <div className="flex items-center space-x-3">
          {selectedMessages.length > 0 && (
            <>
              <button
                onClick={handleRetryMessages}
                className="flex items-center px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
              >
                <RotateCcw className="h-4 w-4 mr-2" />
                Réessayer Sélection
              </button>
              
              <button
                onClick={handleDeleteMessages}
                className="flex items-center px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700"
              >
                <Trash2 className="h-4 w-4 mr-2" />
                Supprimer Sélection
              </button>
            </>
          )}
          
          <button
            onClick={exportMessages}
            className="flex items-center px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700"
          >
            <Download className="h-4 w-4 mr-2" />
            Exporter
          </button>
          
          <button
            onClick={handleRefresh}
            disabled={isLoading}
            className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50"
          >
            <RefreshCw className={`h-4 w-4 mr-2 ${isLoading ? 'animate-spin' : ''}`} />
            Actualiser
          </button>
        </div>
      </div>

      {/* Statistics Cards - DYNAMIQUES */}
      <div className="space-y-2">
        {/* Indicator */}
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <div className="flex items-center px-3 py-1 bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300 rounded-full text-xs font-medium">
              <Activity className="h-3 w-3 mr-1" />
              Statistiques en temps réel
            </div>
            {(statusFilter || searchTerm) && (
              <div className="text-xs text-gray-500 dark:text-gray-400">
                Filtré : {filteredMessages.length} de {messages.length} messages
              </div>
            )}
          </div>
          <div className="text-xs text-gray-500 dark:text-gray-400">
            {isLoading ? 'Mise à jour...' : 'À jour'}
          </div>
        </div>
        
        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
        <div className="bg-white dark:bg-gray-800 rounded-lg p-4 border border-gray-200 dark:border-gray-700">
          <div className="flex items-center justify-between">
            <div className="flex items-center">
              <MessageSquare className="h-8 w-8 text-blue-500" />
              <div className="ml-3">
                <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Total Messages</p>
                <p className="text-xl font-bold text-gray-900 dark:text-white">{totalMessages.toLocaleString()}</p>
              </div>
            </div>
            {isLoading && <RefreshCw className="h-4 w-4 animate-spin text-blue-500" />}
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-lg p-4 border border-gray-200 dark:border-gray-700">
          <div className="flex items-center justify-between">
            <div className="flex items-center">
              <CheckCircle className="h-8 w-8 text-green-500" />
              <div className="ml-3">
                <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Livrés</p>
                <p className="text-xl font-bold text-gray-900 dark:text-white">{deliveredMessages.toLocaleString()}</p>
              </div>
            </div>
            {isLoading && <RefreshCw className="h-4 w-4 animate-spin text-green-500" />}
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-lg p-4 border border-gray-200 dark:border-gray-700">
          <div className="flex items-center justify-between">
            <div className="flex items-center">
              <AlertTriangle className="h-8 w-8 text-red-500" />
              <div className="ml-3">
                <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Échoués</p>
                <p className="text-xl font-bold text-gray-900 dark:text-white">{failedMessages.toLocaleString()}</p>
              </div>
            </div>
            {isLoading && <RefreshCw className="h-4 w-4 animate-spin text-red-500" />}
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-lg p-4 border border-gray-200 dark:border-gray-700">
          <div className="flex items-center justify-between">
            <div className="flex items-center">
              <TrendingUp className="h-8 w-8 text-purple-500" />
              <div className="ml-3">
                <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Taux de Livraison</p>
                <p className="text-xl font-bold text-gray-900 dark:text-white">{deliveryRate.toFixed(1)}%</p>
              </div>
            </div>
            {isLoading && <RefreshCw className="h-4 w-4 animate-spin text-purple-500" />}
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-lg p-4 border border-gray-200 dark:border-gray-700">
          <div className="flex items-center justify-between">
            <div className="flex items-center">
              <DollarSign className="h-8 w-8 text-yellow-500" />
              <div className="ml-3">
                <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Coût Total</p>
                <p className="text-xl font-bold text-gray-900 dark:text-white">${totalCost.toFixed(2)}</p>
              </div>
            </div>
            {isLoading && <RefreshCw className="h-4 w-4 animate-spin text-yellow-500" />}
          </div>
        </div>
        </div>
      </div>

      {/* Enhanced Filters */}
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6 border border-gray-200 dark:border-gray-700">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center space-x-2">
            <Filter className="h-5 w-5 text-gray-500" />
            <h3 className="text-lg font-medium text-gray-900 dark:text-white">Filtres Avancés</h3>
          </div>
          
          {selectedMessages.length > 0 && (
            <div className="text-sm text-gray-600 dark:text-gray-400">
              {selectedMessages.length} messages sélectionnés
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="md:col-span-2">
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Rechercher Messages
            </label>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
              <input
                type="text"
                placeholder="Rechercher par contenu, téléphone, nom, ID..."
                value={searchTerm}
                onChange={(e) => {
                  setSearchTerm(e.target.value);
                  setCurrentPage(1);
                }}
                className="w-full pl-10 pr-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Statut
            </label>
            <select
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value);
                setCurrentPage(1);
              }}
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
            >
              <option value="">Tous les Statuts</option>
              <option value="pending">En Attente</option>
              <option value="processing">En Traitement</option>
              <option value="sent">Envoyé</option>
              <option value="delivered">Livré</option>
              <option value="failed">Échoué</option>
              <option value="cancelled">Annulé</option>
            </select>
          </div>

          <div className="flex items-end">
            <button
              onClick={() => {
                setSearchTerm('');
                setStatusFilter('');
                setCurrentPage(1);
                setSelectedMessages([]);
              }}
              className="w-full px-4 py-2 text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white border border-gray-300 dark:border-gray-600 rounded-md hover:bg-gray-50 dark:hover:bg-gray-700"
            >
              Effacer Filtres
            </button>
          </div>
        </div>
      </div>

      {/* Messages Table */}
      <div className="table-container">
        <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-700">
          <h3 className="text-lg font-medium text-gray-900 dark:text-white">
            Messages ({filteredMessages.length} résultats)
          </h3>
        </div>

        <div className="table-scroll">
          <table className="table-main">
            <thead className="table-header">
              <tr>
                <th className="table-header-cell w-12">
                  <input
                    type="checkbox"
                    checked={paginatedMessages.length > 0 && selectedMessages.length === paginatedMessages.length}
                    onChange={selectAllMessages}
                    className="rounded border-gray-300 dark:border-gray-600"
                  />
                </th>
                <th 
                  className="table-header-cell cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-800"
                  onClick={() => handleSort('id')}
                >
                  <div className="flex items-center space-x-1">
                    <span>Message</span>
                    <ArrowUpDown className="h-3 w-3" />
                  </div>
                </th>
                <th className="table-header-cell">
                  Contact & Campagne
                </th>
                <th 
                  className="table-header-cell cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-800"
                  onClick={() => handleSort('status')}
                >
                  <div className="flex items-center space-x-1">
                    <span>Statut & Progrès</span>
                    <ArrowUpDown className="h-3 w-3" />
                  </div>
                </th>
                <th className="table-header-cell">
                  Priorité & Coût
                </th>
                <th 
                  className="table-header-cell cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-800"
                  onClick={() => handleSort('created_at')}
                >
                  <div className="flex items-center space-x-1">
                    <span>Chronologie</span>
                    <ArrowUpDown className="h-3 w-3" />
                  </div>
                </th>
                <th className="table-header-cell">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="table-body">
              {isLoading ? (
                <tr>
                  <td colSpan={7} className="table-cell py-12 text-center">
                    <RefreshCw className="h-8 w-8 animate-spin mx-auto text-gray-400" />
                    <p className="mt-2 text-gray-500 dark:text-gray-400">Chargement des messages...</p>
                  </td>
                </tr>
              ) : paginatedMessages.length === 0 ? (
                <tr>
                  <td colSpan={7} className="table-cell py-12 text-center">
                    <MessageSquare className="h-12 w-12 mx-auto text-gray-400" />
                    <p className="mt-2 text-gray-500 dark:text-gray-400">Aucun message trouvé</p>
                    {(statusFilter || searchTerm) && (
                      <p className="text-sm text-gray-400 mt-1">Essayez d'ajuster vos filtres</p>
                    )}
                  </td>
                </tr>
              ) : (
                paginatedMessages.map((message) => (
                  <tr 
                    key={message.id} 
                    className={`table-row ${
                      selectedMessages.includes(message.id) ? 'bg-blue-50 dark:bg-blue-900/20' : ''
                    }`}
                  >
                    <td className="table-cell">
                      <input
                        type="checkbox"
                        checked={selectedMessages.includes(message.id)}
                        onChange={() => toggleSelectMessage(message.id)}
                        className="rounded border-gray-300 dark:border-gray-600"
                      />
                    </td>
                    
                    <td className="px-6 py-4">
                      <div className="space-y-2">
                        <div className="flex items-center space-x-2">
                          <span className="text-sm font-medium text-gray-900 dark:text-white">
                            #{message.id}
                          </span>
                          {message.external_message_id && (
                            <span className="text-xs px-2 py-1 bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400 rounded font-mono">
                              {message.external_message_id.substring(0, 8)}...
                            </span>
                          )}
                        </div>
                        <div className="text-sm text-gray-600 dark:text-gray-400 max-w-xs">
                          <div className="truncate" title={message.content}>
                            {message.content}
                          </div>
                          <div className="text-xs text-gray-400 mt-1">
                            {message.content.length} caractères
                          </div>
                        </div>
                      </div>
                    </td>
                    
                    <td className="px-6 py-4">
                      <div className="space-y-1">
                        <div className="text-sm font-medium text-gray-900 dark:text-white">
                          {message.phone}
                        </div>
                        {message.contact_name && (
                          <div className="text-xs text-gray-500 dark:text-gray-400">
                            {message.contact_name}
                          </div>
                        )}
                        {message.campaign_name && (
                          <div className="text-xs px-2 py-1 bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-300 rounded inline-block">
                            {message.campaign_name}
                          </div>
                        )}
                      </div>
                    </td>
                    
                    <td className="px-6 py-4">
                      <div className="space-y-2">
                        <MessageStatusBadge status={message.status} size="sm" />
                        <MessageStatusProgress
                          status={message.status}
                          attempts={message.attempts}
                          maxAttempts={message.max_attempts}
                          className="max-w-32"
                        />
                        {message.error_message && (
                          <div className="text-xs text-red-600 dark:text-red-400 max-w-32 truncate" title={message.error_message}>
                            Erreur : {message.error_message}
                          </div>
                        )}
                      </div>
                    </td>
                    
                    <td className="px-6 py-4">
                      <div className="space-y-2">
                        <PriorityBadge priority={message.priority} size="sm" />
                        {message.cost && (
                          <div className="text-xs text-green-600 dark:text-green-400">
                            ${message.cost.toFixed(4)}
                          </div>
                        )}
                      </div>
                    </td>
                    
                    <td className="px-6 py-4">
                      <div className="space-y-1 text-xs text-gray-500 dark:text-gray-400">
                        <div title={message.created_at}>
                          Créé : {format(new Date(message.created_at), 'MMM dd, HH:mm')}
                        </div>
                        {message.delivery_timestamp && (
                          <div title={message.delivery_timestamp} className="text-green-600 dark:text-green-400">
                            Livré : {format(new Date(message.delivery_timestamp), 'MMM dd, HH:mm')}
                          </div>
                        )}
                      </div>
                    </td>
                    
                    <td className="px-6 py-4">
                      <div className="flex items-center space-x-2">
                        <button
                          onClick={() => handleViewDetails(message)}
                          className="p-1 text-blue-600 hover:text-blue-900 dark:text-blue-400 dark:hover:text-blue-300"
                          title="Voir Détails"
                        >
                          <Eye className="h-4 w-4" />
                        </button>
                        
                        {message.status === 'failed' && message.attempts < message.max_attempts && (
                          <button
                            onClick={() => {/* Retry individual message */}}
                            className="p-1 text-green-600 hover:text-green-900 dark:text-green-400 dark:hover:text-green-300"
                            title="Réessayer Message"
                          >
                            <RotateCcw className="h-4 w-4" />
                          </button>
                        )}

                        <div className="relative group">
                          <button className="p-1 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300">
                            <MoreVertical className="h-4 w-4" />
                          </button>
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
        {filteredMessages.length > 0 && (
          <Pagination
            currentPage={currentPage}
            totalItems={filteredMessages.length}
            pageSize={itemsPerPage}
            onPageChange={setCurrentPage}
            isLoading={isLoading}
          />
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
          refetch();
        }}
        onRetry={selectedMessage ? async () => {
          try {
            await retryMutation.mutateAsync(selectedMessage.id);
            toast.success('Réessai du message initié');
            refetch();
          } catch (error) {
            console.error('Failed to retry message:', error);
            toast.error('Échec du réessai du message');
          }
        } : undefined}
        onCancel={selectedMessage ? async () => {
          try {
            await cancelMutation.mutateAsync(selectedMessage.id);
            toast.success('Message annulé');
            refetch();
          } catch (error) {
            console.error('Failed to cancel message:', error);
            toast.error('Échec de l\'annulation du message');
          }
        } : undefined}
      />
    </div>
  );
};

export default MessagesPage;