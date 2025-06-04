import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Textarea } from '@/components/ui/textarea';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Calendar } from '@/components/ui/calendar';
import { 
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, 
  LineChart, Line, BarChart, Bar, PieChart, Pie, Cell, ComposedChart
} from 'recharts';
import { 
  TrendingUp, TrendingDown, DollarSign, Shield, Users, Activity, 
  Clock, Target, AlertTriangle, CheckCircle, XCircle, Filter,
  Calendar as CalendarIcon, Download, Save, Plus, Settings2,
  Brain, MessageSquare, BarChart3, Eye, EyeOff, RefreshCw,
  ChevronDown, ChevronUp, Lightbulb, Zap
} from 'lucide-react';
import { format } from 'date-fns';

// Platform metrics data structure
const platformData = {
  overallVolume: {
    count: 2847391,
    amount: 1847293847,
    changePercent: 12.4,
    trend: [
      { time: '00:00', count: 125000, amount: 8500000 },
      { time: '04:00', count: 98000, amount: 6700000 },
      { time: '08:00', count: 187000, amount: 12400000 },
      { time: '12:00', count: 234000, amount: 15800000 },
      { time: '16:00', count: 198000, amount: 13200000 },
      { time: '20:00', count: 145000, amount: 9800000 }
    ]
  },
  blockedFraud: {
    count: 45892,
    amount: 23847293,
    rate: 1.61,
    changePercent: -8.2,
    trend: [
      { time: '00:00', count: 2100, amount: 1200000 },
      { time: '04:00', count: 1850, amount: 980000 },
      { time: '08:00', count: 2890, amount: 1650000 },
      { time: '12:00', count: 3250, amount: 1920000 },
      { time: '16:00', count: 2980, amount: 1780000 },
      { time: '20:00', count: 2320, amount: 1340000 }
    ]
  },
  acceptedTxns: {
    count: 2756892,
    amount: 1798394827,
    rate: 96.82,
    changePercent: 14.1,
    trend: [
      { time: '00:00', count: 121500, amount: 8200000 },
      { time: '04:00', count: 94800, amount: 6450000 },
      { time: '08:00', count: 181200, amount: 11980000 },
      { time: '12:00', count: 226800, amount: 15200000 },
      { time: '16:00', count: 191200, amount: 12750000 },
      { time: '20:00', count: 140400, amount: 9420000 }
    ]
  },
  manualReview: {
    count: 44607,
    amount: 25051727,
    rate: 1.57,
    changePercent: 5.8,
    avgReviewTime: 4.2,
    trend: [
      { time: '00:00', count: 1400, amount: 1100000 },
      { time: '04:00', count: 1350, amount: 1270000 },
      { time: '08:00', count: 2910, amount: 1770000 },
      { time: '12:00', count: 3950, amount: 2680000 },
      { time: '16:00', count: 2820, amount: 1670000 },
      { time: '20:00', count: 2280, amount: 1040000 }
    ]
  },
  decisionMix: [
    { decision: 'Accept', count: 2756892, amount: 1798394827, rate: 96.82 },
    { decision: 'Reject', count: 45892, amount: 23847293, rate: 1.61 },
    { decision: 'Review', count: 44607, amount: 25051727, rate: 1.57 }
  ],
  issuerApproval: {
    count: 2698234,
    amount: 1745892374,
    rate: 97.87,
    changePercent: 1.2
  },
  issuerDecline: {
    count: 58658,
    amount: 52502453,
    rate: 2.13,
    changePercent: -15.6
  },
  chargebacks: {
    count: 8947,
    amount: 12847293,
    fraudToSalesRatio: 0.314,
    changePercent: -12.8,
    trend: [
      { time: '00:00', count: 120, amount: 180000 },
      { time: '04:00', count: 98, amount: 145000 },
      { time: '08:00', count: 187, amount: 290000 },
      { time: '12:00', count: 234, amount: 380000 },
      { time: '16:00', count: 198, amount: 320000 },
      { time: '20:00', count: 145, amount: 240000 }
    ]
  }
};

