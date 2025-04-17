import React from 'react';
import { ArrowUpIcon, ArrowDownIcon } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { 
  LineChart, 
  Line, 
  ResponsiveContainer 
} from 'recharts';

interface SummaryCardProps {
  title: string;
  value: string | number;
  subValue?: string;
  trend?: number;
  trendDirection?: 'up' | 'down';
  color?: string;
  chartData?: { value: number }[];
  icon?: React.ReactNode;
  timePeriod?: 'day' | 'week' | 'month';
}

export const SummaryCard = ({
  title,
  value,
  subValue,
  trend,
  trendDirection = 'up',
  color = 'bg-primary-600',
  chartData,
  icon,
  timePeriod = 'day'
}: SummaryCardProps) => {
  const renderTrend = () => {
    if (trend === undefined) return null;
    
    const isPositive = trendDirection === 'up';
    const TrendIcon = isPositive ? ArrowUpIcon : ArrowDownIcon;
    
    // Determine color based on trend direction and context
    const trendClass = (() => {
      // For revenue metrics, up is good (green), down is bad (red)
      if (title.toLowerCase().includes('volume')) {
        return isPositive ? 'text-green-600' : 'text-red-600';
      }
      
      // For risk metrics, down is good (green), up is bad (red)
      return isPositive ? 'text-red-600' : 'text-green-600';
    })();
    
    // Get comparison period based on time period
    const comparisonPeriod = (() => {
      switch (timePeriod) {
        case 'day': return 'yesterday';
        case 'week': return 'last week';
        case 'month': return 'last month';
        default: return 'yesterday';
      }
    })();
    
    return (
      <p className={`text-sm flex items-center ${trendClass}`}>
        <TrendIcon className="mr-1 h-3 w-3" />
        {trend}% from {comparisonPeriod}
      </p>
    );
  };

  return (
    <Card className="overflow-hidden">
      <CardContent className="p-5">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-sm font-medium text-gray-500">{title}</h3>
          <span className="text-xs font-medium text-gray-500">
            {timePeriod === 'day' ? 'Today' : timePeriod === 'week' ? 'This Week' : 'This Month'}
          </span>
        </div>
        
        {icon ? (
          <div className="flex items-center">
            <div className={`w-16 h-16 rounded-full ${color} flex items-center justify-center text-white font-bold text-xl mr-4`}>
              {icon}
            </div>
            <div>
              <p className="text-2xl font-semibold">{value}</p>
              {subValue && <p className="text-sm text-gray-600">{subValue}</p>}
              {renderTrend()}
            </div>
          </div>
        ) : chartData ? (
          <div className="flex items-center justify-between">
            <div>
              <p className="text-2xl font-semibold">{value}</p>
              {renderTrend()}
            </div>
            <div className="w-24 h-16">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={chartData}>
                  <Line
                    type="monotone"
                    dataKey="value"
                    stroke={color.includes('primary') ? '#2563eb' : color.includes('danger') ? '#ef4444' : '#f59e0b'}
                    strokeWidth={2}
                    dot={false}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
        ) : (
          <div>
            <p className="text-2xl font-semibold">{value}</p>
            {renderTrend()}
          </div>
        )}
      </CardContent>
      <div className={`h-1 ${color}`}></div>
    </Card>
  );
};

interface SummaryCardsProps {
  data: {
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
  };
  loading?: boolean;
  timePeriod: 'day' | 'week' | 'month';
}

export default function SummaryCards({ data, loading = false, timePeriod = 'day' }: SummaryCardsProps) {
  // Sample chart data
  const fraudChartData = [
    { value: 12 },
    { value: 19 },
    { value: 15 },
    { value: 20 },
    { value: 28 },
    { value: 25 }
  ];
  
  const blockedChartData = [
    { value: 28 },
    { value: 32 },
    { value: 25 },
    { value: 19 },
    { value: 22 },
    { value: 15 }
  ];
  
  const volumeChartData = [
    { value: 2.5 },
    { value: 3.2 },
    { value: 3.5 },
    { value: 2.8 },
    { value: 3.8 },
    { value: 4.2 }
  ];

  if (loading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-6">
        {[1, 2, 3, 4].map((i) => (
          <Card key={i} className="overflow-hidden">
            <CardContent className="p-5">
              <div className="animate-pulse">
                <div className="h-4 bg-gray-200 rounded w-1/3 mb-3"></div>
                <div className="h-8 bg-gray-200 rounded w-1/2 mb-2"></div>
                <div className="h-4 bg-gray-200 rounded w-1/4"></div>
              </div>
            </CardContent>
            <div className="h-1 bg-gray-200"></div>
          </Card>
        ))}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-6">
      <SummaryCard
        title="Risk Score"
        value={data.riskScore.level}
        subValue={`Score: ${data.riskScore.score}`}
        trend={data.riskScore.trend}
        trendDirection="up"
        color={`bg-gradient-to-r ${
          data.riskScore.level === 'High'
            ? 'from-orange-500 to-red-500'
            : data.riskScore.level === 'Medium'
            ? 'from-yellow-500 to-orange-500'
            : 'from-green-500 to-blue-500'
        }`}
        icon={data.riskScore.score.toString()}
        timePeriod={timePeriod}
      />
      
      <SummaryCard
        title="Fraud Attempts"
        value={data.fraudAttempts.count}
        trend={data.fraudAttempts.trend}
        trendDirection="up"
        color="bg-red-500"
        chartData={fraudChartData}
        timePeriod={timePeriod}
      />
      
      <SummaryCard
        title="Blocked Transactions"
        value={data.blockedTransactions.count}
        trend={data.blockedTransactions.trend}
        trendDirection="down"
        color="bg-amber-500"
        chartData={blockedChartData}
        timePeriod={timePeriod}
      />
      
      <SummaryCard
        title="Total Volume"
        value={data.totalVolume.formatted}
        trend={data.totalVolume.trend}
        trendDirection="up"
        color="bg-primary-600"
        chartData={volumeChartData}
        timePeriod={timePeriod}
      />
    </div>
  );
}
