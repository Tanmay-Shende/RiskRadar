import React, { useState, useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  Search, Filter, Eye, Edit, Play, Pause, Trash2, BarChart3, 
  Shield, AlertTriangle, CheckCircle, Clock, Globe, CreditCard,
  TrendingUp, Users, DollarSign, Activity, Settings, Download,
  ChevronDown, ChevronRight, Network, Target, Zap
} from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, PieChart, Pie, Cell, LineChart, Line } from 'recharts';
import { Link } from 'wouter';

// Mock data for existing fraud strategies
const mockStrategies = [
  {
    id: 'strat-001',
    name: 'E-commerce High Value Protection',
    type: 'Transaction Monitoring',
    status: 'active',
    environment: 'production',
    ruleCount: 12,
    triggerRate: 2.3,
    approvalRate: 94.2,
    falsePositiveRate: 1.8,
    lastModified: '2024-08-20T10:30:00Z',
    category: 'e-commerce',
    riskLevel: 'medium',
    tags: ['high-value', 'velocity', 'device-fingerprinting'],
    description: 'Comprehensive protection for high-value e-commerce transactions with advanced device analysis',
    rules: [
      { id: 'rule-001', name: 'Transaction Amount Threshold', condition: 'amount > $5000', action: 'Challenge', priority: 1, status: 'active' },
      { id: 'rule-002', name: 'Velocity Check - Daily', condition: 'daily_count > 10', action: 'Review', priority: 2, status: 'active' },
      { id: 'rule-003', name: 'Device Risk Score', condition: 'device_risk > 75', action: 'Decline', priority: 1, status: 'active' },
      { id: 'rule-004', name: 'Geo-location Mismatch', condition: 'billing_country != shipping_country', action: 'Flag', priority: 3, status: 'active' }
    ],
    performance: {
      blockedFraud: 15420,
      approvedTransactions: 892350,
      falsePositives: 16845,
      truePositives: 15420,
      savingsLast30Days: 2340000
    }
  },
  {
    id: 'strat-002',
    name: 'Account Takeover Prevention',
    type: 'Authentication Security',
    status: 'active',
    environment: 'production',
    ruleCount: 8,
    triggerRate: 5.7,
    approvalRate: 89.3,
    falsePositiveRate: 3.2,
    lastModified: '2024-08-18T14:22:00Z',
    category: 'authentication',
    riskLevel: 'high',
    tags: ['account-security', 'behavioral-analysis', 'login-protection'],
    description: 'Advanced account takeover prevention with behavioral biometrics and login pattern analysis',
    rules: [
      { id: 'rule-005', name: 'Failed Login Attempts', condition: 'failed_attempts >= 3', action: 'Lock Account', priority: 1, status: 'active' },
      { id: 'rule-006', name: 'Unusual Login Time', condition: 'login_hour not in user_normal_hours', action: 'Challenge', priority: 2, status: 'active' },
      { id: 'rule-007', name: 'New Device Detection', condition: 'device_fingerprint not in known_devices', action: 'SMS Verify', priority: 2, status: 'active' }
    ],
    performance: {
      blockedFraud: 8920,
      approvedTransactions: 1240000,
      falsePositives: 39680,
      truePositives: 8920,
      savingsLast30Days: 1780000
    }
  },
  {
    id: 'strat-003',
    name: 'Synthetic Identity Detection',
    type: 'Identity Verification',
    status: 'testing',
    environment: 'staging',
    ruleCount: 15,
    triggerRate: 1.2,
    approvalRate: 97.8,
    falsePositiveRate: 0.9,
    lastModified: '2024-08-22T09:15:00Z',
    category: 'identity',
    riskLevel: 'high',
    tags: ['synthetic-fraud', 'identity-verification', 'ML-enhanced'],
    description: 'Machine learning enhanced detection of synthetic identities and fabricated profiles',
    rules: [
      { id: 'rule-008', name: 'SSN Velocity Check', condition: 'ssn_usage_count > 5 in 30_days', action: 'Decline', priority: 1, status: 'active' },
      { id: 'rule-009', name: 'Credit History Analysis', condition: 'credit_history_score < 20', action: 'Manual Review', priority: 2, status: 'testing' },
      { id: 'rule-010', name: 'Address Verification', condition: 'address_age < 90_days', action: 'Additional Verification', priority: 3, status: 'active' }
    ],
    performance: {
      blockedFraud: 2340,
      approvedTransactions: 456780,
      falsePositives: 4110,
      truePositives: 2340,
      savingsLast30Days: 890000
    }
  },
  {
    id: 'strat-004',
    name: 'Travel Industry Protection',
    type: 'Sector-Specific',
    status: 'inactive',
    environment: 'production',
    ruleCount: 9,
    triggerRate: 3.8,
    approvalRate: 91.5,
    falsePositiveRate: 2.7,
    lastModified: '2024-08-15T16:45:00Z',
    category: 'travel',
    riskLevel: 'medium',
    tags: ['travel-fraud', 'booking-protection', 'chargeback-prevention'],
    description: 'Specialized fraud protection for travel bookings and hospitality transactions',
    rules: [
      { id: 'rule-011', name: 'Booking Time Proximity', condition: 'booking_to_travel_days < 1', action: 'Enhanced Review', priority: 2, status: 'inactive' },
      { id: 'rule-012', name: 'Multiple Bookings', condition: 'bookings_count > 3 in 24_hours', action: 'Flag', priority: 3, status: 'inactive' }
    ],
    performance: {
      blockedFraud: 5680,
      approvedTransactions: 234500,
      falsePositives: 6330,
      truePositives: 5680,
      savingsLast30Days: 1120000
    }
  }
];

