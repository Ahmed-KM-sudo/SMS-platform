import React from 'react';
import { 
  Clock, 
  Play, 
  CheckCircle, 
  Truck, 
  AlertTriangle, 
  XCircle, 
  Pause,
  RotateCcw,
  Zap,
  HelpCircle
} from 'lucide-react';

export interface StatusConfig {
  color: string;
  bgColor: string;
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  description: string;
  pulse?: boolean;
}

export const MESSAGE_STATUSES: Record<string, StatusConfig> = {
  pending: {
    color: 'text-yellow-700 dark:text-yellow-300',
    bgColor: 'bg-yellow-50 border-yellow-200 dark:bg-yellow-900/20 dark:border-yellow-800',
    icon: Clock,
    label: 'Pending',
    description: 'Message is waiting to be processed',
    pulse: false
  },
  processing: {
    color: 'text-blue-700 dark:text-blue-300',
    bgColor: 'bg-blue-50 border-blue-200 dark:bg-blue-900/20 dark:border-blue-800',
    icon: Play,
    label: 'Processing',
    description: 'Message is currently being sent',
    pulse: true
  },
  sent: {
    color: 'text-green-700 dark:text-green-300',
    bgColor: 'bg-green-50 border-green-200 dark:bg-green-900/20 dark:border-green-800',
    icon: CheckCircle,
    label: 'Sent',
    description: 'Message has been sent to provider',
    pulse: false
  },
  delivered: {
    color: 'text-emerald-700 dark:text-emerald-300',
    bgColor: 'bg-emerald-50 border-emerald-200 dark:bg-emerald-900/20 dark:border-emerald-800',
    icon: Truck,
    label: 'Delivered',
    description: 'Message was successfully delivered',
    pulse: false
  },
  failed: {
    color: 'text-red-700 dark:text-red-300',
    bgColor: 'bg-red-50 border-red-200 dark:bg-red-900/20 dark:border-red-800',
    icon: XCircle,
    label: 'Failed',
    description: 'Message delivery failed',
    pulse: false
  },
  bounced: {
    color: 'text-orange-700 dark:text-orange-300',
    bgColor: 'bg-orange-50 border-orange-200 dark:bg-orange-900/20 dark:border-orange-800',
    icon: AlertTriangle,
    label: 'Bounced',
    description: 'Message bounced back',
    pulse: false
  },
  cancelled: {
    color: 'text-gray-700 dark:text-gray-300',
    bgColor: 'bg-gray-50 border-gray-200 dark:bg-gray-900/20 dark:border-gray-800',
    icon: Pause,
    label: 'Cancelled',
    description: 'Message was cancelled',
    pulse: false
  },
  retrying: {
    color: 'text-purple-700 dark:text-purple-300',
    bgColor: 'bg-purple-50 border-purple-200 dark:bg-purple-900/20 dark:border-purple-800',
    icon: RotateCcw,
    label: 'Retrying',
    description: 'Message is being retried',
    pulse: true
  }
};

export const PRIORITY_LEVELS: Record<number, { label: string; color: string; bgColor: string; icon: React.ComponentType<{ className?: string }> }> = {
  1: {
    label: 'Critical',
    color: 'text-red-700 dark:text-red-300',
    bgColor: 'bg-red-50 border-red-200 dark:bg-red-900/20 dark:border-red-800',
    icon: Zap
  },
  2: {
    label: 'High',
    color: 'text-orange-700 dark:text-orange-300',
    bgColor: 'bg-orange-50 border-orange-200 dark:bg-orange-900/20 dark:border-orange-800',
    icon: AlertTriangle
  },
  3: {
    label: 'Medium',
    color: 'text-yellow-700 dark:text-yellow-300',
    bgColor: 'bg-yellow-50 border-yellow-200 dark:bg-yellow-900/20 dark:border-yellow-800',
    icon: Clock
  },
  4: {
    label: 'Medium',
    color: 'text-yellow-700 dark:text-yellow-300',
    bgColor: 'bg-yellow-50 border-yellow-200 dark:bg-yellow-900/20 dark:border-yellow-800',
    icon: Clock
  },
  5: {
    label: 'Normal',
    color: 'text-blue-700 dark:text-blue-300',
    bgColor: 'bg-blue-50 border-blue-200 dark:bg-blue-900/20 dark:border-blue-800',
    icon: HelpCircle
  }
};

