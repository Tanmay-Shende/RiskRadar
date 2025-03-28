import React from 'react';
import { useQuery } from '@tanstack/react-query';
import SummaryCards from '@/components/dashboard/summary-cards';
import { ActivityTrendsChart, RiskDistributionChart } from '@/components/dashboard/charts';
import FlaggedTransactions from '@/components/dashboard/flagged-transactions';
import AlertsList from '@/components/dashboard/alerts-list';
import { DownloadIcon, RefreshCcwIcon } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function Dashboard() {
  // Fetch dashboard summary data
  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ['/api/dashboard/summary'],
    refetchOnWindowFocus: false
  });

  // Manually trigger a refresh
  const handleRefresh = () => {
    refetch();
  };

  // Activity trends data for the chart
  const activityTrendsData = [
    { name: 'Mon', fraudAttempts: 285, blockedTransactions: 75 },
    { name: 'Tue', fraudAttempts: 320, blockedTransactions: 85 },
    { name: 'Wed', fraudAttempts: 365, blockedTransactions: 95 },
    { name: 'Thu', fraudAttempts: 310, blockedTransactions: 70 },
    { name: 'Fri', fraudAttempts: 290, blockedTransactions: 65 },
    { name: 'Sat', fraudAttempts: 340, blockedTransactions: 82 },
    { name: 'Sun', fraudAttempts: 380, blockedTransactions: 90 }
  ];

  // Risk distribution data for the chart
  const riskDistributionData = [
    { name: 'High Risk', value: 18, color: '#ef4444' },
    { name: 'Medium Risk', value: 32, color: '#f59e0b' },
    { name: 'Low Risk', value: 42, color: '#60a5fa' },
    { name: 'No Risk', value: 8, color: '#d1d5db' }
  ];

  if (isError) {
    return (
      <div className="flex flex-col items-center justify-center h-full">
        <div className="text-red-500 text-lg font-semibold mb-2">
          Error loading dashboard data
        </div>
        <Button onClick={handleRefresh}>Try Again</Button>
      </div>
    );
  }

  // Default data if API hasn't returned yet
  const summaryData = data || {
    riskScore: { score: 0, level: 'Low', trend: 0 },
    fraudAttempts: { count: 0, trend: 0 },
    blockedTransactions: { count: 0, trend: 0 },
    totalVolume: { amount: '0', formatted: '$0M', trend: 0 },
    recentTransactions: [],
    alerts: []
  };

  return (
    <div>
      {/* Page title and actions */}
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-semibold text-gray-900">Risk Dashboard</h1>
        <div className="flex items-center space-x-3">
          <div className="bg-white flex items-center rounded-md border border-gray-200 p-1">
            <Button variant="ghost" size="sm" className="py-1 px-3 h-auto text-sm rounded-md bg-primary-50 text-primary-700 font-medium">
              Day
            </Button>
            <Button variant="ghost" size="sm" className="py-1 px-3 h-auto text-sm rounded-md text-gray-500 hover:text-gray-700">
              Week
            </Button>
            <Button variant="ghost" size="sm" className="py-1 px-3 h-auto text-sm rounded-md text-gray-500 hover:text-gray-700">
              Month
            </Button>
          </div>
          <Button variant="outline" size="icon" className="p-2">
            <DownloadIcon className="h-4 w-4 text-gray-500" />
          </Button>
          <Button variant="outline" size="icon" className="p-2" onClick={handleRefresh}>
            <RefreshCcwIcon className="h-4 w-4 text-gray-500" />
          </Button>
        </div>
      </div>

      {/* Risk summary cards */}
      <SummaryCards data={summaryData} loading={isLoading} />

      {/* Risk visualization charts */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
        <ActivityTrendsChart data={activityTrendsData} loading={isLoading} />
        <RiskDistributionChart data={riskDistributionData} loading={isLoading} />
      </div>

      {/* Recent activities and alerts */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <FlaggedTransactions 
          transactions={summaryData.recentTransactions} 
          loading={isLoading} 
        />
        <AlertsList 
          alerts={summaryData.alerts} 
          loading={isLoading} 
        />
      </div>
    </div>
  );
}
