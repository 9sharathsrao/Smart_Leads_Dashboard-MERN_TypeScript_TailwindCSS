import React, { useEffect, useState } from 'react';
import { Users, TrendingUp, UserCheck, UserX } from 'lucide-react';
import { LeadStats } from '../../types';
import { leadsApi } from '../../api/leads';
import { Spinner } from '../ui';

const StatCard: React.FC<{
  label: string;
  value: number;
  icon: React.ReactNode;
  color: string;
}> = ({ label, value, icon, color }) => (
  <div className="card p-5 flex items-center gap-4">
    <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${color}`}>
      {icon}
    </div>
    <div>
      <p className="text-2xl font-bold text-gray-900 dark:text-gray-100">{value}</p>
      <p className="text-sm text-gray-500 dark:text-gray-400">{label}</p>
    </div>
  </div>
);

const StatsCards: React.FC = () => {
  const [stats, setStats] = useState<LeadStats | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    leadsApi.getStats()
      .then((res) => { if (res.success && res.data) setStats(res.data); })
      .finally(() => setIsLoading(false));
  }, []);

  if (isLoading) {
    return (
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[...Array(4)].map((_, i) => (
          <div key={i} className="card p-5 flex items-center justify-center h-24">
            <Spinner size="sm" />
          </div>
        ))}
      </div>
    );
  }

  if (!stats) return null;

  const getCount = (arr: { _id: string; count: number }[], id: string) =>
    arr.find((s) => s._id === id)?.count || 0;

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
      <StatCard
        label="Total Leads"
        value={stats.total}
        icon={<Users className="w-6 h-6 text-primary-600" />}
        color="bg-primary-50 dark:bg-primary-900/20"
      />
      <StatCard
        label="Qualified"
        value={getCount(stats.statusStats, 'Qualified')}
        icon={<UserCheck className="w-6 h-6 text-green-600" />}
        color="bg-green-50 dark:bg-green-900/20"
      />
      <StatCard
        label="Contacted"
        value={getCount(stats.statusStats, 'Contacted')}
        icon={<TrendingUp className="w-6 h-6 text-yellow-600" />}
        color="bg-yellow-50 dark:bg-yellow-900/20"
      />
      <StatCard
        label="Lost"
        value={getCount(stats.statusStats, 'Lost')}
        icon={<UserX className="w-6 h-6 text-red-600" />}
        color="bg-red-50 dark:bg-red-900/20"
      />
    </div>
  );
};

export default StatsCards;
