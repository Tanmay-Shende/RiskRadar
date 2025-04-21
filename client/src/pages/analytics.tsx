import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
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
        <TabsList className="grid w-full grid-cols-5 lg:w-auto lg:inline-grid">
          <TabsTrigger value="ai-insights">AI Insights</TabsTrigger>
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="risk-factors">Risk Factors</TabsTrigger>
          <TabsTrigger value="detection">Detection</TabsTrigger>
          <TabsTrigger value="performance">Rules Performance</TabsTrigger>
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
      </Tabs>
    </div>
  );
}