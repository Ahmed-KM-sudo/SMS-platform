import React, { useState } from 'react';
import { useTrends, useSegmentPerformance, useCampaignRoi } from '../../hooks/useAnalytics';
import { useDashboardStats } from '../../hooks/useReports';
import { usePerformanceAnalytics } from '../../hooks/usePerformanceAnalytics';
import { BarChart, Bar, XAxis, YAxis, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell, LineChart, Line, AreaChart, Area, CartesianGrid } from 'recharts';
import { ArrowUpRight, ArrowDownRight, TrendingUp, Users, MessageSquare, DollarSign, Activity, RefreshCw, PieChart as PieChartIcon, BarChart2, TrendingUpIcon, Loader2 } from 'lucide-react';

const StatsCard: React.FC<{ title: string, value: number | string, icon: React.ReactNode, color: string }> = ({ title, value, icon, color }) => {
  return (
    <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-md">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm text-gray-500 dark:text-gray-400">{title}</p>
          <p className="text-2xl font-bold text-gray-900 dark:text-white mt-1">{value}</p>
        </div>
        <div className={`p-3 rounded-full ${color}`}>
          {icon}
        </div>
      </div>
    </div>
  );
};

const TrendCard: React.FC<{ title: string, value: number, period: string }> = ({ title, value, period }) => {
  const isPositive = value >= 0;
  return (
    <div className="bg-white dark:bg-gray-800 p-4 rounded-lg shadow">
      <p className="text-sm text-gray-500">{title}</p>
      <div className="flex items-center mt-1">
        <p className={`text-2xl font-bold ${isPositive ? 'text-green-500' : 'text-red-500'}`}>
          {(value * 100).toFixed(1)}%
        </p>
        {isPositive ? <ArrowUpRight className="h-5 w-5 text-green-500 ml-2" /> : <ArrowDownRight className="h-5 w-5 text-red-500 ml-2" />}
      </div>
      <p className="text-xs text-gray-400 mt-1">{period}</p>
    </div>
  );
};

