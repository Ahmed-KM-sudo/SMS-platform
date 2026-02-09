import React, { useState } from 'react';
import { 
  BarChart3, 
  PieChart, 
  TrendingUp, 
  TrendingDown, 
  DollarSign, 
  Clock, 
  Users, 
  MessageSquare,
  AlertTriangle,
  CheckCircle,
  Calendar,
  Filter,
  Download,
  RefreshCw
} from 'lucide-react';

interface AnalyticsData {
  // Status distribution
  statusDistribution: {
    delivered: number;
    failed: number;
    pending: number;
    cancelled: number;
  };
  
  // Time-based metrics
  deliveryTrends: Array<{
    date: string;
    delivered: number;
    failed: number;
    total: number;
  }>;
  
  // Cost analysis
  costMetrics: {
    totalCost: number;
    averageCostPerMessage: number;
    costByProvider: Array<{
      provider: string;
      cost: number;
      count: number;
    }>;
  };
  
  // Performance metrics
  performanceMetrics: {
    averageDeliveryTime: number;
    deliveryRate: number;
    retryRate: number;
    errorRate: number;
  };
  
  // Error analysis
  errorAnalysis: Array<{
    error: string;
    count: number;
    percentage: number;
  }>;
  
  // Campaign performance
  campaignPerformance: Array<{
    campaignId: number;
    campaignName: string;
    totalMessages: number;
    deliveryRate: number;
    cost: number;
  }>;
}

interface MessageAnalyticsProps {
  className?: string;
}

// Mock analytics data
const mockAnalyticsData: AnalyticsData = {
  statusDistribution: {
    delivered: 8542,
    failed: 234,
    pending: 45,
    cancelled: 12
  },
  deliveryTrends: Array.from({ length: 7 }, (_, i) => {
    const date = new Date();
    date.setDate(date.getDate() - (6 - i));
    return {
      date: date.toISOString().split('T')[0],
      delivered: Math.floor(Math.random() * 1000) + 500,
      failed: Math.floor(Math.random() * 50) + 10,
      total: 0
    };
  }).map(item => ({ ...item, total: item.delivered + item.failed })),
  costMetrics: {
    totalCost: 642.35,
    averageCostPerMessage: 0.0073,
    costByProvider: [
      { provider: 'Twilio', cost: 456.78, count: 6234 },
      { provider: 'AWS SNS', cost: 185.57, count: 2599 }
    ]
  },
  performanceMetrics: {
    averageDeliveryTime: 2.3,
    deliveryRate: 97.3,
    retryRate: 8.2,
    errorRate: 2.7
  },
  errorAnalysis: [
    { error: 'Invalid phone number', count: 145, percentage: 62.0 },
    { error: 'Network timeout', count: 54, percentage: 23.1 },
    { error: 'Rate limit exceeded', count: 23, percentage: 9.8 },
    { error: 'Carrier blocked', count: 12, percentage: 5.1 }
  ],
  campaignPerformance: [
    {
      campaignId: 5,
      campaignName: 'Summer Sale 2024',
      totalMessages: 3456,
      deliveryRate: 98.2,
      cost: 251.23
    },
    {
      campaignId: 3,
      campaignName: 'Order Notifications',
      totalMessages: 5621,
      deliveryRate: 96.8,
      cost: 391.12
    }
  ]
};

