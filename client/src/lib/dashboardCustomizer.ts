import { DashboardSummary } from './data';

// This interface describes the structure for a dashboard customization request
export interface CustomizationRequest {
  type: string;
  content: string;
}

// This interface describes the structure for a dashboard customization result
export interface CustomizationResult {
  title: string;
  description: string;
  filterCriteria: {
    timePeriod?: 'day' | 'week' | 'month';
    riskLevel?: 'low' | 'medium' | 'high';
    regions?: string[];
    transactionStatus?: string[];
    transactionType?: string[];
  };
  visibleComponents: {
    riskScore: boolean;
    fraudAttempts: boolean;
    blockedTransactions: boolean;
    totalVolume: boolean;
    activityTrends: boolean;
    riskDistribution: boolean;
    flaggedTransactions: boolean;
    alerts: boolean;
  };
  highlights: string[];
}

// Mock data for different dashboard profiles
const dashboardProfiles: Record<string, CustomizationResult> = {
  'high-risk': {
    title: 'High-Risk Transactions Focus',
    description: 'Dashboard focused on transactions with high risk scores',
    filterCriteria: {
      riskLevel: 'high',
      timePeriod: 'week'
    },
    visibleComponents: {
      riskScore: true,
      fraudAttempts: true,
      blockedTransactions: true,
      totalVolume: false,
      activityTrends: true,
      riskDistribution: true,
      flaggedTransactions: true,
      alerts: true
    },
    highlights: ['Risk Score', 'Flagged Transactions']
  },
  'regional': {
    title: 'Regional Risk Overview',
    description: 'Dashboard focused on transactions from specific high-risk regions',
    filterCriteria: {
      regions: ['Nigeria', 'Russia', 'China'],
      timePeriod: 'month'
    },
    visibleComponents: {
      riskScore: true,
      fraudAttempts: true,
      blockedTransactions: true,
      totalVolume: true,
      activityTrends: true,
      riskDistribution: true,
      flaggedTransactions: true,
      alerts: false
    },
    highlights: ['Geographical Breakdown', 'Regional Activity']
  },
  'blocked': {
    title: 'Blocked Transactions',
    description: 'Dashboard focused on blocked transactions and their causes',
    filterCriteria: {
      transactionStatus: ['blocked'],
      timePeriod: 'week'
    },
    visibleComponents: {
      riskScore: true,
      fraudAttempts: false,
      blockedTransactions: true,
      totalVolume: false,
      activityTrends: true,
      riskDistribution: true,
      flaggedTransactions: true,
      alerts: true
    },
    highlights: ['Blocked Transactions', 'Risk Distribution']
  },
  'recent-activity': {
    title: 'Recent Activity Dashboard',
    description: 'Dashboard focused on today\'s activity and transactions',
    filterCriteria: {
      timePeriod: 'day'
    },
    visibleComponents: {
      riskScore: true,
      fraudAttempts: true,
      blockedTransactions: true,
      totalVolume: true,
      activityTrends: true,
      riskDistribution: false,
      flaggedTransactions: true,
      alerts: true
    },
    highlights: ['Today\'s Activity', 'Recent Alerts']
  },
  'default': {
    title: 'Risk Management Dashboard',
    description: 'Standard risk management overview dashboard',
    filterCriteria: {},
    visibleComponents: {
      riskScore: true,
      fraudAttempts: true,
      blockedTransactions: true,
      totalVolume: true,
      activityTrends: true,
      riskDistribution: true,
      flaggedTransactions: true,
      alerts: true
    },
    highlights: []
  }
};

// Process the customization request and return a customized dashboard configuration
export async function processCustomizationRequest(
  request: CustomizationRequest
): Promise<CustomizationResult> {
  // In a real application, this would call the Anthropic API to interpret the request
  // For now, we'll use a simple keyword matching approach
  
  const content = request.content.toLowerCase();
  
  if (content.includes('high-risk') || content.includes('high risk')) {
    return dashboardProfiles['high-risk'];
  } else if (
    content.includes('nigeria') || 
    content.includes('russia') || 
    content.includes('region') || 
    content.includes('country') || 
    content.includes('geographical')
  ) {
    return dashboardProfiles['regional'];
  } else if (content.includes('blocked') || content.includes('declined')) {
    return dashboardProfiles['blocked'];
  } else if (
    content.includes('today') || 
    content.includes('recent') || 
    content.includes('latest')
  ) {
    return dashboardProfiles['recent-activity'];
  }
  
  // Default configuration
  return dashboardProfiles['default'];
}

// Apply the customization to the dashboard data
export function applyCustomization(
  data: DashboardSummary,
  customization: CustomizationResult
): DashboardSummary {
  // In a real app, this would filter and transform dashboard data
  // based on the customization settings
  
  // For this prototype, we'll just return the original data
  // In a real app, we would filter transactions, adjust metrics, etc.
  return data;
}