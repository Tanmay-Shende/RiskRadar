import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { 
  LineChart, 
  Line, 
  AreaChart, 
  Area, 
  PieChart, 
  Pie, 
  Cell,
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend, 
  ResponsiveContainer,
  TooltipProps
} from 'recharts';
import { Button } from '@/components/ui/button';

// Activity Trends Chart
interface ActivityTrendsProps {
  data?: Array<{
    name: string;
    fraudAttempts: number;
    blockedTransactions: number;
  }>;
  loading?: boolean;
}

export function ActivityTrendsChart({ data, loading = false }: ActivityTrendsProps) {
  // Sample data if none provided
  const sampleData = [
    { name: 'Mon', fraudAttempts: 285, blockedTransactions: 75 },
    { name: 'Tue', fraudAttempts: 320, blockedTransactions: 85 },
    { name: 'Wed', fraudAttempts: 365, blockedTransactions: 95 },
    { name: 'Thu', fraudAttempts: 310, blockedTransactions: 70 },
    { name: 'Fri', fraudAttempts: 290, blockedTransactions: 65 },
    { name: 'Sat', fraudAttempts: 340, blockedTransactions: 82 },
    { name: 'Sun', fraudAttempts: 380, blockedTransactions: 90 }
  ];
  
  const chartData = data || sampleData;
  
  return (
    <Card className="lg:col-span-2">
      <CardHeader className="border-b border-gray-100 p-5 flex flex-row items-center justify-between">
        <CardTitle className="text-base font-medium">Fraud Activity Trends</CardTitle>
        <div className="flex space-x-2">
          <Button variant="outline" size="sm" className="text-xs px-2 py-1 h-auto">
            All
          </Button>
          <Button variant="outline" size="sm" className="text-xs px-2 py-1 h-auto bg-primary-50 text-primary-600 border-primary-100">
            Last 7 days
          </Button>
          <Button variant="outline" size="sm" className="text-xs px-2 py-1 h-auto">
            Last 30 days
          </Button>
        </div>
      </CardHeader>
      <CardContent className="p-5">
        {loading ? (
          <div className="h-64 flex items-center justify-center">
            <div className="animate-pulse w-full h-48 bg-gray-200 rounded"></div>
          </div>
        ) : (
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart
                data={chartData}
                margin={{
                  top: 10,
                  right: 30,
                  left: 0,
                  bottom: 0,
                }}
              >
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Area 
                  type="monotone" 
                  dataKey="fraudAttempts" 
                  name="Fraud Attempts"
                  stroke="#ef4444" 
                  fill="rgba(239, 68, 68, 0.1)" 
                />
                <Area 
                  type="monotone" 
                  dataKey="blockedTransactions" 
                  name="Blocked Transactions"
                  stroke="#f59e0b" 
                  fill="rgba(245, 158, 11, 0.1)" 
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

// Risk Distribution Chart
interface RiskDistributionProps {
  data?: Array<{
    name: string;
    value: number;
    color: string;
  }>;
  loading?: boolean;
}

export function RiskDistributionChart({ data, loading = false }: RiskDistributionProps) {
  // Sample data if none provided
  const sampleData = [
    { name: 'High Risk', value: 18, color: '#ef4444' },
    { name: 'Medium Risk', value: 32, color: '#f59e0b' },
    { name: 'Low Risk', value: 42, color: '#60a5fa' },
    { name: 'No Risk', value: 8, color: '#d1d5db' }
  ];
  
  const chartData = data || sampleData;
  
  return (
    <Card>
      <CardHeader className="border-b border-gray-100 p-5">
        <CardTitle className="text-base font-medium">Risk Distribution</CardTitle>
      </CardHeader>
      <CardContent className="p-5">
        {loading ? (
          <div className="h-64 flex items-center justify-center">
            <div className="animate-pulse w-full h-48 bg-gray-200 rounded"></div>
          </div>
        ) : (
          <>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={chartData}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    outerRadius={80}
                    innerRadius={60}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {chartData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(value, name) => [`${value}%`, name]} />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="mt-4 grid grid-cols-2 gap-2">
              {chartData.map((entry, index) => (
                <div key={index} className="flex items-center">
                  <span className="w-3 h-3 rounded-full mr-2" style={{ backgroundColor: entry.color }}></span>
                  <span className="text-xs">{entry.name} ({entry.value}%)</span>
                </div>
              ))}
            </div>
          </>
        )}
      </CardContent>
    </Card>
  );
}
