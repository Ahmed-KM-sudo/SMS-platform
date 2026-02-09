import { useEffect, useRef, useState, useCallback } from 'react';
import toast from 'react-hot-toast';

export interface WebSocketMessage {
  type: string;
  data: any;
  timestamp: string;
}

export interface MessageStatusUpdate {
  messageId: number;
  queueItemId?: number;
  oldStatus: string;
  newStatus: string;
  attempts: number;
  error?: string;
  cost?: number;
  externalMessageId?: string;
}

export interface QueueStatsUpdate {
  totalPending: number;
  totalProcessing: number;
  totalSent: number;
  totalFailed: number;
  totalCancelled: number;
}

interface UseMessageWebSocketProps {
  onMessageStatusUpdate?: (update: MessageStatusUpdate) => void;
  onQueueStatsUpdate?: (stats: QueueStatsUpdate) => void;
  onConnectionStatusChange?: (status: 'connected' | 'disconnected' | 'reconnecting') => void;
  autoReconnect?: boolean;
  reconnectInterval?: number;
  showNotifications?: boolean;
}

export const useMessageWebSocket = ({
  onMessageStatusUpdate,
  onQueueStatsUpdate,
  onConnectionStatusChange,
  autoReconnect = true,
  reconnectInterval = 5000,
  showNotifications = true
}: UseMessageWebSocketProps = {}) => {
  const [connectionStatus, setConnectionStatus] = useState<'connected' | 'disconnected' | 'reconnecting'>('disconnected');
  const [lastMessage, setLastMessage] = useState<WebSocketMessage | null>(null);
  const [messageHistory, setMessageHistory] = useState<WebSocketMessage[]>([]);
  
  const wsRef = useRef<WebSocket | null>(null);
  const reconnectTimeoutRef = useRef<number | null>(null);
  const reconnectAttemptsRef = useRef(0);
  const maxReconnectAttempts = 3; // Reduced from 10 to 3 to avoid console spam

  // Get WebSocket URL from environment or default
  const getWebSocketUrl = useCallback(() => {
    const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    const host = window.location.host;
    const path = '/ws/messages';
    return `${protocol}//${host}${path}`;
  }, []);

  const connect = useCallback(() => {
    try {
      const wsUrl = getWebSocketUrl();
      // Only log on first connection attempt
      if (reconnectAttemptsRef.current === 0) {
        console.log('🔌 Attempting WebSocket connection:', wsUrl);
      }
      
      wsRef.current = new WebSocket(wsUrl);

      wsRef.current.onopen = () => {
        console.log('✅ WebSocket connected successfully');
        setConnectionStatus('connected');
        onConnectionStatusChange?.('connected');
        reconnectAttemptsRef.current = 0;
        
        if (showNotifications) {
          toast.success('Real-time updates connected', { id: 'ws-connected' });
        }

        // Send authentication or subscription messages if needed
        const authMessage = {
          type: 'authenticate',
          token: localStorage.getItem('authToken'),
          subscriptions: ['messageStatus', 'queueStats']
        };
        wsRef.current?.send(JSON.stringify(authMessage));
      };

      wsRef.current.onmessage = (event) => {
        try {
          const message: WebSocketMessage = JSON.parse(event.data);
          console.log('WebSocket message received:', message);
          
          setLastMessage(message);
          setMessageHistory(prev => [...prev.slice(-49), message]); // Keep last 50 messages

          // Handle different message types
          switch (message.type) {
            case 'messageStatusUpdate':
              onMessageStatusUpdate?.(message.data as MessageStatusUpdate);
              if (showNotifications) {
                const update = message.data as MessageStatusUpdate;
                const statusEmoji = {
                  'delivered': '✅',
                  'failed': '❌',
                  'sent': '📤',
                  'pending': '⏳',
                  'processing': '⚡'
                }[update.newStatus] || '📱';
                
                toast(`${statusEmoji} Message #${update.messageId} ${update.newStatus}`, {
                  id: `msg-${update.messageId}`,
                  duration: 3000
                });
              }
              break;

            case 'queueStatsUpdate':
              onQueueStatsUpdate?.(message.data as QueueStatsUpdate);
              break;

            case 'campaignStatusUpdate':
              if (showNotifications) {
                toast.success(`Campaign updated: ${message.data.campaignName}`, {
                  duration: 4000
                });
              }
              break;

            case 'systemAlert':
              if (showNotifications) {
                const alertLevel = message.data.level || 'info';
                const toastOptions = { duration: 6000 };
                
                switch (alertLevel) {
                  case 'error':
                    toast.error(message.data.message, toastOptions);
                    break;
                  case 'warning':
                    toast(message.data.message, { ...toastOptions, icon: '⚠️' });
                    break;
                  case 'success':
                    toast.success(message.data.message, toastOptions);
                    break;
                  default:
                    toast(message.data.message, { ...toastOptions, icon: 'ℹ️' });
                }
              }
              break;

            default:
              console.log('Unknown WebSocket message type:', message.type);
          }
        } catch (error) {
          console.error('Error parsing WebSocket message:', error);
        }
      };

      wsRef.current.onclose = (event) => {
        // Only log if it's the first attempt or a normal close
        if (reconnectAttemptsRef.current === 0 || event.code === 1000) {
          console.log('WebSocket closed:', event.code, event.reason);
        }
        setConnectionStatus('disconnected');
        onConnectionStatusChange?.('disconnected');

        // Don't show error notifications on initial connection failures
        // (backend WebSocket might not be implemented yet)
        
        // Attempt to reconnect if enabled and not exceeding max attempts
        if (autoReconnect && reconnectAttemptsRef.current < maxReconnectAttempts) {
          setConnectionStatus('reconnecting');
          onConnectionStatusChange?.('reconnecting');
          
          reconnectTimeoutRef.current = setTimeout(() => {
            reconnectAttemptsRef.current++;
            if (reconnectAttemptsRef.current === 1) {
              console.log(`WebSocket reconnecting (attempt ${reconnectAttemptsRef.current}/${maxReconnectAttempts})...`);
            }
            connect();
          }, reconnectInterval * Math.pow(1.5, reconnectAttemptsRef.current)); // Exponential backoff
        } else if (reconnectAttemptsRef.current >= maxReconnectAttempts) {
          // Silently stop reconnecting after max attempts
          if (reconnectAttemptsRef.current === maxReconnectAttempts) {
            console.log('⚠️ WebSocket unavailable. Real-time updates disabled. (This is normal if WebSocket server is not running)');
          }
        }
      };

      wsRef.current.onerror = (error) => {
        // Only log first error to avoid console spam
        if (reconnectAttemptsRef.current === 0) {
          console.warn('⚠️ WebSocket connection failed. Real-time updates will not be available.');
        }
        // Suppress further error logging
      };

    } catch (error) {
      console.error('Failed to create WebSocket connection:', error);
      setConnectionStatus('disconnected');
      onConnectionStatusChange?.('disconnected');
    }
  }, [getWebSocketUrl, onMessageStatusUpdate, onQueueStatsUpdate, onConnectionStatusChange, autoReconnect, reconnectInterval, showNotifications]);

  const disconnect = useCallback(() => {
    if (reconnectTimeoutRef.current) {
      clearTimeout(reconnectTimeoutRef.current);
      reconnectTimeoutRef.current = null;
    }

    if (wsRef.current) {
      wsRef.current.close(1000, 'User disconnected');
      wsRef.current = null;
    }

    setConnectionStatus('disconnected');
    onConnectionStatusChange?.('disconnected');
  }, [onConnectionStatusChange]);

  const sendMessage = useCallback((message: any) => {
    if (wsRef.current?.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify(message));
      return true;
    } else {
      console.warn('WebSocket is not connected. Cannot send message:', message);
      return false;
    }
  }, []);

  const reconnect = useCallback(() => {
    disconnect();
    reconnectAttemptsRef.current = 0;
    setTimeout(connect, 1000);
  }, [connect, disconnect]);

  // Auto-connect on mount (only if autoReconnect is enabled)
  useEffect(() => {
    if (autoReconnect) {
      connect();
    } else {
      console.log('⚠️ WebSocket auto-connect disabled. Real-time updates will not be available.');
    }

    // Cleanup on unmount
    return () => {
      disconnect();
    };
  }, [connect, disconnect, autoReconnect]);

  // Handle visibility change to reconnect when tab becomes visible
  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible' && connectionStatus === 'disconnected') {
        console.log('Tab became visible, attempting to reconnect WebSocket');
        reconnect();
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => document.removeEventListener('visibilitychange', handleVisibilityChange);
  }, [connectionStatus, reconnect]);

  return {
    connectionStatus,
    lastMessage,
    messageHistory,
    connect,
    disconnect,
    reconnect,
    sendMessage,
    isConnected: connectionStatus === 'connected'
  };
};

// Export status config for use in components
export const getWebSocketStatusConfig = (status: 'connected' | 'disconnected' | 'reconnecting') => {
  const configs = {
    connected: { color: 'bg-green-500', text: 'Connected', pulse: false },
    disconnected: { color: 'bg-red-500', text: 'Disconnected', pulse: false },
    reconnecting: { color: 'bg-yellow-500', text: 'Reconnecting', pulse: true }
  };
  return configs[status];
};