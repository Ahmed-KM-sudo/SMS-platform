import React, { useState } from 'react';
import { Campaign } from '../../services/campaignApi';
import { format } from 'date-fns';
import { MoreVertical, Edit2, Trash2, ChevronDown } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useDeleteCampaign } from '../../hooks/useCampaigns';
import toast from 'react-hot-toast';
import { useTranslation } from '../../hooks/useTranslation';

const CampaignStatusBadge: React.FC<{ status: Campaign['statut'] }> = ({ status }) => {
  const { t } = useTranslation();
  const statusClasses = {
    draft: 'bg-gray-200 text-gray-800',
    active: 'bg-green-200 text-green-800',
    paused: 'bg-yellow-200 text-yellow-800',
    finished: 'bg-blue-200 text-blue-800',
    scheduled: 'bg-purple-200 text-purple-800',
    archived: 'bg-red-200 text-red-800',
  };
  
  const statusLabels: { [key: string]: string } = {
    draft: t('draft'),
    active: t('active'),
    paused: t('paused'),
    finished: t('finished'),
    scheduled: t('scheduled'),
    archived: 'Archived', // Add to translations if needed
  };
  
  return (
    <span className={`px-2 py-1 text-xs font-medium rounded-full ${statusClasses[status] || 'bg-gray-200'}`}>
      {statusLabels[status] || status}
    </span>
  );
};

interface CampaignListProps {
  campaigns: Campaign[];
  onEdit?: (campaign: Campaign) => void;
}

const CampaignList: React.FC<CampaignListProps> = ({ campaigns, onEdit }) => {
  const { t } = useTranslation();
  const [dropdownOpen, setDropdownOpen] = useState<number | null>(null);
  const [confirmDelete, setConfirmDelete] = useState<number | null>(null);
  const deleteCampaignMutation = useDeleteCampaign();
  
  const campaignTypeLabels: { [key: string]: string } = {
    promotional: t('promotional'),
    informational: t('informational'),
    follow_up: t('follow_up'),
  };

  const handleDelete = async (campaignId: number) => {
    try {
      await deleteCampaignMutation.mutateAsync(campaignId);
      toast.success('Campaign deleted successfully!');
      setConfirmDelete(null);
    } catch (error) {
      toast.error('Failed to delete campaign');
    }
  };

  const handleEdit = (campaign: Campaign) => {
    if (onEdit) {
      onEdit(campaign);
    } else {
      // Default edit behavior - you can customize this
      toast.success('Edit functionality - please implement in parent component');
    }
    setDropdownOpen(null);
  };

  const toggleDropdown = (campaignId: number) => {
    setDropdownOpen(dropdownOpen === campaignId ? null : campaignId);
  };

  return (
    <>
      <div className="table-container">
        <div className="table-scroll">
          <table className="table-main">
            <thead className="table-header">
              <tr>
                <th scope="col" className="table-header-cell">
                  {t('campaignName')}
                </th>
                <th scope="col" className="table-header-cell">
                  {t('status')}
                </th>
                <th scope="col" className="table-header-cell">
                  {t('type')}
                </th>
                <th scope="col" className="table-header-cell">
                  {t('startDate')}
                </th>
                <th scope="col" className="table-header-cell">
                  {t('endDate')}
                </th>
                <th scope="col" className="table-header-cell text-right">
                  {t('actions')}
                </th>
              </tr>
            </thead>
            <tbody className="table-body">
              {campaigns && campaigns.length > 0 ? (
                campaigns.map((campaign) => (
                  <tr key={campaign.id_campagne} className="table-row">
                    <td className="table-cell">
                      <Link to={`/campaigns/${campaign.id_campagne}`} className="text-sm font-medium text-blue-600 dark:text-blue-400 hover:underline">
                        {campaign.nom_campagne}
                      </Link>
                    </td>
                    <td className="table-cell">
                      <CampaignStatusBadge status={campaign.statut} />
                    </td>
                    <td className="table-cell">
                      <span className="text-sm text-gray-700 dark:text-gray-300">
                        {campaignTypeLabels[campaign.type_campagne] || campaign.type_campagne}
                      </span>
                    </td>
                    <td className="table-cell">
                      <span className="text-sm text-gray-600 dark:text-gray-400">
                        {format(new Date(campaign.date_debut), 'PPp')}
                      </span>
                    </td>
                    <td className="table-cell">
                      <span className="text-sm text-gray-600 dark:text-gray-400">
                        {format(new Date(campaign.date_fin), 'PPp')}
                      </span>
                    </td>
                    <td className="table-cell text-right">
                      <div className="relative flex items-center justify-end">
                        <button 
                          onClick={() => toggleDropdown(campaign.id_campagne)}
                          className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-600 transition-colors inline-flex items-center justify-center"
                          aria-label={t('actions')}
                        >
                          <MoreVertical className="h-5 w-5 text-gray-500 dark:text-gray-400" />
                        </button>
                        
                        {dropdownOpen === campaign.id_campagne && (
                          <div className="absolute right-0 mt-2 w-48 bg-white dark:bg-gray-800 rounded-md shadow-lg z-50 border border-gray-200 dark:border-gray-700">
                            <div className="py-1">
                              <button
                                onClick={() => handleEdit(campaign)}
                                className="flex items-center w-full px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700"
                              >
                                <Edit2 size={16} className="mr-2" />
                                {t('editCampaign')}
                              </button>
                              <button
                                onClick={() => setConfirmDelete(campaign.id_campagne)}
                                className="flex items-center w-full px-4 py-2 text-sm text-red-600 dark:text-red-400 hover:bg-gray-100 dark:hover:bg-gray-700"
                              >
                                <Trash2 size={16} className="mr-2" />
                                {t('deleteCampaign')}
                              </button>
                            </div>
                          </div>
                        )}
                      </div>
                    </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={6} className="px-6 py-12 text-center">
                  <p className="text-sm text-gray-500 dark:text-gray-400">
                    {t('noCampaignsFound')}
                  </p>
                </td>
              </tr>
            )}
          </tbody>
        </table>
        </div>
      </div>

      {/* Delete Confirmation Modal */}
      {confirmDelete && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl max-w-md w-full">
            <div className="p-6">
              <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
                {t('deleteCampaignTitle')}
              </h3>
              <p className="text-sm text-gray-500 dark:text-gray-400 mb-6">
                {t('deleteCampaignConfirm')}
              </p>
              <div className="flex justify-end space-x-3">
                <button
                  onClick={() => setConfirmDelete(null)}
                  className="px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-300 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-md hover:bg-gray-50 dark:hover:bg-gray-600"
                >
                  {t('cancel')}
                </button>
                <button
                  onClick={() => confirmDelete && handleDelete(confirmDelete)}
                  disabled={deleteCampaignMutation.isLoading}
                  className="px-4 py-2 text-sm font-medium text-white bg-red-600 hover:bg-red-700 disabled:bg-red-400 rounded-md disabled:cursor-not-allowed"
                >
                  {deleteCampaignMutation.isLoading ? t('deleting') : t('delete')}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Backdrop to close dropdown */}
      {dropdownOpen && (
        <div 
          className="fixed inset-0 z-40" 
          onClick={() => setDropdownOpen(null)}
        />
      )}
    </>
  );
};

export default CampaignList;
