import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line, BarChart, Bar, PieChart, Pie, Cell, ScatterChart, Scatter } from 'recharts';
import { TrendingUp, TrendingDown, DollarSign, Shield, Users, Activity, Globe, AlertTriangle } from 'lucide-react';

// Sample data for KPI dashboard
const timeSeriesData = [
  { date: '2024-01', preventedLosses: 125000, actualLosses: 15000, chargebacks: 8000 },
  { date: '2024-02', preventedLosses: 140000, actualLosses: 12000, chargebacks: 7200 },
  { date: '2024-03', preventedLosses: 158000, actualLosses: 9000, chargebacks: 6800 },
  { date: '2024-04', preventedLosses: 172000, actualLosses: 8500, chargebacks: 6200 },
  { date: '2024-05', preventedLosses: 185000, actualLosses: 7200, chargebacks: 5800 },
  { date: '2024-06', preventedLosses: 198000, actualLosses: 6800, chargebacks: 5400 }
];

const fraudTypesData = [
  { name: 'Account Takeover', value: 45000, count: 235 },
  { name: 'Identity Theft', value: 38000, count: 189 },
  { name: 'Synthetic ID', value: 32000, count: 156 },
  { name: 'Friendly Fraud', value: 28000, count: 142 },
  { name: 'Phishing', value: 22000, count: 98 }
];

const geographicData = [
  { region: 'North America', fraud: 82000, volume: 2400000, rate: 3.42 },
  { region: 'Europe', fraud: 64000, volume: 1950000, rate: 3.28 },
  { region: 'Asia Pacific', fraud: 45000, volume: 1800000, rate: 2.50 },
  { region: 'Latin America', fraud: 28000, volume: 890000, rate: 3.15 },
  { region: 'Middle East', fraud: 15000, volume: 520000, rate: 2.88 }
];

const operationalData = [
  { metric: 'Auto-Decision Rate', current: 89.2, target: 90, trend: 'up' },
  { metric: 'False Positive Rate', current: 2.3, target: 2.0, trend: 'down' },
  { metric: 'Authorization Rate', current: 94.7, target: 95, trend: 'up' },
  { metric: 'Review Queue Size', current: 342, target: 300, trend: 'down' },
  { metric: 'Avg Review Time', current: 4.2, target: 4.0, trend: 'stable' }
];

const processorData = [
  { name: 'Visa', prevented: 85000, declined: 2.1, volume: 1200000 },
  { name: 'Mastercard', prevented: 72000, declined: 2.3, volume: 980000 },
  { name: 'American Express', prevented: 28000, declined: 1.8, volume: 420000 },
  { name: 'Discover', prevented: 15000, declined: 2.5, volume: 210000 }
];

const businessLineData = [
  { line: 'E-commerce', prevented: 125000, losses: 8500, roi: 14.7 },
  { line: 'Mobile Payments', prevented: 89000, losses: 6200, roi: 12.4 },
  { line: 'In-Store', prevented: 45000, losses: 3800, roi: 10.8 },
  { line: 'Subscriptions', prevented: 38000, losses: 2900, roi: 11.2 }
];

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884D8'];

interface FilterState {
  timeRange: string;
  region: string;
  businessLine: string;
  processor: string;
  metric: string;
}