const AdvancedDashboard: React.FC = () => {
  const { data: trends, isLoading: isLoadingTrends } = useTrends();
  const { data: segmentPerf, isLoading: isLoadingSegments } = useSegmentPerformance();
  const { data: dashboardStats, isLoading: isLoadingStats } = useDashboardStats();
  const { data: roiData, isLoading: isLoadingRoi } = useCampaignRoi(1);
  const { data: performanceData, isLoading: isLoadingPerformance } = usePerformanceAnalytics(30);

  const [activeChart, setActiveChart] = useState<'delivery' | 'trend' | 'volume'>('delivery');

  const segmentData = segmentPerf ? Object.entries(segmentPerf).map(([name, value]) => ({ name, value })) : [];

  // Transform API data for charts - use real data from API
  const deliveryRateData = performanceData?.daily_volumes?.map((item, index) => {
    // Calculate delivery rate from the daily data
    const dayName = new Date(item.date).toLocaleDateString('fr-FR', { weekday: 'short' });
    return {
      name: dayName,
      rate: performanceData.delivery_rate || 0
    };
  }) || [];

  // Transform monthly trends data from API
  const monthlyTrendData = performanceData?.monthly_trends?.map((item) => ({
    month: item.month,
    sent: item.delivered + item.failed,
    delivered: item.delivered,
    failed: item.failed
  })) || [];

  // Transform daily volumes data from API
  const dailyVolumeData = performanceData?.daily_volumes?.map((item) => {
    const dayName = new Date(item.date).toLocaleDateString('fr-FR', { weekday: 'short' });
    return {
      day: dayName,
      volume: item.volume
    };
  }) || [];

  const COLORS = ['#6366f1', '#10b981', '#f59e0b', '#ec4899'];

  return (
    <div className="space-y-6 pb-2">
      <h2 className="text-2xl font-display font-bold text-gray-900 dark:text-white">Platform Overview</h2>

      {/* Dashboard Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {isLoadingStats ? (
          <div className="col-span-4 text-center">Loading platform stats...</div>
        ) : dashboardStats ? (
          <>
            <StatsCard
              title="Total Campaigns"
              value={dashboardStats.total_campaigns}
              icon={<Activity className="h-6 w-6 text-white" />}
              color="bg-indigo-500"
            />
            <StatsCard
              title="Total Contacts"
              value={dashboardStats.total_contacts.toLocaleString()}
              icon={<Users className="h-6 w-6 text-white" />}
              color="bg-green-500"
            />
            <StatsCard
              title="Messages Sent"
              value={dashboardStats.total_sms_sent.toLocaleString()}
              icon={<MessageSquare className="h-6 w-6 text-white" />}
              color="bg-purple-500"
            />
            <StatsCard
              title="Delivery Rate"
              value={`${(dashboardStats.overall_delivery_rate * 100).toFixed(1)}%`}
              icon={<TrendingUp className="h-6 w-6 text-white" />}
              color="bg-blue-500"
            />
          </>
        ) : null}
      </div>

      <h3 className="text-xl font-display font-bold text-gray-900 dark:text-white">Performance Trends</h3>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {isLoadingTrends ? <p>Loading trends...</p> : (
          <>
            <TrendCard title="Engagement Change" value={trends?.week_over_week_change || 0} period="vs. last week" />
            <TrendCard title="Engagement Change" value={trends?.month_over_month_change || 0} period="vs. last month" />
          </>
        )}
        {isLoadingRoi ? <p>Loading ROI...</p> : (
          <div className="bg-white dark:bg-gray-800 p-4 rounded-xl shadow-premium hover:shadow-premium-hover transition-all duration-300">
            <p className="text-sm font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide">Campaign 1 ROI</p>
            <p className="text-2xl font-display font-bold text-indigo-600 dark:text-indigo-400 mt-1">{roiData?.roi_percent.toFixed(1)}%</p>
          </div>
        )}
      </div>

      <div>
        <h3 className="text-xl font-display font-bold mb-4">Segment Performance</h3>
        <div className="bg-white dark:bg-gray-800 p-4 rounded-xl shadow-premium h-80">
          {isLoadingSegments ? <p>Loading segment data...</p> : (
            <ResponsiveContainer>
              <BarChart data={segmentData}>
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip cursor={{ fill: '#f0f9ff' }} contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)' }} />
                <Bar dataKey="value" fill="#6366f1" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>

      {/* Performance Analytics Section */}
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-premium overflow-hidden">
        <div className="border-b border-gray-100 dark:border-gray-700 p-4">
          <div className="flex items-center justify-between">
            <h3 className="text-xl font-display font-bold text-gray-900 dark:text-white">Performance Analytics</h3>
            <div className="flex items-center gap-2">
              {isLoadingPerformance && (
                <Loader2 className="h-4 w-4 animate-spin text-indigo-500" />
              )}
              <div className="flex items-center gap-1">
                <div className={`w-2 h-2 rounded-full ${isLoadingPerformance ? 'bg-amber-500' : 'bg-emerald-500 animate-pulse'}`}></div>
                <span className="text-sm text-gray-500 dark:text-gray-400">
                  {isLoadingPerformance ? 'Loading...' : 'Live Data'}
                </span>
              </div>
            </div>
          </div>

          {/* Tab Buttons */}
          <div className="flex gap-2 mt-4">
            <button
              onClick={() => setActiveChart('delivery')}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-all duration-200 ${activeChart === 'delivery'
                ? 'bg-indigo-50 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-300 font-semibold shadow-sm'
                : 'text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-700'
                }`}
            >
              <PieChartIcon className="h-4 w-4" />
              <span className="text-sm">Delivery Rate</span>
            </button>
            <button
              onClick={() => setActiveChart('trend')}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-all duration-200 ${activeChart === 'trend'
                ? 'bg-indigo-50 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-300 font-semibold shadow-sm'
                : 'text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-700'
                }`}
            >
              <BarChart2 className="h-4 w-4" />
              <span className="text-sm">Monthly Trend</span>
            </button>
            <button
              onClick={() => setActiveChart('volume')}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-all duration-200 ${activeChart === 'volume'
                ? 'bg-indigo-50 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-300 font-semibold shadow-sm'
                : 'text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-700'
                }`}
            >
              <TrendingUpIcon className="h-4 w-4" />
              <span className="text-sm">Daily Volume</span>
            </button>
          </div>
        </div>

        {/* Chart Content */}
        <div className="p-6">
          <div className="h-80">
            {isLoadingPerformance ? (
              <div className="flex items-center justify-center h-full">
                <div className="text-center">
                  <Loader2 className="h-8 w-8 animate-spin text-indigo-500 mx-auto mb-2" />
                  <p className="text-gray-500 dark:text-gray-400">Chargement des données analytiques...</p>
                </div>
              </div>
            ) : (
              <>
                {activeChart === 'delivery' && (
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={dailyVolumeData.length > 0 ? dailyVolumeData.map((d, i) => ({
                      name: d.day,
                      rate: performanceData?.delivery_rate || 0,
                      volume: d.volume
                    })) : []}>
                      <CartesianGrid strokeDasharray="3 3" className="stroke-gray-100 dark:stroke-gray-700/50" vertical={false} />
                      <XAxis dataKey="name" axisLine={false} tickLine={false} className="text-gray-400 text-xs" />
                      <YAxis axisLine={false} tickLine={false} className="text-gray-400 text-xs" domain={[0, 100]} />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: 'rgba(255, 255, 255, 0.9)',
                          border: 'none',
                          borderRadius: '12px',
                          boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)'
                        }}
                        formatter={(value: number) => [`${value.toFixed(1)}%`, 'Taux de livraison']}
                      />
                      <Legend />
                      <Line
                        type="monotone"
                        dataKey="rate"
                        stroke="#6366f1"
                        strokeWidth={3}
                        name="Taux de Livraison (%)"
                        dot={{ fill: '#6366f1', r: 4, strokeWidth: 2, stroke: '#fff' }}
                        activeDot={{ r: 6, strokeWidth: 0 }}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                )}

                {activeChart === 'trend' && (
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={monthlyTrendData} barSize={20}>
                      <CartesianGrid strokeDasharray="3 3" className="stroke-gray-100 dark:stroke-gray-700/50" vertical={false} />
                      <XAxis dataKey="month" axisLine={false} tickLine={false} className="text-gray-400 text-xs" />
                      <YAxis axisLine={false} tickLine={false} className="text-gray-400 text-xs" />
                      <Tooltip
                        cursor={{ fill: '#f8fafc' }}
                        contentStyle={{
                          backgroundColor: 'rgba(255, 255, 255, 0.9)',
                          border: 'none',
                          borderRadius: '12px',
                          boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)'
                        }}
                      />
                      <Legend />
                      <Bar dataKey="sent" fill="#6366f1" name="Envoyés" radius={[4, 4, 0, 0]} />
                      <Bar dataKey="delivered" fill="#10b981" name="Livrés" radius={[4, 4, 0, 0]} />
                      <Bar dataKey="failed" fill="#ef4444" name="Échoués" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                )}

                {activeChart === 'volume' && (
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={dailyVolumeData}>
                      <defs>
                        <linearGradient id="colorVolume" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.3} />
                          <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" className="stroke-gray-100 dark:stroke-gray-700/50" vertical={false} />
                      <XAxis dataKey="day" axisLine={false} tickLine={false} className="text-gray-400 text-xs" />
                      <YAxis axisLine={false} tickLine={false} className="text-gray-400 text-xs" />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: 'rgba(255, 255, 255, 0.9)',
                          border: 'none',
                          borderRadius: '12px',
                          boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)'
                        }}
                      />
                      <Legend />
                      <Area
                        type="monotone"
                        dataKey="volume"
                        stroke="#8b5cf6"
                        strokeWidth={3}
                        fillOpacity={1}
                        fill="url(#colorVolume)"
                        name="Volume Quotidien"
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                )}
              </>
            )}
          </div>

          {/* Summary Stats */}
          {performanceData && !isLoadingPerformance && (
            <div className="mt-4 grid grid-cols-3 gap-4 pt-4 border-t border-gray-100 dark:border-gray-700 text-center">
              <div>
                <p className="text-2xl font-display font-bold text-emerald-500">{performanceData.total_delivered.toLocaleString()}</p>
                <p className="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wide mt-1">Livrés</p>
              </div>
              <div>
                <p className="text-2xl font-display font-bold text-rose-500">{performanceData.total_failed.toLocaleString()}</p>
                <p className="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wide mt-1">Échoués</p>
              </div>
              <div>
                <p className="text-2xl font-display font-bold text-indigo-500">{performanceData.delivery_rate}%</p>
                <p className="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wide mt-1">Taux</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AdvancedDashboard;
