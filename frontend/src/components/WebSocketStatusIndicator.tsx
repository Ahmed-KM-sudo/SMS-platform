import React from 'react';
import { getWebSocketStatusConfig } from '../hooks/useMessageWebSocket';

interface WebSocketStatusIndicatorProps {
  status: 'connected' | 'disconnected' | 'reconnecting';
  className?: string;
}

export const WebSocketStatusIndicator: React.FC<WebSocketStatusIndicatorProps> = ({ 
  status, 
  className = '' 
}) => {
  const config = getWebSocketStatusConfig(status);

  return (
    <div className={`flex items-center space-x-2 text-sm ${className}`}>
      <div 
        className={`w-2 h-2 rounded-full ${config.color} ${config.pulse ? 'animate-pulse' : ''}`} 
      />
      <span className="text-gray-600 dark:text-gray-400">
        {config.text}
      </span>
    </div>
  );
};

export default WebSocketStatusIndicator;