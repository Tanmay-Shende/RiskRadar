// This file contains type definitions for the data structures used in the application
// These match the server-side schema in shared/schema.ts

export interface User {
  id: number;
  username: string;
  email: string;
  fullName: string;
  role: string;
  createdAt: string;
  avatarUrl?: string;
  location?: string;
  status: string;
  riskScore: number;
}

export interface Transaction {
  id: number;
  transactionId: string;
  userId: number;
  amount: number;
  currency: string;
  status: 'approved' | 'blocked' | 'under_review' | 'manual_review';
  riskScore: number;
  ipAddress?: string;
  location?: string;
  device?: string;
  createdAt: string;
  paymentMethod?: string;
  notes?: string;
  user?: {
    id: number;
    username: string;
    fullName: string;
    avatarUrl?: string;
  };
}

export interface RiskRule {
  id: number;
  ruleId: string;
  name: string;
  description: string;
  category: 'location' | 'device' | 'transaction' | 'user_profile' | 'velocity';
  riskScoreImpact: number;
  status: boolean;
  action: 'add_risk_score' | 'flag_for_review' | 'block_transaction' | 'request_verification';
  conditions: any;
}

export interface Alert {
  id: number;
  title: string;
  description: string;
  type: 'fraud' | 'location' | 'user' | 'system';
  severity: 'high' | 'medium' | 'low';
  createdAt: string;
  status: 'new' | 'in_progress' | 'resolved';
  relatedUserId?: number;
  relatedTransactionId?: number;
}

export interface DashboardSummary {
  riskScore: {
    score: number;
    level: string;
    trend: number;
  };
  fraudAttempts: {
    count: number;
    trend: number;
  };
  blockedTransactions: {
    count: number;
    trend: number;
  };
  totalVolume: {
    amount: string;
    formatted: string;
    trend: number;
  };
  recentTransactions: Transaction[];
  alerts: Alert[];
}

export interface TransactionDetail {
  transaction: Transaction;
  user: User & { 
    phone?: string;
    since?: string;
  };
  transactionHistory: {
    id: number;
    transactionId: string;
    date: string;
    amount: number;
    riskScore: number;
    status: string;
  }[];
}

export interface RiskFactor {
  id: string;
  description: string;
  severity: 'high' | 'medium' | 'low';
}

export interface TriggeredRule {
  id: string;
  name: string;
}

export interface TimelineEvent {
  id: string;
  title: string;
  description: string;
  time: string;
  icon: 'login' | 'payment' | 'transaction' | 'risk' | 'block' | 'notification' | 'location';
  status?: 'success' | 'warning' | 'error' | 'info';
}

export interface ChartDataPoint {
  name: string;
  value: number;
  color?: string;
}

export interface ActivityChartDataPoint {
  name: string;
  fraudAttempts: number;
  blockedTransactions: number;
}
