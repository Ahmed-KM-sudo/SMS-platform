import React from 'react';
import { useHealthStatus } from '../../hooks/useAdmin';
import { CheckCircle, AlertTriangle, Server } from 'lucide-react';

const HealthStatusCard: React.FC<{
  status: 'ok' | 'error' | undefined;
  service: string;
  details?: string;
}> = ({ status, service, details }) => {
  const isOk = status === 'ok';
  return (
    <div className={`p-4 rounded-lg flex items-center ${isOk ? 'bg-green-100 dark:bg-green-900' : 'bg-red-100 dark:bg-red-900'}`}>
      {isOk ? <CheckCircle className="h-6 w-6 text-green-500 mr-3" /> : <AlertTriangle className="h-6 w-6 text-red-500 mr-3" />}
      <div>
        <p className="font-semibold capitalize">{service}</p>
        <p className={`text-sm ${isOk ? 'text-green-700' : 'text-red-700'}`}>{details || status}</p>
      </div>
    </div>
  );
};

const AdminDashboard: React.FC = () => {
  return null;
};

export default AdminDashboard;
