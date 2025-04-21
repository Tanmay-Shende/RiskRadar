import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import SummaryCards from '@/components/dashboard/summary-cards';
import { ActivityTrendsChart, RiskDistributionChart } from '@/components/dashboard/charts';
import FlaggedTransactions from '@/components/dashboard/flagged-transactions';
import AlertsList from '@/components/dashboard/alerts-list';
import AIInsights from '@/components/dashboard/ai-insights';
import CustomizeDialog from '@/components/dashboard/customize-dialog';
import { 
  CustomizationRequest, 
  CustomizationResult,
  processCustomizationRequest, 
  applyCustomization 
} from '@/lib/dashboardCustomizer';
import { 
  DownloadIcon, 
  RefreshCcwIcon, 
  Sparkles,
  Settings as SettingsIcon
} from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';

type TimePeriod = 'day' | 'week' | 'month';

// Types for dashboard data
interface DashboardSummary {
  riskScore: { score: number; level: string; trend: number };
  fraudAttempts: { count: number; trend: number };
  blockedTransactions: { count: number; trend: number };
  totalVolume: { amount: string; formatted: string; trend: number };
  recentTransactions: Array<any>;
  alerts: Array<any>;
}

interface ActivityData {
  name: string;
  fraudAttempts: number;
  blockedTransactions: number;
}

interface RiskData {
  name: string;
  value: number;
  color: string;
}

