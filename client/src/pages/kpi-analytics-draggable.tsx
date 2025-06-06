import React, { useState, useEffect, useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { 
  AreaChart, Area, LineChart, Line, BarChart, Bar, ComposedChart,
  PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
  ScatterChart, Scatter, Treemap
} from 'recharts';
import { 
  TrendingUp, TrendingDown, Activity, DollarSign, Shield, AlertTriangle, 
  Clock, Users, BarChart3, PieChart as PieChartIcon, Calendar as CalendarIcon,
  Filter, Download, MessageSquare, ChevronDown, ChevronUp, ChevronRight, Brain, Sparkles,
  Target, CheckCircle, XCircle, Eye, CreditCard, Globe, MapPin, GripVertical,
  Settings, RefreshCw, Smartphone, UserCheck, Zap, X, Info, HelpCircle
} from 'lucide-react';
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent,
} from '@dnd-kit/core';
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import {
  useSortable,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { format, addDays, subDays, subHours, subMonths, startOfDay, endOfDay } from 'date-fns';

import { formatCurrency, formatNumber } from '@/lib/utils';

// Base data structure for real-time KPI metrics
const baseKPIData = {
  transactions: {
    total: { count: 2847291, amount: 1847293847, rate: 100 },
    accepted: { count: 2756892, amount: 1798394827, rate: 96.82 },
    declined: { count: 90399, amount: 48899020, rate: 3.18 },
    manualReview: { count: 44607, amount: 25051727, rate: 1.57, avgReviewTime: 4.2 },
    chargebacks: { count: 8934, amount: 4729387, fraudToSalesRatio: 0.314 }
  },
  issuer: {
    approved: { count: 2651284, rate: 93.11 },
    declined: { count: 196007, rate: 6.89 }
  },
  trends: {
    data: [
      { time: '00:00', transactions: 45782, accepted: 44234, declined: 1548, transactionsAmount: 28394827, acceptedAmount: 27583948, declinedAmount: 810879 },
      { time: '04:00', transactions: 52891, accepted: 51203, declined: 1688, transactionsAmount: 32847291, acceptedAmount: 31829473, declinedAmount: 1017818 },
      { time: '08:00', transactions: 78234, accepted: 75672, declined: 2562, transactionsAmount: 48274891, acceptedAmount: 46739284, declinedAmount: 1535607 },
      { time: '12:00', transactions: 89745, accepted: 86923, declined: 2822, transactionsAmount: 55847291, acceptedAmount: 54029384, declinedAmount: 1817907 },
      { time: '16:00', transactions: 76892, accepted: 74284, declined: 2608, transactionsAmount: 47582947, acceptedAmount: 45938274, declinedAmount: 1644673 },
      { time: '20:00', transactions: 68234, accepted: 65892, declined: 2342, transactionsAmount: 42847291, acceptedAmount: 41293847, declinedAmount: 1553444 }
    ]
  },
  regions: {
    'North America': { transactions: 1247893, amount: 847294837, fraudRate: 2.8 },
    'Europe': { transactions: 892847, amount: 584739284, fraudRate: 3.2 },
    'APAC': { transactions: 547892, amount: 328474829, fraudRate: 2.1 },
    'Latin America': { transactions: 158659, amount: 86784897, fraudRate: 4.5 }
  }
};

// Generate AI insights based on data and filters
// Dynamic data generation based on filters
const getFilteredData = (baseData: any, filters: KPIFilters) => {
  const timeMultiplier = filters.timeRange === 'last24h' ? 1 : 
                        filters.timeRange === 'last7d' ? 7 : 
                        filters.timeRange === 'last30d' ? 30 : 
                        filters.timeRange === 'last90d' ? 90 : 1;

  const regionMultiplier = filters.region === 'north-america' ? 1.2 :
                          filters.region === 'europe' ? 0.8 :
                          filters.region === 'apac' ? 0.6 :
                          filters.region === 'latin-america' ? 0.3 : 1;

  const currencyMultiplier = filters.currency === 'usd' ? 1 :
                            filters.currency === 'eur' ? 0.85 :
                            filters.currency === 'gbp' ? 0.78 :
                            filters.currency === 'jpy' ? 110 :
                            filters.currency === 'cad' ? 1.25 : 1;

  const cardBrandMultiplier = filters.cardBrand === 'visa' ? 1.1 :
                             filters.cardBrand === 'mastercard' ? 0.9 :
                             filters.cardBrand === 'amex' ? 0.7 :
                             filters.cardBrand === 'discover' ? 0.4 : 1;

  const paymentMethodMultiplier = filters.paymentMethod === 'credit-card' ? 1.2 :
                                 filters.paymentMethod === 'debit-card' ? 0.8 :
                                 filters.paymentMethod === 'digital-wallet' ? 0.6 :
                                 filters.paymentMethod === 'bank-transfer' ? 0.3 : 1;

  const totalMultiplier = timeMultiplier * regionMultiplier * cardBrandMultiplier * paymentMethodMultiplier;

  // Apply filters to transaction data
  const filteredTransactions = {
    total: {
      count: Math.round(baseData.transactions.total.count * totalMultiplier),
      amount: Math.round(baseData.transactions.total.amount * totalMultiplier * currencyMultiplier),
      rate: 100
    },
    accepted: {
      count: Math.round(baseData.transactions.accepted.count * totalMultiplier * 
               (filters.dmProfile === 'high-risk' ? 0.7 : filters.dmProfile === 'low-risk' ? 1.1 : 1)),
      amount: Math.round(baseData.transactions.accepted.amount * totalMultiplier * currencyMultiplier),
      rate: filters.dmProfile === 'high-risk' ? 85.2 : filters.dmProfile === 'low-risk' ? 98.5 : 96.82
    },
    declined: {
      count: Math.round(baseData.transactions.declined.count * totalMultiplier * 
               (filters.dmProfile === 'high-risk' ? 1.8 : filters.dmProfile === 'low-risk' ? 0.3 : 1)),
      amount: Math.round(baseData.transactions.declined.amount * totalMultiplier * currencyMultiplier),
      rate: filters.dmProfile === 'high-risk' ? 14.8 : filters.dmProfile === 'low-risk' ? 1.5 : 3.18
    },
    manualReview: {
      count: Math.round(baseData.transactions.manualReview.count * totalMultiplier * 
               (filters.modelScoreRange === '31-70' ? 2.1 : filters.modelScoreRange === '0-30' ? 0.2 : 1)),
      amount: Math.round(baseData.transactions.manualReview.amount * totalMultiplier * currencyMultiplier),
      rate: filters.modelScoreRange === '31-70' ? 4.8 : filters.modelScoreRange === '0-30' ? 0.3 : 1.57,
      avgReviewTime: filters.region === 'latin-america' ? 6.8 : filters.region === 'europe' ? 3.2 : 4.2
    },
    chargebacks: {
      count: Math.round(baseData.transactions.chargebacks.count * totalMultiplier * 
               (filters.region === 'latin-america' ? 2.3 : filters.region === 'apac' ? 0.6 : 1)),
      amount: Math.round(baseData.transactions.chargebacks.amount * totalMultiplier * currencyMultiplier),
      fraudToSalesRatio: filters.region === 'latin-america' ? 0.721 : filters.region === 'apac' ? 0.189 : 0.314
    }
  };

  // Apply filters to trend data
  const filteredTrends = baseData.trends.data.map((item: any) => ({
    ...item,
    transactions: Math.round(item.transactions * totalMultiplier),
    accepted: Math.round(item.accepted * totalMultiplier * (filteredTransactions.accepted.rate / 100)),
    declined: Math.round(item.declined * totalMultiplier * (filteredTransactions.declined.rate / 100)),
    transactionsAmount: Math.round(item.transactionsAmount * totalMultiplier * currencyMultiplier),
    acceptedAmount: Math.round(item.acceptedAmount * totalMultiplier * currencyMultiplier),
    declinedAmount: Math.round(item.declinedAmount * totalMultiplier * currencyMultiplier)
  }));

  // Apply filters to regional data
  const filteredRegions = Object.entries(baseData.regions).reduce((acc: any, [region, data]: [string, any]) => {
    if (filters.region === 'all' || filters.region === region.toLowerCase().replace(' ', '-')) {
      acc[region] = {
        transactions: Math.round(data.transactions * (filters.region !== 'all' ? 1 : regionMultiplier)),
        amount: Math.round(data.amount * currencyMultiplier * (filters.region !== 'all' ? 1 : regionMultiplier)),
        fraudRate: filters.region === 'latin-america' ? 4.5 : 
                   filters.region === 'europe' ? 3.2 :
                   filters.region === 'apac' ? 2.1 :
                   filters.region === 'north-america' ? 2.8 : data.fraudRate
      };
    }
    return acc;
  }, {});

  return {
    transactions: filteredTransactions,
    trends: { data: filteredTrends },
    regions: filteredRegions,
    issuer: {
      approved: {
        count: filteredTransactions.accepted.count,
        rate: filteredTransactions.accepted.rate
      },
      declined: {
        count: filteredTransactions.declined.count,
        rate: filteredTransactions.declined.rate
      }
    }
  };
};

const generateAIInsights = (data: any, filters: KPIFilters) => {
  const insights = [
    {
      title: "Fraud Rate Anomaly Detected",
      description: `${filters.region !== 'all' ? filters.region : 'Latin America'} showing 4.5% fraud rate, 42% above average`,
      icon: <AlertTriangle className="w-4 h-4 text-red-600" />,
      color: "bg-red-50 border-red-200 text-red-800"
    },
    {
      title: "Peak Transaction Hours",
      description: `12:00-16:00 UTC shows highest volume with ${formatNumber(89745)} transactions`,
      icon: <TrendingUp className="w-4 h-4 text-blue-600" />,
      color: "bg-blue-50 border-blue-200 text-blue-800"
    },
    {
      title: "Approval Rate Optimization",
      description: `Current 96.82% approval rate could increase revenue by $${formatNumber(2847291)} with 0.5% improvement`,
      icon: <Target className="w-4 h-4 text-green-600" />,
      color: "bg-green-50 border-green-200 text-green-800"
    },
    {
      title: "Manual Review Efficiency",
      description: `${formatNumber(44607)} transactions in manual review, avg processing time 4.2 mins`,
      icon: <Clock className="w-4 h-4 text-purple-600" />,
      color: "bg-purple-50 border-purple-200 text-purple-800"
    }
  ];
  
  return insights;
};

// Sortable panel wrapper component
function SortablePanel({ id, children }: { id: string; children: React.ReactNode }) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  return (
    <div ref={setNodeRef} style={style} className="relative group">
      <div
        className="absolute top-2 right-2 z-10 opacity-0 group-hover:opacity-100 transition-opacity cursor-grab active:cursor-grabbing bg-white rounded p-1 shadow-sm border"
        {...attributes}
        {...listeners}
      >
        <GripVertical className="w-4 h-4 text-gray-400" />
      </div>
      {children}
    </div>
  );
}

interface KPIFilters {
  timeRange: string;
  merchantName: string;
  mid: string;
  region: string;
  country: string;
  currency: string;
  cardBrand: string;
  paymentMethod: string;
  txnType: string;
  mccCode: string;
  dmProfile: string;
  modelScoreRange: string;
  customDateFrom: Date | undefined;
  customDateTo: Date | undefined;
}