const topInsights = [
  {
    type: "alert",
    icon: <AlertTriangle className="w-4 h-4" />,
    color: "text-red-600 bg-red-50 border-red-200",
    title: "Fraud attempts are up 23% in the last month",
    description: "Significant increase detected. Requires immediate attention to strengthen prevention mechanisms."
  },
  {
    type: "info",
    icon: <Shield className="w-4 h-4" />,
    color: "text-blue-600 bg-blue-50 border-blue-200",
    title: "35% of fraud comes from location-based rules",
    description: "Geographic filtering remains your highest risk signal."
  },
  {
    type: "success",
    icon: <CheckCircle className="w-4 h-4" />,
    color: "text-green-600 bg-green-50 border-green-200",
    title: "Your detection rate is excellent at 92%",
    description: "Currently detecting 92% vs the industry average of 85% for fraud detection."
  },
  {
    type: "warning",
    icon: <Target className="w-4 h-4" />,
    color: "text-yellow-600 bg-yellow-50 border-yellow-200",
    title: "7% false positive rate needs attention",
    description: "Above optimal threshold. Review rules to reduce legitimate transactions being flagged."
  },
  {
    type: "info",
    icon: <Clock className="w-4 h-4" />,
    color: "text-purple-600 bg-purple-50 border-purple-200",
    title: "Most fraud attempts occur between 2-6 AM",
    description: "Peak fraud activity during early morning hours."
  },
  {
    type: "success",
    icon: <Users className="w-4 h-4" />,
    color: "text-green-600 bg-green-50 border-green-200",
    title: "Account takeover is your top fraud type at 45%",
    description: "Focus on strengthening account security and implementing better authentication."
  },
  {
    type: "info",
    icon: <DollarSign className="w-4 h-4" />,
    color: "text-blue-600 bg-blue-50 border-blue-200",
    title: "Prevented $71,000 in fraud losses this month",
    description: "Your system successfully prevented significant losses."
  },
  {
    type: "warning",
    icon: <Activity className="w-4 h-4" />,
    color: "text-orange-600 bg-orange-50 border-orange-200",
    title: "IP Address rules are underperforming",
    description: "These rules have lower efficiency at 56%, contributing to many false positives."
  },
  {
    type: "success",
    icon: <BarChart3 className="w-4 h-4" />,
    color: "text-green-600 bg-green-50 border-green-200",
    title: "Transaction Amount rules performing exceptionally well",
    description: "These rules have 94% efficiency and have caught various high-value fraud attempts."
  },
  {
    type: "info",
    icon: <TrendingUp className="w-4 h-4" />,
    color: "text-blue-600 bg-blue-50 border-blue-200",
    title: "Risk score trending higher in this quarter",
    description: "Average risk score has increased from 56 to 62, indicating more high-risk activity."
  }
];

const filterOptions = {
  merchants: ['Amazon', 'eBay', 'PayPal', 'Stripe', 'Square'],
  regions: ['North America', 'Europe', 'Asia Pacific', 'Latin America', 'Middle East'],
  countries: ['US', 'CA', 'UK', 'DE', 'FR', 'JP', 'AU', 'BR'],
  currencies: ['USD', 'EUR', 'GBP', 'JPY', 'CAD', 'AUD'],
  cardBrands: ['Visa', 'Mastercard', 'American Express', 'Discover'],
  paymentMethods: ['Card', 'Digital Wallet', 'Bank Transfer', 'Crypto'],
  txnTypes: ['E-commerce', 'POS', 'ATM', 'Online', 'Mobile'],
  mccCodes: ['5411 - Grocery', '5814 - Restaurants', '5945 - Toys', '7011 - Hotels']
};

const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#06b6d4'];

interface FilterState {
  timeRange: string;
  merchant: string;
  region: string;
  country: string;
  currency: string;
  cardBrand: string;
  paymentMethod: string;
  txnType: string;
  mccCode: string;
  customDateFrom: Date | undefined;
  customDateTo: Date | undefined;
}