interface MessageStatusBadgeProps {
  status: string;
  showIcon?: boolean;
  showTooltip?: boolean;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export const MessageStatusBadge: React.FC<MessageStatusBadgeProps> = ({
  status,
  showIcon = true,
  showTooltip = true,
  size = 'md',
  className = ''
}) => {
  const statusConfig = MESSAGE_STATUSES[status.toLowerCase()] || MESSAGE_STATUSES.pending;
  const Icon = statusConfig.icon;

  const sizeClasses = {
    sm: 'px-2 py-1 text-xs',
    md: 'px-3 py-1.5 text-sm',
    lg: 'px-4 py-2 text-base'
  };

  const iconSizes = {
    sm: 'h-3 w-3',
    md: 'h-4 w-4',
    lg: 'h-5 w-5'
  };

  return (
    <div
      className={`
        inline-flex items-center gap-2 rounded-full font-medium border
        ${statusConfig.color} ${statusConfig.bgColor}
        ${sizeClasses[size]}
        ${statusConfig.pulse ? 'animate-pulse' : ''}
        ${className}
      `}
      title={showTooltip ? statusConfig.description : undefined}
    >
      {showIcon && (
        <Icon className={`${iconSizes[size]} ${statusConfig.pulse ? 'animate-spin' : ''}`} />
      )}
      <span>{statusConfig.label}</span>
    </div>
  );
};

interface PriorityBadgeProps {
  priority: number;
  showIcon?: boolean;
  showTooltip?: boolean;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export const PriorityBadge: React.FC<PriorityBadgeProps> = ({
  priority,
  showIcon = true,
  showTooltip = true,
  size = 'md',
  className = ''
}) => {
  const priorityConfig = PRIORITY_LEVELS[priority] || PRIORITY_LEVELS[5];
  const Icon = priorityConfig.icon;

  const sizeClasses = {
    sm: 'px-2 py-1 text-xs',
    md: 'px-3 py-1.5 text-sm',
    lg: 'px-4 py-2 text-base'
  };

  const iconSizes = {
    sm: 'h-3 w-3',
    md: 'h-4 w-4',
    lg: 'h-5 w-5'
  };

  return (
    <div
      className={`
        inline-flex items-center gap-2 rounded-full font-medium border
        ${priorityConfig.color} ${priorityConfig.bgColor}
        ${sizeClasses[size]}
        ${className}
      `}
      title={showTooltip ? `Priority level ${priority} - ${priorityConfig.label}` : undefined}
    >
      {showIcon && <Icon className={iconSizes[size]} />}
      <span>{priorityConfig.label}</span>
      <span className="opacity-75">({priority})</span>
    </div>
  );
};

interface MessageStatusProgressProps {
  status: string;
  attempts: number;
  maxAttempts: number;
  className?: string;
}

export const MessageStatusProgress: React.FC<MessageStatusProgressProps> = ({
  status,
  attempts,
  maxAttempts,
  className = ''
}) => {
  const statusConfig = MESSAGE_STATUSES[status.toLowerCase()] || MESSAGE_STATUSES.pending;
  const progressPercentage = Math.min((attempts / maxAttempts) * 100, 100);
  
  let progressColor = 'bg-blue-500';
  if (status === 'failed' || status === 'bounced') {
    progressColor = 'bg-red-500';
  } else if (status === 'delivered' || status === 'sent') {
    progressColor = 'bg-green-500';
  } else if (status === 'cancelled') {
    progressColor = 'bg-gray-500';
  }

  return (
    <div className={`space-y-2 ${className}`}>
      <div className="flex items-center justify-between">
        <MessageStatusBadge status={status} size="sm" />
        <span className="text-xs text-gray-500 dark:text-gray-400">
          {attempts}/{maxAttempts} attempts
        </span>
      </div>
      
      <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
        <div
          className={`h-2 rounded-full transition-all duration-300 ${progressColor}`}
          style={{ width: `${progressPercentage}%` }}
        />
      </div>
    </div>
  );
};

export const getStatusIcon = (status: string): React.ComponentType<{ className?: string }> => {
  return MESSAGE_STATUSES[status.toLowerCase()]?.icon || Clock;
};

export const getStatusColor = (status: string): string => {
  return MESSAGE_STATUSES[status.toLowerCase()]?.color || MESSAGE_STATUSES.pending.color;
};

export const getPriorityConfig = (priority: number) => {
  return PRIORITY_LEVELS[priority] || PRIORITY_LEVELS[5];
};