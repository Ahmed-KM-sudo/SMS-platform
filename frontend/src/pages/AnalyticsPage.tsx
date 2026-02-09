import React from 'react';
import AdvancedDashboard from '../components/analytics/AdvancedDashboard';

const AnalyticsPage: React.FC = () => {
  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold mb-2">Analytiques Avancées & BI</h1>
        <p className="text-gray-500">Un aperçu des performances des campagnes et des tendances.</p>
      </div>
      <AdvancedDashboard />
    </div>
  );
};

export default AnalyticsPage;