export default function PlatformDashboard() {
  const [filters, setFilters] = useState<FilterState>({
    timeRange: 'last24h',
    merchant: 'all',
    region: 'all',
    country: 'all',
    currency: 'all',
    cardBrand: 'all',
    paymentMethod: 'all',
    txnType: 'all',
    mccCode: 'all',
    customDateFrom: undefined,
    customDateTo: undefined
  });

  const [showAIInsights, setShowAIInsights] = useState(true);
  const [aiQuery, setAiQuery] = useState('');
  const [savedViews, setSavedViews] = useState(['Default View', 'Fraud Focus', 'Volume Analysis']);
  const [activeView, setActiveView] = useState('Default View');
  const [isCustomizing, setIsCustomizing] = useState(false);
  const [showInsights, setShowInsights] = useState(false);
  const updateFilter = (key: keyof FilterState, value: string | Date | undefined) => {
    setFilters(prev => ({ ...prev, [key]: value }));
  };

  // Function to generate filtered data based on current filters
  const getFilteredData = () => {
    let baseMultiplier = 1;
    let trendVariation = 0;
    
    // Normalize filter values for comparison
    const region = filters.region.toLowerCase();
    const cardBrand = filters.cardBrand.toLowerCase();
    const currency = filters.currency.toLowerCase();
    const txnType = filters.txnType.toLowerCase();
    const paymentMethod = filters.paymentMethod.toLowerCase();
    
    // Debug logging
    console.log('Filter values:', { region, cardBrand, currency, txnType, paymentMethod });
    console.log('Base multiplier before filters:', baseMultiplier);
    
    // Apply region-based multipliers
    if (region === 'north america') {
      baseMultiplier = 1.2;
      trendVariation = 5;
    } else if (region === 'europe') {
      baseMultiplier = 0.9;
      trendVariation = -2;
    } else if (region === 'asia pacific') {
      baseMultiplier = 1.1;
      trendVariation = 3;
    } else if (region === 'latin america') {
      baseMultiplier = 0.8;
      trendVariation = -1;
    }

    // Apply card brand multipliers
    if (cardBrand === 'visa') {
      baseMultiplier *= 1.3;
    } else if (cardBrand === 'mastercard') {
      baseMultiplier *= 1.1;
    } else if (cardBrand === 'american express') {
      baseMultiplier *= 0.7;
    } else if (cardBrand === 'discover') {
      baseMultiplier *= 0.4;
    }

    // Apply currency multipliers
    if (currency === 'eur') {
      baseMultiplier *= 0.85;
    } else if (currency === 'gbp') {
      baseMultiplier *= 0.6;
    } else if (currency === 'jpy') {
      baseMultiplier *= 1.4;
    }

    // Apply transaction type multipliers
    if (txnType === 'e-commerce') {
      baseMultiplier *= 1.2;
    } else if (txnType === 'pos') {
      baseMultiplier *= 0.3;
    } else if (txnType === 'atm') {
      baseMultiplier *= 0.8;
    }

    // Apply payment method multipliers
    if (paymentMethod === 'card') {
      baseMultiplier *= 1.1;
    } else if (paymentMethod === 'digital wallet') {
      baseMultiplier *= 1.3;
    } else if (paymentMethod === 'bank transfer') {
      baseMultiplier *= 0.7;
    }



    // Generate time-based data based on time range
    const getTimeData = () => {
      switch (filters.timeRange) {
        case 'hour':
          return Array.from({ length: 24 }, (_, i) => ({
            time: `${i.toString().padStart(2, '0')}:00`,
            count: Math.floor((1500 + Math.sin(i / 4) * 300) * baseMultiplier),
            amount: Math.floor((245000 + Math.sin(i / 4) * 45000) * baseMultiplier)
          }));
        case 'day':
          return Array.from({ length: 7 }, (_, i) => ({
            time: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'][i],
            count: Math.floor((2100 + Math.sin(i) * 400) * baseMultiplier),
            amount: Math.floor((320000 + Math.sin(i) * 60000) * baseMultiplier)
          }));
        case 'week':
          return Array.from({ length: 4 }, (_, i) => ({
            time: `Week ${i + 1}`,
            count: Math.floor((14500 + Math.sin(i) * 2500) * baseMultiplier),
            amount: Math.floor((2240000 + Math.sin(i) * 420000) * baseMultiplier)
          }));
        case 'month':
          return Array.from({ length: 6 }, (_, i) => ({
            time: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'][i],
            count: Math.floor((58000 + Math.sin(i) * 8000) * baseMultiplier),
            amount: Math.floor((8960000 + Math.sin(i) * 1680000) * baseMultiplier)
          }));
        case 'quarter':
          return Array.from({ length: 4 }, (_, i) => ({
            time: `Q${i + 1}`,
            count: Math.floor((174000 + Math.sin(i) * 24000) * baseMultiplier),
            amount: Math.floor((26880000 + Math.sin(i) * 5040000) * baseMultiplier)
          }));
        default:
          return platformData.overallVolume.trend;
      }
    };

    const trendData = getTimeData();

    return {
      overallVolume: {
        count: Math.floor(2354789 * baseMultiplier),
        amount: Math.floor(1523456789 * baseMultiplier),
        changePercent: Math.floor(12.3 + trendVariation),
        trend: trendData
      },
      acceptedTxns: {
        count: Math.floor(2287145 * baseMultiplier),
        amount: Math.floor(1478923456 * baseMultiplier),
        rate: Math.max(85, Math.min(98, 96.82 + trendVariation * 0.3)),
        changePercent: Math.floor(8.7 + trendVariation),
        trend: trendData.map(item => ({ ...item, count: Math.floor(item.count * 0.97) }))
      },
      blockedFraud: {
        count: Math.floor(38567 * baseMultiplier),
        amount: Math.floor(25678934 * baseMultiplier),
        rate: Math.max(0.5, Math.min(5, 1.61 + trendVariation * 0.1)),
        changePercent: Math.floor(-15.2 + trendVariation),
        trend: trendData.map(item => ({ ...item, count: Math.floor(item.count * 0.016) }))
      },
      manualReview: {
        count: Math.floor(29077 * baseMultiplier),
        amount: Math.floor(18854321 * baseMultiplier),
        rate: Math.max(1, Math.min(8, 1.57 + trendVariation * 0.1)),
        changePercent: Math.floor(-8.5 + trendVariation),
        avgReviewTime: Math.max(2, Math.min(8, 4.2 + trendVariation * 0.1)),
        trend: trendData.map(item => ({ ...item, count: Math.floor(item.count * 0.012) }))
      },
      chargebacks: {
        count: Math.floor(7234 * baseMultiplier),
        amount: Math.floor(4567890 * baseMultiplier),
        fraudToSalesRatio: Math.max(0.1, Math.min(1, 0.314 + trendVariation * 0.05)),
        changePercent: Math.floor(-23.1 + trendVariation),
        trend: trendData.map(item => ({ ...item, amount: Math.floor(item.amount * 0.003) }))
      },
      issuerApproval: {
        count: Math.floor(2298765 * baseMultiplier),
        amount: Math.floor(1487654321 * baseMultiplier),
        rate: Math.max(90, Math.min(99, 97.87 + trendVariation * 0.2)),
        changePercent: Math.floor(3.4 + trendVariation)
      },
      issuerDecline: {
        count: Math.floor(56024 * baseMultiplier),
        rate: Math.max(1, Math.min(10, 2.13 - trendVariation * 0.2)),
        changePercent: Math.floor(-12.8 - trendVariation)
      },
      decisionMix: [
        { decision: 'Approved', count: Math.floor(2287145 * baseMultiplier), rate: Math.floor(97.1 + trendVariation * 0.1) },
        { decision: 'Manual Review', count: Math.floor(29077 * baseMultiplier), rate: Math.floor(1.2 + trendVariation * 0.05) },
        { decision: 'Declined', count: Math.floor(38567 * baseMultiplier), rate: Math.floor(1.7 + trendVariation * 0.05) }
      ]
    };
  };

  // Get filtered platform data (recalculated on every render when filters change)
  const filteredPlatformData = getFilteredData();

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(amount);
  };

  const formatNumber = (num: number) => {
    return new Intl.NumberFormat('en-US').format(num);
  };

  const getTimeRangeOptions = () => [
    { value: 'last1h', label: 'Last 1 Hour' },
    { value: 'last24h', label: 'Last 24 Hours' },
    { value: 'today', label: 'Today' },
    { value: 'yesterday', label: 'Yesterday' },
    { value: 'last7d', label: 'Last Week' },
    { value: 'last30d', label: 'Last Month' },
    { value: 'last3m', label: 'Last 3 Months' },
    { value: 'last6m', label: 'Last 6 Months' },
    { value: 'last12m', label: 'Last 12 Months' },
    { value: 'custom', label: 'Custom Range' }
  ];

  const MetricCard = ({ title, icon, count, amount, rate, changePercent, trend }: any) => (
    <Card className="relative group hover:shadow-lg transition-all duration-300">
      <CardContent className="p-6">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-blue-50 rounded-lg text-blue-600">
              {icon}
            </div>
            <h3 className="font-semibold text-gray-900">{title}</h3>
          </div>
          <Badge variant={changePercent > 0 ? "default" : "destructive"} className="text-xs">
            {changePercent > 0 ? '+' : ''}{changePercent}%
          </Badge>
        </div>
        
        <div className="space-y-3">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <p className="text-sm text-gray-600">Count</p>
              <p className="text-xl font-bold">{formatNumber(count)}</p>
            </div>
            <div>
              <p className="text-sm text-gray-600">Amount</p>
              <p className="text-xl font-bold">{formatCurrency(amount)}</p>
            </div>
          </div>
          
          {rate && (
            <div>
              <p className="text-sm text-gray-600">Rate</p>
              <p className="text-lg font-semibold text-blue-600">{rate}%</p>
            </div>
          )}
          
          <div className="flex items-center space-x-2 text-sm">
            {changePercent > 0 ? (
              <TrendingUp className="w-4 h-4 text-green-500" />
            ) : (
              <TrendingDown className="w-4 h-4 text-red-500" />
            )}
            <span className={changePercent > 0 ? 'text-green-600' : 'text-red-600'}>
              {Math.abs(changePercent)}% vs previous period
            </span>
          </div>
        </div>
        
        {trend && (
          <div className="mt-4 h-16">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={trend}>
                <Area type="monotone" dataKey="count" stroke="#3b82f6" fill="#3b82f6" fillOpacity={0.2} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        )}
      </CardContent>
    </Card>
  );

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Platform Dashboard</h1>
            <p className="text-gray-600">Real-time decision management analytics and insights</p>
          </div>
          
          <div className="flex items-center space-x-3">
            <Button variant="outline" size="sm" onClick={() => setIsCustomizing(!isCustomizing)}>
              <Settings2 className="w-4 h-4 mr-2" />
              {isCustomizing ? 'Done' : 'Customize'}
            </Button>
            
            <Select value={activeView} onValueChange={setActiveView}>
              <SelectTrigger className="w-40">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {savedViews.map(view => (
                  <SelectItem key={view} value={view}>{view}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            
            <Button size="sm">
              <Download className="w-4 h-4 mr-2" />
              Export
            </Button>
          </div>
        </div>

        {/* Top 10 AI Insights */}
        <Card className="border-blue-200">
          <CardContent className="p-0">
            <div 
              className="flex items-center justify-between p-4 cursor-pointer hover:bg-gray-50 transition-colors"
              onClick={() => setShowInsights(!showInsights)}
            >
              <div className="flex items-center space-x-3">
                <Lightbulb className="w-5 h-5 text-blue-600" />
                <h3 className="text-lg font-semibold text-gray-900">AI Insights</h3>
                <Badge variant="secondary" className="ml-2">
                  {topInsights.length} insights
                </Badge>
              </div>
              <div className="flex items-center space-x-2">
                <Button variant="ghost" size="sm">
                  <RefreshCw className="w-4 h-4" />
                </Button>
                {showInsights ? (
                  <ChevronUp className="w-5 h-5 text-gray-500" />
                ) : (
                  <ChevronDown className="w-5 h-5 text-gray-500" />
                )}
              </div>
            </div>

            {showInsights && (
              <div className="p-4 pt-0">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4 mb-6">
                  {topInsights.map((insight, index) => (
                    <div 
                      key={index} 
                      className={`p-4 rounded-lg border ${insight.color} hover:shadow-md transition-all duration-200`}
                    >
                      <div className="flex items-start space-x-3">
                        <div className="flex-shrink-0 mt-0.5">
                          {insight.icon}
                        </div>
                        <div className="flex-1 min-w-0">
                          <h4 className="text-sm font-semibold mb-2 leading-tight">
                            {insight.title}
                          </h4>
                          <p className="text-xs opacity-80 leading-relaxed">
                            {insight.description}
                          </p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
                
                <div className="flex items-center space-x-4 pt-4 border-t">
                  <div className="flex-1">
                    <Input
                      placeholder="Ask AI about your data... (e.g., 'Show me chargebacks by region MOM')"
                      value={aiQuery}
                      onChange={(e) => setAiQuery(e.target.value)}
                      className="bg-white"
                    />
                  </div>
                  <Button>
                    <MessageSquare className="w-4 h-4 mr-2" />
                    Ask AI
                  </Button>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Filters */}
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-2 mb-4">
              <Filter className="w-5 h-5 text-gray-600" />
              <h3 className="font-semibold">Filters</h3>
              <Badge variant="outline" className="ml-auto">
                {Object.values(filters).filter(v => v !== 'all' && v !== undefined).length} active
              </Badge>
              {Object.values(filters).some(v => v !== 'all' && v !== undefined) && (
                <Badge variant="secondary" className="animate-pulse">
                  Charts Updated
                </Badge>
              )}
            </div>
            
            {/* Active Filters Display */}
            {Object.values(filters).some(v => v !== 'all' && v !== undefined) && (
              <div className="mb-4 p-3 bg-blue-50 rounded-lg">
                <p className="text-sm font-medium text-blue-800 mb-2">Active Filters:</p>
                <div className="flex flex-wrap gap-2">
                  {filters.region !== 'all' && (
                    <Badge variant="outline" className="bg-white">
                      Region: {filters.region.charAt(0).toUpperCase() + filters.region.slice(1)}
                    </Badge>
                  )}
                  {filters.cardBrand !== 'all' && (
                    <Badge variant="outline" className="bg-white">
                      Card: {filters.cardBrand.toUpperCase()}
                    </Badge>
                  )}
                  {filters.currency !== 'all' && (
                    <Badge variant="outline" className="bg-white">
                      Currency: {filters.currency.toUpperCase()}
                    </Badge>
                  )}
                  {filters.txnType !== 'all' && (
                    <Badge variant="outline" className="bg-white">
                      Type: {filters.txnType.charAt(0).toUpperCase() + filters.txnType.slice(1)}
                    </Badge>
                  )}
                  {filters.paymentMethod !== 'all' && (
                    <Badge variant="outline" className="bg-white">
                      Payment: {filters.paymentMethod.charAt(0).toUpperCase() + filters.paymentMethod.slice(1)}
                    </Badge>
                  )}
                  {filters.timeRange !== 'day' && (
                    <Badge variant="outline" className="bg-white">
                      Period: {filters.timeRange.charAt(0).toUpperCase() + filters.timeRange.slice(1)}
                    </Badge>
                  )}
                </div>
              </div>
            )}
            
            <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
              <div>
                <Label className="text-sm font-medium">Time Range</Label>
                <Select value={filters.timeRange} onValueChange={(value) => updateFilter('timeRange', value)}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {getTimeRangeOptions().map(option => (
                      <SelectItem key={option.value} value={option.value}>
                        {option.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label className="text-sm font-medium">Region</Label>
                <Select value={filters.region} onValueChange={(value) => updateFilter('region', value)}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Regions</SelectItem>
                    {filterOptions.regions.map(region => (
                      <SelectItem key={region} value={region.toLowerCase()}>{region}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label className="text-sm font-medium">Card Brand</Label>
                <Select value={filters.cardBrand} onValueChange={(value) => updateFilter('cardBrand', value)}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Brands</SelectItem>
                    {filterOptions.cardBrands.map(brand => (
                      <SelectItem key={brand} value={brand.toLowerCase()}>{brand}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label className="text-sm font-medium">Currency</Label>
                <Select value={filters.currency} onValueChange={(value) => updateFilter('currency', value)}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Currencies</SelectItem>
                    {filterOptions.currencies.map(currency => (
                      <SelectItem key={currency} value={currency.toLowerCase()}>{currency}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label className="text-sm font-medium">Txn Type</Label>
                <Select value={filters.txnType} onValueChange={(value) => updateFilter('txnType', value)}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Types</SelectItem>
                    {filterOptions.txnTypes.map(type => (
                      <SelectItem key={type} value={type.toLowerCase()}>{type}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label className="text-sm font-medium">Payment Method</Label>
                <Select value={filters.paymentMethod} onValueChange={(value) => updateFilter('paymentMethod', value)}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Methods</SelectItem>
                    {filterOptions.paymentMethods.map(method => (
                      <SelectItem key={method} value={method.toLowerCase()}>{method}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            {filters.timeRange === 'custom' && (
              <div className="mt-4 flex items-center space-x-4">
                <div>
                  <Label className="text-sm font-medium">From Date</Label>
                  <Popover>
                    <PopoverTrigger asChild>
                      <Button variant="outline" className="w-40 justify-start">
                        <CalendarIcon className="mr-2 h-4 w-4" />
                        {filters.customDateFrom ? format(filters.customDateFrom, 'PPP') : 'Select date'}
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0">
                      <Calendar
                        mode="single"
                        selected={filters.customDateFrom}
                        onSelect={(date) => updateFilter('customDateFrom', date)}
                        initialFocus
                      />
                    </PopoverContent>
                  </Popover>
                </div>
                <div>
                  <Label className="text-sm font-medium">To Date</Label>
                  <Popover>
                    <PopoverTrigger asChild>
                      <Button variant="outline" className="w-40 justify-start">
                        <CalendarIcon className="mr-2 h-4 w-4" />
                        {filters.customDateTo ? format(filters.customDateTo, 'PPP') : 'Select date'}
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0">
                      <Calendar
                        mode="single"
                        selected={filters.customDateTo}
                        onSelect={(date) => updateFilter('customDateTo', date)}
                        initialFocus
                      />
                    </PopoverContent>
                  </Popover>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* KPI Tabs for Strategic Analysis */}
        <Tabs defaultValue="volume" className="space-y-6">
          <TabsList className="grid w-full grid-cols-5">
            <TabsTrigger value="volume">Volume & Flow</TabsTrigger>
            <TabsTrigger value="fraud">Fraud Detection</TabsTrigger>
            <TabsTrigger value="decisions">Decision Quality</TabsTrigger>
            <TabsTrigger value="performance">Performance</TabsTrigger>
            <TabsTrigger value="risk">Risk & Compliance</TabsTrigger>
          </TabsList>

          {/* Volume & Flow Tab */}
          <TabsContent value="volume" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center justify-between">
                    <span className="flex items-center space-x-2">
                      <BarChart3 className="w-5 h-5 text-blue-500" />
                      <span>Overall Transaction Volume</span>
                    </span>
                    <Badge variant="outline">Industry Benchmark: 2.1M</Badge>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 gap-4 mb-4">
                    <div>
                      <p className="text-sm text-gray-600">Total Count</p>
                      <p className="text-2xl font-bold">{formatNumber(filteredPlatformData.overallVolume.count)}</p>
                      <p className="text-sm text-green-600">+{filteredPlatformData.overallVolume.changePercent}% vs benchmark</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Total Amount</p>
                      <p className="text-2xl font-bold">{formatCurrency(filteredPlatformData.overallVolume.amount)}</p>
                      <p className="text-sm text-blue-600">$647 avg transaction</p>
                    </div>
                  </div>
                  <ResponsiveContainer width="100%" height={200}>
                    <ComposedChart data={filteredPlatformData.overallVolume.trend}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="time" />
                      <YAxis />
                      <Tooltip />
                      <Area type="monotone" dataKey="count" fill="#3b82f6" fillOpacity={0.2} />
                      <Line type="monotone" dataKey="count" stroke="#3b82f6" strokeWidth={2} />
                      <Line type="monotone" dataKey="amount" stroke="#10b981" strokeWidth={2} strokeDasharray="5 5" />
                    </ComposedChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center justify-between">
                    <span className="flex items-center space-x-2">
                      <CheckCircle className="w-5 h-5 text-green-500" />
                      <span>Accepted Transactions</span>
                    </span>
                    <Badge variant="outline">Target: 95%+</Badge>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 gap-4 mb-4">
                    <div>
                      <p className="text-sm text-gray-600">Approval Rate</p>
                      <p className="text-2xl font-bold text-green-600">{filteredPlatformData.acceptedTxns.rate}%</p>
                      <p className="text-sm text-green-600">Above target by 1.82%</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Amount</p>
                      <p className="text-2xl font-bold">{formatCurrency(filteredPlatformData.acceptedTxns.amount)}</p>
                      <p className="text-sm text-blue-600">+{filteredPlatformData.acceptedTxns.changePercent}% growth</p>
                    </div>
                  </div>
                  <ResponsiveContainer width="100%" height={200}>
                    <AreaChart data={filteredPlatformData.acceptedTxns.trend}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="time" />
                      <YAxis />
                      <Tooltip />
                      <Area type="monotone" dataKey="count" stroke="#10b981" fill="#10b981" fillOpacity={0.3} />
                    </AreaChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>
            </div>

            <Card>
              <CardHeader>
                <CardTitle>Transaction Flow Analysis</CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <ComposedChart data={filteredPlatformData.overallVolume.trend}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="time" />
                    <YAxis yAxisId="left" />
                    <YAxis yAxisId="right" orientation="right" />
                    <Tooltip />
                    <Area yAxisId="left" type="monotone" dataKey="count" fill="#3b82f6" fillOpacity={0.1} />
                    <Line yAxisId="left" type="monotone" dataKey="count" stroke="#3b82f6" strokeWidth={3} name="Transaction Count" />
                    <Line yAxisId="right" type="monotone" dataKey="amount" stroke="#10b981" strokeWidth={3} name="Amount ($)" />
                  </ComposedChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Fraud Detection Tab */}
          <TabsContent value="fraud" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center justify-between">
                    <span className="flex items-center space-x-2">
                      <Shield className="w-5 h-5 text-red-500" />
                      <span>Blocked Fraud</span>
                    </span>
                    <Badge variant="destructive">Industry Avg: 2.1%</Badge>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 gap-4 mb-4">
                    <div>
                      <p className="text-sm text-gray-600">Block Rate</p>
                      <p className="text-2xl font-bold text-red-600">{filteredPlatformData.blockedFraud.rate}%</p>
                      <p className="text-sm text-green-600">0.49% below industry avg</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Prevented Loss</p>
                      <p className="text-2xl font-bold">{formatCurrency(filteredPlatformData.blockedFraud.amount)}</p>
                      <p className="text-sm text-red-600">{filteredPlatformData.blockedFraud.changePercent}% change</p>
                    </div>
                  </div>
                  <ResponsiveContainer width="100%" height={200}>
                    <ComposedChart data={filteredPlatformData.blockedFraud.trend}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="time" />
                      <YAxis />
                      <Tooltip />
                      <Area type="monotone" dataKey="count" stroke="#ef4444" fill="#ef4444" fillOpacity={0.2} />
                      <Line type="monotone" dataKey="count" stroke="#ef4444" strokeWidth={2} />
                    </ComposedChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center justify-between">
                    <span className="flex items-center space-x-2">
                      <AlertTriangle className="w-5 h-5 text-orange-500" />
                      <span>Chargebacks</span>
                    </span>
                    <Badge variant="outline">Target: {"<"}0.5%</Badge>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 gap-4 mb-4">
                    <div>
                      <p className="text-sm text-gray-600">Fraud-to-Sales Ratio</p>
                      <p className="text-2xl font-bold text-orange-600">{filteredPlatformData.chargebacks.fraudToSalesRatio}%</p>
                      <p className="text-sm text-red-600">Above target threshold</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Total Loss</p>
                      <p className="text-2xl font-bold">{formatCurrency(filteredPlatformData.chargebacks.amount)}</p>
                      <p className="text-sm text-green-600">{Math.abs(filteredPlatformData.chargebacks.changePercent)}% decrease</p>
                    </div>
                  </div>
                  <ResponsiveContainer width="100%" height={200}>
                    <AreaChart data={filteredPlatformData.chargebacks.trend}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="time" />
                      <YAxis />
                      <Tooltip />
                      <Area type="monotone" dataKey="amount" stroke="#f59e0b" fill="#f59e0b" fillOpacity={0.3} />
                    </AreaChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Decision Quality Tab */}
          <TabsContent value="decisions" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center space-x-2">
                    <Target className="w-5 h-5 text-blue-500" />
                    <span>Decision Mix Distribution</span>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={300}>
                    <AreaChart
                      data={filteredPlatformData.overallVolume.trend.map((item: any, index: number) => ({
                        month: item.time,
                        approved: Math.floor(item.count * 0.921),
                        declined: Math.floor(item.count * 0.034),
                        review: Math.floor(item.count * 0.045)
                      }))}
                    >
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="month" />
                      <YAxis />
                      <Tooltip 
                        formatter={(value, name) => [formatNumber(Number(value)), name]}
                        labelFormatter={(label) => `Month: ${label}`}
                        content={({ active, payload, label }) => {
                          if (active && payload && payload.length) {
                            const total = payload.reduce((sum, entry) => sum + Number(entry.value || 0), 0);
                            return (
                              <div className="bg-white p-3 border rounded shadow-lg">
                                <p className="font-semibold">{label}</p>
                                {payload.map((entry, index) => (
                                  <p key={index} style={{ color: entry.color }}>
                                    {entry.name}: {formatCurrency(Number(entry.value))}
                                    <span className="ml-2 text-gray-500">
                                      ({((Number(entry.value) / total) * 100).toFixed(1)}%)
                                    </span>
                                  </p>
                                ))}
                                <p className="font-medium border-t pt-1 mt-1">
                                  Total: {formatCurrency(total)}
                                </p>
                              </div>
                            );
                          }
                          return null;
                        }}
                      />
                      <Area 
                        type="monotone" 
                        dataKey="approved" 
                        stackId="1" 
                        stroke="#10b981" 
                        fill="#10b981" 
                        fillOpacity={0.8}
                        name="Approved"
                      />
                      <Area 
                        type="monotone" 
                        dataKey="review" 
                        stackId="1" 
                        stroke="#f59e0b" 
                        fill="#f59e0b" 
                        fillOpacity={0.8}
                        name="Manual Review"
                      />
                      <Area 
                        type="monotone" 
                        dataKey="declined" 
                        stackId="1" 
                        stroke="#ef4444" 
                        fill="#ef4444" 
                        fillOpacity={0.8}
                        name="Declined"
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                  
                  {/* Decision Mix Summary */}
                  <div className="grid grid-cols-3 gap-4 mt-4">
                    <div className="text-center p-3 bg-green-50 rounded-lg">
                      <div className="text-lg font-bold text-green-600">{filteredPlatformData.acceptedTxns.rate.toFixed(1)}%</div>
                      <div className="text-sm text-gray-600">Approved</div>
                      <div className="text-xs text-green-600">+{filteredPlatformData.acceptedTxns.changePercent}% vs last month</div>
                    </div>
                    <div className="text-center p-3 bg-orange-50 rounded-lg">
                      <div className="text-lg font-bold text-orange-600">{filteredPlatformData.manualReview.rate.toFixed(1)}%</div>
                      <div className="text-sm text-gray-600">Manual Review</div>
                      <div className="text-xs text-red-600">{filteredPlatformData.manualReview.changePercent}% vs last month</div>
                    </div>
                    <div className="text-center p-3 bg-red-50 rounded-lg">
                      <div className="text-lg font-bold text-red-600">{filteredPlatformData.blockedFraud.rate.toFixed(1)}%</div>
                      <div className="text-sm text-gray-600">Declined</div>
                      <div className="text-xs text-green-600">{filteredPlatformData.blockedFraud.changePercent}% vs last month</div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center justify-between">
                    <span className="flex items-center space-x-2">
                      <Users className="w-5 h-5 text-purple-500" />
                      <span>Manual Review Performance</span>
                    </span>
                    <Badge variant="outline">Target: {"<"}4 min</Badge>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 gap-4 mb-4">
                    <div>
                      <p className="text-sm text-gray-600">Avg Review Time</p>
                      <p className="text-2xl font-bold text-purple-600">{filteredPlatformData.manualReview.avgReviewTime} min</p>
                      <p className="text-sm text-red-600">0.2 min above target</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Review Rate</p>
                      <p className="text-2xl font-bold">{filteredPlatformData.manualReview.rate}%</p>
                      <p className="text-sm text-blue-600">+{filteredPlatformData.manualReview.changePercent}% change</p>
                    </div>
                  </div>
                  <ResponsiveContainer width="100%" height={200}>
                    <AreaChart data={filteredPlatformData.manualReview.trend}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="time" />
                      <YAxis />
                      <Tooltip />
                      <Area type="monotone" dataKey="count" stroke="#8b5cf6" fill="#8b5cf6" fillOpacity={0.3} />
                    </AreaChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Performance Tab */}
          <TabsContent value="performance" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center justify-between">
                    <span className="flex items-center space-x-2">
                      <Activity className="w-5 h-5 text-green-500" />
                      <span>Issuer Performance</span>
                    </span>
                    <Badge variant="outline">Industry Benchmark: 96%</Badge>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex justify-between items-center p-3 bg-green-50 rounded-lg">
                      <div>
                        <p className="font-medium">Approval Rate</p>
                        <p className="text-2xl font-bold text-green-600">{filteredPlatformData.issuerApproval.rate}%</p>
                      </div>
                      <div className="text-right">
                        <p className="text-sm text-gray-600">vs Benchmark</p>
                        <p className="text-green-600">+1.87%</p>
                      </div>
                    </div>
                    <div className="flex justify-between items-center p-3 bg-red-50 rounded-lg">
                      <div>
                        <p className="font-medium">Decline Rate</p>
                        <p className="text-2xl font-bold text-red-600">{filteredPlatformData.issuerDecline.rate}%</p>
                      </div>
                      <div className="text-right">
                        <p className="text-sm text-gray-600">Change</p>
                        <p className="text-green-600">{filteredPlatformData.issuerDecline.changePercent}%</p>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Transaction Processing Trends</CardTitle>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={250}>
                    <ComposedChart data={filteredPlatformData.overallVolume.trend}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="time" />
                      <YAxis />
                      <Tooltip />
                      <Area type="monotone" dataKey="count" fill="#3b82f6" fillOpacity={0.1} />
                      <Line type="monotone" dataKey="count" stroke="#3b82f6" strokeWidth={2} name="Processed" />
                    </ComposedChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Risk & Compliance Tab */}
          <TabsContent value="risk" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle className="text-sm">Risk Metrics Overview</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="text-center p-4 bg-blue-50 rounded-lg">
                    <div className="text-2xl font-bold text-blue-600">{filteredPlatformData.chargebacks.fraudToSalesRatio.toFixed(3)}%</div>
                    <div className="text-sm text-gray-600">Fraud-to-Sales Ratio</div>
                    <div className="text-xs text-green-600">Within acceptable range</div>
                  </div>
                  <div className="text-center p-4 bg-green-50 rounded-lg">
                    <div className="text-2xl font-bold text-green-600">{(100 - filteredPlatformData.blockedFraud.rate * 20).toFixed(1)}%</div>
                    <div className="text-sm text-gray-600">Detection Accuracy</div>
                    <div className="text-xs text-green-600">Above industry standard</div>
                  </div>
                  <div className="text-center p-4 bg-orange-50 rounded-lg">
                    <div className="text-2xl font-bold text-orange-600">{(filteredPlatformData.manualReview.rate * 0.5).toFixed(1)}%</div>
                    <div className="text-sm text-gray-600">False Positive Rate</div>
                    <div className="text-xs text-red-600">Needs optimization</div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="text-sm">Compliance Status</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <div className="flex justify-between items-center">
                      <span className="text-sm">PCI DSS</span>
                      <Badge variant="default">Compliant</Badge>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm">GDPR</span>
                      <Badge variant="default">Compliant</Badge>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm">AML/KYC</span>
                      <Badge variant="default">Compliant</Badge>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm">SOX</span>
                      <Badge variant="secondary">In Review</Badge>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="text-sm">Risk Indicators</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs">High Risk Transactions</span>
                      <span className="text-sm font-semibold">{(filteredPlatformData.blockedFraud.rate * 0.75).toFixed(1)}%</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-xs">Geographic Risk Score</span>
                      <span className="text-sm font-semibold">{filters.region.toLowerCase() === 'asia pacific' ? 'High' : filters.region.toLowerCase() === 'latin america' ? 'Low' : 'Medium'}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-xs">Velocity Alerts</span>
                      <span className="text-sm font-semibold">{Math.floor(filteredPlatformData.manualReview.count / 100)}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-xs">Account Takeover Risk</span>
                      <span className="text-sm font-semibold">{filteredPlatformData.blockedFraud.rate > 2 ? 'High' : filteredPlatformData.blockedFraud.rate > 1.5 ? 'Medium' : 'Low'}</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            <Card>
              <CardHeader>
                <CardTitle>Risk Score Trending vs Industry Benchmark</CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={250}>
                  <ComposedChart data={filteredPlatformData.chargebacks.trend.map((item: any, index: number) => ({
                    ...item,
                    riskScore: 62 + Math.sin(index) * 5,
                    benchmark: 58
                  }))}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="time" />
                    <YAxis />
                    <Tooltip />
                    <Line type="monotone" dataKey="riskScore" stroke="#ef4444" strokeWidth={3} name="Current Risk Score" />
                    <Line type="monotone" dataKey="benchmark" stroke="#94a3b8" strokeWidth={2} strokeDasharray="5 5" name="Industry Benchmark" />
                  </ComposedChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>



        {/* Footer */}
        <div className="text-center text-sm text-gray-500 py-4">
          Last updated: {new Date().toLocaleString()} | Data refreshed every 5 minutes
        </div>
      </div>
    </div>
  );
}