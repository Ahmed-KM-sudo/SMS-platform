import React from 'react';
import { LucideIcon } from 'lucide-react';

interface StatsCardProps {
  title: string;
  value: string | number;
  icon: LucideIcon;
  color: 'blue' | 'green' | 'yellow' | 'red' | 'purple' | 'indigo';
  trend?: {
    value: number;
    label: string;
  };
  loading?: boolean;
}

const colorClasses = {
  blue: {
    bg: 'bg-blue-50 dark:bg-blue-900/20',
    icon: 'text-blue-600 dark:text-blue-400',
    border: 'border-blue-200 dark:border-blue-800',
  },
  green: {
    bg: 'bg-green-50 dark:bg-green-900/20',
    icon: 'text-green-600 dark:text-green-400',
    border: 'border-green-200 dark:border-green-800',
  },
  yellow: {
    bg: 'bg-yellow-50 dark:bg-yellow-900/20',
    icon: 'text-yellow-600 dark:text-yellow-400',
    border: 'border-yellow-200 dark:border-yellow-800',
  },
  red: {
    bg: 'bg-red-50 dark:bg-red-900/20',
    icon: 'text-red-600 dark:text-red-400',
    border: 'border-red-200 dark:border-red-800',
  },
  purple: {
    bg: 'bg-purple-50 dark:bg-purple-900/20',
    icon: 'text-purple-600 dark:text-purple-400',
    border: 'border-purple-200 dark:border-purple-800',
  },
  indigo: {
    bg: 'bg-indigo-50 dark:bg-indigo-900/20',
    icon: 'text-indigo-600 dark:text-indigo-400',
    border: 'border-indigo-200 dark:border-indigo-800',
  },
};

const StatsCard: React.FC<StatsCardProps> = ({ title, value, icon: Icon, color, trend, loading }) => {
  const colorClass = colorClasses[color];

  if (loading) {
    return (
      <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-premium border border-gray-100 dark:border-gray-700">
        <div className="animate-pulse">
          <div className="flex items-center justify-between">
            <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-1/2"></div>
            <div className={`h-12 w-12 ${colorClass.bg} rounded-xl opacity-50`}></div>
          </div>
          <div className="mt-4 h-8 bg-gray-200 dark:bg-gray-700 rounded w-1/3"></div>
          <div className="mt-2 h-3 bg-gray-200 dark:bg-gray-700 rounded w-1/4"></div>
        </div>
      </div>
    );
  }

  return (
    <div className={`group bg-white dark:bg-gray-800 p-6 rounded-xl shadow-premium hover:shadow-premium-hover border border-gray-100 dark:border-gray-700 transition-all duration-300 hover:-translate-y-1`}>
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-semibold text-gray-500 dark:text-gray-400 mb-1 tracking-wide uppercase">{title}</p>
          <p className="text-2xl font-display font-bold text-gray-900 dark:text-white tracking-tight">{value}</p>
          {trend && (
            <div className={`flex items-center text-xs font-medium mt-2 px-2 py-1 rounded-md w-fit ${trend.value >= 0
                ? 'bg-green-50 text-green-700 dark:bg-green-900/30 dark:text-green-400'
                : 'bg-red-50 text-red-700 dark:bg-red-900/30 dark:text-red-400'
              }`}>
              <span className="mr-1">{trend.value >= 0 ? '+' : ''}{trend.value}%</span>
              <span className="opacity-80">{trend.label}</span>
            </div>
          )}
        </div>
        <div className={`${colorClass.bg} p-3 rounded-xl shadow-sm group-hover:shadow-md transition-all`}>
          <Icon className={`h-6 w-6 ${colorClass.icon}`} />
        </div>
      </div>
    </div>
  );
};

export default StatsCard;