export default function Dashboard() {
  const [timePeriod, setTimePeriod] = useState<TimePeriod>('day');
  const [isCustomizeDialogOpen, setIsCustomizeDialogOpen] = useState(false);
  const [customization, setCustomization] = useState<CustomizationResult | null>(null);
  const [isCustomized, setIsCustomized] = useState(false);

  // Handle customization request
  const handleCustomize = async (request: CustomizationRequest) => {
    try {
      const result = await processCustomizationRequest(request);
      setCustomization(result);
      setIsCustomized(true);
      
      // Update time period if specified in customization
      if (result.filterCriteria.timePeriod) {
        setTimePeriod(result.filterCriteria.timePeriod);
      }
    } catch (error) {
      console.error('Error processing customization request:', error);
    }
  };

  // Fetch dashboard summary data
  const { data, isLoading, isError, refetch } = useQuery<DashboardSummary>({
    queryKey: ['/api/dashboard/summary', timePeriod],
    queryFn: async () => {
      const response = await fetch(`/api/dashboard/summary?timePeriod=${timePeriod}`);
      if (!response.ok) {
        throw new Error('Network response was not ok');
      }
      return response.json();
    },
    refetchOnWindowFocus: false
  });

  // Manually trigger a refresh
  const handleRefresh = () => {
    refetch();
  };

  // Dataset for daily activity
  const dailyActivityData = [
    { name: 'Mon', fraudAttempts: 285, blockedTransactions: 75 },
    { name: 'Tue', fraudAttempts: 320, blockedTransactions: 85 },
    { name: 'Wed', fraudAttempts: 365, blockedTransactions: 95 },
    { name: 'Thu', fraudAttempts: 310, blockedTransactions: 70 },
    { name: 'Fri', fraudAttempts: 290, blockedTransactions: 65 },
    { name: 'Sat', fraudAttempts: 340, blockedTransactions: 82 },
    { name: 'Sun', fraudAttempts: 380, blockedTransactions: 90 }
  ];

  // Dataset for weekly activity
  const weeklyActivityData = [
    { name: 'Week 1', fraudAttempts: 1850, blockedTransactions: 480 },
    { name: 'Week 2', fraudAttempts: 2100, blockedTransactions: 520 },
    { name: 'Week 3', fraudAttempts: 1920, blockedTransactions: 510 },
    { name: 'Week 4', fraudAttempts: 2240, blockedTransactions: 580 }
  ];

  // Dataset for monthly activity
  const monthlyActivityData = [
    { name: 'Jan', fraudAttempts: 7200, blockedTransactions: 1850 },
    { name: 'Feb', fraudAttempts: 6500, blockedTransactions: 1680 },
    { name: 'Mar', fraudAttempts: 8100, blockedTransactions: 2050 },
    { name: 'Apr', fraudAttempts: 7800, blockedTransactions: 1950 },
    { name: 'May', fraudAttempts: 8500, blockedTransactions: 2180 },
    { name: 'Jun', fraudAttempts: 9200, blockedTransactions: 2350 }
  ];

  // Get the correct data based on the selected time period
  const getActivityTrendsData = () => {
    switch (timePeriod) {
      case 'week':
        return weeklyActivityData;
      case 'month':
        return monthlyActivityData;
      default:
        return dailyActivityData;
    }
  };

  // Daily risk distribution
  const dailyRiskDistribution = [
    { name: 'High Risk', value: 18, color: '#ef4444' },
    { name: 'Medium Risk', value: 32, color: '#f59e0b' },
    { name: 'Low Risk', value: 42, color: '#60a5fa' },
    { name: 'No Risk', value: 8, color: '#d1d5db' }
  ];
  
  // Weekly risk distribution
  const weeklyRiskDistribution = [
    { name: 'High Risk', value: 22, color: '#ef4444' },
    { name: 'Medium Risk', value: 28, color: '#f59e0b' },
    { name: 'Low Risk', value: 38, color: '#60a5fa' },
    { name: 'No Risk', value: 12, color: '#d1d5db' }
  ];
  
  // Monthly risk distribution
  const monthlyRiskDistribution = [
    { name: 'High Risk', value: 25, color: '#ef4444' },
    { name: 'Medium Risk', value: 35, color: '#f59e0b' },
    { name: 'Low Risk', value: 30, color: '#60a5fa' },
    { name: 'No Risk', value: 10, color: '#d1d5db' }
  ];
  
  // Get the correct data based on the selected time period
  const getRiskDistributionData = () => {
    switch (timePeriod) {
      case 'week':
        return weeklyRiskDistribution;
      case 'month':
        return monthlyRiskDistribution;
      default:
        return dailyRiskDistribution;
    }
  };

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

  // Mock daily summary data
  const dailySummaryData: DashboardSummary = {
    riskScore: { score: 78, level: 'High', trend: 5 },
    fraudAttempts: { count: 285, trend: 12 },
    blockedTransactions: { count: 75, trend: 8 },
    totalVolume: { amount: '1.2', formatted: '$1.2M', trend: -3 },
    recentTransactions: [],
    alerts: []
  };
  
  // Mock weekly summary data
  const weeklySummaryData: DashboardSummary = {
    riskScore: { score: 65, level: 'Medium', trend: -3 },
    fraudAttempts: { count: 1850, trend: 8 },
    blockedTransactions: { count: 480, trend: 15 },
    totalVolume: { amount: '8.5', formatted: '$8.5M', trend: 2 },
    recentTransactions: [],
    alerts: []
  };
  
  // Mock monthly summary data
  const monthlySummaryData: DashboardSummary = {
    riskScore: { score: 72, level: 'High', trend: 2 },
    fraudAttempts: { count: 8100, trend: 4 },
    blockedTransactions: { count: 2050, trend: 6 },
    totalVolume: { amount: '35.4', formatted: '$35.4M', trend: 7 },
    recentTransactions: [],
    alerts: []
  };
  
  // Get the correct summary data based on the selected time period
  const getTimePeriodSummaryData = (): DashboardSummary => {
    switch (timePeriod) {
      case 'week':
        return weeklySummaryData;
      case 'month':
        return monthlySummaryData;
      default:
        return dailySummaryData;
    }
  };
  
  // Use data from API if available, otherwise use default data based on time period
  const summaryData: DashboardSummary = data || getTimePeriodSummaryData();

  return (
    <div>
      {/* Page title and actions */}
      <div className="mb-6 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <h1 className="text-2xl font-semibold text-gray-900">
            {isCustomized && customization ? customization.title : "Risk Dashboard"}
          </h1>
          <Button 
            variant="ghost" 
            size="sm" 
            className="flex items-center gap-1 text-primary-600 hover:text-primary-700 font-medium"
            onClick={() => setIsCustomizeDialogOpen(true)}
          >
            <Sparkles className="h-4 w-4" />
            <span>Customize</span>
          </Button>
        </div>
        <div className="flex items-center space-x-3">
          <div className="bg-white flex items-center rounded-md border border-gray-200 p-1">
            <Button 
              variant="ghost" 
              size="sm" 
              className={`py-1 px-3 h-auto text-sm rounded-md ${
                timePeriod === 'day' 
                  ? 'bg-primary-50 text-primary-700 font-medium' 
                  : 'text-gray-500 hover:text-gray-700'
              }`}
              onClick={() => setTimePeriod('day')}
            >
              Day
            </Button>
            <Button 
              variant="ghost" 
              size="sm"  
              className={`py-1 px-3 h-auto text-sm rounded-md ${
                timePeriod === 'week' 
                  ? 'bg-primary-50 text-primary-700 font-medium' 
                  : 'text-gray-500 hover:text-gray-700'
              }`}
              onClick={() => setTimePeriod('week')}
            >
              Week
            </Button>
            <Button 
              variant="ghost" 
              size="sm"  
              className={`py-1 px-3 h-auto text-sm rounded-md ${
                timePeriod === 'month' 
                  ? 'bg-primary-50 text-primary-700 font-medium' 
                  : 'text-gray-500 hover:text-gray-700'
              }`}
              onClick={() => setTimePeriod('month')}
            >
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
      
      {/* Display customization info when active */}
      {isCustomized && customization && (
        <Alert className="mb-6 bg-primary-50 text-primary-700 border-primary-200">
          <Sparkles className="h-4 w-4" />
          <AlertTitle>Customized Dashboard</AlertTitle>
          <AlertDescription>{customization.description}</AlertDescription>
        </Alert>
      )}

      {/* AI Insights - placed first as requested */}
      <AIInsights loading={isLoading} timePeriod={timePeriod} />

      {/* Risk summary cards */}
      <SummaryCards data={summaryData} loading={isLoading} timePeriod={timePeriod} />

      {/* Risk visualization charts */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
        <ActivityTrendsChart data={getActivityTrendsData()} loading={isLoading} />
        <RiskDistributionChart data={getRiskDistributionData()} loading={isLoading} />
      </div>

      {/* Recent activities and alerts */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <FlaggedTransactions 
          transactions={summaryData.recentTransactions || []} 
          loading={isLoading} 
        />
        <AlertsList 
          alerts={summaryData.alerts || []} 
          loading={isLoading} 
        />
      </div>
      
      {/* Customization Dialog */}
      <CustomizeDialog
        open={isCustomizeDialogOpen}
        onClose={() => setIsCustomizeDialogOpen(false)}
        onCustomize={handleCustomize}
      />
    </div>
  );
}