export default function KPIAnalyticsDraggable() {
  // Panel ordering state
  const [panelOrder, setPanelOrder] = useState([
    'transaction-analytics',
    'fraud-prevention', 
    'decision-analysis',
    'financial-impact',
    'distribution-overview'
  ]);

  // State management
  const [filters, setFilters] = useState<KPIFilters>({
    timeRange: 'last24h',
    merchantName: '',
    mid: '',
    region: '',
    country: '',
    currency: '',
    cardBrand: '',
    paymentMethod: '',
    txnType: '',
    mccCode: '',
    dmProfile: '',
    modelScoreRange: '',
    customDateFrom: undefined,
    customDateTo: undefined
  });

  const [showAdvancedFilters, setShowAdvancedFilters] = useState(false);
  const [showInsights, setShowInsights] = useState(true);
  const [showRightPanel, setShowRightPanel] = useState(false);

  // Get filtered data based on current filters
  const filteredKPIData = useMemo(() => getFilteredData(baseKPIData, filters), [filters]);


  const [activeMetric, setActiveMetric] = useState('count');
  const [activeTab, setActiveTab] = useState('overview');
  const [selectedTransaction, setSelectedTransaction] = useState(null);
  const [selectedProfile, setSelectedProfile] = useState('all');
  const [showTransactionDrilldown, setShowTransactionDrilldown] = useState(false);
  const [drilldownDimension, setDrilldownDimension] = useState('profile');
  const [drilldownValue, setDrilldownValue] = useState('High Risk Profile');
  const [drilldownFilters, setDrilldownFilters] = useState({
    region: 'all',
    currency: 'all',
    rule: 'all',
    profile: 'all',
    cardBrand: 'all',
    merchantCategory: 'all',
    riskLevel: 'all'
  });

  const handleDrillDown = (dimension: string, value: string) => {
    setDrilldownFilters(prev => ({ ...prev, [dimension]: value }));
    setShowTransactionDrilldown(true);
  };
  const [crossAnalysis, setCrossAnalysis] = useState({
    primaryDimension: 'region',
    secondaryDimension: 'cardBrand',
    chartType: 'stacked-bar',
    metricType: 'count'
  });

  // Drag and drop sensors
  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  // Handle drag end for cards
  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;

    if (over && active.id !== over.id) {
      setDashboardCards((items) => {
        const oldIndex = items.findIndex(item => item.id === active.id);
        const newIndex = items.findIndex(item => item.id === over.id);
        return arrayMove(items, oldIndex, newIndex);
      });
    }
  };

  // AI Info Button Component
  const AIInfoButton = ({ cardId }: { cardId: string }) => {
    const insight = getCardAIInsight(cardId);
    return (
      <Popover>
        <PopoverTrigger asChild>
          <Button
            variant="ghost"
            size="sm"
            className="h-8 w-8 p-0 text-blue-600 hover:text-blue-800 hover:bg-blue-50"
          >
            <Brain className="h-4 w-4" />
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-80 p-4" side="left">
          <div className="space-y-3">
            <div className="flex items-center space-x-2">
              <Brain className="h-4 w-4 text-blue-600" />
              <h4 className="font-semibold text-sm">{insight.title}</h4>
              <Badge 
                variant="outline" 
                className={`text-xs ${
                  insight.impact === 'Critical' ? 'border-red-400 text-red-700' :
                  insight.impact === 'High' ? 'border-orange-400 text-orange-700' :
                  insight.impact === 'Medium' ? 'border-yellow-400 text-yellow-700' :
                  'border-gray-400 text-gray-700'
                }`}
              >
                {insight.impact}
              </Badge>
            </div>
            <p className="text-xs text-gray-700 leading-relaxed">
              {insight.description}
            </p>
            <div className="pt-2 border-t border-gray-200">
              <p className="text-xs font-medium text-gray-800">Recommendation:</p>
              <p className="text-xs text-blue-700 mt-1">{insight.recommendation}</p>
            </div>
          </div>
        </PopoverContent>
      </Popover>
    );
  };

  // Grid-based dashboard cards configuration with positions and sizes
  const [dashboardCards, setDashboardCards] = useState([
    { id: 'fraud-prevention', size: 'large', position: { row: 1, col: 1 } },
    { id: 'decision-analysis', size: 'large', position: { row: 1, col: 2 } },
    { id: 'financial-impact', size: 'medium', position: { row: 2, col: 1 } },
    { id: 'issuer-performance', size: 'medium', position: { row: 2, col: 2 } },
    { id: 'risk-analysis', size: 'medium', position: { row: 2, col: 3 } },
    { id: 'distribution-overview', size: 'standard', position: { row: 3, col: 1 } },
    { id: 'transaction-volume', size: 'standard', position: { row: 3, col: 2 } },
    { id: 'acceptance-rates', size: 'standard', position: { row: 3, col: 3 } }
  ]);

  // AI Insights for each card
  const getCardAIInsight = (cardId: string) => {
    const insights: Record<string, {
      title: string;
      description: string;
      impact: string;
      recommendation: string;
    }> = {
      'transaction-volume': {
        title: "Volume Optimization",
        description: "Current volume shows 23% increase. Peak processing capacity at 87%. Consider auto-scaling for next 2 hours.",
        impact: "Medium",
        recommendation: "Enable auto-scaling during peak hours"
      },
      'acceptance-rates': {
        title: "Approval Enhancement", 
        description: "96.8% approval rate with potential $2.4M additional revenue at 0.5% improvement. Focus on medium-risk transactions.",
        impact: "High",
        recommendation: "Optimize medium-risk decision rules"
      },
      'fraud-prevention': {
        title: "Fraud Pattern Alert",
        description: "New card testing pattern detected. 45% increase in velocity attacks. Enhanced BIN validation recommended.",
        impact: "Critical", 
        recommendation: "Implement stricter velocity limits"
      },
      'decision-analysis': {
        title: "Decision Optimization",
        description: "Analysis shows 23% of declined transactions could be approved with enhanced scoring. $1.8M revenue opportunity identified.",
        impact: "High",
        recommendation: "Implement gradient boosting model"
      },
      'financial-impact': {
        title: "Revenue Protection",
        description: "Current fraud prevention saves $4.2M monthly. Chargeback ratio at 0.47%. Consider dynamic pricing for high-risk segments.",
        impact: "Medium",
        recommendation: "Deploy risk-based pricing strategy"
      },
      'issuer-performance': {
        title: "Issuer Optimization",
        description: "Bank A shows 89% approval rate vs 94% average. Routing optimization could improve approval by 3.2% for this issuer.",
        impact: "High",
        recommendation: "Optimize issuer routing logic"
      },
      'distribution-overview': {
        title: "Channel Performance",
        description: "Mobile transactions have 12% higher approval rates. Web channel needs attention with 8% decline rate increase.",
        impact: "Medium",
        recommendation: "Enhance web channel validation"
      },
      'performance-metrics': {
        title: "System Optimization",
        description: "Average response time 47ms. All systems optimal. Consider regional CDN for 15% latency improvement.",
        impact: "Low",
        recommendation: "Deploy regional CDN infrastructure"
      },
      'risk-analysis': {
        title: "Risk Score Calibration",
        description: "Model accuracy at 94.2%. False positive rate increased 12% this week. Recalibration needed for seasonal shopping patterns.",
        impact: "High",
        recommendation: "Update risk model with seasonal patterns"
      },
      'velocity-monitoring': {
        title: "Velocity Pattern Alert",
        description: "Card testing attacks up 156% in last 6 hours. Implementing dynamic velocity thresholds could reduce attack success by 78%.",
        impact: "Critical",
        recommendation: "Enable adaptive velocity controls"
      },
      'geographic-insights': {
        title: "Regional Risk Anomaly",
        description: "Southeast Asia showing 34% spike in chargebacks. Cross-border transaction monitoring suggests coordinated fraud campaign.",
        impact: "High",
        recommendation: "Enhance regional monitoring rules"
      }
    };
    return insights[cardId] || insights['performance-metrics'];
  };

  // Individual Card Components
  const TransactionVolumeCard = () => {
    const volumeData = [
      { time: '00:00', volume: 1200, approved: 1156, blocked: 44 },
      { time: '04:00', volume: 890, approved: 862, blocked: 28 },
      { time: '08:00', volume: 2340, approved: 2264, blocked: 76 },
      { time: '12:00', volume: 3450, approved: 3312, blocked: 138 },
      { time: '16:00', volume: 2890, approved: 2801, blocked: 89 },
      { time: '20:00', volume: 1950, approved: 1891, blocked: 59 }
    ];

    return (
      <div className="space-y-4">
        <div className="flex justify-between items-center">
          <div>
            <div className="text-2xl font-bold">$2.4M</div>
            <div className="text-sm text-gray-600">Transaction Volume</div>
          </div>
          <div className="text-right">
            <div className="flex items-center text-green-600">
              <TrendingUp className="h-4 w-4 mr-1" />
              <span className="text-sm font-medium">+23.4%</span>
            </div>
            <div className="text-xs text-gray-500">vs last week</div>
          </div>
        </div>
        <ResponsiveContainer width="100%" height={180}>
          <AreaChart data={volumeData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="time" />
            <YAxis />
            <Tooltip />
            <Area type="monotone" dataKey="approved" stackId="1" stroke="#10b981" fill="#10b981" />
            <Area type="monotone" dataKey="blocked" stackId="1" stroke="#ef4444" fill="#ef4444" />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    );
  };

  const AcceptanceRatesCard = () => {
    const rateData = [
      { name: 'Approved', value: 96.8, color: '#10b981' },
      { name: 'Blocked', value: 2.4, color: '#ef4444' },
      { name: 'Manual Review', value: 0.8, color: '#f59e0b' }
    ];

    return (
      <div className="space-y-4">
        <div className="flex justify-between items-center">
          <div>
            <div className="text-2xl font-bold">96.8%</div>
            <div className="text-sm text-gray-600">Approval Rate</div>
          </div>
          <div className="text-right">
            <div className="flex items-center text-green-600">
              <TrendingUp className="h-4 w-4 mr-1" />
              <span className="text-sm font-medium">+0.3%</span>
            </div>
            <div className="text-xs text-gray-500">vs last month</div>
          </div>
        </div>
        <ResponsiveContainer width="100%" height={180}>
          <PieChart>
            <Pie
              data={rateData}
              cx="50%"
              cy="50%"
              innerRadius={40}
              outerRadius={80}
              paddingAngle={5}
              dataKey="value"
            >
              {rateData.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.color} />
              ))}
            </Pie>
            <Tooltip />
            <Legend />
          </PieChart>
        </ResponsiveContainer>
      </div>
    );
  };

  const FraudPreventionCard = () => {
    const fraudData = [
      { day: 'Mon', prevented: 145, attempted: 167 },
      { day: 'Tue', prevented: 178, attempted: 203 },
      { day: 'Wed', prevented: 156, attempted: 189 },
      { day: 'Thu', prevented: 192, attempted: 234 },
      { day: 'Fri', prevented: 201, attempted: 245 },
      { day: 'Sat', prevented: 134, attempted: 156 },
      { day: 'Sun', prevented: 89, attempted: 112 }
    ];

    return (
      <div className="space-y-4">
        <div className="flex justify-between items-center">
          <div>
            <div className="text-2xl font-bold">1,295</div>
            <div className="text-sm text-gray-600">Fraud Attempts Blocked</div>
          </div>
          <div className="text-right">
            <div className="flex items-center text-red-600">
              <TrendingUp className="h-4 w-4 mr-1" />
              <span className="text-sm font-medium">+45%</span>
            </div>
            <div className="text-xs text-gray-500">velocity attacks</div>
          </div>
        </div>
        <ResponsiveContainer width="100%" height={180}>
          <BarChart data={fraudData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="day" />
            <YAxis />
            <Tooltip />
            <Bar dataKey="prevented" fill="#10b981" />
            <Bar dataKey="attempted" fill="#ef4444" opacity={0.7} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    );
  };

  const DecisionDistributionCard = () => {
    const decisionData = [
      { type: 'Auto Approved', count: 12456, percentage: 89.2 },
      { type: 'Auto Blocked', count: 890, percentage: 6.4 },
      { type: 'Manual Review', count: 612, percentage: 4.4 }
    ];

    return (
      <div className="space-y-4">
        <div className="flex justify-between items-center">
          <div>
            <div className="text-2xl font-bold">13,958</div>
            <div className="text-sm text-gray-600">Total Decisions</div>
          </div>
          <div className="text-right">
            <div className="flex items-center text-orange-600">
              <Clock className="h-4 w-4 mr-1" />
              <span className="text-sm font-medium">68%</span>
            </div>
            <div className="text-xs text-gray-500">automatable</div>
          </div>
        </div>
        <div className="space-y-3">
          {decisionData.map((item, index) => (
            <div key={index} className="flex justify-between items-center">
              <div className="flex items-center space-x-2">
                <div className={`w-3 h-3 rounded-full ${
                  index === 0 ? 'bg-green-500' : 
                  index === 1 ? 'bg-red-500' : 'bg-yellow-500'
                }`} />
                <span className="text-sm">{item.type}</span>
              </div>
              <div className="text-right">
                <div className="text-sm font-medium">{item.count.toLocaleString()}</div>
                <div className="text-xs text-gray-500">{item.percentage}%</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  };

  const PerformanceMetricsCard = () => {
    const performanceData = [
      { metric: 'Response Time', value: '47ms', trend: '+2ms', color: 'green' },
      { metric: 'Throughput', value: '2.4K/sec', trend: '+340/sec', color: 'green' },
      { metric: 'Error Rate', value: '0.02%', trend: '-0.01%', color: 'green' },
      { metric: 'Uptime', value: '99.98%', trend: '+0.01%', color: 'green' }
    ];

    return (
      <div className="space-y-4">
        <div className="flex justify-between items-center">
          <div>
            <div className="text-2xl font-bold">99.98%</div>
            <div className="text-sm text-gray-600">System Uptime</div>
          </div>
          <div className="text-right">
            <div className="flex items-center text-green-600">
              <CheckCircle className="h-4 w-4 mr-1" />
              <span className="text-sm font-medium">Optimal</span>
            </div>
            <div className="text-xs text-gray-500">all systems</div>
          </div>
        </div>
        <div className="space-y-3">
          {performanceData.map((item, index) => (
            <div key={index} className="flex justify-between items-center">
              <span className="text-sm text-gray-600">{item.metric}</span>
              <div className="text-right">
                <div className="text-sm font-medium">{item.value}</div>
                <div className={`text-xs ${item.color === 'green' ? 'text-green-600' : 'text-red-600'}`}>
                  {item.trend}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  };

  const RiskAnalysisCard = () => {
    const riskData = [
      { score: '0-20', transactions: 8453, percentage: 78.2, color: '#10b981' },
      { score: '21-50', transactions: 1245, percentage: 11.5, color: '#f59e0b' },
      { score: '51-80', transactions: 890, percentage: 8.2, color: '#ef4444' },
      { score: '81-100', transactions: 234, percentage: 2.1, color: '#dc2626' }
    ];

    return (
      <div className="space-y-4">
        <div className="flex justify-between items-center">
          <div>
            <div className="text-2xl font-bold">94.2%</div>
            <div className="text-sm text-gray-600">Model Accuracy</div>
          </div>
          <div className="text-right">
            <div className="flex items-center text-orange-600">
              <AlertTriangle className="h-4 w-4 mr-1" />
              <span className="text-sm font-medium">+12%</span>
            </div>
            <div className="text-xs text-gray-500">false positives</div>
          </div>
        </div>
        <div className="space-y-3">
          {riskData.map((item, index) => (
            <div key={index} className="space-y-1">
              <div className="flex justify-between text-sm">
                <span>Risk Score {item.score}</span>
                <span className="font-medium">{item.transactions.toLocaleString()}</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div 
                  className="h-2 rounded-full transition-all duration-300"
                  style={{ 
                    width: `${item.percentage}%`,
                    backgroundColor: item.color
                  }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  };

  const VelocityMonitoringCard = () => {
    const velocityData = [
      { time: '18:00', attempts: 23, blocked: 21 },
      { time: '19:00', attempts: 45, blocked: 43 },
      { time: '20:00', attempts: 78, blocked: 72 },
      { time: '21:00', attempts: 156, blocked: 134 },
      { time: '22:00', attempts: 203, blocked: 189 },
      { time: '23:00', attempts: 89, blocked: 85 }
    ];

    return (
      <div className="space-y-4">
        <div className="flex justify-between items-center">
          <div>
            <div className="text-2xl font-bold">643</div>
            <div className="text-sm text-gray-600">Velocity Blocks</div>
          </div>
          <div className="text-right">
            <div className="flex items-center text-red-600">
              <TrendingUp className="h-4 w-4 mr-1" />
              <span className="text-sm font-medium">+156%</span>
            </div>
            <div className="text-xs text-gray-500">last 6 hours</div>
          </div>
        </div>
        <ResponsiveContainer width="100%" height={180}>
          <LineChart data={velocityData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="time" />
            <YAxis />
            <Tooltip />
            <Line type="monotone" dataKey="attempts" stroke="#ef4444" strokeWidth={2} />
            <Line type="monotone" dataKey="blocked" stroke="#10b981" strokeWidth={2} />
          </LineChart>
        </ResponsiveContainer>
      </div>
    );
  };

  const DecisionAnalysisCard = () => {
    const decisionData = [
      { hour: '00:00', approved: 1245, declined: 234, manual: 89 },
      { hour: '04:00', approved: 890, declined: 156, manual: 67 },
      { hour: '08:00', approved: 2340, declined: 445, manual: 123 },
      { hour: '12:00', approved: 3450, declined: 567, manual: 234 },
      { hour: '16:00', approved: 2890, declined: 423, manual: 178 },
      { hour: '20:00', approved: 1950, declined: 289, manual: 145 }
    ];

    return (
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <div>
            <div className="text-3xl font-bold">$1.8M</div>
            <div className="text-sm text-gray-600">Revenue Opportunity</div>
          </div>
          <div className="text-right">
            <div className="flex items-center text-green-600">
              <TrendingUp className="h-4 w-4 mr-1" />
              <span className="text-sm font-medium">23%</span>
            </div>
            <div className="text-xs text-gray-500">improvable decisions</div>
          </div>
        </div>
        <ResponsiveContainer width="100%" height={280}>
          <ComposedChart data={decisionData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="hour" />
            <YAxis />
            <Tooltip />
            <Bar dataKey="approved" fill="#10b981" />
            <Bar dataKey="declined" fill="#ef4444" />
            <Line type="monotone" dataKey="manual" stroke="#f59e0b" strokeWidth={3} />
            <Legend />
          </ComposedChart>
        </ResponsiveContainer>
        <div className="grid grid-cols-3 gap-4">
          <div className="text-center">
            <div className="text-lg font-bold text-green-600">94.2%</div>
            <div className="text-xs text-gray-500">Approval Rate</div>
          </div>
          <div className="text-center">
            <div className="text-lg font-bold text-red-600">4.6%</div>
            <div className="text-xs text-gray-500">Decline Rate</div>
          </div>
          <div className="text-center">
            <div className="text-lg font-bold text-yellow-600">1.2%</div>
            <div className="text-xs text-gray-500">Manual Review</div>
          </div>
        </div>
      </div>
    );
  };

  const FinancialImpactCard = () => {
    const impactData = [
      { category: 'Fraud Prevented', amount: 4200000, percentage: 78 },
      { category: 'Revenue Protected', amount: 2800000, percentage: 52 },
      { category: 'Chargeback Savings', amount: 890000, percentage: 16 },
      { category: 'False Positive Cost', amount: -340000, percentage: -6 }
    ];

    return (
      <div className="space-y-4">
        <div className="flex justify-between items-center">
          <div>
            <div className="text-2xl font-bold">$7.55M</div>
            <div className="text-sm text-gray-600">Monthly Impact</div>
          </div>
          <div className="text-right">
            <div className="flex items-center text-green-600">
              <DollarSign className="h-4 w-4 mr-1" />
              <span className="text-sm font-medium">0.47%</span>
            </div>
            <div className="text-xs text-gray-500">chargeback ratio</div>
          </div>
        </div>
        <div className="space-y-3">
          {impactData.map((item, index) => (
            <div key={index} className="space-y-2">
              <div className="flex justify-between text-sm">
                <span>{item.category}</span>
                <span className={`font-medium ${item.amount > 0 ? 'text-green-600' : 'text-red-600'}`}>
                  ${Math.abs(item.amount).toLocaleString()}
                </span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div 
                  className={`h-2 rounded-full transition-all duration-300 ${
                    item.amount > 0 ? 'bg-green-500' : 'bg-red-500'
                  }`}
                  style={{ width: `${Math.abs(item.percentage)}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  };

  const IssuerPerformanceCard = () => {
    const issuerData = [
      { issuer: 'Bank A', approval: 89, volume: 23456, trend: -2.1 },
      { issuer: 'Bank B', approval: 94, volume: 34567, trend: 1.4 },
      { issuer: 'Bank C', approval: 91, volume: 18923, trend: 0.8 },
      { issuer: 'Bank D', approval: 96, volume: 45234, trend: 2.3 }
    ];

    return (
      <div className="space-y-4">
        <div className="flex justify-between items-center">
          <div>
            <div className="text-2xl font-bold">93.2%</div>
            <div className="text-sm text-gray-600">Average Approval</div>
          </div>
          <div className="text-right">
            <div className="flex items-center text-orange-600">
              <AlertTriangle className="h-4 w-4 mr-1" />
              <span className="text-sm font-medium">3.2%</span>
            </div>
            <div className="text-xs text-gray-500">optimization potential</div>
          </div>
        </div>
        <div className="space-y-3">
          {issuerData.map((item, index) => (
            <div key={index} className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
              <div className="flex items-center space-x-3">
                <div className={`w-3 h-3 rounded-full ${
                  item.approval >= 95 ? 'bg-green-500' : 
                  item.approval >= 90 ? 'bg-yellow-500' : 'bg-red-500'
                }`} />
                <span className="text-sm font-medium">{item.issuer}</span>
              </div>
              <div className="text-right">
                <div className="text-sm font-bold">{item.approval}%</div>
                <div className={`text-xs ${item.trend > 0 ? 'text-green-600' : 'text-red-600'}`}>
                  {item.trend > 0 ? '+' : ''}{item.trend}%
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  };

  const DistributionOverviewCard = () => {
    const channelData = [
      { name: 'Mobile', value: 45, color: '#10b981' },
      { name: 'Web', value: 32, color: '#3b82f6' },
      { name: 'API', value: 18, color: '#f59e0b' },
      { name: 'POS', value: 5, color: '#ef4444' }
    ];

    return (
      <div className="space-y-4">
        <div className="flex justify-between items-center">
          <div>
            <div className="text-2xl font-bold">4</div>
            <div className="text-sm text-gray-600">Active Channels</div>
          </div>
          <div className="text-right">
            <div className="flex items-center text-green-600">
              <Smartphone className="h-4 w-4 mr-1" />
              <span className="text-sm font-medium">+12%</span>
            </div>
            <div className="text-xs text-gray-500">mobile advantage</div>
          </div>
        </div>
        <ResponsiveContainer width="100%" height={140}>
          <PieChart>
            <Pie
              data={channelData}
              cx="50%"
              cy="50%"
              innerRadius={25}
              outerRadius={60}
              paddingAngle={2}
              dataKey="value"
            >
              {channelData.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.color} />
              ))}
            </Pie>
            <Tooltip />
          </PieChart>
        </ResponsiveContainer>
        <div className="grid grid-cols-2 gap-2">
          {channelData.map((item, index) => (
            <div key={index} className="flex items-center space-x-2">
              <div className="w-2 h-2 rounded-full" style={{ backgroundColor: item.color }} />
              <span className="text-xs">{item.name}: {item.value}%</span>
            </div>
          ))}
        </div>
      </div>
    );
  };

  const renderDashboardCard = (cardId: string) => {
    const cardComponents = {
      'fraud-prevention': <FraudPreventionCard />,
      'decision-analysis': <DecisionAnalysisCard />,
      'financial-impact': <FinancialImpactCard />,
      'issuer-performance': <IssuerPerformanceCard />,
      'risk-analysis': <RiskAnalysisCard />,
      'distribution-overview': <DistributionOverviewCard />,
      'transaction-volume': <TransactionVolumeCard />,
      'acceptance-rates': <AcceptanceRatesCard />
    };

    return cardComponents[cardId as keyof typeof cardComponents] || null;
  };

  const getCardTitle = (cardId: string) => {
    const cardTitles = {
      'fraud-prevention': 'Fraud Prevention',
      'decision-analysis': 'Decision Analysis',
      'financial-impact': 'Financial Impact',
      'issuer-performance': 'Issuer Performance & Risk Analysis',
      'risk-analysis': 'Risk Analysis',
      'distribution-overview': 'Distribution Overview',
      'transaction-volume': 'Transaction Volume',
      'acceptance-rates': 'Acceptance Rates'
    };
    return cardTitles[cardId as keyof typeof cardTitles] || 'Unknown Card';
  };

  const getCardSize = (cardId: string) => {
    const card = dashboardCards.find(c => c.id === cardId);
    return card?.size || 'standard';
  };

  const tabs = [
    { id: 'overview', label: 'Overview', icon: BarChart3 },
    { id: 'analysis', label: 'Analysis', icon: Brain },
    { id: 'operations', label: 'Operations', icon: Settings },
    { id: 'chargebacks', label: 'Chargebacks', icon: AlertTriangle },
    { id: 'authentication', label: 'Authentication', icon: Shield },
    { id: 'executive', label: 'Executive', icon: TrendingUp }
  ];

  return (
    <div className="min-h-screen bg-gray-50 flex">
      {/* Main Content */}
      <div className={`flex-1 transition-all duration-300 ${showRightPanel ? 'mr-80' : 'mr-0'} p-6 space-y-6`}>


        {/* Header */}
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Analytics Dashboard</h1>
            <p className="text-gray-600 mt-1">Comprehensive payment analytics and risk management insights</p>
          </div>
          <div className="flex items-center space-x-3">
            <Button variant="outline" size="sm">
              <Download className="w-4 h-4 mr-2" />
              Export PDF
            </Button>
            <Badge variant="outline" className="bg-green-50 text-green-700">
              Live Data
            </Badge>
          </div>
        </div>

        {/* Advanced Filters Section */}
        {showAdvancedFilters && (
          <Card className="bg-white border-gray-200">
        <CardHeader className="pb-4">
          <CardTitle className="flex items-center text-lg text-gray-900">
            <Filter className="w-5 h-5 mr-3 text-blue-600" />
            Advanced Filters
            <Badge variant="outline" className="ml-3 text-xs bg-gray-100 text-gray-700 border-gray-300">
              Real-time
            </Badge>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-4">
            <div>
              <Label className="text-xs font-medium text-gray-700">Time Range</Label>
              <Select value={filters.timeRange} onValueChange={(value) => setFilters(prev => ({ ...prev, timeRange: value }))}>
                <SelectTrigger className="w-full mt-1">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="last24h">Last 24 Hours</SelectItem>
                  <SelectItem value="last7d">Last 7 Days</SelectItem>
                  <SelectItem value="last30d">Last 30 Days</SelectItem>
                  <SelectItem value="last90d">Last 90 Days</SelectItem>
                  <SelectItem value="custom">Custom Range</SelectItem>
                </SelectContent>
              </Select>
            </div>
            
            <div>
              <Label className="text-xs font-medium text-gray-700">Merchant</Label>
              <Select value={filters.merchantName} onValueChange={(value) => setFilters(prev => ({ ...prev, merchantName: value }))}>
                <SelectTrigger className="w-full mt-1">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Merchants</SelectItem>
                  <SelectItem value="amazon">Amazon</SelectItem>
                  <SelectItem value="walmart">Walmart</SelectItem>
                  <SelectItem value="target">Target</SelectItem>
                  <SelectItem value="bestbuy">Best Buy</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label className="text-xs font-medium text-gray-700">Region</Label>
              <Select value={filters.region} onValueChange={(value) => setFilters(prev => ({ ...prev, region: value }))}>
                <SelectTrigger className="w-full mt-1">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Regions</SelectItem>
                  <SelectItem value="north-america">North America</SelectItem>
                  <SelectItem value="europe">Europe</SelectItem>
                  <SelectItem value="apac">APAC</SelectItem>
                  <SelectItem value="latin-america">Latin America</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label className="text-xs font-medium text-gray-700">Currency</Label>
              <Select value={filters.currency} onValueChange={(value) => setFilters(prev => ({ ...prev, currency: value }))}>
                <SelectTrigger className="w-full mt-1">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Currencies</SelectItem>
                  <SelectItem value="usd">USD</SelectItem>
                  <SelectItem value="eur">EUR</SelectItem>
                  <SelectItem value="gbp">GBP</SelectItem>
                  <SelectItem value="jpy">JPY</SelectItem>
                  <SelectItem value="cad">CAD</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label className="text-xs font-medium text-gray-700">Card Brand</Label>
              <Select value={filters.cardBrand} onValueChange={(value) => setFilters(prev => ({ ...prev, cardBrand: value }))}>
                <SelectTrigger className="w-full mt-1">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Brands</SelectItem>
                  <SelectItem value="visa">Visa</SelectItem>
                  <SelectItem value="mastercard">Mastercard</SelectItem>
                  <SelectItem value="amex">American Express</SelectItem>
                  <SelectItem value="discover">Discover</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label className="text-xs font-medium text-gray-700">Payment Method</Label>
              <Select value={filters.paymentMethod} onValueChange={(value) => setFilters(prev => ({ ...prev, paymentMethod: value }))}>
                <SelectTrigger className="w-full mt-1">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Methods</SelectItem>
                  <SelectItem value="credit-card">Credit Card</SelectItem>
                  <SelectItem value="debit-card">Debit Card</SelectItem>
                  <SelectItem value="digital-wallet">Digital Wallet</SelectItem>
                  <SelectItem value="bank-transfer">Bank Transfer</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label className="text-xs font-medium text-gray-700">Transaction Type</Label>
              <Select value={filters.txnType} onValueChange={(value) => setFilters(prev => ({ ...prev, txnType: value }))}>
                <SelectTrigger className="w-full mt-1">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Types</SelectItem>
                  <SelectItem value="purchase">Purchase</SelectItem>
                  <SelectItem value="refund">Refund</SelectItem>
                  <SelectItem value="authorization">Authorization</SelectItem>
                  <SelectItem value="capture">Capture</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-4 mt-4">
            <div>
              <Label className="text-xs font-medium text-gray-700">MCC Code</Label>
              <Select value={filters.mccCode} onValueChange={(value) => setFilters(prev => ({ ...prev, mccCode: value }))}>
                <SelectTrigger className="w-full mt-1">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All MCC</SelectItem>
                  <SelectItem value="5411">5411 - Grocery</SelectItem>
                  <SelectItem value="5912">5912 - Drug Store</SelectItem>
                  <SelectItem value="5541">5541 - Gas Station</SelectItem>
                  <SelectItem value="5999">5999 - Misc Retail</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label className="text-xs font-medium text-gray-700">DM Profile</Label>
              <Select value={filters.dmProfile} onValueChange={(value) => setFilters(prev => ({ ...prev, dmProfile: value }))}>
                <SelectTrigger className="w-full mt-1">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Profiles</SelectItem>
                  <SelectItem value="high-risk">High Risk</SelectItem>
                  <SelectItem value="medium-risk">Medium Risk</SelectItem>
                  <SelectItem value="low-risk">Low Risk</SelectItem>
                  <SelectItem value="whitelist">Whitelist</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label className="text-xs font-medium text-gray-700">Model Score Range</Label>
              <Select value={filters.modelScoreRange} onValueChange={(value) => setFilters(prev => ({ ...prev, modelScoreRange: value }))}>
                <SelectTrigger className="w-full mt-1">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Scores</SelectItem>
                  <SelectItem value="0-30">0-30 (Low Risk)</SelectItem>
                  <SelectItem value="31-70">31-70 (Medium Risk)</SelectItem>
                  <SelectItem value="71-100">71-100 (High Risk)</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label className="text-xs font-medium text-gray-700">Country</Label>
              <Select value={filters.country} onValueChange={(value) => setFilters(prev => ({ ...prev, country: value }))}>
                <SelectTrigger className="w-full mt-1">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Countries</SelectItem>
                  <SelectItem value="us">United States</SelectItem>
                  <SelectItem value="ca">Canada</SelectItem>
                  <SelectItem value="gb">United Kingdom</SelectItem>
                  <SelectItem value="de">Germany</SelectItem>
                  <SelectItem value="fr">France</SelectItem>
                  <SelectItem value="jp">Japan</SelectItem>
                  <SelectItem value="au">Australia</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="flex items-end">
              <Button className="w-full" size="sm">
                <RefreshCw className="w-4 h-4 mr-2" />
                Apply Filters
              </Button>
            </div>
          </div>

          {/* Active Filters Display */}
          <div className="mt-4 pt-4 border-t border-gray-200">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <span className="text-sm font-medium text-gray-700">Active Filters:</span>
                <div className="flex flex-wrap gap-1">
                  {Object.entries(filters).map(([key, value]) => (
                    value !== 'all' && value !== undefined && (
                      <Badge key={key} variant="outline" className="text-xs">
                        {key.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase())}: {
                          value === 'north-america' ? 'North America' :
                          value === 'latin-america' ? 'Latin America' :
                          value === 'credit-card' ? 'Credit Card' :
                          value === 'debit-card' ? 'Debit Card' :
                          value === 'digital-wallet' ? 'Digital Wallet' :
                          value === 'bank-transfer' ? 'Bank Transfer' :
                          value === 'high-risk' ? 'High Risk' :
                          value === 'medium-risk' ? 'Medium Risk' :
                          value === 'low-risk' ? 'Low Risk' :
                          value.charAt(0).toUpperCase() + value.slice(1)
                        }
                      </Badge>
                    )
                  ))}
                  {Object.values(filters).every(v => v === 'all' || v === undefined) && (
                    <span className="text-xs text-gray-500 italic">No filters applied</span>
                  )}
                </div>
              </div>
              <Button 
                variant="ghost" 
                size="sm" 
                onClick={() => setFilters({
                  timeRange: 'last24h',
                  merchantName: 'all',
                  mid: 'all',
                  region: 'all',
                  country: 'all',
                  currency: 'all',
                  cardBrand: 'all',
                  paymentMethod: 'all',
                  txnType: 'all',
                  mccCode: 'all',
                  dmProfile: 'all',
                  modelScoreRange: 'all',
                  customDateFrom: undefined,
                  customDateTo: undefined
                })}
                className="text-xs"
              >
                Clear All
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
      )}



      {/* Tab Navigation */}
      <div className="bg-white rounded-lg shadow-sm border">
        <div className="flex justify-between items-center border-b">
          <div className="flex">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center px-6 py-4 text-sm font-medium transition-colors ${
                    activeTab === tab.id
                      ? 'border-b-2 border-blue-500 text-blue-600 bg-blue-50'
                      : 'text-gray-500 hover:text-gray-700 hover:bg-gray-50'
                  }`}
                >
                  <Icon className="w-4 h-4 mr-2" />
                  {tab.label}
                </button>
              );
            })}
          </div>
          
          {/* Filter Toggle Button */}
          <div className="px-4 py-2">
            <Button
              onClick={() => setShowRightPanel(!showRightPanel)}
              variant="outline"
              size="sm"
              className={`transition-all duration-200 ${
                showRightPanel 
                  ? 'bg-blue-50 border-blue-300 text-blue-700 hover:bg-blue-100' 
                  : 'bg-white border-gray-300 text-gray-600 hover:bg-gray-50'
              }`}
            >
              <Filter className="h-4 w-4 mr-2" />
              Filters
              {Object.values(filters).some(value => value && value !== 'last24h' && value !== 'all') && (
                <Badge variant="secondary" className="ml-2 bg-blue-100 text-blue-700 border-blue-200">
                  {Object.values(filters).filter(value => value && value !== 'last24h' && value !== 'all').length}
                </Badge>
              )}
              {showRightPanel ? (
                <ChevronRight className="h-3 w-3 ml-1 rotate-180 transition-transform" />
              ) : (
                <ChevronRight className="h-3 w-3 ml-1 transition-transform" />
              )}
            </Button>
          </div>
        </div>
      </div>

      {/* Tab Content */}
      {activeTab === 'overview' && (
        <DndContext 
          sensors={sensors}
          collisionDetection={closestCenter}
          onDragEnd={handleDragEnd}
        >
          <SortableContext items={[
            'fraud-prevention', 'decision-analysis', 'financial-impact', 
            'issuer-performance', 'risk-analysis', 'distribution-overview',
            'transaction-volume', 'acceptance-rates'
          ]} strategy={verticalListSortingStrategy}>
            <div className="space-y-6">
              <div className="text-sm text-gray-600 mb-4">
                Drag cards to reposition in any grid area • Real-time KPI analytics with AI insights
              </div>
              
              {/* Dashboard Cards Grid - Table-like positioning */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 min-h-[800px]">
                {/* Large Cards - 2 columns each */}
                <div className="md:col-span-2 lg:col-span-2">
                  <SortablePanel key="fraud-prevention" id="fraud-prevention">
                    <Card className="h-[400px] hover:shadow-lg transition-shadow duration-200 border-2 border-dashed border-transparent hover:border-blue-200">
                      <CardHeader className="pb-3">
                        <div className="flex items-center justify-between">
                          <CardTitle className="text-xl font-semibold text-gray-900">
                            Fraud Prevention
                          </CardTitle>
                          <div className="flex items-center space-x-2">
                            <AIInfoButton cardId="fraud-prevention" />
                            <div className="cursor-grab active:cursor-grabbing">
                              <GripVertical className="h-4 w-4 text-gray-400" />
                            </div>
                          </div>
                        </div>
                      </CardHeader>
                      <CardContent className="pt-0 h-full overflow-y-auto">
                        <FraudPreventionCard />
                      </CardContent>
                    </Card>
                  </SortablePanel>
                </div>

                <div className="md:col-span-2 lg:col-span-2">
                  <SortablePanel key="decision-analysis" id="decision-analysis">
                    <Card className="h-[400px] hover:shadow-lg transition-shadow duration-200 border-2 border-dashed border-transparent hover:border-blue-200">
                      <CardHeader className="pb-3">
                        <div className="flex items-center justify-between">
                          <CardTitle className="text-xl font-semibold text-gray-900">
                            Decision Analysis
                          </CardTitle>
                          <div className="flex items-center space-x-2">
                            <AIInfoButton cardId="decision-analysis" />
                            <div className="cursor-grab active:cursor-grabbing">
                              <GripVertical className="h-4 w-4 text-gray-400" />
                            </div>
                          </div>
                        </div>
                      </CardHeader>
                      <CardContent className="pt-0 h-full overflow-y-auto">
                        <DecisionAnalysisCard />
                      </CardContent>
                    </Card>
                  </SortablePanel>
                </div>

                {/* Medium Cards - 1 column each */}
                <div className="col-span-1">
                  <SortablePanel key="financial-impact" id="financial-impact">
                    <Card className="h-[320px] hover:shadow-lg transition-shadow duration-200 border-2 border-dashed border-transparent hover:border-blue-200">
                      <CardHeader className="pb-3">
                        <div className="flex items-center justify-between">
                          <CardTitle className="text-lg font-semibold text-gray-900">
                            Financial Impact
                          </CardTitle>
                          <div className="flex items-center space-x-2">
                            <AIInfoButton cardId="financial-impact" />
                            <div className="cursor-grab active:cursor-grabbing">
                              <GripVertical className="h-4 w-4 text-gray-400" />
                            </div>
                          </div>
                        </div>
                      </CardHeader>
                      <CardContent className="pt-0 h-full overflow-y-auto">
                        <FinancialImpactCard />
                      </CardContent>
                    </Card>
                  </SortablePanel>
                </div>

                <div className="col-span-1">
                  <SortablePanel key="issuer-performance" id="issuer-performance">
                    <Card className="h-[320px] hover:shadow-lg transition-shadow duration-200 border-2 border-dashed border-transparent hover:border-blue-200">
                      <CardHeader className="pb-3">
                        <div className="flex items-center justify-between">
                          <CardTitle className="text-lg font-semibold text-gray-900">
                            Issuer Performance & Risk Analysis
                          </CardTitle>
                          <div className="flex items-center space-x-2">
                            <AIInfoButton cardId="issuer-performance" />
                            <div className="cursor-grab active:cursor-grabbing">
                              <GripVertical className="h-4 w-4 text-gray-400" />
                            </div>
                          </div>
                        </div>
                      </CardHeader>
                      <CardContent className="pt-0 h-full overflow-y-auto">
                        <IssuerPerformanceCard />
                      </CardContent>
                    </Card>
                  </SortablePanel>
                </div>

                <div className="col-span-1">
                  <SortablePanel key="risk-analysis" id="risk-analysis">
                    <Card className="h-[320px] hover:shadow-lg transition-shadow duration-200 border-2 border-dashed border-transparent hover:border-blue-200">
                      <CardHeader className="pb-3">
                        <div className="flex items-center justify-between">
                          <CardTitle className="text-lg font-semibold text-gray-900">
                            Risk Analysis
                          </CardTitle>
                          <div className="flex items-center space-x-2">
                            <AIInfoButton cardId="risk-analysis" />
                            <div className="cursor-grab active:cursor-grabbing">
                              <GripVertical className="h-4 w-4 text-gray-400" />
                            </div>
                          </div>
                        </div>
                      </CardHeader>
                      <CardContent className="pt-0 h-full overflow-y-auto">
                        <RiskAnalysisCard />
                      </CardContent>
                    </Card>
                  </SortablePanel>
                </div>

                <div className="col-span-1">
                  <SortablePanel key="distribution-overview" id="distribution-overview">
                    <Card className="h-[320px] hover:shadow-lg transition-shadow duration-200 border-2 border-dashed border-transparent hover:border-blue-200">
                      <CardHeader className="pb-3">
                        <div className="flex items-center justify-between">
                          <CardTitle className="text-lg font-semibold text-gray-900">
                            Distribution Overview
                          </CardTitle>
                          <div className="flex items-center space-x-2">
                            <AIInfoButton cardId="distribution-overview" />
                            <div className="cursor-grab active:cursor-grabbing">
                              <GripVertical className="h-4 w-4 text-gray-400" />
                            </div>
                          </div>
                        </div>
                      </CardHeader>
                      <CardContent className="pt-0 h-full overflow-y-auto">
                        <DistributionOverviewCard />
                      </CardContent>
                    </Card>
                  </SortablePanel>
                </div>

                {/* Standard Cards */}
                <div className="col-span-1">
                  <SortablePanel key="transaction-volume" id="transaction-volume">
                    <Card className="h-[280px] hover:shadow-lg transition-shadow duration-200 border-2 border-dashed border-transparent hover:border-blue-200">
                      <CardHeader className="pb-3">
                        <div className="flex items-center justify-between">
                          <CardTitle className="text-lg font-semibold text-gray-900">
                            Transaction Volume
                          </CardTitle>
                          <div className="flex items-center space-x-2">
                            <AIInfoButton cardId="transaction-volume" />
                            <div className="cursor-grab active:cursor-grabbing">
                              <GripVertical className="h-4 w-4 text-gray-400" />
                            </div>
                          </div>
                        </div>
                      </CardHeader>
                      <CardContent className="pt-0 h-full overflow-y-auto">
                        <TransactionVolumeCard />
                      </CardContent>
                    </Card>
                  </SortablePanel>
                </div>

                <div className="col-span-1">
                  <SortablePanel key="acceptance-rates" id="acceptance-rates">
                    <Card className="h-[280px] hover:shadow-lg transition-shadow duration-200 border-2 border-dashed border-transparent hover:border-blue-200">
                      <CardHeader className="pb-3">
                        <div className="flex items-center justify-between">
                          <CardTitle className="text-lg font-semibold text-gray-900">
                            Acceptance Rates
                          </CardTitle>
                          <div className="flex items-center space-x-2">
                            <AIInfoButton cardId="acceptance-rates" />
                            <div className="cursor-grab active:cursor-grabbing">
                              <GripVertical className="h-4 w-4 text-gray-400" />
                            </div>
                          </div>
                        </div>
                      </CardHeader>
                      <CardContent className="pt-0 h-full overflow-y-auto">
                        <AcceptanceRatesCard />
                      </CardContent>
                    </Card>
                  </SortablePanel>
                </div>
              </div>
              
              {/* AI Insights Section - Collapsible */}
              <Card className="bg-gradient-to-r from-blue-50 to-indigo-50 border-blue-200">
                <CardHeader className={showInsights ? "pb-4" : "pb-2"}>
                  <CardTitle className="flex items-center justify-between text-lg text-blue-900">
                    <div className="flex items-center">
                      <Brain className="w-5 h-5 mr-3 text-blue-600" />
                      AI Insights
                      <Badge variant="outline" className="ml-3 text-xs bg-blue-100 text-blue-700 border-blue-300">
                        Live Analysis
                      </Badge>
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setShowInsights(!showInsights)}
                      className="text-blue-600 hover:text-blue-800"
                    >
                      {showInsights ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                    </Button>
                  </CardTitle>
                </CardHeader>
                {showInsights && (
                  <CardContent>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                      {(() => {
                        // Generate AI insights based on current filters
                        const getFilteredInsights = () => {
                          const insights = [];
                          
                          // Risk Level specific insights
                          if (drilldownFilters.riskLevel === 'high') {
                            insights.push({
                              title: "High Risk Transaction Pattern",
                              description: "87% of high-risk transactions show velocity anomalies. Consider implementing stricter velocity limits.",
                              impact: "Critical",
                              color: "border-red-300 bg-red-50",
                              icon: <AlertTriangle className="w-4 h-4 text-red-600" />
                            });
                          } else if (drilldownFilters.riskLevel === 'medium') {
                            insights.push({
                              title: "Manual Review Optimization",
                              description: "68% of medium-risk transactions could be auto-approved with enhanced device fingerprinting.",
                              impact: "High",
                              color: "border-yellow-300 bg-yellow-50",
                              icon: <Target className="w-4 h-4 text-yellow-600" />
                            });
                          } else if (drilldownFilters.riskLevel === 'low') {
                            insights.push({
                              title: "Auto-Approval Opportunity",
                              description: "Low-risk transactions show 99.2% legitimate rate. Consider increasing auto-approval thresholds.",
                              impact: "Medium",
                              color: "border-green-300 bg-green-50",
                              icon: <TrendingUp className="w-4 h-4 text-green-600" />
                            });
                          }

                          // Default insights when no specific filters
                          if (insights.length === 0) {
                            insights.push(
                              {
                                title: "Peak Transaction Volume",
                                description: "Current hour shows 23% above average transaction volume. Scaling recommended for next 2 hours.",
                                impact: "Medium",
                                color: "border-blue-300 bg-blue-50",
                                icon: <TrendingUp className="w-4 h-4 text-blue-600" />
                              },
                              {
                                title: "Fraud Pattern Detection",
                                description: "ML models identified new fraud pattern: card testing attacks increased 45% in last 6 hours.",
                                impact: "Critical",
                                color: "border-red-300 bg-red-50",
                                icon: <AlertTriangle className="w-4 h-4 text-red-600" />
                              },
                              {
                                title: "Approval Rate Optimization",
                                description: "Current 96.8% approval rate. Potential $2.4M additional revenue with 0.5% improvement.",
                                impact: "High",
                                color: "border-green-300 bg-green-50",
                                icon: <Target className="w-4 h-4 text-green-600" />
                              }
                            );
                          }

                          // Ensure we always have 3 insights
                          while (insights.length < 3) {
                            insights.push({
                              title: "System Performance",
                              description: "All fraud detection systems operating at optimal performance. Average response time: 47ms.",
                              impact: "Low",
                              color: "border-gray-300 bg-gray-50",
                              icon: <CheckCircle className="w-4 h-4 text-gray-600" />
                            });
                          }

                          return insights.slice(0, 3);
                        };

                        return getFilteredInsights().map((insight, index) => (
                          <div key={index} className={`p-4 rounded-lg border-2 ${insight.color} transition-all hover:shadow-md`}>
                            <div className="flex items-start space-x-3">
                              <div className="flex-shrink-0 mt-1">
                                {insight.icon}
                              </div>
                              <div className="flex-1 min-w-0">
                                <div className="flex items-center justify-between mb-2">
                                  <h4 className="text-sm font-semibold text-gray-900 truncate">
                                    {insight.title}
                                  </h4>
                                  <Badge 
                                    variant="outline" 
                                    className={`text-xs ml-2 ${
                                      insight.impact === 'Critical' ? 'border-red-400 text-red-700' :
                                      insight.impact === 'High' ? 'border-orange-400 text-orange-700' :
                                      insight.impact === 'Medium' ? 'border-yellow-400 text-yellow-700' :
                                      'border-gray-400 text-gray-700'
                                    }`}
                                  >
                                    {insight.impact}
                                  </Badge>
                                </div>
                                <p className="text-xs text-gray-700 leading-relaxed">
                                  {insight.description}
                                </p>
                              </div>
                            </div>
                          </div>
                        ));
                      })()}
                    </div>
                  </CardContent>
                )}
              </Card>
              {panelOrder.map((panelId) => (
                <SortablePanel key={panelId} id={panelId}>
                  <div className="bg-white rounded-lg p-6 shadow-sm border">
                  {panelId === 'transaction-analytics' && (
                    <div className="space-y-6">
                      <div className="flex items-center justify-between">
                        <div>
                          <h2 className="text-2xl font-bold text-gray-900">Transaction Analytics</h2>
                          <p className="text-sm text-gray-600 mt-1">Monitor transaction volume, acceptance rates, and decision trends</p>
                        </div>
                        <div className="flex items-center space-x-2">
                          <span className="text-sm text-gray-600 mr-2">View by:</span>
                          <Button
                            variant={activeMetric === 'count' ? 'default' : 'outline'}
                            size="sm"
                            onClick={() => setActiveMetric('count')}
                            className="min-w-[70px]"
                          >
                            Count
                          </Button>
                          <Button
                            variant={activeMetric === 'amount' ? 'default' : 'outline'}
                            size="sm"
                            onClick={() => setActiveMetric('amount')}
                            className="min-w-[70px]"
                          >
                            Amount
                          </Button>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                        <Card className="hover:shadow-lg transition-shadow duration-300">
                          <CardHeader>
                            <CardTitle className="flex items-center justify-between">
                              <div className="flex items-center">
                                <div className="w-3 h-3 bg-blue-500 rounded-full mr-2"></div>
                                Transaction Volume Over Time
                              </div>
                              <div className="text-right">
                                <div className="text-2xl font-bold text-blue-600">
                                  {activeMetric === 'amount' ? 
                                    formatCurrency(filteredKPIData.transactions.total.amount) :
                                    formatNumber(filteredKPIData.transactions.total.count)
                                  }
                                </div>
                                <div className="text-xs text-green-600">+12.5% vs last period</div>
                              </div>
                            </CardTitle>
                          </CardHeader>
                          <CardContent>
                            <ResponsiveContainer width="100%" height={300}>
                              <ComposedChart data={filteredKPIData.trends.data.map((item, index) => ({
                                ...item,
                                changePercent: index > 0 ? 
                                  ((activeMetric === 'amount' ? item.transactionsAmount : item.transactions) - 
                                   (activeMetric === 'amount' ? filteredKPIData.trends.data[index - 1].transactionsAmount : filteredKPIData.trends.data[index - 1].transactions)) / 
                                  (activeMetric === 'amount' ? filteredKPIData.trends.data[index - 1].transactionsAmount : filteredKPIData.trends.data[index - 1].transactions) * 100 : 0
                              }))}>
                                <CartesianGrid strokeDasharray="3 3" />
                                <XAxis dataKey="time" tick={{ fontSize: 12 }} />
                                <YAxis 
                                  yAxisId="left"
                                  tickFormatter={(value) => activeMetric === 'amount' ? 
                                    `$${(value / 1000000).toFixed(0)}M` : 
                                    `${(value / 1000).toFixed(0)}K`
                                  }
                                  width={80}
                                  tick={{ fontSize: 12 }}
                                  axisLine={{ stroke: '#e5e7eb' }}
                                  tickLine={{ stroke: '#e5e7eb' }}
                                />
                                <YAxis 
                                  yAxisId="right"
                                  orientation="right"
                                  tickFormatter={(value) => `${value.toFixed(1)}%`}
                                  width={60}
                                  tick={{ fontSize: 12 }}
                                  axisLine={{ stroke: '#f59e0b' }}
                                  tickLine={{ stroke: '#f59e0b' }}
                                />
                                <Tooltip 
                                  formatter={(value, name) => {
                                    if (name === 'Change %') return [`${Number(value).toFixed(1)}%`, name];
                                    return [activeMetric === 'amount' ? formatCurrency(Number(value)) : formatNumber(Number(value)), name];
                                  }}
                                />
                                <Legend />
                                <Area 
                                  yAxisId="left"
                                  type="monotone" 
                                  dataKey={activeMetric === 'amount' ? 'transactionsAmount' : 'transactions'}
                                  stroke="#3b82f6" 
                                  fill="#3b82f6" 
                                  fillOpacity={0.3} 
                                  name={activeMetric === 'amount' ? 'Transaction Volume ($)' : 'Transaction Count'}
                                />
                                <Line 
                                  yAxisId="right"
                                  type="monotone" 
                                  dataKey="changePercent"
                                  stroke="#f59e0b" 
                                  strokeWidth={3}
                                  strokeDasharray="5 5"
                                  name="Change %"
                                  dot={{ fill: '#f59e0b', strokeWidth: 2, r: 4 }}
                                />
                              </ComposedChart>
                            </ResponsiveContainer>
                          </CardContent>
                        </Card>

                        <Card className="hover:shadow-lg transition-shadow duration-300">
                          <CardHeader>
                            <CardTitle className="flex items-center justify-between">
                              <div className="flex items-center">
                                <div className="w-3 h-3 bg-gradient-to-r from-green-500 to-red-500 rounded-full mr-2"></div>
                                <span>Acceptance vs Decline Trends</span>
                              </div>
                              <div className="text-right">
                                <Badge variant="outline" className="text-xs mb-1">
                                  {activeMetric === 'amount' ? 'Amount View' : 'Count View'}
                                </Badge>
                                <div className="text-xs text-gray-600">
                                  Accept Rate: {filteredKPIData.transactions.accepted.rate}%
                                </div>
                              </div>
                            </CardTitle>
                          </CardHeader>
                          <CardContent>
                            <ResponsiveContainer width="100%" height={300}>
                              <ComposedChart data={filteredKPIData.trends.data}>
                                <CartesianGrid strokeDasharray="3 3" />
                                <XAxis dataKey="time" tick={{ fontSize: 12 }} />
                                <YAxis 
                                  tickFormatter={(value) => activeMetric === 'amount' ? 
                                    `$${(value / 1000000).toFixed(0)}M` : 
                                    `${(value / 1000).toFixed(0)}K`
                                  }
                                  width={80}
                                  tick={{ fontSize: 12 }}
                                  axisLine={{ stroke: '#e5e7eb' }}
                                  tickLine={{ stroke: '#e5e7eb' }}
                                />
                                <Tooltip formatter={(value) => activeMetric === 'amount' ? formatCurrency(Number(value)) : formatNumber(Number(value))} />
                                <Area 
                                  type="monotone" 
                                  dataKey={activeMetric === 'amount' ? 'acceptedAmount' : 'accepted'}
                                  stackId="1"
                                  stroke="#10b981" 
                                  fill="#10b981" 
                                  fillOpacity={0.8}
                                  name={activeMetric === 'amount' ? 'Accepted ($)' : 'Accepted'}
                                />
                                <Area 
                                  type="monotone" 
                                  dataKey={activeMetric === 'amount' ? 'declinedAmount' : 'declined'}
                                  stackId="1"
                                  stroke="#ef4444" 
                                  fill="#ef4444" 
                                  fillOpacity={0.8}
                                  name={activeMetric === 'amount' ? 'Declined ($)' : 'Declined'}
                                />
                              </ComposedChart>
                            </ResponsiveContainer>
                          </CardContent>
                        </Card>
                      </div>
                    </div>
                  )}
                  
                  {panelId === 'fraud-prevention' && (
                    <div className="space-y-4">
                      <div>
                        <h2 className="text-xl font-bold text-gray-900">Fraud Prevention</h2>
                        <p className="text-sm text-gray-600">Track declined transactions and fraud prevention effectiveness</p>
                      </div>
                      <div className="grid grid-cols-1 lg:grid-cols-10 gap-4">
                        <Card className="lg:col-span-3">
                          <CardHeader className="pb-3">
                            <CardTitle className="text-sm">Prevention Metrics</CardTitle>
                          </CardHeader>
                          <CardContent className="space-y-3 pt-0">
                            <div className="text-center p-3 bg-red-50 rounded-lg">
                              <div className="text-lg font-bold text-red-600">{formatNumber(filteredKPIData.transactions.declined.count)}</div>
                              <div className="text-xs text-gray-600">Transactions Declined</div>
                              <div className="text-xs text-green-600">-5.2%</div>
                            </div>
                            <div className="text-center p-3 bg-orange-50 rounded-lg">
                              <div className="text-lg font-bold text-orange-600">{formatCurrency(filteredKPIData.transactions.declined.amount)}</div>
                              <div className="text-xs text-gray-600">Amount Saved</div>
                              <div className="text-xs text-green-600">-3.8%</div>
                            </div>
                            <div className="text-center p-3 bg-purple-50 rounded-lg">
                              <div className="text-lg font-bold text-purple-600">{filteredKPIData.transactions.declined.rate}%</div>
                              <div className="text-xs text-gray-600">Decline Rate</div>
                              <div className="text-xs text-green-600">-1.2%</div>
                            </div>
                          </CardContent>
                        </Card>

                        <Card className="lg:col-span-7">
                          <CardHeader className="pb-3">
                            <CardTitle className="text-sm flex items-center justify-between">
                              <div className="flex items-center">
                                <div className="w-2 h-2 bg-red-500 rounded-full mr-2"></div>
                                Fraud Prevention Trends
                              </div>
                              <div className="text-right">
                                <div className="text-sm font-bold text-red-600">
                                  {((filteredKPIData.transactions.declined.amount / filteredKPIData.transactions.total.amount) * 100).toFixed(2)}%
                                </div>
                                <div className="text-xs text-gray-600">Fraud Prevention Rate</div>
                              </div>
                            </CardTitle>
                          </CardHeader>
                          <CardContent className="pt-0">
                            <ResponsiveContainer width="100%" height={220}>
                              <ComposedChart data={filteredKPIData.trends.data}>
                                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                                <XAxis 
                                  dataKey="time" 
                                  tick={{ fontSize: 11 }}
                                  tickLine={{ stroke: '#e0e0e0' }}
                                />
                                <YAxis 
                                  yAxisId="left"
                                  tickFormatter={(value) => `${(value / 1000).toFixed(0)}K`}
                                  width={50}
                                  tick={{ fontSize: 11 }}
                                  axisLine={{ stroke: '#e5e7eb' }}
                                  tickLine={{ stroke: '#e5e7eb' }}
                                />
                                <YAxis 
                                  yAxisId="right"
                                  orientation="right"
                                  tickFormatter={(value) => `$${(value / 1000000).toFixed(0)}M`}
                                  width={50}
                                  tick={{ fontSize: 11 }}
                                  axisLine={{ stroke: '#f59e0b' }}
                                  tickLine={{ stroke: '#f59e0b' }}
                                />
                                <Tooltip 
                                  formatter={(value, name) => [
                                    String(name).includes('Amount') ? formatCurrency(Number(value)) : formatNumber(Number(value)), 
                                    name
                                  ]}
                                  contentStyle={{ 
                                    backgroundColor: '#fff', 
                                    border: '1px solid #e5e7eb',
                                    borderRadius: '6px',
                                    fontSize: '12px'
                                  }}
                                />
                                <Legend />
                                <Line 
                                  yAxisId="left"
                                  type="monotone" 
                                  dataKey="declined" 
                                  stroke="#ef4444" 
                                  strokeWidth={3}
                                  name="Declined Count"
                                  dot={{ fill: '#ef4444', strokeWidth: 2, r: 3 }}
                                />
                                <Area 
                                  yAxisId="right"
                                  type="monotone" 
                                  dataKey="declinedAmount"
                                  stroke="#f59e0b" 
                                  fill="#f59e0b" 
                                  fillOpacity={0.3}
                                  name="Amount Saved"
                                />
                              </ComposedChart>
                            </ResponsiveContainer>
                          </CardContent>
                        </Card>
                      </div>
                    </div>
                  )}
                  
                  {panelId === 'decision-analysis' && (
                    <div className="space-y-6">
                      <div>
                        <h2 className="text-2xl font-bold text-gray-900">Decision Analysis</h2>
                        <p className="text-sm text-gray-600 mt-1">Analyze accept/decline/review decisions and their relative proportions</p>
                      </div>
                      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                        <Card className="hover:shadow-lg transition-shadow duration-300">
                          <CardHeader>
                            <CardTitle className="flex items-center">
                              <div className="w-3 h-3 bg-blue-500 rounded-full mr-2"></div>
                              Decision Distribution
                            </CardTitle>
                          </CardHeader>
                          <CardContent>
                            <div className="space-y-6">
                              <div className="grid grid-cols-3 gap-4">
                                <div 
                                  className="text-center p-4 bg-green-50 rounded-lg border-l-4 border-green-500 cursor-pointer hover:bg-green-100 transition-colors"
                                  onClick={() => handleDrillDown('riskLevel', 'low')}
                                >
                                  <div className="text-2xl font-bold text-green-600">
                                    {formatNumber(filteredKPIData.transactions.accepted.count)}
                                  </div>
                                  <div className="text-sm text-gray-600">Accepted</div>
                                  <div className="text-xs text-green-600 mt-1">
                                    {filteredKPIData.transactions.accepted.rate}%
                                  </div>
                                  <div className="text-xs text-green-500 mt-1">Click to drill down</div>
                                </div>
                                <div 
                                  className="text-center p-4 bg-red-50 rounded-lg border-l-4 border-red-500 cursor-pointer hover:bg-red-100 transition-colors"
                                  onClick={() => handleDrillDown('riskLevel', 'high')}
                                >
                                  <div className="text-2xl font-bold text-red-600">
                                    {formatNumber(filteredKPIData.transactions.declined.count)}
                                  </div>
                                  <div className="text-sm text-gray-600">Declined</div>
                                  <div className="text-xs text-red-600 mt-1">
                                    {filteredKPIData.transactions.declined.rate}%
                                  </div>
                                  <div className="text-xs text-red-500 mt-1">Click to drill down</div>
                                </div>
                                <div 
                                  className="text-center p-4 bg-yellow-50 rounded-lg border-l-4 border-yellow-500 cursor-pointer hover:bg-yellow-100 transition-colors"
                                  onClick={() => handleDrillDown('riskLevel', 'medium')}
                                >
                                  <div className="text-2xl font-bold text-yellow-600">
                                    {formatNumber(filteredKPIData.transactions.manualReview.count)}
                                  </div>
                                  <div className="text-sm text-gray-600">Manual Review</div>
                                  <div className="text-xs text-yellow-600 mt-1">
                                    {filteredKPIData.transactions.manualReview.rate}%
                                  </div>
                                  <div className="text-xs text-yellow-500 mt-1">Click to drill down</div>
                                </div>
                              </div>

                              <div className="space-y-4">
                                {[
                                  { 
                                    name: 'Accepted', 
                                    value: filteredKPIData.transactions.accepted.count, 
                                    color: 'bg-green-500',
                                    bgColor: 'bg-green-100'
                                  },
                                  { 
                                    name: 'Declined', 
                                    value: filteredKPIData.transactions.declined.count, 
                                    color: 'bg-red-500',
                                    bgColor: 'bg-red-100'
                                  },
                                  { 
                                    name: 'Manual Review', 
                                    value: filteredKPIData.transactions.manualReview.count, 
                                    color: 'bg-yellow-500',
                                    bgColor: 'bg-yellow-100'
                                  }
                                ].map((item, index) => {
                                  const total = filteredKPIData.transactions.accepted.count + 
                                                filteredKPIData.transactions.declined.count + 
                                                filteredKPIData.transactions.manualReview.count;
                                  const percentage = (item.value / total) * 100;
                                  
                                  return (
                                    <div key={index} className="flex items-center space-x-4">
                                      <div className="w-20 text-sm font-medium text-gray-700">{item.name}</div>
                                      <div className={`flex-1 h-8 ${item.bgColor} rounded-lg relative overflow-hidden`}>
                                        <div 
                                          className={`h-full ${item.color} rounded-lg transition-all duration-500 ease-out flex items-center justify-end pr-3`}
                                          style={{ width: `${percentage}%` }}
                                        >
                                          <span className="text-white text-xs font-semibold">
                                            {formatNumber(item.value)}
                                          </span>
                                        </div>
                                      </div>
                                      <div className="w-16 text-right text-sm font-semibold text-gray-900">
                                        {percentage.toFixed(1)}%
                                      </div>
                                    </div>
                                  );
                                })}
                              </div>
                            </div>
                          </CardContent>
                        </Card>

                        <Card className="hover:shadow-lg transition-shadow duration-300">
                          <CardHeader>
                            <CardTitle className="flex items-center">
                              <div className="w-3 h-3 bg-green-500 rounded-full mr-2"></div>
                              Decision Trends Over Time
                            </CardTitle>
                          </CardHeader>
                          <CardContent>
                            <ResponsiveContainer width="100%" height={300}>
                              <AreaChart data={filteredKPIData.trends.data}>
                                <CartesianGrid strokeDasharray="3 3" />
                                <XAxis dataKey="time" tick={{ fontSize: 12 }} />
                                <YAxis 
                                  tickFormatter={(value) => `${(value / 1000).toFixed(0)}K`}
                                  width={60}
                                  tick={{ fontSize: 12 }}
                                  axisLine={{ stroke: '#e5e7eb' }}
                                  tickLine={{ stroke: '#e5e7eb' }}
                                />
                                <Tooltip />
                                <Area 
                                  type="monotone" 
                                  dataKey="accepted" 
                                  stackId="1"
                                  stroke="#10b981" 
                                  fill="#10b981" 
                                  fillOpacity={0.8}
                                  name="Accepted"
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
                          </CardContent>
                        </Card>
                      </div>
                    </div>
                  )}
                  
                  {panelId === 'financial-impact' && (
                    <div className="space-y-4">
                      <div>
                        <h2 className="text-xl font-bold text-gray-900">Financial Impact, Issuer Performance & Risk Analysis</h2>
                        <p className="text-sm text-gray-600">Track financial performance, issuer metrics, chargebacks, and risk analysis</p>
                      </div>
                      
                      <div className="grid grid-cols-1 lg:grid-cols-5 gap-4">
                        <Card className="lg:col-span-3">
                          <CardHeader className="pb-3">
                            <CardTitle className="flex items-center justify-between text-base">
                              <div className="flex items-center">
                                <div className="w-2 h-2 bg-green-500 rounded-full mr-2"></div>
                                Financial Impact & Issuer Trends
                              </div>
                              <div className="text-right">
                                <div className="text-lg font-bold text-green-600">
                                  {formatCurrency(filteredKPIData.transactions.total.amount)}
                                </div>
                                <div className="text-xs text-green-600">Total Volume</div>
                              </div>
                            </CardTitle>
                          </CardHeader>
                          <CardContent className="pt-0">
                            <ResponsiveContainer width="100%" height={280}>
                              <ComposedChart data={filteredKPIData.trends.data}>
                                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                                <XAxis 
                                  dataKey="time" 
                                  tick={{ fontSize: 11 }}
                                  tickLine={{ stroke: '#e0e0e0' }}
                                />
                                <YAxis 
                                  yAxisId="left"
                                  tickFormatter={(value) => `$${(value / 1000).toFixed(0)}K`}
                                  tick={{ fontSize: 11 }}
                                  tickLine={{ stroke: '#e0e0e0' }}
                                  width={60}
                                />
                                <YAxis 
                                  yAxisId="right" 
                                  orientation="right"
                                  tickFormatter={(value) => `${(value / 1000).toFixed(0)}K`}
                                  width={50}
                                  tick={{ fontSize: 11 }}
                                  axisLine={{ stroke: '#e5e7eb' }}
                                  tickLine={{ stroke: '#e5e7eb' }}
                                />
                                <Tooltip 
                                  formatter={(value, name) => [
                                    String(name).includes('Amount') ? formatCurrency(Number(value)) : formatNumber(Number(value)), 
                                    name
                                  ]}
                                  labelStyle={{ color: '#374151' }}
                                  contentStyle={{ 
                                    backgroundColor: '#fff', 
                                    border: '1px solid #e5e7eb',
                                    borderRadius: '6px',
                                    fontSize: '12px'
                                  }}
                                />
                                <Legend />
                                <Area 
                                  yAxisId="left"
                                  type="monotone" 
                                  dataKey="acceptedAmount"
                                  stackId="1"
                                  stroke="#10b981" 
                                  fill="#10b981" 
                                  fillOpacity={0.7}
                                  name="Revenue Protected"
                                />
                                <Area 
                                  yAxisId="left"
                                  type="monotone" 
                                  dataKey="declinedAmount"
                                  stackId="1"
                                  stroke="#f59e0b" 
                                  fill="#f59e0b" 
                                  fillOpacity={0.6}
                                  name="Fraud Prevented"
                                />
                                <Line 
                                  yAxisId="right"
                                  type="monotone" 
                                  dataKey="accepted" 
                                  stroke="#10b981" 
                                  strokeWidth={2}
                                  strokeDasharray="2 2"
                                  name="Approved Count"
                                />
                                <Line 
                                  yAxisId="right"
                                  type="monotone" 
                                  dataKey="declined" 
                                  stroke="#ef4444" 
                                  strokeWidth={2}
                                  strokeDasharray="2 2"
                                  name="Declined Count"
                                />
                              </ComposedChart>
                            </ResponsiveContainer>
                          </CardContent>
                        </Card>

                        <Card>
                          <CardHeader className="pb-3">
                            <CardTitle className="text-sm">Issuer Metrics</CardTitle>
                          </CardHeader>
                          <CardContent className="space-y-3 pt-0">
                            <div className="text-center p-3 bg-green-50 rounded-lg">
                              <div className="text-lg font-bold text-green-600">{filteredKPIData.issuer.approved.rate}%</div>
                              <div className="text-xs text-gray-600">Approval Rate</div>
                              <div className="text-xs text-gray-500">{formatNumber(filteredKPIData.issuer.approved.count)}</div>
                            </div>
                            <div className="text-center p-3 bg-red-50 rounded-lg">
                              <div className="text-lg font-bold text-red-600">{filteredKPIData.issuer.declined.rate}%</div>
                              <div className="text-xs text-gray-600">Decline Rate</div>
                              <div className="text-xs text-gray-500">{formatNumber(filteredKPIData.issuer.declined.count)}</div>
                            </div>
                            <div className="text-center p-3 bg-blue-50 rounded-lg">
                              <div className="text-lg font-bold text-blue-600">{Math.round((filteredKPIData.issuer.approved.rate / (filteredKPIData.issuer.approved.rate + filteredKPIData.issuer.declined.rate)) * 100)}%</div>
                              <div className="text-xs text-gray-600">Success Rate</div>
                              <div className="text-xs text-green-600">+2.1%</div>
                            </div>
                          </CardContent>
                        </Card>

                        <Card>
                          <CardHeader className="pb-3">
                            <CardTitle className="text-sm">Risk Metrics</CardTitle>
                          </CardHeader>
                          <CardContent className="space-y-3 pt-0">
                            <div className="text-center p-3 bg-red-50 rounded-lg">
                              <div className="text-lg font-bold text-red-600">{formatNumber(filteredKPIData.transactions.chargebacks.count)}</div>
                              <div className="text-xs text-gray-600">Chargebacks</div>
                              <div className="text-xs text-green-600">-12.3%</div>
                            </div>
                            <div className="text-center p-3 bg-orange-50 rounded-lg">
                              <div className="text-lg font-bold text-orange-600">{filteredKPIData.transactions.chargebacks.fraudToSalesRatio}%</div>
                              <div className="text-xs text-gray-600">Fraud-to-Sales</div>
                              <div className="text-xs text-green-600">-0.08%</div>
                            </div>
                            <div className="text-center p-3 bg-purple-50 rounded-lg">
                              <div className="text-lg font-bold text-purple-600">{formatCurrency(filteredKPIData.transactions.chargebacks.amount)}</div>
                              <div className="text-xs text-gray-600">Loss Amount</div>
                              <div className="text-xs text-green-600">-15.7%</div>
                            </div>
                          </CardContent>
                        </Card>
                      </div>
                    </div>
                  )}
                  
                  {panelId === 'distribution-overview' && (
                    <div className="space-y-4">
                      <div>
                        <h2 className="text-xl font-bold text-gray-900">Distribution Overview</h2>
                        <p className="text-sm text-gray-600">Transaction breakdown across key dimensions</p>
                      </div>
                      
                      {/* Enhanced Distribution Overview */}
                      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
                        {/* Transaction Flow Visualization */}
                        <div className="xl:col-span-2">
                          <Card className="h-full bg-gradient-to-br from-blue-50 to-indigo-50 border-blue-200">
                            <CardHeader className="pb-4">
                              <CardTitle className="text-lg flex items-center">
                                <Activity className="w-5 h-5 text-blue-600 mr-2" />
                                Real-Time Transaction Flow
                              </CardTitle>
                            </CardHeader>
                            <CardContent>
                              <div className="grid grid-cols-2 gap-6">
                                {/* Global Transaction Map */}
                                <div className="space-y-4">
                                  <h4 className="font-semibold text-gray-800">Global Volume Distribution</h4>
                                  <ResponsiveContainer width="100%" height={200}>
                                    <ComposedChart data={[
                                      { region: 'North America', volume: 35000, growth: 8.3, risk: 2.1 },
                                      { region: 'Europe', volume: 28000, growth: 5.7, risk: 3.4 },
                                      { region: 'Asia Pacific', volume: 15000, growth: 12.8, risk: 4.2 },
                                      { region: 'Latin America', volume: 5000, growth: -2.1, risk: 6.8 }
                                    ]}>
                                      <CartesianGrid strokeDasharray="3 3" />
                                      <XAxis dataKey="region" tick={{ fontSize: 10 }} />
                                      <YAxis yAxisId="left" tickFormatter={(value) => `${(value / 1000).toFixed(0)}K`} />
                                      <YAxis yAxisId="right" orientation="right" domain={[0, 10]} />
                                      <Tooltip />
                                      <Bar yAxisId="left" dataKey="volume" fill="#3b82f6" radius={[4, 4, 0, 0]} />
                                      <Line yAxisId="right" type="monotone" dataKey="risk" stroke="#ef4444" strokeWidth={3} />
                                    </ComposedChart>
                                  </ResponsiveContainer>
                                </div>

                                {/* Transaction Type Breakdown */}
                                <div className="space-y-4">
                                  <h4 className="font-semibold text-gray-800">Transaction Types</h4>
                                  <ResponsiveContainer width="100%" height={200}>
                                    <PieChart>
                                      <Pie
                                        data={[
                                          { name: 'Purchase', value: 45, color: '#3b82f6', amount: 12450000 },
                                          { name: 'Authorization', value: 25, color: '#f59e0b', amount: 6890000 },
                                          { name: 'Refund', value: 15, color: '#10b981', amount: 4120000 },
                                          { name: 'Chargeback', value: 15, color: '#ef4444', amount: 1230000 }
                                        ]}
                                        cx="50%"
                                        cy="50%"
                                        innerRadius={35}
                                        outerRadius={80}
                                        dataKey="value"
                                        label={(entry) => `${entry.name}: ${entry.value}%`}
                                        labelLine={false}
                                      >
                                        {[
                                          { name: 'Purchase', value: 45, color: '#3b82f6' },
                                          { name: 'Authorization', value: 25, color: '#f59e0b' },
                                          { name: 'Refund', value: 15, color: '#10b981' },
                                          { name: 'Chargeback', value: 15, color: '#ef4444' }
                                        ].map((entry, index) => (
                                          <Cell key={`cell-${index}`} fill={entry.color} />
                                        ))}
                                      </Pie>
                                      <Tooltip formatter={(value, name, props) => [
                                        `${value}% (${formatCurrency(props.payload.amount)})`, 
                                        name
                                      ]} />
                                    </PieChart>
                                  </ResponsiveContainer>
                                </div>
                              </div>
                            </CardContent>
                          </Card>
                        </div>

                        {/* Key Performance Indicators */}
                        <div className="space-y-4">
                          <Card className="bg-gradient-to-br from-green-50 to-emerald-50 border-green-200">
                            <CardHeader className="pb-3">
                              <CardTitle className="text-sm flex items-center">
                                <CheckCircle className="w-4 h-4 text-green-600 mr-2" />
                                Channel Performance
                              </CardTitle>
                            </CardHeader>
                            <CardContent>
                              <div className="space-y-3">
                                {[
                                  { channel: 'Mobile App', volume: 2456789, share: 42.3, trend: 8.3, icon: Smartphone, color: 'text-blue-600' },
                                  { channel: 'Web Portal', volume: 1893456, share: 32.5, trend: 5.7, icon: Globe, color: 'text-green-600' },
                                  { channel: 'API Direct', volume: 934567, share: 16.1, trend: 12.4, icon: Zap, color: 'text-purple-600' },
                                  { channel: 'Point of Sale', volume: 523789, share: 9.1, trend: -2.1, icon: CreditCard, color: 'text-orange-600' }
                                ].map((item, index) => {
                                  const Icon = item.icon;
                                  return (
                                    <div key={index} className="flex items-center justify-between p-3 bg-white rounded-lg border">
                                      <div className="flex items-center space-x-3">
                                        <Icon className={`w-4 h-4 ${item.color}`} />
                                        <div>
                                          <div className="text-sm font-medium">{item.channel}</div>
                                          <div className="text-xs text-gray-500">{item.share}% share</div>
                                        </div>
                                      </div>
                                      <div className="text-right">
                                        <div className="text-sm font-bold">{formatNumber(item.volume)}</div>
                                        <div className={`text-xs ${item.trend > 0 ? 'text-green-600' : 'text-red-600'}`}>
                                          {item.trend > 0 ? '+' : ''}{item.trend}%
                                        </div>
                                      </div>
                                    </div>
                                  );
                                })}
                              </div>
                            </CardContent>
                          </Card>

                          <Card className="bg-gradient-to-br from-purple-50 to-violet-50 border-purple-200">
                            <CardHeader className="pb-3">
                              <CardTitle className="text-sm flex items-center">
                                <Target className="w-4 h-4 text-purple-600 mr-2" />
                                Risk Distribution
                              </CardTitle>
                            </CardHeader>
                            <CardContent>
                              <div className="space-y-3">
                                {[
                                  { level: 'Low Risk', count: 8453, percentage: 78.2, color: 'bg-green-500' },
                                  { level: 'Medium Risk', count: 1245, percentage: 11.5, color: 'bg-yellow-500' },
                                  { level: 'High Risk', count: 890, percentage: 8.2, color: 'bg-orange-500' },
                                  { level: 'Critical Risk', count: 234, percentage: 2.1, color: 'bg-red-500' }
                                ].map((item, index) => (
                                  <div key={index} className="space-y-2">
                                    <div className="flex justify-between text-sm">
                                      <span className="font-medium">{item.level}</span>
                                      <span className="text-gray-600">{item.count.toLocaleString()}</span>
                                    </div>
                                    <div className="w-full bg-gray-200 rounded-full h-2">
                                      <div 
                                        className={`h-2 rounded-full transition-all duration-500 ${item.color}`}
                                        style={{ width: `${item.percentage}%` }}
                                      />
                                    </div>
                                    <div className="text-right text-xs text-gray-500">{item.percentage}%</div>
                                  </div>
                                ))}
                              </div>
                            </CardContent>
                          </Card>
                        </div>
                      </div>
                    </div>
                  )}
                  
                  {panelId === 'cross-dimensional-analysis' && (
                    <div className="space-y-6">
                      <div className="flex items-center justify-between">
                        <div>
                          <h2 className="text-xl font-bold text-gray-900">Cross-Dimensional Intelligence</h2>
                          <p className="text-sm text-gray-600">AI-powered multi-dimensional risk correlation analysis</p>
                        </div>
                        <div className="flex items-center space-x-3">
                          <Badge variant="outline" className="text-green-700 border-green-300 bg-green-50">
                            <Brain className="w-3 h-3 mr-1" />
                            AI Enhanced
                          </Badge>
                          <Select value={crossAnalysis.chartType} onValueChange={(value) => setCrossAnalysis(prev => ({ ...prev, chartType: value }))}>
                            <SelectTrigger className="w-40">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="correlation-matrix">Correlation Matrix</SelectItem>
                              <SelectItem value="risk-heatmap">Risk Heatmap</SelectItem>
                              <SelectItem value="scatter-analysis">Scatter Analysis</SelectItem>
                              <SelectItem value="treemap">Volume Treemap</SelectItem>
                              <SelectItem value="network-graph">Network Graph</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                      </div>

                      {/* Enhanced Control Panel */}
                      <Card className="bg-gradient-to-r from-gray-50 to-blue-50 border-blue-200">
                        <CardContent className="pt-4">
                          <div className="grid grid-cols-1 lg:grid-cols-5 gap-4">
                            <div>
                              <Label className="text-xs font-medium text-gray-700">Primary Dimension</Label>
                              <Select value={crossAnalysis.primaryDimension} onValueChange={(value) => setCrossAnalysis(prev => ({ ...prev, primaryDimension: value }))}>
                                <SelectTrigger className="w-full mt-1">
                                  <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                  <SelectItem value="region">Geographic Region</SelectItem>
                                  <SelectItem value="cardBrand">Card Brand</SelectItem>
                                  <SelectItem value="paymentMethod">Payment Method</SelectItem>
                                  <SelectItem value="merchantCategory">Merchant Category</SelectItem>
                                  <SelectItem value="deviceType">Device Type</SelectItem>
                                </SelectContent>
                              </Select>
                            </div>
                            <div>
                              <Label className="text-xs font-medium text-gray-700">Secondary Dimension</Label>
                              <Select value={crossAnalysis.secondaryDimension} onValueChange={(value) => setCrossAnalysis(prev => ({ ...prev, secondaryDimension: value }))}>
                                <SelectTrigger className="w-full mt-1">
                                  <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                  <SelectItem value="cardBrand">Card Brand</SelectItem>
                                  <SelectItem value="region">Geographic Region</SelectItem>
                                  <SelectItem value="paymentMethod">Payment Method</SelectItem>
                                  <SelectItem value="riskLevel">Risk Level</SelectItem>
                                  <SelectItem value="timeSegment">Time Segment</SelectItem>
                                </SelectContent>
                              </Select>
                            </div>
                            <div>
                              <Label className="text-xs font-medium text-gray-700">Metric Focus</Label>
                              <Select value={crossAnalysis.metricType} onValueChange={(value) => setCrossAnalysis(prev => ({ ...prev, metricType: value }))}>
                                <SelectTrigger className="w-full mt-1">
                                  <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                  <SelectItem value="fraudRate">Fraud Rate (%)</SelectItem>
                                  <SelectItem value="approvalRate">Approval Rate (%)</SelectItem>
                                  <SelectItem value="amount">Transaction Volume</SelectItem>
                                  <SelectItem value="riskScore">Risk Score</SelectItem>
                                  <SelectItem value="velocity">Transaction Velocity</SelectItem>
                                </SelectContent>
                              </Select>
                            </div>
                            <div>
                              <Label className="text-xs font-medium text-gray-700">Analysis Period</Label>
                              <Select defaultValue="7d">
                                <SelectTrigger className="w-full mt-1">
                                  <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                  <SelectItem value="1d">Last 24 Hours</SelectItem>
                                  <SelectItem value="7d">Last 7 Days</SelectItem>
                                  <SelectItem value="30d">Last 30 Days</SelectItem>
                                  <SelectItem value="90d">Last 90 Days</SelectItem>
                                </SelectContent>
                              </Select>
                            </div>
                            <div className="flex items-end">
                              <Button className="w-full" size="sm" variant="default">
                                <Sparkles className="w-4 h-4 mr-2" />
                                Generate Insights
                              </Button>
                            </div>
                          </div>
                        </CardContent>
                      </Card>

                      {/* Main Visualization Panel */}
                      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
                        <div className="xl:col-span-2">
                          <Card className="h-full">
                            <CardHeader>
                              <CardTitle className="text-lg flex items-center justify-between">
                                <span className="flex items-center">
                                  <Brain className="w-5 h-5 text-blue-600 mr-2" />
                                  {crossAnalysis.primaryDimension} vs {crossAnalysis.secondaryDimension} Intelligence
                                </span>
                                <Badge variant="outline" className="text-xs bg-blue-50 text-blue-700 border-blue-300">
                                  {crossAnalysis.chartType.replace('-', ' ')}
                                </Badge>
                              </CardTitle>
                            </CardHeader>
                            <CardContent>
                              {crossAnalysis.chartType === 'risk-heatmap' && (
                                <div className="space-y-4">
                                  <div className="grid grid-cols-6 gap-3">
                                    {/* Risk Heatmap with intelligent color coding */}
                                    {[
                                      { region: 'NA-Visa', risk: 2.1, volume: 1423, color: 'bg-green-500' },
                                      { region: 'NA-MC', risk: 2.8, volume: 987, color: 'bg-green-400' },
                                      { region: 'NA-Amex', risk: 3.2, volume: 437, color: 'bg-yellow-400' },
                                      { region: 'EU-Visa', risk: 3.4, volume: 945, color: 'bg-yellow-400' },
                                      { region: 'EU-MC', risk: 4.1, volume: 678, color: 'bg-yellow-500' },
                                      { region: 'EU-Amex', risk: 4.8, volume: 269, color: 'bg-orange-400' },
                                      { region: 'APAC-Visa', risk: 5.2, volume: 617, color: 'bg-orange-500' },
                                      { region: 'APAC-MC', risk: 6.1, volume: 432, color: 'bg-red-400' },
                                      { region: 'APAC-Amex', risk: 7.3, volume: 185, color: 'bg-red-500' },
                                      { region: 'LATAM-Visa', risk: 6.8, volume: 234, color: 'bg-red-400' },
                                      { region: 'LATAM-MC', risk: 7.9, volume: 167, color: 'bg-red-500' },
                                      { region: 'LATAM-Amex', risk: 8.5, volume: 89, color: 'bg-red-600' }
                                    ].map((item, index) => (
                                      <div
                                        key={index}
                                        className={`h-20 rounded-lg flex flex-col items-center justify-center text-white font-bold text-xs transition-transform hover:scale-105 cursor-pointer ${item.color}`}
                                        title={`${item.region}: ${item.risk}% risk, ${item.volume} transactions`}
                                      >
                                        <div className="text-base">{item.risk}%</div>
                                        <div className="text-xs opacity-90">{item.region}</div>
                                        <div className="text-xs opacity-75">{item.volume}</div>
                                      </div>
                                    ))}
                                  </div>
                                  <div className="flex items-center justify-between text-xs text-gray-600 mt-4">
                                    <span>Low Risk</span>
                                    <div className="flex space-x-1">
                                      <div className="w-4 h-4 bg-green-500 rounded"></div>
                                      <div className="w-4 h-4 bg-yellow-500 rounded"></div>
                                      <div className="w-4 h-4 bg-orange-500 rounded"></div>
                                      <div className="w-4 h-4 bg-red-500 rounded"></div>
                                    </div>
                                    <span>High Risk</span>
                                  </div>
                                </div>
                              )}

                              {crossAnalysis.chartType === 'correlation-matrix' && (
                                <ResponsiveContainer width="100%" height={400}>
                                  <ComposedChart data={[
                                    { factor: 'Geography', fraud: 0.72, approval: -0.45, volume: 0.83 },
                                    { factor: 'Card Brand', fraud: 0.34, approval: 0.67, volume: 0.52 },
                                    { factor: 'Device Type', fraud: 0.58, approval: -0.23, volume: 0.41 },
                                    { factor: 'Time of Day', fraud: 0.41, approval: -0.31, volume: 0.65 },
                                    { factor: 'Transaction Size', fraud: 0.67, approval: -0.52, volume: 0.78 }
                                  ]}>
                                    <CartesianGrid strokeDasharray="3 3" />
                                    <XAxis dataKey="factor" tick={{ fontSize: 11 }} />
                                    <YAxis domain={[-1, 1]} />
                                    <Tooltip />
                                    <Legend />
                                    <Bar dataKey="fraud" fill="#ef4444" name="Fraud Correlation" />
                                    <Bar dataKey="approval" fill="#10b981" name="Approval Correlation" />
                                    <Line type="monotone" dataKey="volume" stroke="#3b82f6" strokeWidth={3} name="Volume Correlation" />
                                  </ComposedChart>
                                </ResponsiveContainer>
                              )}

                              {crossAnalysis.chartType === 'treemap' && (
                                <ResponsiveContainer width="100%" height={400}>
                                  <Treemap
                                    data={[
                                      { name: 'North America', size: 2847, children: [
                                        { name: 'Visa', size: 1423 },
                                        { name: 'Mastercard', size: 987 },
                                        { name: 'Amex', size: 437 }
                                      ]},
                                      { name: 'Europe', size: 1892, children: [
                                        { name: 'Visa', size: 945 },
                                        { name: 'Mastercard', size: 678 },
                                        { name: 'Amex', size: 269 }
                                      ]},
                                      { name: 'APAC', size: 1234, children: [
                                        { name: 'Visa', size: 617 },
                                        { name: 'Mastercard', size: 432 },
                                        { name: 'Amex', size: 185 }
                                      ]}
                                    ]}
                                    dataKey="size"
                                    aspectRatio={4/3}
                                    stroke="#fff"
                                    fill="#8884d8"
                                  />
                                </ResponsiveContainer>
                              )}

                              {crossAnalysis.chartType === 'scatter-analysis' && (
                                <ResponsiveContainer width="100%" height={400}>
                                  <ScatterChart data={[
                                    { x: 100, y: 2.1, region: 'North America', volume: 2847 },
                                    { x: 120, y: 3.4, region: 'Europe', volume: 1892 },
                                    { x: 170, y: 5.2, region: 'APAC', volume: 1234 },
                                    { x: 140, y: 6.8, region: 'Latin America', volume: 535 }
                                  ]}>
                                    <CartesianGrid strokeDasharray="3 3" />
                                    <XAxis dataKey="x" name="Transaction Volume" unit="K" />
                                    <YAxis dataKey="y" name="Risk Score" unit="%" />
                                    <Tooltip cursor={{ strokeDasharray: '3 3' }} />
                                    <Scatter name="Risk vs Volume" data={[
                                      { x: 100, y: 2.1, region: 'North America', volume: 2847 },
                                      { x: 120, y: 3.4, region: 'Europe', volume: 1892 },
                                      { x: 170, y: 5.2, region: 'APAC', volume: 1234 },
                                      { x: 140, y: 6.8, region: 'Latin America', volume: 535 }
                                    ]} fill="#8884d8" />
                                  </ScatterChart>
                                </ResponsiveContainer>
                              )}

                              {crossAnalysis.chartType === 'network-graph' && (
                                <div className="h-96 flex items-center justify-center bg-gray-50 rounded-lg">
                                  <div className="text-center">
                                    <Network className="w-12 h-12 text-gray-400 mx-auto mb-2" />
                                    <p className="text-gray-600 text-sm">Network Graph Visualization</p>
                                    <p className="text-gray-500 text-xs">Interactive network analysis coming soon</p>
                                  </div>
                                </div>
                              )}
                            </CardContent>
                          </Card>
                        </div>

                        {/* AI Insights Panel */}
                        <div className="space-y-4">
                          <Card className="bg-gradient-to-br from-purple-50 to-indigo-50 border-purple-200">
                            <CardHeader className="pb-3">
                              <CardTitle className="text-sm flex items-center">
                                <Sparkles className="w-4 h-4 text-purple-600 mr-2" />
                                AI-Generated Insights
                              </CardTitle>
                            </CardHeader>
                            <CardContent>
                              <div className="space-y-3">
                                {[
                                  { 
                                    title: 'High Risk Pattern Detected',
                                    description: 'LATAM-Amex combination shows 8.5% fraud rate - 340% above average',
                                    severity: 'high',
                                    action: 'Increase monitoring for Latin America Amex transactions'
                                  },
                                  { 
                                    title: 'Positive Trend Identified',
                                    description: 'North America Visa shows declining risk trend (-12% this month)',
                                    severity: 'low',
                                    action: 'Consider reducing friction for NA-Visa transactions'
                                  },
                                  { 
                                    title: 'Volume Anomaly',
                                    description: 'APAC region volume increased 45% but approval rate maintained',
                                    severity: 'medium',
                                    action: 'Monitor capacity and performance metrics'
                                  }
                                ].map((insight, index) => (
                                  <div key={index} className={`p-3 rounded-lg border-l-4 ${
                                    insight.severity === 'high' ? 'bg-red-50 border-red-400' :
                                    insight.severity === 'medium' ? 'bg-yellow-50 border-yellow-400' :
                                    'bg-green-50 border-green-400'
                                  }`}>
                                    <div className="text-sm font-medium text-gray-900">{insight.title}</div>
                                    <div className="text-xs text-gray-600 mt-1">{insight.description}</div>
                                    <div className="text-xs text-blue-600 mt-2 font-medium">{insight.action}</div>
                                  </div>
                                ))}
                              </div>
                            </CardContent>
                          </Card>

                          <Card className="bg-gradient-to-br from-blue-50 to-cyan-50 border-blue-200">
                            <CardHeader className="pb-3">
                              <CardTitle className="text-sm flex items-center">
                                <TrendingUp className="w-4 h-4 text-blue-600 mr-2" />
                                Key Performance Indicators
                              </CardTitle>
                            </CardHeader>
                            <CardContent>
                              <div className="space-y-3">
                                {[
                                  { label: 'Correlation Strength', value: '0.74', trend: '+0.12', color: 'text-green-600' },
                                  { label: 'Risk Coverage', value: '94.2%', trend: '+2.1%', color: 'text-green-600' },
                                  { label: 'False Positive Rate', value: '2.8%', trend: '-0.4%', color: 'text-green-600' },
                                  { label: 'Analysis Confidence', value: '89.7%', trend: '+5.3%', color: 'text-green-600' }
                                ].map((kpi, index) => (
                                  <div key={index} className="flex justify-between items-center p-2 bg-white rounded border">
                                    <span className="text-xs font-medium">{kpi.label}</span>
                                    <div className="text-right">
                                      <div className="text-sm font-bold">{kpi.value}</div>
                                      <div className={`text-xs ${kpi.color}`}>{kpi.trend}</div>
                                    </div>
                                  </div>
                                ))}
                              </div>
                            </CardContent>
                          </Card>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </SortablePanel>
            ))}
          </div>
        </SortableContext>
      </DndContext>
      )}

      {/* Analysis Dashboard */}
      {activeTab === 'analysis' && (
        <div className="space-y-6">
          {/* Cross-Dimensional Analysis */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                <span className="text-xl">Cross-Dimensional Analysis</span>
                <div className="flex items-center space-x-2">
                  <Select value={crossAnalysis.chartType} onValueChange={(value) => setCrossAnalysis(prev => ({ ...prev, chartType: value }))}>
                    <SelectTrigger className="w-32">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="heatmap">Heatmap</SelectItem>
                      <SelectItem value="treemap">Treemap</SelectItem>
                      <SelectItem value="scatter">Scatter Plot</SelectItem>
                      <SelectItem value="stacked-bar">Stacked Bar</SelectItem>
                      <SelectItem value="grouped-bar">Grouped Bar</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 lg:grid-cols-4 gap-4 mb-6">
                <div>
                  <Label className="text-xs font-medium text-gray-700">Primary Dimension</Label>
                  <Select value={crossAnalysis.primaryDimension} onValueChange={(value) => setCrossAnalysis(prev => ({ ...prev, primaryDimension: value }))}>
                    <SelectTrigger className="w-full mt-1">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="region">Region</SelectItem>
                      <SelectItem value="cardBrand">Card Brand</SelectItem>
                      <SelectItem value="paymentMethod">Payment Method</SelectItem>
                      <SelectItem value="merchantCategory">Merchant Category</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label className="text-xs font-medium text-gray-700">Secondary Dimension</Label>
                  <Select value={crossAnalysis.secondaryDimension} onValueChange={(value) => setCrossAnalysis(prev => ({ ...prev, secondaryDimension: value }))}>
                    <SelectTrigger className="w-full mt-1">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="cardBrand">Card Brand</SelectItem>
                      <SelectItem value="region">Region</SelectItem>
                      <SelectItem value="paymentMethod">Payment Method</SelectItem>
                      <SelectItem value="riskLevel">Risk Level</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label className="text-xs font-medium text-gray-700">Metric Type</Label>
                  <Select value={crossAnalysis.metricType} onValueChange={(value) => setCrossAnalysis(prev => ({ ...prev, metricType: value }))}>
                    <SelectTrigger className="w-full mt-1">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="count">Transaction Count</SelectItem>
                      <SelectItem value="amount">Transaction Amount</SelectItem>
                      <SelectItem value="fraudRate">Fraud Rate</SelectItem>
                      <SelectItem value="approvalRate">Approval Rate</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="flex items-end">
                  <Button className="w-full" size="sm">
                    <BarChart3 className="w-4 h-4 mr-2" />
                    Update Analysis
                  </Button>
                </div>
              </div>

              {crossAnalysis.chartType === 'stacked-bar' && (
                <ResponsiveContainer width="100%" height={400}>
                  <BarChart data={[
                    { name: 'North America', Visa: 1423, Mastercard: 987, Amex: 437, Other: 234 },
                    { name: 'Europe', Visa: 945, Mastercard: 678, Amex: 269, Other: 156 },
                    { name: 'APAC', Visa: 617, Mastercard: 432, Amex: 185, Other: 98 },
                    { name: 'Latin America', Visa: 234, Mastercard: 167, Amex: 89, Other: 45 }
                  ]}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                    <YAxis tickFormatter={(value) => `${(value / 1000).toFixed(0)}K`} />
                    <Tooltip />
                    <Legend />
                    <Bar dataKey="Visa" stackId="a" fill="#1f77b4" />
                    <Bar dataKey="Mastercard" stackId="a" fill="#ff7f0e" />
                    <Bar dataKey="Amex" stackId="a" fill="#2ca02c" />
                    <Bar dataKey="Other" stackId="a" fill="#d62728" />
                  </BarChart>
                </ResponsiveContainer>
              )}
            </CardContent>
          </Card>

          {/* Rules & Profiles Management */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center justify-between">
                  <span>Risk Profiles Performance</span>
                  <Select value={selectedProfile} onValueChange={setSelectedProfile}>
                    <SelectTrigger className="w-40">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Profiles</SelectItem>
                      <SelectItem value="high-risk">High Risk Profile</SelectItem>
                      <SelectItem value="ecommerce">E-commerce Profile</SelectItem>
                      <SelectItem value="international">International Profile</SelectItem>
                      <SelectItem value="mobile">Mobile Profile</SelectItem>
                    </SelectContent>
                  </Select>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {[
                    { 
                      name: 'High Risk Profile', 
                      rules: 15, 
                      effectiveness: 89, 
                      falsePositive: 3.2, 
                      transactions: 45678,
                      blocked: 4521,
                      savings: '$2.8M'
                    },
                    { 
                      name: 'E-commerce Profile', 
                      rules: 12, 
                      effectiveness: 94, 
                      falsePositive: 2.1, 
                      transactions: 123456,
                      blocked: 2468,
                      savings: '$1.9M'
                    },
                    { 
                      name: 'International Profile', 
                      rules: 18, 
                      effectiveness: 76, 
                      falsePositive: 5.8, 
                      transactions: 34567,
                      blocked: 3456,
                      savings: '$1.2M'
                    },
                    { 
                      name: 'Mobile Profile', 
                      rules: 9, 
                      effectiveness: 91, 
                      falsePositive: 2.9, 
                      transactions: 67890,
                      blocked: 1234,
                      savings: '$890K'
                    }
                  ].map((profile) => (
                    <div key={profile.name} className="p-4 border rounded-lg hover:bg-gray-50 cursor-pointer"
                         onClick={() => setShowTransactionDrilldown(true)}>
                      <div className="flex justify-between items-start mb-3">
                        <div>
                          <h4 className="font-semibold text-sm">{profile.name}</h4>
                          <p className="text-xs text-gray-600">{profile.rules} active rules</p>
                        </div>
                        <div className="text-right">
                          <div className="text-sm font-bold text-green-600">{profile.savings}</div>
                          <div className="text-xs text-gray-600">Fraud Prevented</div>
                        </div>
                      </div>
                      <div className="grid grid-cols-3 gap-3 text-xs">
                        <div className="text-center">
                          <div className="font-bold text-blue-600">{profile.effectiveness}%</div>
                          <div className="text-gray-600">Effectiveness</div>
                        </div>
                        <div className="text-center">
                          <div className="font-bold text-orange-600">{profile.falsePositive}%</div>
                          <div className="text-gray-600">False Positive</div>
                        </div>
                        <div className="text-center">
                          <div className="font-bold text-purple-600">{formatNumber(profile.blocked)}</div>
                          <div className="text-gray-600">Blocked</div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Brain className="w-5 h-5 mr-2" />
                  AI Pattern Insights
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
                    <div className="flex items-start space-x-3">
                      <div className="w-2 h-2 bg-blue-500 rounded-full mt-2"></div>
                      <div>
                        <h5 className="font-semibold text-sm text-blue-900">Emerging Pattern Detected</h5>
                        <p className="text-xs text-blue-700 mt-1">
                          Unusual spike in declined transactions from UK IP addresses using US-issued cards during 14:00-16:00 UTC. 
                          <span className="font-semibold"> 23% increase</span> from baseline.
                        </p>
                        <div className="flex justify-between items-center mt-2">
                          <span className="text-xs text-blue-600">Confidence: 94%</span>
                          <Button size="sm" variant="outline" className="text-xs">
                            Investigate
                          </Button>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
                    <div className="flex items-start space-x-3">
                      <div className="w-2 h-2 bg-yellow-500 rounded-full mt-2"></div>
                      <div>
                        <h5 className="font-semibold text-sm text-yellow-900">Velocity Pattern Alert</h5>
                        <p className="text-xs text-yellow-700 mt-1">
                          Multiple small transactions (&lt;$50) from same device fingerprint across different merchants. 
                          <span className="font-semibold"> 15 transactions</span> in 2 hours.
                        </p>
                        <div className="flex justify-between items-center mt-2">
                          <span className="text-xs text-yellow-600">Confidence: 87%</span>
                          <Button size="sm" variant="outline" className="text-xs">
                            Review
                          </Button>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="p-4 bg-green-50 border border-green-200 rounded-lg">
                    <div className="flex items-start space-x-3">
                      <div className="w-2 h-2 bg-green-500 rounded-full mt-2"></div>
                      <div>
                        <h5 className="font-semibold text-sm text-green-900">Profile Optimization</h5>
                        <p className="text-xs text-green-700 mt-1">
                          E-commerce Profile showing improved performance. Consider reducing velocity threshold 
                          for <span className="font-semibold">12% efficiency gain</span>.
                        </p>
                        <div className="flex justify-between items-center mt-2">
                          <span className="text-xs text-green-600">Impact: High</span>
                          <Button size="sm" variant="outline" className="text-xs">
                            Apply
                          </Button>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
                    <div className="flex items-start space-x-3">
                      <div className="w-2 h-2 bg-red-500 rounded-full mt-2"></div>
                      <div>
                        <h5 className="font-semibold text-sm text-red-900">Critical Fraud Vector</h5>
                        <p className="text-xs text-red-700 mt-1">
                          Coordinated attack detected: Similar BIN ranges, sequential card numbers, 
                          distributed across multiple merchant accounts. <span className="font-semibold">High risk</span>.
                        </p>
                        <div className="flex justify-between items-center mt-2">
                          <span className="text-xs text-red-600">Severity: Critical</span>
                          <Button size="sm" variant="destructive" className="text-xs">
                            Block
                          </Button>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Transaction Drill-down Analysis Panel */}
          {showTransactionDrilldown && (
            <Card className="mt-6">
              <CardHeader>
                <CardTitle className="flex items-center justify-between">
                  <span className="text-xl">Transaction Drill-down Analysis</span>
                  <Button variant="outline" size="sm" onClick={() => setShowTransactionDrilldown(false)}>
                    <ChevronUp className="w-4 h-4 mr-2" />
                    Collapse
                  </Button>
                </CardTitle>
                <div className="mt-4 p-4 bg-gray-50 rounded-lg">
                  <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
                    <div>
                      <Label className="text-xs font-medium text-gray-700">Drill-down Dimension</Label>
                      <Select value={drilldownDimension} onValueChange={setDrilldownDimension}>
                        <SelectTrigger className="w-full mt-1">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="profile">Profile</SelectItem>
                          <SelectItem value="region">Region</SelectItem>
                          <SelectItem value="currency">Currency</SelectItem>
                          <SelectItem value="rule">Rule</SelectItem>
                          <SelectItem value="cardBrand">Card Brand</SelectItem>
                          <SelectItem value="merchantCategory">Merchant Category</SelectItem>
                          <SelectItem value="riskLevel">Risk Level</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <Label className="text-xs font-medium text-gray-700">Filter by Region</Label>
                      <Select value={drilldownFilters.region} onValueChange={(value) => setDrilldownFilters(prev => ({ ...prev, region: value }))}>
                        <SelectTrigger className="w-full mt-1">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="all">All Regions</SelectItem>
                          <SelectItem value="north-america">North America</SelectItem>
                          <SelectItem value="europe">Europe</SelectItem>
                          <SelectItem value="apac">APAC</SelectItem>
                          <SelectItem value="latin-america">Latin America</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <Label className="text-xs font-medium text-gray-700">Filter by Currency</Label>
                      <Select value={drilldownFilters.currency} onValueChange={(value) => setDrilldownFilters(prev => ({ ...prev, currency: value }))}>
                        <SelectTrigger className="w-full mt-1">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="all">All Currencies</SelectItem>
                          <SelectItem value="usd">USD</SelectItem>
                          <SelectItem value="eur">EUR</SelectItem>
                          <SelectItem value="gbp">GBP</SelectItem>
                          <SelectItem value="jpy">JPY</SelectItem>
                          <SelectItem value="cad">CAD</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <Label className="text-xs font-medium text-gray-700">Filter by Card Brand</Label>
                      <Select value={drilldownFilters.cardBrand} onValueChange={(value) => setDrilldownFilters(prev => ({ ...prev, cardBrand: value }))}>
                        <SelectTrigger className="w-full mt-1">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="all">All Card Brands</SelectItem>
                          <SelectItem value="visa">Visa</SelectItem>
                          <SelectItem value="mastercard">Mastercard</SelectItem>
                          <SelectItem value="amex">American Express</SelectItem>
                          <SelectItem value="discover">Discover</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
                    <div>
                      <Label className="text-xs font-medium text-gray-700">Filter by Rule</Label>
                      <Select value={drilldownFilters.rule} onValueChange={(value) => setDrilldownFilters(prev => ({ ...prev, rule: value }))}>
                        <SelectTrigger className="w-full mt-1">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="all">All Rules</SelectItem>
                          <SelectItem value="velocity">Velocity Check</SelectItem>
                          <SelectItem value="geo-location">Geo-location</SelectItem>
                          <SelectItem value="device-fingerprint">Device Fingerprint</SelectItem>
                          <SelectItem value="bin-check">BIN Check</SelectItem>
                          <SelectItem value="amount-threshold">Amount Threshold</SelectItem>
                          <SelectItem value="frequency">Frequency Analysis</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <Label className="text-xs font-medium text-gray-700">Filter by Risk Level</Label>
                      <Select value={drilldownFilters.riskLevel} onValueChange={(value) => setDrilldownFilters(prev => ({ ...prev, riskLevel: value }))}>
                        <SelectTrigger className="w-full mt-1">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="all">All Risk Levels</SelectItem>
                          <SelectItem value="low">Low (0-30)</SelectItem>
                          <SelectItem value="medium">Medium (31-70)</SelectItem>
                          <SelectItem value="high">High (71-100)</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="flex items-end">
                      <Button className="w-full" size="sm">
                        <Filter className="w-4 h-4 mr-2" />
                        Apply Filters
                      </Button>
                    </div>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
                  <Card>
                    <CardHeader className="pb-3">
                      <CardTitle className="text-sm">Applied Filters</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-2">
                      {Object.entries(drilldownFilters).map(([key, value]) => (
                        value !== 'all' && (
                          <div key={key} className="flex items-center justify-between text-xs">
                            <span className="text-gray-600 capitalize">{key.replace(/([A-Z])/g, ' $1')}</span>
                            <Badge variant="outline" className="text-xs">
                              {value === 'north-america' ? 'North America' :
                               value === 'latin-america' ? 'Latin America' :
                               value === 'device-fingerprint' ? 'Device Fingerprint' :
                               value === 'amount-threshold' ? 'Amount Threshold' :
                               value === 'geo-location' ? 'Geo-location' :
                               value === 'bin-check' ? 'BIN Check' :
                               value.charAt(0).toUpperCase() + value.slice(1)}
                            </Badge>
                          </div>
                        )
                      ))}
                      {Object.values(drilldownFilters).every(v => v === 'all') && (
                        <div className="text-xs text-gray-500 italic">No filters applied</div>
                      )}
                    </CardContent>
                  </Card>
                  <Card>
                    <CardHeader className="pb-3">
                      <CardTitle className="text-sm">Profile Summary</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-2">
                        <div className="flex justify-between">
                          <span className="text-xs text-gray-600">Active Rules:</span>
                          <span className="text-xs font-bold">15</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-xs text-gray-600">Total Transactions:</span>
                          <span className="text-xs font-bold">45,678</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-xs text-gray-600">Blocked:</span>
                          <span className="text-xs font-bold text-red-600">4,521</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-xs text-gray-600">Approved:</span>
                          <span className="text-xs font-bold text-green-600">41,157</span>
                        </div>
                      </div>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardHeader className="pb-3">
                      <CardTitle className="text-sm">Performance Metrics</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-2">
                        <div className="flex justify-between">
                          <span className="text-xs text-gray-600">Effectiveness:</span>
                          <span className="text-xs font-bold text-blue-600">89%</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-xs text-gray-600">False Positive:</span>
                          <span className="text-xs font-bold text-orange-600">3.2%</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-xs text-gray-600">Precision:</span>
                          <span className="text-xs font-bold text-purple-600">96.8%</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-xs text-gray-600">Recall:</span>
                          <span className="text-xs font-bold text-green-600">89.4%</span>
                        </div>
                      </div>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardHeader className="pb-3">
                      <CardTitle className="text-sm">Financial Impact</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-2">
                        <div className="flex justify-between">
                          <span className="text-xs text-gray-600">Fraud Prevented:</span>
                          <span className="text-xs font-bold text-green-600">$2.8M</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-xs text-gray-600">Revenue Protected:</span>
                          <span className="text-xs font-bold text-blue-600">$41.2M</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-xs text-gray-600">False Declines:</span>
                          <span className="text-xs font-bold text-red-600">$1.3M</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-xs text-gray-600">Net Benefit:</span>
                          <span className="text-xs font-bold text-green-600">$1.5M</span>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </div>

                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg">Individual Transaction Analysis</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="overflow-x-auto">
                      <table className="w-full text-xs">
                        <thead>
                          <tr className="border-b">
                            <th className="text-left p-2">Transaction ID</th>
                            <th className="text-left p-2">Amount</th>
                            <th className="text-left p-2">Decision</th>
                            <th className="text-left p-2">Rules Triggered</th>
                            <th className="text-left p-2">Risk Score</th>
                            <th className="text-left p-2">Time</th>
                            <th className="text-left p-2">Actions</th>
                          </tr>
                        </thead>
                        <tbody>
                          {(() => {
                            const baseTransactions = [
                              { id: 'TXN001234', amount: '$89.99', decision: 'Approved', rules: 'Velocity Check', score: 23, time: '14:32:45', region: 'north-america', currency: 'usd', cardBrand: 'visa', rule: 'velocity' },
                              { id: 'TXN001235', amount: '$456.78', decision: 'Blocked', rules: 'Geo-location, Amount', score: 87, time: '14:33:12', region: 'europe', currency: 'eur', cardBrand: 'mastercard', rule: 'geo-location' },
                              { id: 'TXN001236', amount: '$12.50', decision: 'Approved', rules: 'Device Check', score: 18, time: '14:33:45', region: 'apac', currency: 'jpy', cardBrand: 'visa', rule: 'device-fingerprint' },
                              { id: 'TXN001237', amount: '$234.56', decision: 'Manual Review', rules: 'BIN, Frequency', score: 65, time: '14:34:23', region: 'north-america', currency: 'usd', cardBrand: 'amex', rule: 'bin-check' },
                              { id: 'TXN001238', amount: '$78.90', decision: 'Approved', rules: 'None', score: 12, time: '14:35:01', region: 'europe', currency: 'gbp', cardBrand: 'visa', rule: 'none' },
                              { id: 'TXN001239', amount: '$189.45', decision: 'Blocked', rules: 'Geo-location, Velocity', score: 92, time: '14:35:34', region: 'latin-america', currency: 'usd', cardBrand: 'mastercard', rule: 'velocity' },
                              { id: 'TXN001240', amount: '$56.78', decision: 'Approved', rules: 'Device Fingerprint', score: 15, time: '14:36:12', region: 'north-america', currency: 'cad', cardBrand: 'visa', rule: 'device-fingerprint' },
                              { id: 'TXN001241', amount: '$1,245.00', decision: 'Manual Review', rules: 'Amount, BIN', score: 68, time: '14:36:45', region: 'europe', currency: 'eur', cardBrand: 'amex', rule: 'amount-threshold' },
                              { id: 'TXN001242', amount: '$323.45', decision: 'Blocked', rules: 'Frequency Analysis', score: 78, time: '14:37:23', region: 'apac', currency: 'jpy', cardBrand: 'discover', rule: 'frequency' },
                              { id: 'TXN001243', amount: '$45.67', decision: 'Approved', rules: 'Low Risk', score: 8, time: '14:38:01', region: 'north-america', currency: 'usd', cardBrand: 'visa', rule: 'none' },
                              { id: 'TXN001244', amount: '$876.54', decision: 'Blocked', rules: 'High Amount, Velocity', score: 94, time: '14:38:45', region: 'europe', currency: 'eur', cardBrand: 'mastercard', rule: 'velocity' },
                              { id: 'TXN001245', amount: '$123.78', decision: 'Approved', rules: 'Device Check', score: 22, time: '14:39:12', region: 'latin-america', currency: 'usd', cardBrand: 'visa', rule: 'device-fingerprint' }
                            ];

                            const filteredTransactions = baseTransactions.filter(txn => {
                              if (drilldownFilters.region !== 'all' && txn.region !== drilldownFilters.region) return false;
                              if (drilldownFilters.currency !== 'all' && txn.currency !== drilldownFilters.currency) return false;
                              if (drilldownFilters.cardBrand !== 'all' && txn.cardBrand !== drilldownFilters.cardBrand) return false;
                              if (drilldownFilters.rule !== 'all' && txn.rule !== drilldownFilters.rule) return false;
                              if (drilldownFilters.riskLevel !== 'all') {
                                if (drilldownFilters.riskLevel === 'low' && txn.score > 30) return false;
                                if (drilldownFilters.riskLevel === 'medium' && (txn.score <= 30 || txn.score > 70)) return false;
                                if (drilldownFilters.riskLevel === 'high' && txn.score <= 70) return false;
                              }
                              return true;
                            });
                            
                            return filteredTransactions.map((txn) => (
                              <tr key={txn.id} className="border-b hover:bg-gray-50">
                                <td className="p-2 font-mono">{txn.id}</td>
                                <td className="p-2">{txn.amount}</td>
                                <td className="p-2">
                                  <Badge variant={
                                    txn.decision === 'Approved' ? 'default' : 
                                    txn.decision === 'Blocked' ? 'destructive' : 'secondary'
                                  }>
                                    {txn.decision}
                                  </Badge>
                                </td>
                                <td className="p-2">{txn.rules}</td>
                                <td className="p-2">
                                  <span className={`font-bold ${
                                    txn.score > 70 ? 'text-red-600' : 
                                    txn.score > 40 ? 'text-yellow-600' : 'text-green-600'
                                  }`}>
                                    {txn.score}
                                  </span>
                                </td>
                                <td className="p-2 font-mono">{txn.time}</td>
                                <td className="p-2">
                                  <Button size="sm" variant="outline" className="text-xs">
                                    <Eye className="w-3 h-3 mr-1" />
                                    Details
                                  </Button>
                                </td>
                              </tr>
                            ));
                          })()}
                        </tbody>
                      </table>
                    </div>
                  </CardContent>
                </Card>
              </CardContent>
            </Card>
          )}
        </div>
      )}

      {/* Operations Dashboard */}
      {activeTab === 'operations' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm">Processing Efficiency</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="text-center p-3 bg-green-50 rounded-lg">
                    <div className="text-2xl font-bold text-green-600">98.7%</div>
                    <div className="text-xs text-gray-600">Success Rate</div>
                    <div className="text-xs text-green-600">+0.3%</div>
                  </div>
                  <div className="text-center p-3 bg-blue-50 rounded-lg">
                    <div className="text-2xl font-bold text-blue-600">1.2s</div>
                    <div className="text-xs text-gray-600">Avg Response Time</div>
                    <div className="text-xs text-green-600">-0.1s</div>
                  </div>
                  <div className="text-center p-3 bg-purple-50 rounded-lg">
                    <div className="text-2xl font-bold text-purple-600">99.9%</div>
                    <div className="text-xs text-gray-600">Uptime</div>
                    <div className="text-xs text-gray-500">24h</div>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="lg:col-span-3">
              <CardHeader>
                <CardTitle className="text-lg">System Performance Trends</CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={250}>
                  <ComposedChart data={[
                    { time: '00:00', throughput: 1200, latency: 120, errors: 5 },
                    { time: '04:00', throughput: 800, latency: 95, errors: 3 },
                    { time: '08:00', throughput: 2100, latency: 140, errors: 8 },
                    { time: '12:00', throughput: 2800, latency: 165, errors: 12 },
                    { time: '16:00', throughput: 3200, latency: 180, errors: 15 },
                    { time: '20:00', throughput: 2400, latency: 150, errors: 7 }
                  ]}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="time" />
                    <YAxis yAxisId="left" />
                    <YAxis yAxisId="right" orientation="right" />
                    <Tooltip />
                    <Legend />
                    <Bar yAxisId="left" dataKey="throughput" fill="#3b82f6" name="Throughput (TPS)" />
                    <Line yAxisId="right" type="monotone" dataKey="latency" stroke="#f59e0b" name="Latency (ms)" />
                    <Line yAxisId="right" type="monotone" dataKey="errors" stroke="#ef4444" name="Error Rate" />
                  </ComposedChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Resource Utilization</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {[
                    { name: 'CPU Usage', value: 68, color: 'bg-blue-500' },
                    { name: 'Memory', value: 45, color: 'bg-green-500' },
                    { name: 'Network I/O', value: 32, color: 'bg-yellow-500' },
                    { name: 'Database', value: 78, color: 'bg-purple-500' }
                  ].map((metric) => (
                    <div key={metric.name} className="flex items-center justify-between">
                      <span className="text-sm font-medium">{metric.name}</span>
                      <div className="flex items-center space-x-2">
                        <div className="w-32 h-2 bg-gray-200 rounded-full">
                          <div 
                            className={`h-2 ${metric.color} rounded-full`}
                            style={{ width: `${metric.value}%` }}
                          />
                        </div>
                        <span className="text-sm font-bold w-10">{metric.value}%</span>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Queue Status</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {[
                    { queue: 'Payment Processing', pending: 234, processing: 12, status: 'healthy' },
                    { queue: 'Risk Evaluation', pending: 89, processing: 5, status: 'healthy' },
                    { queue: 'Notifications', pending: 567, processing: 23, status: 'warning' },
                    { queue: 'Webhooks', pending: 45, processing: 3, status: 'healthy' }
                  ].map((queue) => (
                    <div key={queue.queue} className="p-3 border rounded-lg">
                      <div className="flex justify-between items-center mb-2">
                        <span className="font-medium text-sm">{queue.queue}</span>
                        <Badge variant={queue.status === 'healthy' ? 'default' : 'destructive'}>
                          {queue.status}
                        </Badge>
                      </div>
                      <div className="flex justify-between text-xs text-gray-600">
                        <span>Pending: {queue.pending}</span>
                        <span>Processing: {queue.processing}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      )}

      {/* Chargebacks Dashboard */}
      {activeTab === 'chargebacks' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm">Chargeback Metrics</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="text-center p-3 bg-red-50 rounded-lg">
                    <div className="text-2xl font-bold text-red-600">127</div>
                    <div className="text-xs text-gray-600">This Month</div>
                    <div className="text-xs text-green-600">-15.2%</div>
                  </div>
                  <div className="text-center p-3 bg-orange-50 rounded-lg">
                    <div className="text-2xl font-bold text-orange-600">0.48%</div>
                    <div className="text-xs text-gray-600">Chargeback Rate</div>
                    <div className="text-xs text-green-600">-0.12%</div>
                  </div>
                  <div className="text-center p-3 bg-purple-50 rounded-lg">
                    <div className="text-2xl font-bold text-purple-600">$89.4K</div>
                    <div className="text-xs text-gray-600">Lost Revenue</div>
                    <div className="text-xs text-green-600">-$12.3K</div>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="lg:col-span-3">
              <CardHeader>
                <CardTitle className="text-lg">Chargeback Trends & Recovery</CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={250}>
                  <ComposedChart data={[
                    { month: 'Jan', chargebacks: 145, recovered: 87, prevented: 23 },
                    { month: 'Feb', chargebacks: 132, recovered: 94, prevented: 31 },
                    { month: 'Mar', chargebacks: 158, recovered: 76, prevented: 28 },
                    { month: 'Apr', chargebacks: 143, recovered: 89, prevented: 35 },
                    { month: 'May', chargebacks: 127, recovered: 98, prevented: 42 },
                    { month: 'Jun', chargebacks: 119, recovered: 102, prevented: 38 }
                  ]}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="month" />
                    <YAxis />
                    <Tooltip />
                    <Legend />
                    <Bar dataKey="chargebacks" fill="#ef4444" name="Chargebacks" />
                    <Bar dataKey="recovered" fill="#10b981" name="Recovered" />
                    <Line type="monotone" dataKey="prevented" stroke="#3b82f6" name="Prevented" />
                  </ComposedChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Chargeback Reasons</CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={200}>
                  <PieChart>
                    <Pie
                      data={[
                        { name: 'Fraud', value: 45, color: '#ef4444' },
                        { name: 'Product Not Received', value: 25, color: '#f59e0b' },
                        { name: 'Unauthorized', value: 15, color: '#3b82f6' },
                        { name: 'Product Defective', value: 10, color: '#10b981' },
                        { name: 'Other', value: 5, color: '#6b7280' }
                      ]}
                      cx="50%"
                      cy="50%"
                      outerRadius={80}
                      dataKey="value"
                    >
                      {[
                        { name: 'Fraud', value: 45, color: '#ef4444' },
                        { name: 'Product Not Received', value: 25, color: '#f59e0b' },
                        { name: 'Unauthorized', value: 15, color: '#3b82f6' },
                        { name: 'Product Defective', value: 10, color: '#10b981' },
                        { name: 'Other', value: 5, color: '#6b7280' }
                      ].map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Prevention Strategies</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {[
                    { strategy: 'Enhanced Verification', effectiveness: 85, savings: '$23.4K' },
                    { strategy: 'Real-time Monitoring', effectiveness: 78, savings: '$18.9K' },
                    { strategy: 'Customer Communication', effectiveness: 92, savings: '$31.2K' },
                    { strategy: 'Dispute Response', effectiveness: 67, savings: '$12.7K' }
                  ].map((strategy) => (
                    <div key={strategy.strategy} className="p-3 border rounded-lg">
                      <div className="flex justify-between items-center mb-2">
                        <span className="font-medium text-sm">{strategy.strategy}</span>
                        <span className="text-xs font-bold text-green-600">{strategy.savings}</span>
                      </div>
                      <div className="flex items-center space-x-2">
                        <div className="flex-1 h-2 bg-gray-200 rounded-full">
                          <div 
                            className="h-2 bg-blue-500 rounded-full"
                            style={{ width: `${strategy.effectiveness}%` }}
                          />
                        </div>
                        <span className="text-xs font-bold">{strategy.effectiveness}%</span>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      )}

      {/* Authentication Dashboard */}
      {activeTab === 'authentication' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm">Auth Metrics</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="text-center p-3 bg-green-50 rounded-lg">
                    <div className="text-lg font-bold text-green-600">94.2%</div>
                    <div className="text-xs text-gray-600">Success Rate</div>
                  </div>
                  <div className="text-center p-3 bg-blue-50 rounded-lg">
                    <div className="text-lg font-bold text-blue-600">2.1s</div>
                    <div className="text-xs text-gray-600">Avg Auth Time</div>
                  </div>
                  <div className="text-center p-3 bg-yellow-50 rounded-lg">
                    <div className="text-lg font-bold text-yellow-600">12.3%</div>
                    <div className="text-xs text-gray-600">Friction Rate</div>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="lg:col-span-4">
              <CardHeader>
                <CardTitle className="text-lg">Authentication Methods Performance</CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={250}>
                  <BarChart data={[
                    { method: 'Biometric', success: 96.8, friction: 3.2, time: 1.1 },
                    { method: 'SMS OTP', success: 89.4, friction: 15.6, time: 45.3 },
                    { method: 'Push Auth', success: 94.1, friction: 8.2, time: 12.7 },
                    { method: 'Hardware Token', success: 97.2, friction: 2.1, time: 8.9 },
                    { method: 'Voice Call', success: 87.6, friction: 22.3, time: 78.5 }
                  ]}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="method" />
                    <YAxis />
                    <Tooltip />
                    <Legend />
                    <Bar dataKey="success" fill="#10b981" name="Success Rate %" />
                    <Bar dataKey="friction" fill="#f59e0b" name="Friction Rate %" />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Challenge Distribution</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {[
                    { challenge: 'No Challenge', percentage: 72, count: '18.4K' },
                    { challenge: 'OTP SMS', percentage: 18, count: '4.6K' },
                    { challenge: 'Biometric', percentage: 6, count: '1.5K' },
                    { challenge: 'Voice Call', percentage: 3, count: '0.8K' },
                    { challenge: 'Hardware Token', percentage: 1, count: '0.3K' }
                  ].map((item) => (
                    <div key={item.challenge} className="flex items-center justify-between p-2 border rounded">
                      <span className="text-sm font-medium">{item.challenge}</span>
                      <div className="flex items-center space-x-2">
                        <span className="text-xs text-gray-600">{item.count}</span>
                        <span className="text-sm font-bold">{item.percentage}%</span>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Friction Analysis</CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={200}>
                  <LineChart data={[
                    { hour: '00', friction: 8.2, abandonment: 12.1 },
                    { hour: '06', friction: 6.8, abandonment: 9.3 },
                    { hour: '12', friction: 15.4, abandonment: 18.7 },
                    { hour: '18', friction: 12.9, abandonment: 15.2 }
                  ]}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="hour" />
                    <YAxis />
                    <Tooltip />
                    <Line type="monotone" dataKey="friction" stroke="#f59e0b" name="Friction Rate" />
                    <Line type="monotone" dataKey="abandonment" stroke="#ef4444" name="Abandonment" />
                  </LineChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Setup Completion</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {[
                    { setup: 'Biometric Enrollment', completion: 78, users: '156K' },
                    { setup: 'Push Notifications', completion: 92, users: '184K' },
                    { setup: 'Backup Methods', completion: 45, users: '90K' },
                    { setup: 'Device Registration', completion: 87, users: '174K' }
                  ].map((setup) => (
                    <div key={setup.setup} className="space-y-2">
                      <div className="flex justify-between text-sm">
                        <span>{setup.setup}</span>
                        <span className="font-bold">{setup.completion}%</span>
                      </div>
                      <div className="w-full h-2 bg-gray-200 rounded-full">
                        <div 
                          className="h-2 bg-blue-500 rounded-full"
                          style={{ width: `${setup.completion}%` }}
                        />
                      </div>
                      <div className="text-xs text-gray-600">{setup.users} users</div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      )}

      {/* Executive Dashboard */}
      {activeTab === 'executive' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm">ROI Metrics</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="text-center p-3 bg-green-50 rounded-lg">
                    <div className="text-2xl font-bold text-green-600">284%</div>
                    <div className="text-xs text-gray-600">ROI</div>
                    <div className="text-xs text-green-600">+23%</div>
                  </div>
                  <div className="text-center p-3 bg-blue-50 rounded-lg">
                    <div className="text-2xl font-bold text-blue-600">$2.8M</div>
                    <div className="text-xs text-gray-600">Cost Savings</div>
                    <div className="text-xs text-green-600">+$340K</div>
                  </div>
                  <div className="text-center p-3 bg-purple-50 rounded-lg">
                    <div className="text-2xl font-bold text-purple-600">18 mo</div>
                    <div className="text-xs text-gray-600">Payback Period</div>
                    <div className="text-xs text-green-600">-3 mo</div>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="lg:col-span-3">
              <CardHeader>
                <CardTitle className="text-lg">Financial Impact Summary</CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={250}>
                  <ComposedChart data={[
                    { quarter: 'Q1 2023', revenue: 12.4, costs: 3.2, savings: 2.1, roi: 187 },
                    { quarter: 'Q2 2023', revenue: 14.7, costs: 3.8, savings: 2.8, roi: 215 },
                    { quarter: 'Q3 2023', revenue: 16.2, costs: 4.1, savings: 3.2, roi: 238 },
                    { quarter: 'Q4 2023', revenue: 18.9, costs: 4.5, savings: 3.9, roi: 267 },
                    { quarter: 'Q1 2024', revenue: 21.3, costs: 4.8, savings: 4.6, roi: 284 }
                  ]}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="quarter" />
                    <YAxis yAxisId="left" />
                    <YAxis yAxisId="right" orientation="right" />
                    <Tooltip />
                    <Legend />
                    <Bar yAxisId="left" dataKey="revenue" fill="#10b981" name="Revenue Protected ($M)" />
                    <Bar yAxisId="left" dataKey="costs" fill="#ef4444" name="System Costs ($M)" />
                    <Line yAxisId="right" type="monotone" dataKey="roi" stroke="#3b82f6" name="ROI %" strokeWidth={3} />
                  </ComposedChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Business Impact Areas</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {[
                    { area: 'Fraud Prevention', impact: '$8.9M', growth: '+32%', description: 'Prevented fraudulent transactions' },
                    { area: 'Operational Efficiency', impact: '$2.4M', growth: '+18%', description: 'Reduced manual review costs' },
                    { area: 'Customer Experience', impact: '$1.8M', growth: '+24%', description: 'Improved approval rates' },
                    { area: 'Compliance & Risk', impact: '$950K', growth: '+15%', description: 'Regulatory compliance savings' }
                  ].map((item) => (
                    <div key={item.area} className="p-4 border rounded-lg">
                      <div className="flex justify-between items-start mb-2">
                        <div>
                          <h4 className="font-semibold text-sm">{item.area}</h4>
                          <p className="text-xs text-gray-600">{item.description}</p>
                        </div>
                        <div className="text-right">
                          <div className="font-bold text-green-600">{item.impact}</div>
                          <div className="text-xs text-green-600">{item.growth}</div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Strategic Initiatives</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {[
                    { initiative: 'ML Model Enhancement', status: 'In Progress', completion: 75, budget: '$450K' },
                    { initiative: 'API Modernization', status: 'Completed', completion: 100, budget: '$280K' },
                    { initiative: 'Global Expansion', status: 'Planning', completion: 25, budget: '$1.2M' },
                    { initiative: 'Real-time Analytics', status: 'In Progress', completion: 60, budget: '$320K' }
                  ].map((item) => (
                    <div key={item.initiative} className="p-3 border rounded-lg">
                      <div className="flex justify-between items-center mb-2">
                        <span className="font-medium text-sm">{item.initiative}</span>
                        <Badge variant={item.status === 'Completed' ? 'default' : item.status === 'In Progress' ? 'secondary' : 'outline'}>
                          {item.status}
                        </Badge>
                      </div>
                      <div className="flex justify-between items-center mb-2">
                        <div className="flex-1 h-2 bg-gray-200 rounded-full mr-3">
                          <div 
                            className="h-2 bg-blue-500 rounded-full"
                            style={{ width: `${item.completion}%` }}
                          />
                        </div>
                        <span className="text-xs font-bold">{item.completion}%</span>
                      </div>
                      <div className="text-xs text-gray-600">Budget: {item.budget}</div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      )}

      </div>

      {/* Right-side Collapsible Filter Panel */}
      <div className={`fixed top-0 right-0 h-full bg-white shadow-xl border-l border-gray-200 transition-transform duration-300 z-40 ${
        showRightPanel ? 'translate-x-0' : 'translate-x-full'
      } w-80`}>
        <div className="p-6 h-full overflow-y-auto">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-semibold text-gray-900">Advanced Filters</h3>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setShowRightPanel(false)}
              className="h-8 w-8 p-0"
            >
              <X className="h-4 w-4" />
            </Button>
          </div>
          
          <div className="space-y-4">
            <div>
              <Label className="text-sm font-medium text-gray-700">Time Range</Label>
              <Select value={filters.timeRange} onValueChange={(value) => setFilters(prev => ({ ...prev, timeRange: value }))}>
                <SelectTrigger className="w-full mt-1">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="last24h">Last 24 Hours</SelectItem>
                  <SelectItem value="last7d">Last 7 Days</SelectItem>
                  <SelectItem value="last30d">Last 30 Days</SelectItem>
                  <SelectItem value="last90d">Last 90 Days</SelectItem>
                </SelectContent>
              </Select>
            </div>
            
            <div>
              <Label className="text-sm font-medium text-gray-700">Merchant</Label>
              <Select value={filters.merchantName} onValueChange={(value) => setFilters(prev => ({ ...prev, merchantName: value }))}>
                <SelectTrigger className="w-full mt-1">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Merchants</SelectItem>
                  <SelectItem value="amazon">Amazon</SelectItem>
                  <SelectItem value="walmart">Walmart</SelectItem>
                  <SelectItem value="target">Target</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label className="text-sm font-medium text-gray-700">Region</Label>
              <Select value={filters.region} onValueChange={(value) => setFilters(prev => ({ ...prev, region: value }))}>
                <SelectTrigger className="w-full mt-1">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Regions</SelectItem>
                  <SelectItem value="north-america">North America</SelectItem>
                  <SelectItem value="europe">Europe</SelectItem>
                  <SelectItem value="apac">APAC</SelectItem>
                  <SelectItem value="latin-america">Latin America</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label className="text-sm font-medium text-gray-700">Currency</Label>
              <Select value={filters.currency} onValueChange={(value) => setFilters(prev => ({ ...prev, currency: value }))}>
                <SelectTrigger className="w-full mt-1">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Currencies</SelectItem>
                  <SelectItem value="usd">USD</SelectItem>
                  <SelectItem value="eur">EUR</SelectItem>
                  <SelectItem value="gbp">GBP</SelectItem>
                  <SelectItem value="jpy">JPY</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label className="text-sm font-medium text-gray-700">Card Brand</Label>
              <Select value={filters.cardBrand} onValueChange={(value) => setFilters(prev => ({ ...prev, cardBrand: value }))}>
                <SelectTrigger className="w-full mt-1">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Brands</SelectItem>
                  <SelectItem value="visa">Visa</SelectItem>
                  <SelectItem value="mastercard">Mastercard</SelectItem>
                  <SelectItem value="amex">American Express</SelectItem>
                  <SelectItem value="discover">Discover</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label className="text-sm font-medium text-gray-700">Payment Method</Label>
              <Select value={filters.paymentMethod} onValueChange={(value) => setFilters(prev => ({ ...prev, paymentMethod: value }))}>
                <SelectTrigger className="w-full mt-1">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Methods</SelectItem>
                  <SelectItem value="credit-card">Credit Card</SelectItem>
                  <SelectItem value="debit-card">Debit Card</SelectItem>
                  <SelectItem value="digital-wallet">Digital Wallet</SelectItem>
                  <SelectItem value="bank-transfer">Bank Transfer</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label className="text-sm font-medium text-gray-700">Risk Level</Label>
              <Select value={filters.modelScoreRange} onValueChange={(value) => setFilters(prev => ({ ...prev, modelScoreRange: value }))}>
                <SelectTrigger className="w-full mt-1">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Risk Levels</SelectItem>
                  <SelectItem value="0-30">Low Risk (0-30)</SelectItem>
                  <SelectItem value="31-70">Medium Risk (31-70)</SelectItem>
                  <SelectItem value="71-100">High Risk (71-100)</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label className="text-sm font-medium text-gray-700">Country</Label>
              <Select value={filters.country} onValueChange={(value) => setFilters(prev => ({ ...prev, country: value }))}>
                <SelectTrigger className="w-full mt-1">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Countries</SelectItem>
                  <SelectItem value="us">United States</SelectItem>
                  <SelectItem value="ca">Canada</SelectItem>
                  <SelectItem value="gb">United Kingdom</SelectItem>
                  <SelectItem value="de">Germany</SelectItem>
                  <SelectItem value="fr">France</SelectItem>
                </SelectContent>
              </Select>
            </div>
            
            {/* Active Filters Display */}
            <div className="pt-4 border-t border-gray-200">
              <div className="mb-3">
                <span className="text-sm font-medium text-gray-700">Active Filters:</span>
              </div>
              <div className="flex flex-wrap gap-2 mb-4">
                {Object.entries(filters).map(([key, value]) => (
                  value !== 'all' && value !== undefined && value !== 'last24h' && (
                    <Badge key={key} variant="outline" className="text-xs">
                      {key.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase())}: {
                        value === 'north-america' ? 'North America' :
                        value === 'latin-america' ? 'Latin America' :
                        value === 'credit-card' ? 'Credit Card' :
                        value === 'debit-card' ? 'Debit Card' :
                        value === 'digital-wallet' ? 'Digital Wallet' :
                        value === 'bank-transfer' ? 'Bank Transfer' :
                        value.charAt(0).toUpperCase() + value.slice(1)
                      }
                    </Badge>
                  )
                ))}
                {Object.values(filters).every(v => v === 'all' || v === undefined || v === 'last24h') && (
                  <span className="text-xs text-gray-500 italic">No filters applied</span>
                )}
              </div>
              
              {Object.values(filters).some(value => value !== 'all' && value !== undefined && value !== 'last24h') && (
                <Button 
                  variant="outline" 
                  size="sm" 
                  onClick={() => setFilters({
                    timeRange: 'last24h',
                    merchantName: 'all',
                    mid: 'all',
                    region: 'all',
                    country: 'all',
                    currency: 'all',
                    cardBrand: 'all',
                    paymentMethod: 'all',
                    txnType: 'all',
                    mccCode: 'all',
                    dmProfile: 'all',
                    modelScoreRange: 'all',
                    customDateFrom: undefined,
                    customDateTo: undefined
                  })}
                  className="w-full"
                >
                  <X className="h-4 w-4 mr-2" />
                  Clear All Filters
                </Button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}