const MessageAnalytics: React.FC<MessageAnalyticsProps> = ({ className = '' }) => {
  const [analyticsData] = useState<AnalyticsData>(mockAnalyticsData);
  const [dateRange, setDateRange] = useState({ start: '', end: '' });
  const [isLoading, setIsLoading] = useState(false);

  // Export analytics data to CSV
  const handleExportReport = () => {
    try {
      // Prepare CSV content with multiple sections
      const csvSections: string[] = [];
      
      // Section 1: Overall Performance Metrics
      csvSections.push('PERFORMANCE METRICS');
      csvSections.push('Metric,Value');
      csvSections.push(`Delivery Rate,${analyticsData.performanceMetrics.deliveryRate}%`);
      csvSections.push(`Average Delivery Time,${analyticsData.performanceMetrics.averageDeliveryTime}s`);
      csvSections.push(`Error Rate,${analyticsData.performanceMetrics.errorRate}%`);
      csvSections.push(`Retry Rate,${analyticsData.performanceMetrics.retryRate}%`);
      csvSections.push('');
      
      // Section 2: Status Distribution
      csvSections.push('STATUS DISTRIBUTION');
      csvSections.push('Status,Count,Percentage');
      const totalMessages = Object.values(analyticsData.statusDistribution).reduce((a, b) => a + b, 0);
      Object.entries(analyticsData.statusDistribution).forEach(([status, count]) => {
        const percentage = ((count / totalMessages) * 100).toFixed(2);
        csvSections.push(`${status},${count},${percentage}%`);
      });
      csvSections.push('');
      
      // Section 3: Cost Metrics
      csvSections.push('COST ANALYSIS');
      csvSections.push('Metric,Value');
      csvSections.push(`Total Cost,$${analyticsData.costMetrics.totalCost.toFixed(2)}`);
      csvSections.push(`Average Cost Per Message,$${analyticsData.costMetrics.averageCostPerMessage.toFixed(4)}`);
      csvSections.push('');
      csvSections.push('Cost By Provider');
      csvSections.push('Provider,Cost,Message Count,Avg Cost');
      analyticsData.costMetrics.costByProvider.forEach(provider => {
        const avgCost = (provider.cost / provider.count).toFixed(4);
        csvSections.push(`${provider.provider},$${provider.cost.toFixed(2)},${provider.count},$${avgCost}`);
      });
      csvSections.push('');
      
      // Section 4: Error Analysis
      csvSections.push('ERROR ANALYSIS');
      csvSections.push('Error Type,Count,Percentage');
      analyticsData.errorAnalysis.forEach(error => {
        csvSections.push(`"${error.error}",${error.count},${error.percentage.toFixed(1)}%`);
      });
      csvSections.push('');
      
      // Section 5: Delivery Trends
      csvSections.push('DELIVERY TRENDS');
      csvSections.push('Date,Delivered,Failed,Total,Success Rate');
      analyticsData.deliveryTrends.forEach(trend => {
        const successRate = ((trend.delivered / trend.total) * 100).toFixed(2);
        csvSections.push(`${trend.date},${trend.delivered},${trend.failed},${trend.total},${successRate}%`);
      });
      csvSections.push('');
      
      // Section 6: Campaign Performance
      csvSections.push('CAMPAIGN PERFORMANCE');
      csvSections.push('Campaign ID,Campaign Name,Total Messages,Delivery Rate,Total Cost,Cost Per Message');
      analyticsData.campaignPerformance.forEach(campaign => {
        const costPerMessage = (campaign.cost / campaign.totalMessages).toFixed(4);
        csvSections.push(`${campaign.campaignId},"${campaign.campaignName}",${campaign.totalMessages},${campaign.deliveryRate}%,$${campaign.cost.toFixed(2)},$${costPerMessage}`);
      });
      
      // Generate filename with date range or current date
      const dateStr = dateRange.start && dateRange.end 
        ? `${dateRange.start}_to_${dateRange.end}`
        : new Date().toISOString().split('T')[0];
      
      // Create and download CSV file
      const csvContent = csvSections.join('\n');
      const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `message_analytics_report_${dateStr}.csv`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
      
      console.log('✅ Analytics report exported successfully');
    } catch (error) {
      console.error('❌ Error exporting analytics report:', error);
      alert('Failed to export report. Please try again.');
    }
  };

  // Calculate trend changes (mock calculation)
  const calculateTrend = (current: number, previous: number): { value: number; isPositive: boolean } => {
    const change = ((current - previous) / previous) * 100;
    return { value: Math.abs(change), isPositive: change >= 0 };
  };

  // Render a simple bar chart (you could use a library like recharts for more advanced charts)
  const SimpleBarChart: React.FC<{ data: Array<{ label: string; value: number; color: string }> }> = ({ data }) => {
    const maxValue = Math.max(...data.map(item => item.value));
    
    return (
      <div className="space-y-3">
        {data.map((item, index) => (
          <div key={index} className="flex items-center space-x-3">
            <div className="w-20 text-sm text-gray-600 dark:text-gray-400 text-right">
              {item.label}
            </div>
            <div className="flex-1 bg-gray-200 dark:bg-gray-700 rounded-full h-4 relative">
              <div
                className={`h-4 rounded-full ${item.color}`}
                style={{ width: `${(item.value / maxValue) * 100}%` }}
              />
              <span className="absolute right-2 top-0 text-xs text-gray-900 dark:text-white leading-4">
                {item.value.toLocaleString()}
              </span>
            </div>
          </div>
        ))}
      </div>
    );
  };

  const statusChartData = [
    { label: 'Delivered', value: analyticsData.statusDistribution.delivered, color: 'bg-green-500' },
    { label: 'Failed', value: analyticsData.statusDistribution.failed, color: 'bg-red-500' },
    { label: 'Pending', value: analyticsData.statusDistribution.pending, color: 'bg-yellow-500' },
    { label: 'Cancelled', value: analyticsData.statusDistribution.cancelled, color: 'bg-gray-500' }
  ];

  return (
    <div className={`space-y-6 ${className}`}>
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white flex items-center">
            <BarChart3 className="h-6 w-6 mr-2 text-blue-600 dark:text-blue-400" />
            Message Analytics
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            Comprehensive analytics and insights for message delivery performance
          </p>
        </div>
        
        <div className="flex items-center space-x-3">
          <button
            onClick={handleExportReport}
            className="flex items-center px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
            title="Export analytics report to CSV"
          >
            <Download className="h-4 w-4 mr-2" />
            Export Report
          </button>
          
          <button
            onClick={() => setIsLoading(true)}
            disabled={isLoading}
            className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 transition-colors"
            title="Refresh analytics data"
          >
            <RefreshCw className={`h-4 w-4 mr-2 ${isLoading ? 'animate-spin' : ''}`} />
            Refresh
          </button>
        </div>
      </div>

      {/* Date Range Filter */}
      <div className="bg-white dark:bg-gray-800 rounded-lg p-4 border border-gray-200 dark:border-gray-700">
        <div className="flex items-center space-x-4">
          <Filter className="h-5 w-5 text-gray-500" />
          <div className="flex items-center space-x-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                From Date
              </label>
              <input
                type="date"
                value={dateRange.start}
                onChange={(e) => setDateRange(prev => ({ ...prev, start: e.target.value }))}
                className="px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-white text-sm"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                To Date
              </label>
              <input
                type="date"
                value={dateRange.end}
                onChange={(e) => setDateRange(prev => ({ ...prev, end: e.target.value }))}
                className="px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-white text-sm"
              />
            </div>
            <button
              onClick={() => setDateRange({ start: '', end: '' })}
              className="mt-6 px-4 py-2 text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white border border-gray-300 dark:border-gray-600 rounded-md"
            >
              Clear
            </button>
          </div>
        </div>
      </div>

      {/* Key Performance Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white dark:bg-gray-800 rounded-lg p-6 border border-gray-200 dark:border-gray-700">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Delivery Rate</p>
              <p className="text-3xl font-bold text-green-600 dark:text-green-400">
                {analyticsData.performanceMetrics.deliveryRate}%
              </p>
            </div>
            <div className="p-3 bg-green-100 dark:bg-green-900/20 rounded-lg">
              <TrendingUp className="h-6 w-6 text-green-600 dark:text-green-400" />
            </div>
          </div>
          <div className="mt-4 flex items-center text-sm">
            <TrendingUp className="h-4 w-4 text-green-500 mr-1" />
            <span className="text-green-600 dark:text-green-400">+2.3%</span>
            <span className="text-gray-500 dark:text-gray-400 ml-2">vs last week</span>
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-lg p-6 border border-gray-200 dark:border-gray-700">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Avg Delivery Time</p>
              <p className="text-3xl font-bold text-blue-600 dark:text-blue-400">
                {analyticsData.performanceMetrics.averageDeliveryTime}s
              </p>
            </div>
            <div className="p-3 bg-blue-100 dark:bg-blue-900/20 rounded-lg">
              <Clock className="h-6 w-6 text-blue-600 dark:text-blue-400" />
            </div>
          </div>
          <div className="mt-4 flex items-center text-sm">
            <TrendingDown className="h-4 w-4 text-green-500 mr-1" />
            <span className="text-green-600 dark:text-green-400">-0.8s</span>
            <span className="text-gray-500 dark:text-gray-400 ml-2">improved</span>
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-lg p-6 border border-gray-200 dark:border-gray-700">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Total Cost</p>
              <p className="text-3xl font-bold text-yellow-600 dark:text-yellow-400">
                ${analyticsData.costMetrics.totalCost.toFixed(2)}
              </p>
            </div>
            <div className="p-3 bg-yellow-100 dark:bg-yellow-900/20 rounded-lg">
              <DollarSign className="h-6 w-6 text-yellow-600 dark:text-yellow-400" />
            </div>
          </div>
          <div className="mt-4 flex items-center text-sm">
            <span className="text-gray-600 dark:text-gray-400">
              ${analyticsData.costMetrics.averageCostPerMessage.toFixed(4)} per message
            </span>
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-lg p-6 border border-gray-200 dark:border-gray-700">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Error Rate</p>
              <p className="text-3xl font-bold text-red-600 dark:text-red-400">
                {analyticsData.performanceMetrics.errorRate}%
              </p>
            </div>
            <div className="p-3 bg-red-100 dark:bg-red-900/20 rounded-lg">
              <AlertTriangle className="h-6 w-6 text-red-600 dark:text-red-400" />
            </div>
          </div>
          <div className="mt-4 flex items-center text-sm">
            <TrendingDown className="h-4 w-4 text-green-500 mr-1" />
            <span className="text-green-600 dark:text-green-400">-1.2%</span>
            <span className="text-gray-500 dark:text-gray-400 ml-2">improvement</span>
          </div>
        </div>
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Status Distribution */}
        <div className="bg-white dark:bg-gray-800 rounded-lg p-6 border border-gray-200 dark:border-gray-700">
          <div className="flex items-center mb-4">
            <PieChart className="h-5 w-5 text-gray-500 mr-2" />
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Message Status Distribution</h3>
          </div>
          <SimpleBarChart data={statusChartData} />
          <div className="mt-4 text-sm text-gray-500 dark:text-gray-400">
            Total: {Object.values(analyticsData.statusDistribution).reduce((a, b) => a + b, 0).toLocaleString()} messages
          </div>
        </div>

        {/* Delivery Trends */}
        <div className="bg-white dark:bg-gray-800 rounded-lg p-6 border border-gray-200 dark:border-gray-700">
          <div className="flex items-center mb-4">
            <TrendingUp className="h-5 w-5 text-gray-500 mr-2" />
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">7-Day Delivery Trend</h3>
          </div>
          <div className="space-y-3">
            {analyticsData.deliveryTrends.map((trend, index) => (
              <div key={index} className="flex items-center justify-between">
                <div className="text-sm text-gray-600 dark:text-gray-400">
                  {new Date(trend.date).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}
                </div>
                <div className="flex items-center space-x-4">
                  <div className="flex items-center space-x-2">
                    <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                    <span className="text-sm text-gray-900 dark:text-white">{trend.delivered}</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <div className="w-3 h-3 bg-red-500 rounded-full"></div>
                    <span className="text-sm text-gray-900 dark:text-white">{trend.failed}</span>
                  </div>
                  <div className="text-sm font-medium text-gray-900 dark:text-white">
                    {((trend.delivered / trend.total) * 100).toFixed(1)}%
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Error Analysis and Cost Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Error Analysis */}
        <div className="bg-white dark:bg-gray-800 rounded-lg p-6 border border-gray-200 dark:border-gray-700">
          <div className="flex items-center mb-4">
            <AlertTriangle className="h-5 w-5 text-red-500 mr-2" />
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Error Analysis</h3>
          </div>
          <div className="space-y-4">
            {analyticsData.errorAnalysis.map((error, index) => (
              <div key={index} className="flex items-center justify-between">
                <div className="flex-1">
                  <div className="text-sm font-medium text-gray-900 dark:text-white">
                    {error.error}
                  </div>
                  <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2 mt-1">
                    <div
                      className="bg-red-500 h-2 rounded-full"
                      style={{ width: `${error.percentage}%` }}
                    />
                  </div>
                </div>
                <div className="ml-4 text-right">
                  <div className="text-sm font-medium text-gray-900 dark:text-white">
                    {error.count}
                  </div>
                  <div className="text-xs text-gray-500 dark:text-gray-400">
                    {error.percentage.toFixed(1)}%
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Cost Breakdown */}
        <div className="bg-white dark:bg-gray-800 rounded-lg p-6 border border-gray-200 dark:border-gray-700">
          <div className="flex items-center mb-4">
            <DollarSign className="h-5 w-5 text-yellow-500 mr-2" />
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Cost Breakdown by Provider</h3>
          </div>
          <div className="space-y-4">
            {analyticsData.costMetrics.costByProvider.map((provider, index) => (
              <div key={index} className="flex items-center justify-between">
                <div className="flex-1">
                  <div className="text-sm font-medium text-gray-900 dark:text-white">
                    {provider.provider}
                  </div>
                  <div className="text-xs text-gray-500 dark:text-gray-400">
                    {provider.count.toLocaleString()} messages
                  </div>
                  <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2 mt-1">
                    <div
                      className="bg-yellow-500 h-2 rounded-full"
                      style={{ width: `${(provider.cost / analyticsData.costMetrics.totalCost) * 100}%` }}
                    />
                  </div>
                </div>
                <div className="ml-4 text-right">
                  <div className="text-sm font-medium text-gray-900 dark:text-white">
                    ${provider.cost.toFixed(2)}
                  </div>
                  <div className="text-xs text-gray-500 dark:text-gray-400">
                    ${(provider.cost / provider.count).toFixed(4)}/msg
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Campaign Performance Table */}
      <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700">
        <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-700">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white flex items-center">
            <BarChart3 className="h-5 w-5 mr-2" />
            Campaign Performance
          </h3>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
            <thead className="bg-gray-50 dark:bg-gray-900">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                  Campaign
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                  Messages
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                  Delivery Rate
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                  Total Cost
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                  Cost per Message
                </th>
              </tr>
            </thead>
            <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
              {analyticsData.campaignPerformance.map((campaign) => (
                <tr key={campaign.campaignId} className="hover:bg-gray-50 dark:hover:bg-gray-700">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div>
                      <div className="text-sm font-medium text-gray-900 dark:text-white">
                        {campaign.campaignName}
                      </div>
                      <div className="text-sm text-gray-500 dark:text-gray-400">
                        ID: {campaign.campaignId}
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-white">
                    {campaign.totalMessages.toLocaleString()}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      <div className="text-sm font-medium text-gray-900 dark:text-white">
                        {campaign.deliveryRate.toFixed(1)}%
                      </div>
                      {campaign.deliveryRate >= 95 ? (
                        <CheckCircle className="ml-2 h-4 w-4 text-green-500" />
                      ) : campaign.deliveryRate >= 90 ? (
                        <AlertTriangle className="ml-2 h-4 w-4 text-yellow-500" />
                      ) : (
                        <AlertTriangle className="ml-2 h-4 w-4 text-red-500" />
                      )}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900 dark:text-white">
                    ${campaign.cost.toFixed(2)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">
                    ${(campaign.cost / campaign.totalMessages).toFixed(4)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default MessageAnalytics;