import React, { useState } from 'react';
import { useDashboardStats } from '../hooks/useDashboard';
import { useContactLists } from '../hooks/useContactLists';
import { useMailingLists } from '../hooks/useMailingLists';
import { useAuth } from '../hooks/useAuth';
import { usePermissions } from '../hooks/usePermissions';
import StatsCard from '../components/dashboard/StatsCard';
import PerformanceCharts from '../components/dashboard/PerformanceCharts';
import {
  BarChart3,
  Users,
  MessageSquare,
  DollarSign,
  TrendingUp,
  CheckCircle,
  XCircle,
  Activity,
  RefreshCw,
  Bell,
  Settings,
  UserCheck,
  Mail,
  Shield
} from 'lucide-react';
import { useQueryClient } from 'react-query';

const DashboardPage: React.FC = () => {
  const { user } = useAuth();
  const permissions = usePermissions();
  const { data: stats, isLoading, isError, dataUpdatedAt } = useDashboardStats();
  const { data: contactLists, isLoading: contactListsLoading } = useContactLists();
  const { data: mailingLists, isLoading: mailingListsLoading } = useMailingLists();
  const [lastRefresh, setLastRefresh] = useState<Date | null>(null);
  const queryClient = useQueryClient();

  // Format currency
  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 2,
    }).format(amount);
  };

  // Format percentage
  const formatPercentage = (value: number) => {
    return `${value.toFixed(1)}%`;
  };

  // Calculate additional metrics
  const costPerMessage = stats && stats.total_sms_sent > 0
    ? stats.total_cost / stats.total_sms_sent
    : 0;

  const successRate = stats ? stats.overall_delivery_rate : 0;

  // Calculate list statistics
  const totalContactLists = contactLists ? contactLists.length : 0;
  const totalMailingLists = mailingLists ? mailingLists.length : 0;

  // Calculate total contacts across all contact lists
  const totalContactsInLists = contactLists ?
    contactLists.reduce((sum, list) => sum + (list.contacts?.length || 0), 0) : 0;

  // Calculate total contacts across all mailing lists
  const totalContactsInMailingLists = mailingLists ?
    mailingLists.reduce((sum, list) => sum + (list.contacts?.length || 0), 0) : 0;

  // Manual refresh function
  const handleRefresh = async () => {
    setLastRefresh(new Date());
    await Promise.all([
      queryClient.invalidateQueries('dashboard-stats'),
      queryClient.invalidateQueries(['contactLists']),
      queryClient.invalidateQueries(['mailingLists'])
    ]);
  };

  // Calculate time since last update
  const getTimeSinceUpdate = () => {
    if (!dataUpdatedAt) return '';
    const now = new Date();
    const updated = new Date(dataUpdatedAt);
    const diffInMinutes = Math.floor((now.getTime() - updated.getTime()) / (1000 * 60));

    if (diffInMinutes === 0) return 'À l\'instant';
    if (diffInMinutes === 1) return 'Il y a 1 minute';
    if (diffInMinutes < 60) return `Il y a ${diffInMinutes} minutes`;

    const diffInHours = Math.floor(diffInMinutes / 60);
    if (diffInHours === 1) return 'Il y a 1 heure';
    return `Il y a ${diffInHours} heures`;
  };

  return (
    <div className="space-y-6">
      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatsCard
          title="Total Campagnes"
          value={stats?.total_campaigns ?? 0}
          icon={BarChart3}
          color="blue"
          loading={isLoading}
          trend={{
            value: 12.5,
            label: 'du mois dernier'
          }}
        />
        <StatsCard
          title="Total Contacts"
          value={stats?.total_contacts.toLocaleString() ?? '0'}
          icon={Users}
          color="green"
          loading={isLoading}
          trend={{
            value: 8.3,
            label: 'du mois dernier'
          }}
        />
        <StatsCard
          title="Messages Envoyés"
          value={stats?.total_sms_sent.toLocaleString() ?? '0'}
          icon={MessageSquare}
          color="purple"
          loading={isLoading}
          trend={{
            value: 23.1,
            label: 'du mois dernier'
          }}
        />
        <StatsCard
          title="Listes de Contacts"
          value={totalContactLists.toLocaleString()}
          icon={UserCheck}
          color="yellow"
          loading={contactListsLoading}
          trend={{
            value: totalContactLists > 0 ? 8.5 : 0,
            label: `${totalContactsInLists} contacts au total`
          }}
        />
      </div>

      {/* Performance Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatsCard
          title="Taux de Livraison"
          value={stats ? formatPercentage(stats.overall_delivery_rate) : '0%'}
          icon={TrendingUp}
          color="green"
          loading={isLoading}
          trend={{
            value: 2.1,
            label: 'du mois dernier'
          }}
        />
        <StatsCard
          title="Livrés avec Succès"
          value={stats?.total_messages_delivered.toLocaleString() ?? '0'}
          icon={CheckCircle}
          color="green"
          loading={isLoading}
          trend={{
            value: 18.7,
            label: 'du mois dernier'
          }}
        />
        <StatsCard
          title="Messages Échoués"
          value={stats?.total_messages_failed.toLocaleString() ?? '0'}
          icon={XCircle}
          color="red"
          loading={isLoading}
          trend={{
            value: -5.3,
            label: 'du mois dernier'
          }}
        />
        <StatsCard
          title="Listes de Diffusion"
          value={totalMailingLists.toLocaleString()}
          icon={Mail}
          color="indigo"
          loading={mailingListsLoading}
          trend={{
            value: totalMailingLists > 0 ? 5.2 : 0,
            label: `${totalContactsInMailingLists} contacts au total`
          }}
        />
      </div>

      {/* Charts Section */}
      {stats && !isLoading && (
        <PerformanceCharts
          deliveryRate={stats.overall_delivery_rate}
          totalDelivered={stats.total_messages_delivered}
          totalFailed={stats.total_messages_failed}
        />
      )}

      {/* Error State */}
      {isError && (
        <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-4">
          <div className="flex items-center">
            <XCircle className="h-5 w-5 text-red-400 mr-2" />
            <div>
              <h3 className="text-sm font-medium text-red-800 dark:text-red-200">
                Impossible de charger les données du tableau de bord
              </h3>
              <p className="text-sm text-red-700 dark:text-red-300 mt-1">
                Veuillez vérifier votre connexion et actualiser la page.
              </p>
              <button
                onClick={handleRefresh}
                className="mt-2 text-sm text-red-800 dark:text-red-200 underline hover:no-underline"
              >
                Réessayer
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default DashboardPage;