// Color mapping for different elements
const statusColors = {
  active: 'bg-green-100 text-green-800 border-green-200',
  testing: 'bg-yellow-100 text-yellow-800 border-yellow-200',
  inactive: 'bg-gray-100 text-gray-800 border-gray-200'
};

const riskLevelColors = {
  low: 'bg-blue-100 text-blue-800',
  medium: 'bg-yellow-100 text-yellow-800', 
  high: 'bg-red-100 text-red-800'
};

const actionColors = {
  'Decline': 'bg-red-100 text-red-800',
  'Challenge': 'bg-yellow-100 text-yellow-800',
  'Review': 'bg-blue-100 text-blue-800',
  'Flag': 'bg-purple-100 text-purple-800',
  'Lock Account': 'bg-red-100 text-red-800',
  'SMS Verify': 'bg-green-100 text-green-800',
  'Manual Review': 'bg-orange-100 text-orange-800',
  'Additional Verification': 'bg-indigo-100 text-indigo-800',
  'Enhanced Review': 'bg-cyan-100 text-cyan-800'
};

export default function StrategyViewer() {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [riskLevelFilter, setRiskLevelFilter] = useState('all');
  const [selectedStrategy, setSelectedStrategy] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<'grid' | 'table'>('grid');
  const [expandedStrategies, setExpandedStrategies] = useState<Set<string>>(new Set());

  const toggleStrategyExpansion = (strategyId: string) => {
    const newExpanded = new Set(expandedStrategies);
    if (newExpanded.has(strategyId)) {
      newExpanded.delete(strategyId);
    } else {
      newExpanded.add(strategyId);
    }
    setExpandedStrategies(newExpanded);
  };
  const [expandedRules, setExpandedRules] = useState<{[key: string]: boolean}>({});

  // Filter strategies based on current filters
  const filteredStrategies = useMemo(() => {
    return mockStrategies.filter(strategy => {
      const matchesSearch = strategy.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           strategy.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           strategy.tags.some(tag => tag.toLowerCase().includes(searchTerm.toLowerCase()));
      const matchesStatus = statusFilter === 'all' || strategy.status === statusFilter;
      const matchesCategory = categoryFilter === 'all' || strategy.category === categoryFilter;
      const matchesRiskLevel = riskLevelFilter === 'all' || strategy.riskLevel === riskLevelFilter;
      
      return matchesSearch && matchesStatus && matchesCategory && matchesRiskLevel;
    });
  }, [searchTerm, statusFilter, categoryFilter, riskLevelFilter]);

  const toggleRuleExpansion = (strategyId: string) => {
    setExpandedRules(prev => ({
      ...prev,
      [strategyId]: !prev[strategyId]
    }));
  };

  const getSelectedStrategyData = () => {
    return selectedStrategy ? mockStrategies.find(s => s.id === selectedStrategy) : null;
  };

  const renderStrategyCard = (strategy: any) => (
    <Card key={strategy.id} className="hover:shadow-lg transition-shadow cursor-pointer">
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between">
          <div className="space-y-1">
            <CardTitle className="text-lg font-semibold">{strategy.name}</CardTitle>
            <p className="text-sm text-gray-600">{strategy.description}</p>
          </div>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="sm">
                <Settings className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={() => setSelectedStrategy(strategy.id)}>
                <Eye className="mr-2 h-4 w-4" />
                View Details
              </DropdownMenuItem>
              <DropdownMenuItem>
                <Edit className="mr-2 h-4 w-4" />
                Edit Strategy
              </DropdownMenuItem>
              <DropdownMenuItem>
                <BarChart3 className="mr-2 h-4 w-4" />
                View Analytics
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem>
                {strategy.status === 'active' ? <Pause className="mr-2 h-4 w-4" /> : <Play className="mr-2 h-4 w-4" />}
                {strategy.status === 'active' ? 'Pause' : 'Activate'}
              </DropdownMenuItem>
              <DropdownMenuItem className="text-red-600">
                <Trash2 className="mr-2 h-4 w-4" />
                Delete
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {/* Status and Environment */}
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <Badge className={statusColors[strategy.status as keyof typeof statusColors]}>
                {strategy.status}
              </Badge>
              <Badge variant="outline">{strategy.environment}</Badge>
              <Badge className={riskLevelColors[strategy.riskLevel as keyof typeof riskLevelColors]}>
                {strategy.riskLevel} risk
              </Badge>
            </div>
          </div>

          {/* Key Metrics */}
          <div className="grid grid-cols-2 gap-4">
            <div className="text-center p-2 bg-gray-50 rounded">
              <div className="text-lg font-semibold text-green-600">{strategy.approvalRate}%</div>
              <div className="text-xs text-gray-600">Approval Rate</div>
            </div>
            <div className="text-center p-2 bg-gray-50 rounded">
              <div className="text-lg font-semibold text-blue-600">{strategy.ruleCount}</div>
              <div className="text-xs text-gray-600">Active Rules</div>
            </div>
          </div>

          {/* Performance Summary */}
          <div className="border-t pt-3">
            <div className="flex items-center justify-between text-sm">
              <span className="text-gray-600">Trigger Rate:</span>
              <span className="font-medium">{strategy.triggerRate}%</span>
            </div>
            <div className="flex items-center justify-between text-sm">
              <span className="text-gray-600">False Positive Rate:</span>
              <span className="font-medium">{strategy.falsePositiveRate}%</span>
            </div>
          </div>

          {/* Tags */}
          <div className="flex flex-wrap gap-1">
            {strategy.tags.map((tag: string, index: number) => (
              <Badge key={index} variant="secondary" className="text-xs">
                {tag}
              </Badge>
            ))}
          </div>

          {/* Rules Preview */}
          <div className="border-t pt-3">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => toggleRuleExpansion(strategy.id)}
              className="w-full justify-between text-sm"
            >
              <span>View Rules ({strategy.rules.length})</span>
              {expandedRules[strategy.id] ? <ChevronDown className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
            </Button>
            
            {expandedRules[strategy.id] && (
              <div className="mt-2 space-y-2">
                {strategy.rules.slice(0, 3).map((rule: any) => (
                  <div key={rule.id} className="border rounded p-2 bg-gray-50">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium">{rule.name}</span>
                      <Badge className={actionColors[rule.action as keyof typeof actionColors]} variant="outline">
                        {rule.action}
                      </Badge>
                    </div>
                    <p className="text-xs text-gray-600 mt-1">{rule.condition}</p>
                  </div>
                ))}
                {strategy.rules.length > 3 && (
                  <p className="text-xs text-gray-500 text-center">
                    +{strategy.rules.length - 3} more rules
                  </p>
                )}
              </div>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );

  const renderDetailView = () => {
    const strategy = getSelectedStrategyData();
    if (!strategy) return null;

    const performanceData = [
      { name: 'Blocked Fraud', value: strategy.performance.blockedFraud, color: '#ef4444' },
      { name: 'Approved', value: strategy.performance.approvedTransactions, color: '#10b981' },
      { name: 'False Positives', value: strategy.performance.falsePositives, color: '#f59e0b' }
    ];

    const savingsData = [
      { month: 'Jul', savings: 2100000 },
      { month: 'Aug', savings: strategy.performance.savingsLast30Days },
    ];

    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <Button variant="ghost" onClick={() => setSelectedStrategy(null)}>
            ← Back to Strategies
          </Button>
          <div className="flex space-x-2">
            <Button variant="outline" size="sm">
              <Download className="mr-2 h-4 w-4" />
              Export
            </Button>
            <Button variant="outline" size="sm">
              <Edit className="mr-2 h-4 w-4" />
              Edit
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Strategy Overview */}
          <div className="lg:col-span-2 space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Shield className="h-5 w-5" />
                  <span>{strategy.name}</span>
                </CardTitle>
                <p className="text-gray-600">{strategy.description}</p>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div className="text-center">
                    <div className="text-2xl font-bold text-green-600">{strategy.approvalRate}%</div>
                    <div className="text-sm text-gray-600">Approval Rate</div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold text-blue-600">{strategy.triggerRate}%</div>
                    <div className="text-sm text-gray-600">Trigger Rate</div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold text-orange-600">{strategy.falsePositiveRate}%</div>
                    <div className="text-sm text-gray-600">False Positive</div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold text-purple-600">{strategy.ruleCount}</div>
                    <div className="text-sm text-gray-600">Active Rules</div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Rules Detailed View */}
            <Card>
              <CardHeader>
                <CardTitle>Strategy Rules</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {strategy.rules.map((rule: any, index: number) => (
                    <div key={rule.id} className="border rounded-lg p-4 bg-gray-50">
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center space-x-3">
                          <div className="text-sm font-medium text-gray-500">#{index + 1}</div>
                          <h4 className="font-medium">{rule.name}</h4>
                        </div>
                        <div className="flex items-center space-x-2">
                          <Badge variant="outline" className="text-xs">
                            Priority {rule.priority}
                          </Badge>
                          <Badge className={actionColors[rule.action as keyof typeof actionColors]}>
                            {rule.action}
                          </Badge>
                          <Badge className={rule.status === 'active' ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'}>
                            {rule.status}
                          </Badge>
                        </div>
                      </div>
                      <div className="text-sm text-gray-600 font-mono bg-white p-2 rounded border">
                        {rule.condition}
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Performance Analytics */}
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="text-sm">Performance Overview</CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={200}>
                  <PieChart>
                    <Pie
                      data={performanceData}
                      cx="50%"
                      cy="50%"
                      innerRadius={40}
                      outerRadius={80}
                      dataKey="value"
                    >
                      {performanceData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip formatter={(value: any) => [value.toLocaleString(), '']} />
                  </PieChart>
                </ResponsiveContainer>
                <div className="space-y-2 mt-4">
                  {performanceData.map((item, index) => (
                    <div key={index} className="flex items-center justify-between text-sm">
                      <div className="flex items-center space-x-2">
                        <div className="w-3 h-3 rounded-full" style={{ backgroundColor: item.color }}></div>
                        <span>{item.name}</span>
                      </div>
                      <span className="font-medium">{item.value.toLocaleString()}</span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-sm">Savings Trend</CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={150}>
                  <LineChart data={savingsData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="month" />
                    <YAxis />
                    <Tooltip formatter={(value: any) => [`$${(value / 1000000).toFixed(1)}M`, 'Savings']} />
                    <Line type="monotone" dataKey="savings" stroke="#10b981" strokeWidth={2} />
                  </LineChart>
                </ResponsiveContainer>
                <div className="text-center mt-2">
                  <div className="text-lg font-bold text-green-600">
                    ${(strategy.performance.savingsLast30Days / 1000000).toFixed(1)}M
                  </div>
                  <div className="text-xs text-gray-600">Saved This Month</div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-sm">Strategy Info</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Type:</span>
                  <span className="font-medium">{strategy.type}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Environment:</span>
                  <Badge variant="outline">{strategy.environment}</Badge>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Risk Level:</span>
                  <Badge className={riskLevelColors[strategy.riskLevel as keyof typeof riskLevelColors]}>
                    {strategy.riskLevel}
                  </Badge>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Last Modified:</span>
                  <span className="font-medium">
                    {new Date(strategy.lastModified).toLocaleDateString()}
                  </span>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    );
  };

  if (selectedStrategy) {
    return (
      <div className="space-y-6">
        <div className="border-b pb-4">
          <h1 className="text-2xl font-bold">Strategy Details</h1>
          <p className="text-gray-600">Detailed view and analysis of your fraud strategy</p>
        </div>
        {renderDetailView()}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="border-b pb-4">
        <h1 className="text-2xl font-bold">Strategy Viewer</h1>
        <p className="text-gray-600">View and manage your existing fraud detection strategies</p>
      </div>

      {/* Quick Navigation */}
      <Card className="bg-gradient-to-r from-purple-50 to-indigo-50 border-purple-200">
        <CardContent className="pt-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Eye className="w-8 h-8 text-purple-600" />
              <div>
                <h3 className="font-semibold text-gray-900">Decision as a Service Sub-Modules</h3>
                <p className="text-sm text-gray-600">Navigate between strategy tools</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <Link href="/decision-strategies">
                <Button variant="outline" size="sm">
                  <Shield className="w-4 h-4 mr-2" />
                  Create Strategy
                </Button>
              </Link>
              <Link href="/decision-analytics">
                <Button variant="outline" size="sm">
                  <BarChart3 className="w-4 h-4 mr-2" />
                  Analytics
                </Button>
              </Link>
              <Link href="/decision-service">
                <Button variant="outline" size="sm">
                  <Network className="w-4 h-4 mr-2" />
                  Overview
                </Button>
              </Link>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Filters and Search */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex flex-col lg:flex-row gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                <Input
                  placeholder="Search strategies, descriptions, or tags..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
            <div className="flex gap-3">
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-[140px]">
                  <SelectValue placeholder="Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Status</SelectItem>
                  <SelectItem value="active">Active</SelectItem>
                  <SelectItem value="testing">Testing</SelectItem>
                  <SelectItem value="inactive">Inactive</SelectItem>
                </SelectContent>
              </Select>

              <Select value={categoryFilter} onValueChange={setCategoryFilter}>
                <SelectTrigger className="w-[140px]">
                  <SelectValue placeholder="Category" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Categories</SelectItem>
                  <SelectItem value="e-commerce">E-commerce</SelectItem>
                  <SelectItem value="authentication">Authentication</SelectItem>
                  <SelectItem value="identity">Identity</SelectItem>
                  <SelectItem value="travel">Travel</SelectItem>
                </SelectContent>
              </Select>

              <Select value={riskLevelFilter} onValueChange={setRiskLevelFilter}>
                <SelectTrigger className="w-[140px]">
                  <SelectValue placeholder="Risk Level" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Risk Levels</SelectItem>
                  <SelectItem value="low">Low Risk</SelectItem>
                  <SelectItem value="medium">Medium Risk</SelectItem>
                  <SelectItem value="high">High Risk</SelectItem>
                </SelectContent>
              </Select>

              <Button variant="outline" size="icon">
                <Filter className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Results Summary */}
      <div className="flex justify-between items-center">
        <div className="text-sm text-gray-600">
          Showing {filteredStrategies.length} of {mockStrategies.length} strategies
        </div>
        <div className="flex space-x-2">
          <Button
            variant={viewMode === 'grid' ? 'default' : 'outline'}
            size="sm"
            onClick={() => setViewMode('grid')}
          >
            Grid
          </Button>
          <Button
            variant={viewMode === 'table' ? 'default' : 'outline'}
            size="sm"
            onClick={() => setViewMode('table')}
          >
            Table
          </Button>
        </div>
      </div>

      {/* Strategy List */}
      {filteredStrategies.length === 0 ? (
        <Card>
          <CardContent className="text-center py-12">
            <Shield className="mx-auto h-12 w-12 text-gray-400 mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No strategies found</h3>
            <p className="text-gray-600">Try adjusting your search terms or filters</p>
          </CardContent>
        </Card>
      ) : viewMode === 'table' ? (
        <Card>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Strategy Name
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Type
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Status
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Rules
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Trigger Rate
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Approval Rate
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Risk Level
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Last Modified
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {filteredStrategies.map((strategy) => (
                    <React.Fragment key={strategy.id}>
                      <tr className="hover:bg-gray-50">
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex items-center">
                            <button
                              onClick={() => toggleStrategyExpansion(strategy.id)}
                              className="mr-2 p-1 hover:bg-gray-100 rounded"
                            >
                              {expandedStrategies.has(strategy.id) ? (
                                <ChevronDown className="h-4 w-4 text-gray-500" />
                              ) : (
                                <ChevronRight className="h-4 w-4 text-gray-500" />
                              )}
                            </button>
                            <div className="flex-shrink-0">
                              <Shield className="h-5 w-5 text-blue-600" />
                            </div>
                            <div className="ml-3">
                              <div className="text-sm font-medium text-gray-900">
                                {strategy.name}
                              </div>
                              <div className="text-sm text-gray-500">
                                {strategy.description.substring(0, 50)}...
                              </div>
                            </div>
                          </div>
                        </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-900">{strategy.type}</div>
                        <div className="text-sm text-gray-500">{strategy.category}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <Badge 
                          className={
                            strategy.status === 'active' 
                              ? 'bg-green-100 text-green-800 border-green-300' 
                              : strategy.status === 'inactive'
                              ? 'bg-red-100 text-red-800 border-red-300'
                              : 'bg-yellow-100 text-yellow-800 border-yellow-300'
                          }
                        >
                          {strategy.status}
                        </Badge>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {strategy.ruleCount} rules
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {strategy.triggerRate}%
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {strategy.approvalRate}%
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <Badge 
                          className={
                            strategy.riskLevel === 'high' 
                              ? 'bg-red-100 text-red-800 border-red-300' 
                              : strategy.riskLevel === 'medium'
                              ? 'bg-yellow-100 text-yellow-800 border-yellow-300'
                              : 'bg-green-100 text-green-800 border-green-300'
                          }
                        >
                          {strategy.riskLevel}
                        </Badge>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {new Date(strategy.lastModified).toLocaleDateString()}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                        <div className="flex space-x-2">
                          <Button variant="outline" size="sm">
                            <Eye className="w-4 h-4" />
                          </Button>
                          <Button variant="outline" size="sm">
                            <Edit className="w-4 h-4" />
                          </Button>
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="outline" size="sm">
                                <Settings className="w-4 h-4" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent>
                              <DropdownMenuItem>
                                <Play className="w-4 h-4 mr-2" />
                                Activate
                              </DropdownMenuItem>
                              <DropdownMenuItem>
                                <Pause className="w-4 h-4 mr-2" />
                                Pause
                              </DropdownMenuItem>
                              <DropdownMenuItem>
                                <Download className="w-4 h-4 mr-2" />
                                Export
                              </DropdownMenuItem>
                              <DropdownMenuSeparator />
                              <DropdownMenuItem className="text-red-600">
                                <Trash2 className="w-4 h-4 mr-2" />
                                Delete
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </div>
                      </td>
                    </tr>
                    
                    {/* Expanded Rules Section */}
                    {expandedStrategies.has(strategy.id) && (
                      <tr>
                        <td colSpan={9} className="px-6 py-4 bg-gray-50">
                          <div className="space-y-2">
                            <h4 className="text-sm font-semibold text-gray-700 mb-3">
                              Rules ({strategy.rules?.length || 0})
                            </h4>
                            {strategy.rules && strategy.rules.length > 0 ? (
                              <div className="space-y-2">
                                {strategy.rules.map((rule) => (
                                  <div key={rule.id} className="bg-white rounded-lg border p-4">
                                    <div className="flex items-center justify-between mb-2">
                                      <div className="flex items-center space-x-3">
                                        <span className="text-sm font-medium text-gray-900">
                                          {rule.name}
                                        </span>
                                        <Badge 
                                          className={
                                            rule.status === 'active' 
                                              ? 'bg-green-100 text-green-800 border-green-300' 
                                              : 'bg-gray-100 text-gray-800 border-gray-300'
                                          }
                                        >
                                          {rule.status}
                                        </Badge>
                                        <Badge variant="outline" className="text-xs">
                                          Priority {rule.priority}
                                        </Badge>
                                      </div>
                                      <div className="flex space-x-1">
                                        <Button variant="outline" size="sm">
                                          <Edit className="w-3 h-3" />
                                        </Button>
                                        <Button variant="outline" size="sm">
                                          <Settings className="w-3 h-3" />
                                        </Button>
                                      </div>
                                    </div>
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                                      <div>
                                        <span className="text-gray-500">Condition:</span>
                                        <div className="font-mono text-xs bg-gray-100 p-2 rounded mt-1">
                                          {rule.condition}
                                        </div>
                                      </div>
                                      <div>
                                        <span className="text-gray-500">Action:</span>
                                        <div className="font-semibold mt-1">
                                          <Badge 
                                            className={
                                              rule.action === 'Decline' 
                                                ? 'bg-red-100 text-red-800 border-red-300'
                                                : rule.action === 'Challenge'
                                                ? 'bg-yellow-100 text-yellow-800 border-yellow-300'
                                                : rule.action === 'Review'
                                                ? 'bg-blue-100 text-blue-800 border-blue-300'
                                                : 'bg-gray-100 text-gray-800 border-gray-300'
                                            }
                                          >
                                            {rule.action}
                                          </Badge>
                                        </div>
                                      </div>
                                    </div>
                                  </div>
                                ))}
                              </div>
                            ) : (
                              <div className="text-sm text-gray-500 italic">
                                No rules configured for this strategy
                              </div>
                            )}
                          </div>
                        </td>
                      </tr>
                    )}
                  </React.Fragment>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
          {filteredStrategies.map(renderStrategyCard)}
        </div>
      )}
    </div>
  );
}