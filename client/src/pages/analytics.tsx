import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue, SelectGroup, SelectLabel } from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';

// Types for rule visualization
interface RuleDetail {
  id: string;
  name: string;
  category: 'location' | 'transaction' | 'user_behavior' | 'device' | 'velocity' | 'authentication';
  description: string;
  effectiveness: number;
  triggerCount: number;
  falsePositives: number;
  falsePositiveRate: number;
  businessImpact: number; // 0-100 score
  revenueImpact: number; // Dollar amount saved
  alertsGenerated: number;
  correlation: string;
  position: {
    x: number;
    y: number;
  };
  size: number;
  optimizationSuggestions: {
    title: string;
    description: string;
    impact: 'high' | 'medium' | 'low';
    color: string;
  }[];
}
import { 
  BarChart, 
  Bar, 
  LineChart, 
  Line, 
  PieChart, 
  Pie, 
  Cell, 
  AreaChart, 
  Area,
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend, 
  ResponsiveContainer 
} from 'recharts';
import { 
  Calendar,
  Download,
  Filter,
  TrendingUp,
  TrendingDown,
  AlertTriangle,
  ShieldAlert,
  Ban,
  Users,
  MapPin,
  CreditCard,
  HardDrive,
  RefreshCw,
  Sparkles,
  AlertCircle,
  Shield,
  Clock,
  ArrowUpCircle,
  Zap,
  CheckCircle,
  BarChart2
} from 'lucide-react';