export default function KPIDashboard() {
  const [filters, setFilters] = useState<FilterState>({
    timeRange: '6M',
    region: 'all',
    businessLine: 'all',
    processor: 'all',
    metric: 'revenue'
  });

  const updateFilter = (key: keyof FilterState, value: string) => {
    setFilters(prev => ({ ...prev, [key]: value }));
  };

  const totalPrevented = timeSeriesData.reduce((sum, item) => sum + item.preventedLosses, 0);
  const totalLosses = timeSeriesData.reduce((sum, item) => sum + item.actualLosses, 0);
  const roi = ((totalPrevented - 50000) / 50000) * 100; // Assuming 50k cost

  return (
    <div className="space-y-6 p-6">
      {/* Header and Filters */}
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold">Fraud Prevention KPI Dashboard</h1>
          <p className="text-gray-600">Financial Shield & Growth Enabler Metrics</p>
        </div>
        
        <div className="flex flex-wrap gap-3">
          <Select value={filters.timeRange} onValueChange={(value) => updateFilter('timeRange', value)}>
            <SelectTrigger className="w-32">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="1M">1 Month</SelectItem>
              <SelectItem value="3M">3 Months</SelectItem>
              <SelectItem value="6M">6 Months</SelectItem>
              <SelectItem value="1Y">1 Year</SelectItem>
              <SelectItem value="custom">Custom</SelectItem>
            </SelectContent>
          </Select>

          <Select value={filters.region} onValueChange={(value) => updateFilter('region', value)}>
            <SelectTrigger className="w-36">
              <SelectValue placeholder="Region" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Regions</SelectItem>
              <SelectItem value="na">North America</SelectItem>
              <SelectItem value="eu">Europe</SelectItem>
              <SelectItem value="apac">Asia Pacific</SelectItem>
              <SelectItem value="latam">Latin America</SelectItem>
              <SelectItem value="me">Middle East</SelectItem>
            </SelectContent>
          </Select>

          <Select value={filters.businessLine} onValueChange={(value) => updateFilter('businessLine', value)}>
            <SelectTrigger className="w-40">
              <SelectValue placeholder="Business Line" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Lines</SelectItem>
              <SelectItem value="ecommerce">E-commerce</SelectItem>
              <SelectItem value="mobile">Mobile Payments</SelectItem>
              <SelectItem value="instore">In-Store</SelectItem>
              <SelectItem value="subscriptions">Subscriptions</SelectItem>
            </SelectContent>
          </Select>

          <Select value={filters.processor} onValueChange={(value) => updateFilter('processor', value)}>
            <SelectTrigger className="w-36">
              <SelectValue placeholder="Processor" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Processors</SelectItem>
              <SelectItem value="visa">Visa</SelectItem>
              <SelectItem value="mastercard">Mastercard</SelectItem>
              <SelectItem value="amex">American Express</SelectItem>
              <SelectItem value="discover">Discover</SelectItem>
            </SelectContent>
          </Select>

          <Button variant="outline" size="sm">Export</Button>
        </div>
      </div>

      {/* Key Metrics Overview */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">ROI of Fraud Solution</p>
                <p className="text-2xl font-bold text-green-600">{roi.toFixed(1)}%</p>
                <div className="flex items-center mt-1">
                  <TrendingUp className="w-4 h-4 text-green-500 mr-1" />
                  <span className="text-xs text-green-500">+2.3% from last month</span>
                </div>
              </div>
              <DollarSign className="w-8 h-8 text-green-500" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Prevented Fraud Losses</p>
                <p className="text-2xl font-bold">${(totalPrevented / 1000).toFixed(0)}K</p>
                <div className="flex items-center mt-1">
                  <TrendingUp className="w-4 h-4 text-green-500 mr-1" />
                  <span className="text-xs text-green-500">+12.4% from last month</span>
                </div>
              </div>
              <Shield className="w-8 h-8 text-blue-500" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">False Positive Rate</p>
                <p className="text-2xl font-bold text-orange-600">2.3%</p>
                <div className="flex items-center mt-1">
                  <TrendingDown className="w-4 h-4 text-green-500 mr-1" />
                  <span className="text-xs text-green-500">-0.2% from last month</span>
                </div>
              </div>
              <AlertTriangle className="w-8 h-8 text-orange-500" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Auto-Decision Rate</p>
                <p className="text-2xl font-bold text-purple-600">89.2%</p>
                <div className="flex items-center mt-1">
                  <TrendingUp className="w-4 h-4 text-green-500 mr-1" />
                  <span className="text-xs text-green-500">+1.1% from last month</span>
                </div>
              </div>
              <Activity className="w-8 h-8 text-purple-500" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Main Dashboard Tabs */}
      <Tabs defaultValue="financial" className="space-y-4">
        <TabsList className="grid grid-cols-5 w-full max-w-2xl">
          <TabsTrigger value="financial">Financial Shield</TabsTrigger>
          <TabsTrigger value="operational">Growth Enabler</TabsTrigger>
          <TabsTrigger value="strategic">Strategic Compass</TabsTrigger>
          <TabsTrigger value="efficiency">Efficiency Engine</TabsTrigger>
          <TabsTrigger value="compliance">Trust Builder</TabsTrigger>
        </TabsList>

        {/* Financial Shield Tab */}
        <TabsContent value="financial" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Financial Impact Over Time</CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <AreaChart data={timeSeriesData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="date" />
                    <YAxis />
                    <Tooltip formatter={(value) => [`$${Number(value).toLocaleString()}`, '']} />
                    <Area type="monotone" dataKey="preventedLosses" stackId="1" stroke="#10B981" fill="#10B981" name="Prevented Losses" />
                    <Area type="monotone" dataKey="actualLosses" stackId="1" stroke="#EF4444" fill="#EF4444" name="Actual Losses" />
                    <Area type="monotone" dataKey="chargebacks" stackId="1" stroke="#F59E0B" fill="#F59E0B" name="Chargebacks" />
                  </AreaChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>ROI by Business Line</CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={businessLineData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="line" />
                    <YAxis />
                    <Tooltip />
                    <Bar dataKey="roi" fill="#8884d8" name="ROI %" />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Processor Performance</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {processorData.map((processor, index) => (
                    <div key={processor.name} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                      <div className="flex items-center space-x-3">
                        <div className={`w-3 h-3 rounded-full`} style={{ backgroundColor: COLORS[index] }}></div>
                        <span className="font-medium">{processor.name}</span>
                      </div>
                      <div className="text-right">
                        <div className="font-semibold">${(processor.prevented / 1000).toFixed(0)}K</div>
                        <div className="text-xs text-gray-500">{processor.declined}% decline rate</div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Cost of Fraud Breakdown</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex justify-between items-center p-3 bg-red-50 rounded-lg">
                    <span className="font-medium">Direct Losses</span>
                    <span className="font-bold text-red-600">${totalLosses.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between items-center p-3 bg-orange-50 rounded-lg">
                    <span className="font-medium">Chargeback Fees</span>
                    <span className="font-bold text-orange-600">$18,400</span>
                  </div>
                  <div className="flex justify-between items-center p-3 bg-yellow-50 rounded-lg">
                    <span className="font-medium">Manual Review Costs</span>
                    <span className="font-bold text-yellow-600">$12,800</span>
                  </div>
                  <div className="flex justify-between items-center p-3 bg-blue-50 rounded-lg">
                    <span className="font-medium">System Costs</span>
                    <span className="font-bold text-blue-600">$8,500</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Growth Enabler Tab */}
        <TabsContent value="operational" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>False Positive vs Authorization Rate</CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <LineChart data={timeSeriesData.map((item, index) => ({
                    ...item,
                    falsePositive: 2.8 - (index * 0.1),
                    authRate: 93.2 + (index * 0.3)
                  }))}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="date" />
                    <YAxis yAxisId="left" />
                    <YAxis yAxisId="right" orientation="right" />
                    <Tooltip />
                    <Line yAxisId="left" type="monotone" dataKey="falsePositive" stroke="#EF4444" name="False Positive %" />
                    <Line yAxisId="right" type="monotone" dataKey="authRate" stroke="#10B981" name="Authorization %" />
                  </LineChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Review Rate Optimization</CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <ScatterChart data={geographicData.map(item => ({
                    reviewRate: Math.random() * 5 + 2,
                    falsePositive: Math.random() * 3 + 1,
                    prevented: item.fraud
                  }))}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="reviewRate" name="Review Rate %" />
                    <YAxis dataKey="falsePositive" name="False Positive %" />
                    <Tooltip cursor={{ strokeDasharray: '3 3' }} />
                    <Scatter fill="#8884d8" />
                  </ScatterChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {operationalData.map((metric) => (
              <Card key={metric.metric}>
                <CardContent className="p-6">
                  <div className="text-center">
                    <p className="text-sm font-medium text-gray-600">{metric.metric}</p>
                    <p className="text-2xl font-bold mt-2">{metric.current}%</p>
                    <div className="flex items-center justify-center mt-2">
                      {metric.trend === 'up' && <TrendingUp className="w-4 h-4 text-green-500 mr-1" />}
                      {metric.trend === 'down' && <TrendingDown className="w-4 h-4 text-red-500 mr-1" />}
                      <span className="text-xs">Target: {metric.target}%</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2 mt-3">
                      <div 
                        className="bg-blue-600 h-2 rounded-full" 
                        style={{ width: `${(metric.current / metric.target) * 100}%` }}
                      ></div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        {/* Strategic Compass Tab */}
        <TabsContent value="strategic" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Fraud Attack Vectors</CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie
                      data={fraudTypesData}
                      cx="50%"
                      cy="50%"
                      outerRadius={100}
                      fill="#8884d8"
                      dataKey="value"
                      label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                    >
                      {fraudTypesData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip formatter={(value) => [`$${Number(value).toLocaleString()}`, 'Value']} />
                  </PieChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Geographic Fraud Distribution</CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={geographicData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="region" />
                    <YAxis />
                    <Tooltip />
                    <Bar dataKey="rate" fill="#FF8042" name="Fraud Rate %" />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Fraud Intelligence Summary</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="bg-red-50 p-4 rounded-lg">
                  <h4 className="font-semibold text-red-800">High Risk Indicators</h4>
                  <ul className="mt-2 space-y-1 text-sm text-red-700">
                    <li>• Proxy/VPN usage spike</li>
                    <li>• Unusual device patterns</li>
                    <li>• Geographic anomalies</li>
                  </ul>
                </div>
                <div className="bg-orange-50 p-4 rounded-lg">
                  <h4 className="font-semibold text-orange-800">Emerging Threats</h4>
                  <ul className="mt-2 space-y-1 text-sm text-orange-700">
                    <li>• Synthetic ID growth</li>
                    <li>• Mobile app attacks</li>
                    <li>• Social engineering</li>
                  </ul>
                </div>
                <div className="bg-yellow-50 p-4 rounded-lg">
                  <h4 className="font-semibold text-yellow-800">Rule Performance</h4>
                  <ul className="mt-2 space-y-1 text-sm text-yellow-700">
                    <li>• Rule R-245: 94% effective</li>
                    <li>• Rule R-189: 87% effective</li>
                    <li>• Rule R-203: 91% effective</li>
                  </ul>
                </div>
                <div className="bg-blue-50 p-4 rounded-lg">
                  <h4 className="font-semibold text-blue-800">Blocked Reasons</h4>
                  <ul className="mt-2 space-y-1 text-sm text-blue-700">
                    <li>• Velocity checks: 38%</li>
                    <li>• Location risk: 24%</li>
                    <li>• Device fingerprint: 19%</li>
                  </ul>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Efficiency Engine Tab */}
        <TabsContent value="efficiency" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Case Volume & Resolution</CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <AreaChart data={timeSeriesData.map((item, index) => ({
                    ...item,
                    newCases: 120 + Math.random() * 40,
                    pending: 80 + Math.random() * 30,
                    resolved: 110 + Math.random() * 35
                  }))}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="date" />
                    <YAxis />
                    <Tooltip />
                    <Area type="monotone" dataKey="newCases" stackId="1" stroke="#3B82F6" fill="#3B82F6" name="New Cases" />
                    <Area type="monotone" dataKey="pending" stackId="1" stroke="#F59E0B" fill="#F59E0B" name="Pending" />
                    <Area type="monotone" dataKey="resolved" stackId="1" stroke="#10B981" fill="#10B981" name="Resolved" />
                  </AreaChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Analyst Performance Metrics</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex justify-between items-center">
                    <span className="font-medium">Average Review Time</span>
                    <div className="text-right">
                      <span className="text-lg font-bold">4.2 min</span>
                      <div className="text-xs text-gray-500">Target: 4.0 min</div>
                    </div>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="font-medium">Reviews per Hour</span>
                    <div className="text-right">
                      <span className="text-lg font-bold">12.8</span>
                      <div className="text-xs text-gray-500">Target: 13.0</div>
                    </div>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="font-medium">Escalation Rate</span>
                    <div className="text-right">
                      <span className="text-lg font-bold">8.2%</span>
                      <div className="text-xs text-gray-500">Target: {"<"}8.0%</div>
                    </div>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="font-medium">Queue Aging</span>
                    <div className="text-right">
                      <span className="text-lg font-bold">1.3 hrs</span>
                      <div className="text-xs text-gray-500">Target: {"<"}1.5 hrs</div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Escalation Reasons Heatmap</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {[
                  { reason: 'Complex Pattern', count: 45, severity: 'high' },
                  { reason: 'Policy Unclear', count: 32, severity: 'medium' },
                  { reason: 'System Error', count: 28, severity: 'high' },
                  { reason: 'Customer Dispute', count: 22, severity: 'low' },
                  { reason: 'Data Missing', count: 18, severity: 'medium' },
                  { reason: 'Rule Conflict', count: 15, severity: 'high' },
                  { reason: 'Technical Issue', count: 12, severity: 'medium' },
                  { reason: 'Training Need', count: 8, severity: 'low' }
                ].map((item) => (
                  <div 
                    key={item.reason}
                    className={`p-3 rounded-lg text-center ${
                      item.severity === 'high' ? 'bg-red-100 text-red-800' :
                      item.severity === 'medium' ? 'bg-yellow-100 text-yellow-800' :
                      'bg-green-100 text-green-800'
                    }`}
                  >
                    <div className="font-semibold">{item.count}</div>
                    <div className="text-xs">{item.reason}</div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Trust Builder Tab */}
        <TabsContent value="compliance" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Compliance Status</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {[
                    { standard: 'PCI DSS', status: 'Compliant', score: 98 },
                    { standard: 'GDPR', status: 'Compliant', score: 95 },
                    { standard: 'SOX', status: 'Compliant', score: 92 },
                    { standard: 'ISO 27001', status: 'In Progress', score: 87 }
                  ].map((compliance) => (
                    <div key={compliance.standard} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                      <div className="flex items-center space-x-3">
                        <div className={`w-3 h-3 rounded-full ${
                          compliance.status === 'Compliant' ? 'bg-green-500' : 'bg-yellow-500'
                        }`}></div>
                        <span className="font-medium">{compliance.standard}</span>
                      </div>
                      <div className="text-right">
                        <Badge variant={compliance.status === 'Compliant' ? 'default' : 'secondary'}>
                          {compliance.status}
                        </Badge>
                        <div className="text-xs text-gray-500 mt-1">{compliance.score}%</div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>System Health & Security</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex justify-between items-center">
                    <span className="font-medium">System Uptime</span>
                    <div className="text-right">
                      <span className="text-lg font-bold text-green-600">99.97%</span>
                      <div className="text-xs text-gray-500">Last 30 days</div>
                    </div>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="font-medium">Audit Trail Completeness</span>
                    <div className="text-right">
                      <span className="text-lg font-bold text-green-600">100%</span>
                      <div className="text-xs text-gray-500">All transactions</div>
                    </div>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="font-medium">Security Incidents</span>
                    <div className="text-right">
                      <span className="text-lg font-bold text-green-600">0</span>
                      <div className="text-xs text-gray-500">This month</div>
                    </div>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="font-medium">Data Integrity Score</span>
                    <div className="text-right">
                      <span className="text-lg font-bold text-green-600">98.5%</span>
                      <div className="text-xs text-gray-500">Quality assessment</div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Security Event Timeline</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={200}>
                <LineChart data={timeSeriesData.map((item, index) => ({
                  ...item,
                  incidents: Math.floor(Math.random() * 3),
                  vulnerabilities: Math.floor(Math.random() * 5)
                }))}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="date" />
                  <YAxis />
                  <Tooltip />
                  <Line type="monotone" dataKey="incidents" stroke="#EF4444" name="Security Incidents" />
                  <Line type="monotone" dataKey="vulnerabilities" stroke="#F59E0B" name="Vulnerabilities" />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}