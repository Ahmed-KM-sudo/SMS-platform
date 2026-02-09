import React, { useState, useMemo } from 'react';
import CampaignList from '../components/campaigns/CampaignList';
import CampaignWizard from '../components/campaigns/CampaignWizard';
import EditCampaignModal from '../components/campaigns/EditCampaignModal';
import Pagination from '../components/common/Pagination';
import { useCampaigns } from '../hooks/useCampaigns';
import { Campaign } from '../services/campaignApi';
import { Plus, Search } from 'lucide-react';
import { useTranslation } from '../hooks/useTranslation';

const CampaignsPage: React.FC = () => {
  const { t } = useTranslation();
  const [isWizardOpen, setIsWizardOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [editingCampaign, setEditingCampaign] = useState<Campaign | null>(null);
  const [currentPage, setCurrentPage] = useState(0);

  const { data: campaigns, isLoading, isError } = useCampaigns();

  const ITEMS_PER_PAGE = 6;

  const filteredCampaigns = useMemo(() => {
    if (!campaigns) return [];
    return campaigns.filter(campaign => {
      const matchesSearch = campaign.nom_campagne.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesStatus = statusFilter ? campaign.statut === statusFilter : true;
      return matchesSearch && matchesStatus;
    });
  }, [campaigns, searchTerm, statusFilter]);

  const paginatedCampaigns = useMemo(() => {
    const startIndex = currentPage * ITEMS_PER_PAGE;
    return filteredCampaigns.slice(startIndex, startIndex + ITEMS_PER_PAGE);
  }, [filteredCampaigns, currentPage]);

  // Reset to first page when filters change
  useMemo(() => {
    setCurrentPage(0);
  }, [searchTerm, statusFilter]);

  const handleEditCampaign = (campaign: Campaign) => {
    setEditingCampaign(campaign);
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold">{t('campaignManagement')}</h1>
        <button
          onClick={() => setIsWizardOpen(true)}
          className="inline-flex items-center px-4 py-2 bg-blue-600 text-white font-semibold rounded-lg shadow-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
        >
          <Plus size={20} className="mr-2" />
          {t('createCampaign')}
        </button>
      </div>

      <div className="mb-4 grid grid-cols-1 md:grid-cols-3 gap-4 p-4 bg-gray-100 dark:bg-gray-800 rounded-lg">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
          <input
            type="text"
            placeholder={t('searchByName')}
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-3 py-2 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="w-full px-3 py-2 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
        >
          <option value="">{t('allStatuses')}</option>
          <option value="draft">{t('draft')}</option>
          <option value="active">{t('active')}</option>
          <option value="finished">{t('finished')}</option>
          <option value="paused">{t('paused')}</option>
          <option value="scheduled">{t('scheduled')}</option>
        </select>
      </div>

      {isLoading && <p>{t('loadingCampaigns')}</p>}
      {isError && <p className="text-red-500">{t('errorLoadingCampaigns')}</p>}
      {!isLoading && !isError && (
        <>
          <CampaignList campaigns={paginatedCampaigns} onEdit={handleEditCampaign} />
          
          {filteredCampaigns.length > 0 && (
            <div className="mt-4">
              <Pagination
                currentPage={currentPage}
                totalItems={filteredCampaigns.length}
                pageSize={ITEMS_PER_PAGE}
                onPageChange={setCurrentPage}
                isLoading={isLoading}
              />
            </div>
          )}
        </>
      )}

      <CampaignWizard
        isOpen={isWizardOpen}
        onClose={() => setIsWizardOpen(false)}
      />

      <EditCampaignModal
        campaign={editingCampaign}
        isOpen={!!editingCampaign}
        onClose={() => setEditingCampaign(null)}
      />
    </div>
  );
};

export default CampaignsPage;