export default function Analytics() {
  const [timeRange, setTimeRange] = useState('30d');
  const [selectedRuleCategory, setSelectedRuleCategory] = useState('all');
  const [colorBy, setColorBy] = useState('effectiveness');
  const [sizeBy, setSizeBy] = useState('size');
  const [selectedRule, setSelectedRule] = useState<RuleDetail | null>(null);
  
  // Sample data - in a real app, this would come from an API
  const fraudTrendsData = [
    { name: 'Jan', fraudAttempts: 65, preventedLoss: 45000, avgRiskScore: 72 },
    { name: 'Feb', fraudAttempts: 59, preventedLoss: 42000, avgRiskScore: 68 },
    { name: 'Mar', fraudAttempts: 80, preventedLoss: 61000, avgRiskScore: 74 },
    { name: 'Apr', fraudAttempts: 81, preventedLoss: 47000, avgRiskScore: 69 },
    { name: 'May', fraudAttempts: 56, preventedLoss: 38000, avgRiskScore: 65 },
    { name: 'Jun', fraudAttempts: 55, preventedLoss: 39000, avgRiskScore: 62 },
    { name: 'Jul', fraudAttempts: 40, preventedLoss: 29000, avgRiskScore: 58 },
    { name: 'Aug', fraudAttempts: 45, preventedLoss: 32000, avgRiskScore: 60 },
    { name: 'Sep', fraudAttempts: 63, preventedLoss: 44000, avgRiskScore: 65 },
    { name: 'Oct', fraudAttempts: 85, preventedLoss: 68000, avgRiskScore: 78 },
    { name: 'Nov', fraudAttempts: 92, preventedLoss: 71000, avgRiskScore: 82 },
    { name: 'Dec', fraudAttempts: 75, preventedLoss: 55000, avgRiskScore: 72 },
  ];

  const fraudTypeData = [
    { name: 'Account Takeover', value: 35, color: '#ff4d4f' },
    { name: 'Payment Fraud', value: 25, color: '#faad14' },
    { name: 'Identity Theft', value: 20, color: '#1890ff' },
    { name: 'Synthetic Identity', value: 10, color: '#52c41a' },
    { name: 'Promo Abuse', value: 10, color: '#722ed1' },
  ];

  const riskFactorsData = [
    { name: 'High Risk Location', count: 157, status: 'high', change: 12 },
    { name: 'Unusual Login Time', count: 89, status: 'medium', change: -5 },
    { name: 'Device Switching', count: 112, status: 'high', change: 20 },
    { name: 'Failed Auth Attempts', count: 64, status: 'medium', change: 8 },
    { name: 'New Payment Method', count: 49, status: 'low', change: -10 },
  ];

  const regionalData = [
    { name: 'North America', value: 40, color: '#1677ff' },
    { name: 'Europe', value: 25, color: '#52c41a' },
    { name: 'Asia', value: 20, color: '#faad14' },
    { name: 'Africa', value: 10, color: '#722ed1' },
    { name: 'South America', value: 5, color: '#eb2f96' },
  ];

  const hourlyDistributionData = Array.from({ length: 24 }, (_, i) => {
    // Generate a realistic pattern with peaks during certain hours
    let value;
    if (i >= 9 && i <= 17) {
      // Business hours - higher fraud attempts
      value = 30 + Math.floor(Math.random() * 40);
    } else if (i >= 0 && i <= 5) {
      // Late night - medium fraud attempts
      value = 15 + Math.floor(Math.random() * 25);
    } else {
      // Other times - lower fraud attempts
      value = 5 + Math.floor(Math.random() * 15);
    }
    return { hour: `${i}:00`, value };
  });

  const rulePerformanceData = [
    { name: 'IP Location Risk', triggered: 128, falsePositives: 12, efficiency: 90 },
    { name: 'Velocity Check', triggered: 95, falsePositives: 8, efficiency: 92 },
    { name: 'Device Fingerprint', triggered: 82, falsePositives: 5, efficiency: 94 },
    { name: 'Amount Threshold', triggered: 76, falsePositives: 14, efficiency: 82 },
    { name: 'User Behavior', triggered: 62, falsePositives: 9, efficiency: 85 },
  ];
  
  // Sample data for KPI over time
  const kpiTimeData = [
    { name: "Jan", preventionRate: 89.8, falsePositive: 4.2 },
    { name: "Feb", preventionRate: 90.1, falsePositive: 3.9 },
    { name: "Mar", preventionRate: 90.7, falsePositive: 3.5 },
    { name: "Apr", preventionRate: 91.2, falsePositive: 3.3 },
    { name: "May", preventionRate: 91.9, falsePositive: 3.1 },
    { name: "Jun", preventionRate: 92.3, falsePositive: 2.9 },
    { name: "Jul", preventionRate: 92.8, falsePositive: 2.8 },
    { name: "Aug", preventionRate: 93.4, falsePositive: 2.7 },
    { name: "Sep", preventionRate: 93.9, falsePositive: 2.6 },
    { name: "Oct", preventionRate: 94.2, falsePositive: 2.4 },
  ];
  
  // Sample rules data for visualization
  const rulesData: RuleDetail[] = [
    {
      id: 'rule-1',
      name: 'Location Risk Score',
      category: 'location',
      description: 'Flags transactions from high-risk countries based on fraud rate data',
      effectiveness: 94.3,
      triggerCount: 2451,
      falsePositives: 138,
      falsePositiveRate: 5.7,
      businessImpact: 87,
      revenueImpact: 142000,
      alertsGenerated: 243,
      correlation: 'High with Amount rules',
      position: { x: 50, y: 50 },
      size: 20,
      optimizationSuggestions: [
        {
          title: 'Increase Threshold',
          description: 'Increasing the risk threshold by 5% could reduce false positives without affecting detection.',
          impact: 'medium',
          color: 'green'
        },
        {
          title: 'Combine with Velocity',
          description: 'Correlation analysis suggests combining with Velocity rules could improve effectiveness.',
          impact: 'high',
          color: 'blue'
        },
        {
          title: 'Refine Country Risk List',
          description: 'Some countries in your high-risk list have low fraud rates and could be re-evaluated.',
          impact: 'medium',
          color: 'amber'
        }
      ]
    },
    {
      id: 'rule-2',
      name: 'Transaction Amount Threshold',
      category: 'transaction',
      description: 'Flags high-value transactions above defined thresholds',
      effectiveness: 82.5,
      triggerCount: 1876,
      falsePositives: 328,
      falsePositiveRate: 17.5,
      businessImpact: 76,
      revenueImpact: 235000,
      alertsGenerated: 198,
      correlation: 'Medium with Device rules',
      position: { x: 25, y: 25 },
      size: 16,
      optimizationSuggestions: [
        {
          title: 'Adjust Thresholds by Region',
          description: 'Use different thresholds based on transaction location for better precision.',
          impact: 'high',
          color: 'blue'
        },
        {
          title: 'Add User History Context',
          description: 'Consider user purchase history to reduce false positives for trustworthy customers.',
          impact: 'high',
          color: 'green'
        }
      ]
    },
    {
      id: 'rule-3',
      name: 'Velocity Check',
      category: 'velocity',
      description: 'Detects multiple transactions in a short time period',
      effectiveness: 91.6,
      triggerCount: 965,
      falsePositives: 81,
      falsePositiveRate: 8.4,
      businessImpact: 92,
      revenueImpact: 118000,
      alertsGenerated: 175,
      correlation: 'High with Authentication rules',
      position: { x: 75, y: 75 },
      size: 16,
      optimizationSuggestions: [
        {
          title: 'Personalize Time Windows',
          description: 'Adjust velocity windows based on user behavior patterns for fewer false positives.',
          impact: 'medium',
          color: 'green'
        }
      ]
    },
    {
      id: 'rule-4',
      name: 'Device Fingerprinting',
      category: 'device',
      description: 'Evaluates device reputation and fingerprint characteristics',
      effectiveness: 88.3,
      triggerCount: 1241,
      falsePositives: 145,
      falsePositiveRate: 11.7,
      businessImpact: 85,
      revenueImpact: 93000,
      alertsGenerated: 152,
      correlation: 'Medium with Location rules',
      position: { x: 33, y: 66 },
      size: 14,
      optimizationSuggestions: [
        {
          title: 'Enhance Device Attributes',
          description: 'Collect additional device attributes to improve identification accuracy.',
          impact: 'medium',
          color: 'blue'
        },
        {
          title: 'Reduce Browser False Positives',
          description: 'Current rule triggers too often on certain browser updates.',
          impact: 'medium',
          color: 'amber'
        }
      ]
    },
    {
      id: 'rule-5',
      name: 'IP Address Analysis',
      category: 'location',
      description: 'Analyzes IP geo-location and proxy/VPN detection',
      effectiveness: 78.9,
      triggerCount: 3452,
      falsePositives: 728,
      falsePositiveRate: 21.1,
      businessImpact: 68,
      revenueImpact: 156000,
      alertsGenerated: 289,
      correlation: 'High with Authentication rules',
      position: { x: 75, y: 33 },
      size: 14,
      optimizationSuggestions: [
        {
          title: 'Improve VPN Detection',
          description: 'Current VPN detection generates too many false positives for legitimate users.',
          impact: 'high',
          color: 'red'
        },
        {
          title: 'Whitelist Business Travel',
          description: 'Create exceptions for frequent business travelers to reduce false alerts.',
          impact: 'medium',
          color: 'amber'
        }
      ]
    }
  ];

  // Components for summary cards
  const SummaryCard = ({ title, value, subtext, icon, trend, trendDirection, color }: {
    title: string;
    value: string | number;
    subtext?: string;
    icon: React.ReactNode;
    trend?: number;
    trendDirection?: 'up' | 'down';
    color?: string;
  }) => {
    return (
      <Card>
        <CardContent className="p-6">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-sm font-medium text-muted-foreground mb-1">{title}</p>
              <div className="flex items-baseline gap-2">
                <h3 className="text-2xl font-bold">{value}</h3>
                {trend !== undefined && (
                  <span className={`text-xs font-medium ${trendDirection === 'up' ? 'text-green-600' : 'text-red-600'}`}>
                    {trendDirection === 'up' ? '+' : ''}{trend}%
                  </span>
                )}
              </div>
              {subtext && <p className="text-xs text-muted-foreground mt-1">{subtext}</p>}
            </div>
            <div className={`p-2 rounded-full ${color || 'bg-primary-50'}`}>
              {icon}
            </div>
          </div>
        </CardContent>
      </Card>
    );
  };

  const RiskFactorRow = ({ factor }: { factor: { name: string; count: number; status: string; change: number }}) => {
    const getStatusBadge = (status: string) => {
      switch (status) {
        case 'high':
          return <Badge className="bg-red-100 text-red-800 border-red-200 border">High</Badge>;
        case 'medium':
          return <Badge className="bg-yellow-100 text-yellow-800 border-yellow-200 border">Medium</Badge>;
        case 'low':
          return <Badge className="bg-blue-100 text-blue-800 border-blue-200 border">Low</Badge>;
        default:
          return null;
      }
    };

    return (
      <div className="flex items-center justify-between py-3 border-b border-gray-100">
        <div className="flex items-center gap-3">
          <AlertTriangle className="h-4 w-4 text-gray-400" />
          <div>
            <div className="font-medium">{factor.name}</div>
            <div className="text-sm text-muted-foreground">Triggered {factor.count} times</div>
          </div>
        </div>
        <div className="flex items-center gap-3">
          {getStatusBadge(factor.status)}
          <span className={`text-xs font-medium ${factor.change > 0 ? 'text-red-600' : 'text-green-600'}`}>
            {factor.change > 0 ? '+' : ''}{factor.change}%
          </span>
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-6">
      {/* Page header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-gray-900">Fraud Analytics</h1>
          <p className="text-gray-500 mt-1">
            Monitor fraud patterns, analyze risk factors, and track prevention effectiveness
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Select value={timeRange} onValueChange={setTimeRange}>
            <SelectTrigger className="w-[180px]">
              <Calendar className="mr-2 h-4 w-4" />
              <SelectValue placeholder="Select time range" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="7d">Last 7 days</SelectItem>
              <SelectItem value="30d">Last 30 days</SelectItem>
              <SelectItem value="90d">Last 90 days</SelectItem>
              <SelectItem value="12m">Last 12 months</SelectItem>
            </SelectContent>
          </Select>
          <Button variant="outline" size="sm">
            <Download className="mr-1 h-4 w-4" />
            Export
          </Button>
          <Button variant="outline" size="sm">
            <RefreshCw className="mr-1 h-4 w-4" />
            Refresh
          </Button>
        </div>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <SummaryCard 
          title="Fraud Attempts" 
          value="892"
          subtext="Last 30 days" 
          icon={<AlertTriangle className="h-5 w-5 text-red-600" />} 
          trend={12} 
          trendDirection="up"
          color="bg-red-50"
        />
        <SummaryCard 
          title="Blocked Transactions" 
          value="354" 
          subtext="42% of attempts" 
          icon={<Ban className="h-5 w-5 text-green-600" />} 
          trend={8} 
          trendDirection="up"
          color="bg-green-50"
        />
        <SummaryCard 
          title="Prevented Loss" 
          value="$521,000" 
          subtext="Average $1,472 per incident" 
          icon={<ShieldAlert className="h-5 w-5 text-blue-600" />} 
          trend={15} 
          trendDirection="up"
          color="bg-blue-50"
        />
        <SummaryCard 
          title="Average Risk Score" 
          value="74" 
          subtext="High risk threshold" 
          icon={<TrendingUp className="h-5 w-5 text-yellow-600" />} 
          trend={3} 
          trendDirection="up"
          color="bg-yellow-50"
        />
      </div>

      {/* Main content tabs */}
      <Tabs defaultValue="ai-insights" className="space-y-6">
        <TabsList className="grid w-full grid-cols-7 lg:w-auto lg:inline-grid">
          <TabsTrigger value="ai-insights">AI Insights</TabsTrigger>
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="risk-factors">Risk Factors</TabsTrigger>
          <TabsTrigger value="detection">Detection</TabsTrigger>
          <TabsTrigger value="performance">Rules Performance</TabsTrigger>
          <TabsTrigger value="kpi">Measurable KPIs</TabsTrigger>
          <TabsTrigger value="rule-viz">Rule Visualization</TabsTrigger>
        </TabsList>
        
        {/* AI Insights Tab */}
        <TabsContent value="ai-insights" className="space-y-6">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <div>
                <CardTitle className="text-lg font-medium">AI Insights</CardTitle>
                <CardDescription>
                  Top insights from your risk data, explained in simple terms
                </CardDescription>
              </div>
              <Sparkles className="h-5 w-5 text-blue-500" />
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="grid grid-cols-1 gap-4">
                  <div className="rounded-lg border p-4">
                    <div className="flex gap-3">
                      <div className="flex h-8 w-8 items-center justify-center rounded-full bg-red-100">
                        <TrendingUp className="h-4 w-4 text-red-500" />
                      </div>
                      <div>
                        <h3 className="font-medium">Fraud attempts are up 23% in the last month</h3>
                        <p className="text-sm text-muted-foreground">
                          October and November show a concerning increase in fraud attempts compared to previous months.
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="rounded-lg border p-4">
                    <div className="flex gap-3">
                      <div className="flex h-8 w-8 items-center justify-center rounded-full bg-blue-100">
                        <MapPin className="h-4 w-4 text-blue-500" />
                      </div>
                      <div>
                        <h3 className="font-medium">35% of fraud comes from location-based risks</h3>
                        <p className="text-sm text-muted-foreground">
                          Location continues to be your highest risk factor, with unusual login locations triggering most alerts.
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="rounded-lg border p-4">
                    <div className="flex gap-3">
                      <div className="flex h-8 w-8 items-center justify-center rounded-full bg-green-100">
                        <Shield className="h-4 w-4 text-green-500" />
                      </div>
                      <div>
                        <h3 className="font-medium">Your detection rate is excellent at 92%</h3>
                        <p className="text-sm text-muted-foreground">
                          Your system correctly identified most fraud attempts, which is above industry average of 85%.
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="rounded-lg border p-4">
                    <div className="flex gap-3">
                      <div className="flex h-8 w-8 items-center justify-center rounded-full bg-yellow-100">
                        <AlertCircle className="h-4 w-4 text-yellow-500" />
                      </div>
                      <div>
                        <h3 className="font-medium">7% false positive rate needs attention</h3>
                        <p className="text-sm text-muted-foreground">
                          Your system is incorrectly flagging some legitimate transactions. Consider reviewing your rules.
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="rounded-lg border p-4">
                    <div className="flex gap-3">
                      <div className="flex h-8 w-8 items-center justify-center rounded-full bg-purple-100">
                        <Clock className="h-4 w-4 text-purple-500" />
                      </div>
                      <div>
                        <h3 className="font-medium">Most fraud attempts occur between 1-3 AM</h3>
                        <p className="text-sm text-muted-foreground">
                          There's a clear spike in fraudulent activity during early morning hours when monitoring may be reduced.
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="rounded-lg border p-4">
                    <div className="flex gap-3">
                      <div className="flex h-8 w-8 items-center justify-center rounded-full bg-red-100">
                        <CreditCard className="h-4 w-4 text-red-500" />
                      </div>
                      <div>
                        <h3 className="font-medium">Account takeover is your top fraud type at 35%</h3>
                        <p className="text-sm text-muted-foreground">
                          Focus on strengthening account security and implementing better authentication measures.
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="rounded-lg border p-4">
                    <div className="flex gap-3">
                      <div className="flex h-8 w-8 items-center justify-center rounded-full bg-blue-100">
                        <ArrowUpCircle className="h-4 w-4 text-blue-500" />
                      </div>
                      <div>
                        <h3 className="font-medium">Prevented $71,000 in fraud losses in November</h3>
                        <p className="text-sm text-muted-foreground">
                          Your risk system has successfully protected significant revenue by blocking fraudulent transactions.
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="rounded-lg border p-4">
                    <div className="flex gap-3">
                      <div className="flex h-8 w-8 items-center justify-center rounded-full bg-orange-100">
                        <Zap className="h-4 w-4 text-orange-500" />
                      </div>
                      <div>
                        <h3 className="font-medium">Use IP Address rules are underperforming</h3>
                        <p className="text-sm text-muted-foreground">
                          These rules have the lowest efficiency at 58%, contributing to many false positives.
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="rounded-lg border p-4">
                    <div className="flex gap-3">
                      <div className="flex h-8 w-8 items-center justify-center rounded-full bg-green-100">
                        <CheckCircle className="h-4 w-4 text-green-500" />
                      </div>
                      <div>
                        <h3 className="font-medium">Transaction Amount rules performing exceptionally well</h3>
                        <p className="text-sm text-muted-foreground">
                          These rules have 95% efficiency and have caught numerous high-value fraud attempts.
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="rounded-lg border p-4">
                    <div className="flex gap-3">
                      <div className="flex h-8 w-8 items-center justify-center rounded-full bg-indigo-100">
                        <BarChart2 className="h-4 w-4 text-indigo-500" />
                      </div>
                      <div>
                        <h3 className="font-medium">Risk score trending higher in Q4</h3>
                        <p className="text-sm text-muted-foreground">
                          Average risk score has increased from 65 to 82 in the last quarter, indicating more high-risk activity.
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Overview Tab */}
        <TabsContent value="overview" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Fraud Trends Graph */}
            <Card className="col-span-1 lg:col-span-2">
              <CardHeader className="pb-2">
                <CardTitle className="text-lg font-medium">Fraud Trends Over Time</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex flex-wrap items-center gap-4 mb-6">
                  <div className="flex items-center gap-2">
                    <div className="h-3 w-3 rounded-full bg-blue-500"></div>
                    <span className="text-sm">Fraud Attempts</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="h-3 w-3 rounded-full bg-green-500"></div>
                    <span className="text-sm">Prevented Loss ($K)</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="h-3 w-3 rounded-full bg-red-500"></div>
                    <span className="text-sm">Avg Risk Score</span>
                  </div>
                </div>
                <div className="h-80">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={fraudTrendsData}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="name" />
                      <YAxis yAxisId="left" />
                      <YAxis yAxisId="right" orientation="right" />
                      <Tooltip />
                      <Legend />
                      <Line yAxisId="left" type="monotone" dataKey="fraudAttempts" stroke="#3b82f6" strokeWidth={2} />
                      <Line yAxisId="left" type="monotone" dataKey="preventedLoss" stroke="#22c55e" strokeWidth={2} />
                      <Line yAxisId="right" type="monotone" dataKey="avgRiskScore" stroke="#ef4444" strokeWidth={2} />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>

            {/* Fraud Type Distribution */}
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-lg font-medium">Fraud Type Distribution</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={fraudTypeData}
                        cx="50%"
                        cy="50%"
                        innerRadius={60}
                        outerRadius={80}
                        paddingAngle={5}
                        dataKey="value"
                        label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                      >
                        {fraudTypeData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                <div className="flex flex-wrap justify-center gap-2 mt-4">
                  {fraudTypeData.map((entry, index) => (
                    <div key={index} className="flex items-center gap-2">
                      <div className="h-3 w-3 rounded-full" style={{ backgroundColor: entry.color }}></div>
                      <span className="text-xs">{entry.name}</span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Regional Distribution */}
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-lg font-medium">Regional Distribution</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={regionalData}
                        cx="50%"
                        cy="50%"
                        innerRadius={60}
                        outerRadius={80}
                        paddingAngle={5}
                        dataKey="value"
                        label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                      >
                        {regionalData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                <div className="flex flex-wrap justify-center gap-2 mt-4">
                  {regionalData.map((entry, index) => (
                    <div key={index} className="flex items-center gap-2">
                      <div className="h-3 w-3 rounded-full" style={{ backgroundColor: entry.color }}></div>
                      <span className="text-xs">{entry.name}</span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Risk Factors Tab */}
        <TabsContent value="risk-factors" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <Card className="lg:col-span-2">
              <CardHeader className="pb-2">
                <CardTitle className="text-lg font-medium">Top Risk Factors</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-1">
                  {riskFactorsData.map((factor, index) => (
                    <RiskFactorRow factor={factor} key={index} />
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-lg font-medium">Risk Sources</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4 pt-4">
                  <div className="flex items-center">
                    <MapPin className="h-5 w-5 text-muted-foreground mr-2" />
                    <div className="space-y-1 flex-1">
                      <div className="flex justify-between">
                        <span className="text-sm font-medium">Location</span>
                        <span className="text-sm">35%</span>
                      </div>
                      <div className="h-2 bg-gray-200 rounded-full">
                        <div className="h-2 rounded-full bg-red-500" style={{ width: '35%' }}></div>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center">
                    <Users className="h-5 w-5 text-muted-foreground mr-2" />
                    <div className="space-y-1 flex-1">
                      <div className="flex justify-between">
                        <span className="text-sm font-medium">User Behavior</span>
                        <span className="text-sm">28%</span>
                      </div>
                      <div className="h-2 bg-gray-200 rounded-full">
                        <div className="h-2 rounded-full bg-yellow-500" style={{ width: '28%' }}></div>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center">
                    <CreditCard className="h-5 w-5 text-muted-foreground mr-2" />
                    <div className="space-y-1 flex-1">
                      <div className="flex justify-between">
                        <span className="text-sm font-medium">Payment Method</span>
                        <span className="text-sm">22%</span>
                      </div>
                      <div className="h-2 bg-gray-200 rounded-full">
                        <div className="h-2 rounded-full bg-blue-500" style={{ width: '22%' }}></div>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center">
                    <HardDrive className="h-5 w-5 text-muted-foreground mr-2" />
                    <div className="space-y-1 flex-1">
                      <div className="flex justify-between">
                        <span className="text-sm font-medium">Device</span>
                        <span className="text-sm">15%</span>
                      </div>
                      <div className="h-2 bg-gray-200 rounded-full">
                        <div className="h-2 rounded-full bg-green-500" style={{ width: '15%' }}></div>
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Detection Tab */}
        <TabsContent value="detection" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card className="col-span-1 lg:col-span-2">
              <CardHeader className="pb-2">
                <CardTitle className="text-lg font-medium">Fraud Attempt Distribution by Hour</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="h-80">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={hourlyDistributionData}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="hour" />
                      <YAxis />
                      <Tooltip />
                      <Area type="monotone" dataKey="value" stroke="#3b82f6" fill="#93c5fd" />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-lg font-medium">Detection Metrics</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4 pt-4">
                  <div className="space-y-1">
                    <div className="flex justify-between">
                      <span className="text-sm font-medium">Detection Rate</span>
                      <span className="text-sm">92%</span>
                    </div>
                    <div className="h-2 bg-gray-200 rounded-full">
                      <div className="h-2 rounded-full bg-green-500" style={{ width: '92%' }}></div>
                    </div>
                  </div>

                  <div className="space-y-1">
                    <div className="flex justify-between">
                      <span className="text-sm font-medium">False Positive Rate</span>
                      <span className="text-sm">7%</span>
                    </div>
                    <div className="h-2 bg-gray-200 rounded-full">
                      <div className="h-2 rounded-full bg-yellow-500" style={{ width: '7%' }}></div>
                    </div>
                  </div>

                  <div className="space-y-1">
                    <div className="flex justify-between">
                      <span className="text-sm font-medium">False Negative Rate</span>
                      <span className="text-sm">3%</span>
                    </div>
                    <div className="h-2 bg-gray-200 rounded-full">
                      <div className="h-2 rounded-full bg-red-500" style={{ width: '3%' }}></div>
                    </div>
                  </div>

                  <div className="space-y-1">
                    <div className="flex justify-between">
                      <span className="text-sm font-medium">Rules Efficiency</span>
                      <span className="text-sm">86%</span>
                    </div>
                    <div className="h-2 bg-gray-200 rounded-full">
                      <div className="h-2 rounded-full bg-blue-500" style={{ width: '86%' }}></div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-lg font-medium">ML Model Performance</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 gap-4">
                  <div className="bg-muted p-4 rounded-lg">
                    <div className="text-sm text-muted-foreground mb-1">Precision</div>
                    <div className="text-2xl font-bold">91.5%</div>
                  </div>
                  <div className="bg-muted p-4 rounded-lg">
                    <div className="text-sm text-muted-foreground mb-1">Recall</div>
                    <div className="text-2xl font-bold">89.2%</div>
                  </div>
                  <div className="bg-muted p-4 rounded-lg">
                    <div className="text-sm text-muted-foreground mb-1">F1 Score</div>
                    <div className="text-2xl font-bold">90.3%</div>
                  </div>
                  <div className="bg-muted p-4 rounded-lg">
                    <div className="text-sm text-muted-foreground mb-1">AUC</div>
                    <div className="text-2xl font-bold">0.95</div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Rules Performance Tab */}
        <TabsContent value="performance" className="space-y-6">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-lg font-medium">Rule Efficiency</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-80">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={rulePerformanceData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="name" />
                    <YAxis />
                    <Tooltip />
                    <Legend />
                    <Bar dataKey="triggered" name="Times Triggered" fill="#3b82f6" />
                    <Bar dataKey="falsePositives" name="False Positives" fill="#ef4444" />
                    <Bar dataKey="efficiency" name="Efficiency %" fill="#22c55e" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-lg font-medium">Top Performing Rules</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {rulePerformanceData
                    .sort((a, b) => b.efficiency - a.efficiency)
                    .slice(0, 3)
                    .map((rule, index) => (
                      <div key={index} className="flex items-center justify-between border-b border-gray-100 pb-3">
                        <div>
                          <div className="font-medium">{rule.name}</div>
                          <div className="text-sm text-muted-foreground">
                            Triggered {rule.triggered} times
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="font-bold text-green-600">{rule.efficiency}%</div>
                          <div className="text-sm text-muted-foreground">Efficiency</div>
                        </div>
                      </div>
                    ))}
                </div>
              </CardContent>
            </Card>
            
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-lg font-medium">Lowest Performing Rules</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {rulePerformanceData
                    .sort((a, b) => a.efficiency - b.efficiency)
                    .slice(0, 3)
                    .map((rule, index) => (
                      <div key={index} className="flex items-center justify-between border-b border-gray-100 pb-3">
                        <div>
                          <div className="font-medium">{rule.name}</div>
                          <div className="text-sm text-muted-foreground">
                            {rule.falsePositives} false positives
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="font-bold text-yellow-600">{rule.efficiency}%</div>
                          <div className="text-sm text-muted-foreground">Efficiency</div>
                        </div>
                      </div>
                    ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Measurable KPIs Tab */}
        <TabsContent value="kpi" className="space-y-6">
          <div className="grid grid-cols-1 gap-6">
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-lg font-medium">Key Performance Indicators</CardTitle>
                <CardDescription>
                  Track and measure the effectiveness of your fraud prevention strategy
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
                  <div className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-lg p-4 border border-blue-100">
                    <div className="flex items-center justify-between mb-2">
                      <h3 className="text-sm font-medium text-blue-800">Fraud Prevention Rate</h3>
                      <Badge className="bg-blue-100 text-blue-800 hover:bg-blue-100">Primary KPI</Badge>
                    </div>
                    <div className="text-3xl font-bold text-blue-700">94.2%</div>
                    <div className="mt-1 flex items-center text-xs">
                      <TrendingUp className="h-3 w-3 text-green-600 mr-1" />
                      <span className="text-green-600 font-medium">+2.1%</span>
                      <span className="text-gray-500 ml-1">vs last period</span>
                    </div>
                    <Progress className="h-2 mt-3" value={94.2} />
                    <p className="text-xs text-blue-700 mt-2">
                      Percentage of fraud attempts successfully prevented
                    </p>
                  </div>

                  <div className="bg-gradient-to-br from-green-50 to-emerald-50 rounded-lg p-4 border border-green-100">
                    <div className="flex items-center justify-between mb-2">
                      <h3 className="text-sm font-medium text-green-800">Revenue Protection</h3>
                      <Badge className="bg-green-100 text-green-800 hover:bg-green-100">Business Impact</Badge>
                    </div>
                    <div className="text-3xl font-bold text-green-700">$283K</div>
                    <div className="mt-1 flex items-center text-xs">
                      <TrendingUp className="h-3 w-3 text-green-600 mr-1" />
                      <span className="text-green-600 font-medium">+15.6%</span>
                      <span className="text-gray-500 ml-1">vs last period</span>
                    </div>
                    <Progress className="h-2 mt-3" value={82} />
                    <p className="text-xs text-green-700 mt-2">
                      Total dollar value protected from fraud attempts
                    </p>
                  </div>

                  <div className="bg-gradient-to-br from-amber-50 to-yellow-50 rounded-lg p-4 border border-amber-100">
                    <div className="flex items-center justify-between mb-2">
                      <h3 className="text-sm font-medium text-amber-800">False Positive Rate</h3>
                      <Badge className="bg-amber-100 text-amber-800 hover:bg-amber-100">User Experience</Badge>
                    </div>
                    <div className="text-3xl font-bold text-amber-700">2.4%</div>
                    <div className="mt-1 flex items-center text-xs">
                      <TrendingDown className="h-3 w-3 text-green-600 mr-1" />
                      <span className="text-green-600 font-medium">-1.3%</span>
                      <span className="text-gray-500 ml-1">vs last period</span>
                    </div>
                    <Progress className="h-2 mt-3" value={24} color="amber" />
                    <p className="text-xs text-amber-700 mt-2">
                      Legitimate transactions incorrectly flagged as fraud
                    </p>
                  </div>
                </div>

                <div className="space-y-6">
                  <div>
                    <h3 className="text-sm font-medium mb-4">KPI Breakdown by Category</h3>
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Category</TableHead>
                          <TableHead>Detection Rate</TableHead>
                          <TableHead>False Positives</TableHead>
                          <TableHead>Revenue Impact</TableHead>
                          <TableHead>Trend</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        <TableRow>
                          <TableCell className="font-medium">Location-based</TableCell>
                          <TableCell>
                            <div className="flex items-center">
                              <span className="font-medium">96.3%</span>
                              <Badge className="ml-2 bg-green-100 text-green-800 hover:bg-green-100">High</Badge>
                            </div>
                          </TableCell>
                          <TableCell>1.8%</TableCell>
                          <TableCell>$92K</TableCell>
                          <TableCell>
                            <TrendingUp className="h-4 w-4 text-green-600" />
                          </TableCell>
                        </TableRow>
                        <TableRow>
                          <TableCell className="font-medium">Transaction Amount</TableCell>
                          <TableCell>
                            <div className="flex items-center">
                              <span className="font-medium">94.7%</span>
                              <Badge className="ml-2 bg-green-100 text-green-800 hover:bg-green-100">High</Badge>
                            </div>
                          </TableCell>
                          <TableCell>2.1%</TableCell>
                          <TableCell>$78K</TableCell>
                          <TableCell>
                            <TrendingUp className="h-4 w-4 text-green-600" />
                          </TableCell>
                        </TableRow>
                        <TableRow>
                          <TableCell className="font-medium">User Behavior</TableCell>
                          <TableCell>
                            <div className="flex items-center">
                              <span className="font-medium">89.2%</span>
                              <Badge className="ml-2 bg-blue-100 text-blue-800 hover:bg-blue-100">Medium</Badge>
                            </div>
                          </TableCell>
                          <TableCell>3.6%</TableCell>
                          <TableCell>$54K</TableCell>
                          <TableCell>
                            <TrendingUp className="h-4 w-4 text-green-600" />
                          </TableCell>
                        </TableRow>
                        <TableRow>
                          <TableCell className="font-medium">Device Fingerprint</TableCell>
                          <TableCell>
                            <div className="flex items-center">
                              <span className="font-medium">92.5%</span>
                              <Badge className="ml-2 bg-green-100 text-green-800 hover:bg-green-100">High</Badge>
                            </div>
                          </TableCell>
                          <TableCell>1.9%</TableCell>
                          <TableCell>$43K</TableCell>
                          <TableCell>
                            <TrendingUp className="h-4 w-4 text-green-600" />
                          </TableCell>
                        </TableRow>
                        <TableRow>
                          <TableCell className="font-medium">IP Address</TableCell>
                          <TableCell>
                            <div className="flex items-center">
                              <span className="font-medium">76.8%</span>
                              <Badge className="ml-2 bg-amber-100 text-amber-800 hover:bg-amber-100">Low</Badge>
                            </div>
                          </TableCell>
                          <TableCell>7.2%</TableCell>
                          <TableCell>$16K</TableCell>
                          <TableCell>
                            <TrendingDown className="h-4 w-4 text-red-600" />
                          </TableCell>
                        </TableRow>
                      </TableBody>
                    </Table>
                  </div>

                  <div>
                    <h3 className="text-sm font-medium mb-4">KPI Targets and Progress</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <Card>
                        <CardHeader className="pb-2">
                          <CardTitle className="text-md font-medium">Fraud Prevention Targets</CardTitle>
                        </CardHeader>
                        <CardContent>
                          <div className="space-y-4">
                            <div className="space-y-1">
                              <div className="flex justify-between items-center">
                                <span className="text-sm">Q4 Target (95%)</span>
                                <span className="text-sm font-medium">94.2% Complete</span>
                              </div>
                              <Progress value={94.2 / 95 * 100} className="h-2" />
                            </div>
                            <div className="space-y-1">
                              <div className="flex justify-between items-center">
                                <span className="text-sm">Annual Target ($350K protected)</span>
                                <span className="text-sm font-medium">$283K (80.9%)</span>
                              </div>
                              <Progress value={80.9} className="h-2" />
                            </div>
                            <div className="space-y-1">
                              <div className="flex justify-between items-center">
                                <span className="text-sm">False Positive Target (&lt; 2%)</span>
                                <span className="text-sm font-medium">2.4% (83.3% to goal)</span>
                              </div>
                              <Progress value={83.3} className="h-2" />
                            </div>
                          </div>
                        </CardContent>
                      </Card>

                      <Card>
                        <CardHeader className="pb-2">
                          <CardTitle className="text-md font-medium">KPI Over Time</CardTitle>
                        </CardHeader>
                        <CardContent>
                          <div className="h-60">
                            <ResponsiveContainer width="100%" height="100%">
                              <LineChart data={kpiTimeData}>
                                <CartesianGrid strokeDasharray="3 3" />
                                <XAxis dataKey="name" />
                                <YAxis />
                                <Tooltip />
                                <Legend />
                                <Line type="monotone" dataKey="preventionRate" name="Prevention Rate" stroke="#3b82f6" strokeWidth={2} />
                                <Line type="monotone" dataKey="falsePositive" name="False Positive Rate" stroke="#ef4444" strokeWidth={2} />
                              </LineChart>
                            </ResponsiveContainer>
                          </div>
                        </CardContent>
                      </Card>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Rule Visualization Tab */}
        <TabsContent value="rule-viz" className="space-y-6">
          <div className="grid grid-cols-1 gap-6">
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle className="text-lg font-medium">Rule Visualization Tool</CardTitle>
                    <CardDescription>
                      Visually analyze and optimize your risk rules performance and relationships
                    </CardDescription>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Select value={colorBy} onValueChange={setColorBy}>
                      <SelectTrigger className="w-[180px]">
                        <SelectValue placeholder="Color by" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectGroup>
                          <SelectLabel>Coloring</SelectLabel>
                          <SelectItem value="effectiveness">Effectiveness</SelectItem>
                          <SelectItem value="category">Category</SelectItem>
                          <SelectItem value="falsePositives">False Positives</SelectItem>
                          <SelectItem value="revenue">Revenue Impact</SelectItem>
                        </SelectGroup>
                      </SelectContent>
                    </Select>
                    <Select value={sizeBy} onValueChange={setSizeBy}>
                      <SelectTrigger className="w-[180px]">
                        <SelectValue placeholder="Size by" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectGroup>
                          <SelectLabel>Node Size</SelectLabel>
                          <SelectItem value="size">Trigger Count</SelectItem>
                          <SelectItem value="impact">Business Impact</SelectItem>
                          <SelectItem value="alerts">Alerts Generated</SelectItem>
                          <SelectItem value="uniform">Uniform Size</SelectItem>
                        </SelectGroup>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="flex flex-wrap gap-2 mt-4">
                  <Badge 
                    variant="outline" 
                    className={`cursor-pointer ${selectedRuleCategory === 'all' ? 'bg-gray-100' : ''} hover:bg-gray-200`}
                    onClick={() => setSelectedRuleCategory('all')}
                  >
                    All Rules
                  </Badge>
                  <Badge 
                    variant="outline" 
                    className={`cursor-pointer ${selectedRuleCategory === 'location' ? 'bg-gray-100' : ''} hover:bg-gray-200`}
                    onClick={() => setSelectedRuleCategory('location')}
                  >
                    Location
                  </Badge>
                  <Badge 
                    variant="outline" 
                    className={`cursor-pointer ${selectedRuleCategory === 'transaction' ? 'bg-gray-100' : ''} hover:bg-gray-200`}
                    onClick={() => setSelectedRuleCategory('transaction')}
                  >
                    Transaction
                  </Badge>
                  <Badge 
                    variant="outline" 
                    className={`cursor-pointer ${selectedRuleCategory === 'user_behavior' ? 'bg-gray-100' : ''} hover:bg-gray-200`}
                    onClick={() => setSelectedRuleCategory('user_behavior')}
                  >
                    User Behavior
                  </Badge>
                  <Badge 
                    variant="outline" 
                    className={`cursor-pointer ${selectedRuleCategory === 'device' ? 'bg-gray-100' : ''} hover:bg-gray-200`}
                    onClick={() => setSelectedRuleCategory('device')}
                  >
                    Device
                  </Badge>
                  <Badge 
                    variant="outline" 
                    className={`cursor-pointer ${selectedRuleCategory === 'velocity' ? 'bg-gray-100' : ''} hover:bg-gray-200`}
                    onClick={() => setSelectedRuleCategory('velocity')}
                  >
                    Velocity
                  </Badge>
                  <Badge 
                    variant="outline" 
                    className={`cursor-pointer ${selectedRuleCategory === 'authentication' ? 'bg-gray-100' : ''} hover:bg-gray-200`}
                    onClick={() => setSelectedRuleCategory('authentication')}
                  >
                    Authentication
                  </Badge>
                </div>
              </CardHeader>
              <CardContent>
                <div className="flex gap-6">
                  <div className="w-3/4">
                    <div className="rounded-md border h-[600px] p-4 relative bg-gradient-to-br from-slate-50 to-gray-50">
                      {/* Rule visualization graph would be rendered here */}
                      <div className="absolute inset-0 flex items-center justify-center">
                        <div className="relative w-full h-full">
                          {/* Interactive visualization based on selected filters */}
                          {rulesData
                            .filter(rule => selectedRuleCategory === 'all' || rule.category === selectedRuleCategory)
                            .map((rule) => {
                              // Calculate node color based on selected coloring
                              let bgColor = '';
                              if (colorBy === 'effectiveness') {
                                if (rule.effectiveness > 90) bgColor = 'bg-green-500';
                                else if (rule.effectiveness > 85) bgColor = 'bg-blue-500';
                                else if (rule.effectiveness > 70) bgColor = 'bg-amber-500';
                                else bgColor = 'bg-red-500';
                              } else if (colorBy === 'category') {
                                if (rule.category === 'location') bgColor = 'bg-blue-500';
                                else if (rule.category === 'transaction') bgColor = 'bg-green-500';
                                else if (rule.category === 'velocity') bgColor = 'bg-purple-500';
                                else if (rule.category === 'device') bgColor = 'bg-amber-500';
                                else if (rule.category === 'user_behavior') bgColor = 'bg-pink-500';
                                else bgColor = 'bg-gray-500';
                              } else if (colorBy === 'falsePositives') {
                                if (rule.falsePositiveRate < 5) bgColor = 'bg-green-500';
                                else if (rule.falsePositiveRate < 10) bgColor = 'bg-blue-500';
                                else if (rule.falsePositiveRate < 15) bgColor = 'bg-amber-500';
                                else bgColor = 'bg-red-500';
                              } else if (colorBy === 'revenue') {
                                if (rule.revenueImpact > 200000) bgColor = 'bg-green-500';
                                else if (rule.revenueImpact > 100000) bgColor = 'bg-blue-500';
                                else if (rule.revenueImpact > 50000) bgColor = 'bg-amber-500';
                                else bgColor = 'bg-gray-500';
                              }
                              
                              // Calculate node size based on selected sizing
                              let nodeSize = rule.size;
                              if (sizeBy === 'impact') {
                                nodeSize = (rule.businessImpact / 10);
                              } else if (sizeBy === 'alerts') {
                                nodeSize = (rule.alertsGenerated / 20);
                              } else if (sizeBy === 'uniform') {
                                nodeSize = 15;
                              }
                              
                              return (
                                <div 
                                  key={rule.id}
                                  className={`absolute rounded-full ${bgColor} opacity-80 flex items-center justify-center text-white font-medium cursor-pointer transition-all duration-300 hover:opacity-100 hover:shadow-lg`}
                                  style={{ 
                                    top: `${rule.position.y}%`, 
                                    left: `${rule.position.x}%`,
                                    width: `${nodeSize}rem`,
                                    height: `${nodeSize}rem`,
                                    transform: 'translate(-50%, -50%)'
                                  }}
                                  onClick={() => setSelectedRule(rule)}
                                >
                                  {rule.name.split(' ')[0]}
                                </div>
                              );
                            })}
                          
                          {/* Connection lines */}
                          <svg className="absolute inset-0 w-full h-full" style={{ zIndex: -1 }}>
                            <line x1="50%" y1="50%" x2="25%" y2="25%" stroke="#3b82f6" strokeWidth="2" strokeOpacity="0.3" />
                            <line x1="50%" y1="50%" x2="75%" y2="33.3%" stroke="#3b82f6" strokeWidth="2" strokeOpacity="0.3" />
                            <line x1="50%" y1="50%" x2="75%" y2="75%" stroke="#3b82f6" strokeWidth="2" strokeOpacity="0.3" />
                            <line x1="50%" y1="50%" x2="33.3%" y2="66.7%" stroke="#3b82f6" strokeWidth="2" strokeOpacity="0.3" />
                            <line x1="25%" y1="25%" x2="33.3%" y2="66.7%" stroke="#22c55e" strokeWidth="1" strokeOpacity="0.2" />
                            <line x1="75%" y1="33.3%" x2="75%" y2="75%" stroke="#22c55e" strokeWidth="1" strokeOpacity="0.2" />
                          </svg>
                          
                          <div className="absolute bottom-4 right-4 bg-white/80 backdrop-blur-sm p-3 rounded-md shadow-sm">
                            <div className="text-xs font-medium mb-2">Legend</div>
                            <div className="space-y-1">
                              <div className="flex items-center gap-2">
                                <div className="w-3 h-3 rounded-full bg-green-500"></div>
                                <span className="text-xs">High Effectiveness (&gt;90%)</span>
                              </div>
                              <div className="flex items-center gap-2">
                                <div className="w-3 h-3 rounded-full bg-blue-500"></div>
                                <span className="text-xs">Medium Effectiveness (70-90%)</span>
                              </div>
                              <div className="flex items-center gap-2">
                                <div className="w-3 h-3 rounded-full bg-amber-500"></div>
                                <span className="text-xs">Low Effectiveness (50-70%)</span>
                              </div>
                              <div className="flex items-center gap-2">
                                <div className="w-3 h-3 rounded-full bg-red-500"></div>
                                <span className="text-xs">Poor Effectiveness (&lt;50%)</span>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                    <div className="mt-4 grid grid-cols-3 gap-2">
                      <div className="flex items-center justify-between border rounded p-2">
                        <div className="flex items-center">
                          <div className="h-4 w-4 rounded-full bg-blue-500 mr-2"></div>
                          <span className="text-xs font-medium">Node Size</span>
                        </div>
                        <div className="text-xs">{sizeBy === 'size' ? 'Trigger Frequency' : sizeBy === 'impact' ? 'Business Impact' : sizeBy === 'alerts' ? 'Alerts Generated' : 'Uniform Size'}</div>
                      </div>
                      <div className="flex items-center justify-between border rounded p-2">
                        <div className="flex items-center">
                          <div className="h-4 w-4 rounded-full bg-green-500 mr-2"></div>
                          <span className="text-xs font-medium">Node Color</span>
                        </div>
                        <div className="text-xs">{colorBy === 'effectiveness' ? 'Effectiveness' : colorBy === 'category' ? 'Category' : colorBy === 'falsePositives' ? 'False Positives' : 'Revenue Impact'}</div>
                      </div>
                      <div className="flex items-center justify-between border rounded p-2">
                        <div className="flex items-center">
                          <div className="h-4 w-4 border-t border-blue-400 mr-2"></div>
                          <span className="text-xs font-medium">Edge Weight</span>
                        </div>
                        <div className="text-xs">Correlation</div>
                      </div>
                    </div>
                  </div>
                  
                  <div className="w-1/4 space-y-6">
                    {selectedRule ? (
                      <>
                        <div className="border rounded-md p-4">
                          <h3 className="text-sm font-medium mb-3">Rule Details</h3>
                          <div className="space-y-3">
                            <div>
                              <label className="text-xs text-gray-500">Name</label>
                              <div className="text-sm font-medium">{selectedRule.name}</div>
                            </div>
                            <div>
                              <label className="text-xs text-gray-500">Category</label>
                              <div className="text-sm">{selectedRule.category.replace('_', ' ')}</div>
                            </div>
                            <div>
                              <label className="text-xs text-gray-500">Effectiveness</label>
                              <div className="text-sm">
                                <span className={`font-medium ${
                                  selectedRule.effectiveness > 90 ? 'text-green-600' : 
                                  selectedRule.effectiveness > 80 ? 'text-blue-600' : 
                                  selectedRule.effectiveness > 70 ? 'text-amber-600' : 'text-red-600'
                                }`}>{selectedRule.effectiveness.toFixed(1)}%</span>
                              </div>
                            </div>
                            <div>
                              <label className="text-xs text-gray-500">Trigger Count</label>
                              <div className="text-sm">{selectedRule.triggerCount.toLocaleString()}</div>
                            </div>
                            <div>
                              <label className="text-xs text-gray-500">False Positives</label>
                              <div className="text-sm">{selectedRule.falsePositives.toLocaleString()} ({selectedRule.falsePositiveRate.toFixed(1)}%)</div>
                            </div>
                            <div>
                              <label className="text-xs text-gray-500">Revenue Impact</label>
                              <div className="text-sm">${selectedRule.revenueImpact.toLocaleString()}</div>
                            </div>
                            <div>
                              <label className="text-xs text-gray-500">Correlation</label>
                              <div className="text-sm">{selectedRule.correlation}</div>
                            </div>
                          </div>
                        </div>
                        
                        <div className="border rounded-md p-4">
                          <h3 className="text-sm font-medium mb-3">Optimization Suggestions</h3>
                          <div className="space-y-2 text-xs">
                            {selectedRule.optimizationSuggestions.map((suggestion, index) => (
                              <div key={index} className={`p-2 bg-${suggestion.color}-50 border border-${suggestion.color}-100 rounded`}>
                                <div className={`font-medium text-${suggestion.color}-700`}>{suggestion.title}</div>
                                <p className={`text-${suggestion.color}-600 mt-1`}>{suggestion.description}</p>
                              </div>
                            ))}
                          </div>
                        </div>
                      </>
                    ) : (
                      <div className="border rounded-md p-4 flex flex-col items-center justify-center h-[300px] text-gray-400">
                        <AlertCircle className="h-10 w-10 mb-2" />
                        <p className="text-sm">Select a rule node from the visualization to view details</p>
                      </div>
                    )}
                    
                    <Button className="w-full">Export Visualization</Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}