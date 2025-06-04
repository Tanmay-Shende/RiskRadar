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
  Filter, Download, MessageSquare, ChevronDown, ChevronUp, Brain, Sparkles,
  Target, CheckCircle, XCircle, Eye, CreditCard, Globe, MapPin, GripVertical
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
    approved: { count: 2698453, amount: 1762847293, rate: 94.77 },
    declined: { count: 148838, amount: 84446554, rate: 5.23 }
  },
  trends: {
    hourly: Array.from({ length: 24 }, (_, i) => ({
      time: `${i.toString().padStart(2, '0')}:00`,
      transactions: Math.floor(Math.random() * 50000) + 100000,
      accepted: Math.floor(Math.random() * 48000) + 96000,
      declined: Math.floor(Math.random() * 2000) + 3000,
      chargebacks: Math.floor(Math.random() * 100) + 200
    })),
    daily: Array.from({ length: 30 }, (_, i) => ({
      date: format(subDays(new Date(), 29 - i), 'MMM dd'),
      transactions: Math.floor(Math.random() * 200000) + 800000,
      accepted: Math.floor(Math.random() * 190000) + 770000,
      declined: Math.floor(Math.random() * 15000) + 25000,
      chargebacks: Math.floor(Math.random() * 500) + 1000
    }))
  }
};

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

const timeRangeOptions = [
  { value: 'last24h', label: 'Last 24 Hours' },
  { value: 'last1h', label: 'Last 1 Hour' },
  { value: 'today', label: 'Today' },
  { value: 'yesterday', label: 'Yesterday' },
  { value: 'lastWeek', label: 'Last Week' },
  { value: 'lastMonth', label: 'Last Month' },
  { value: 'last3Months', label: 'Last 3 Months' },
  { value: 'last6Months', label: 'Last 6 Months' },
  { value: 'last12Months', label: 'Last 12 Months' },
  { value: 'custom', label: 'Custom Range' }
];

const filterOptions = {
  merchants: ['Amazon Pay', 'PayPal', 'Stripe', 'Square', 'Adyen'],
  regions: ['North America', 'Europe', 'Asia Pacific', 'Latin America', 'Middle East'],
  countries: ['US', 'CA', 'UK', 'DE', 'FR', 'JP', 'AU', 'BR', 'MX'],
  currencies: ['USD', 'EUR', 'GBP', 'JPY', 'CAD', 'AUD', 'CHF'],
  cardBrands: ['Visa', 'Mastercard', 'American Express', 'Discover', 'JCB'],
  paymentMethods: ['Credit Card', 'Debit Card', 'Digital Wallet', 'Bank Transfer', 'BNPL'],
  txnTypes: ['E-commerce', 'POS', 'ATM', 'Online', 'Mobile', 'Recurring'],
  mccCodes: ['5411 - Grocery', '5814 - Restaurants', '5945 - Toys', '7011 - Hotels', '5812 - Eating'],
  dmProfiles: ['High Risk', 'Medium Risk', 'Low Risk', 'VIP', 'New Customer'],
  modelScoreRanges: ['0-20', '21-40', '41-60', '61-80', '81-100']
};

// Helper functions for formatting
const formatCurrency = (amount: number) => {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0
  }).format(amount);
};

const formatNumber = (value: number) => {
  return new Intl.NumberFormat('en-US').format(value);
};

// Dynamic AI insights generation based on actual data and filters
const generateAIInsights = (data: any, filters: KPIFilters) => {
  // Local formatting functions within the scope
  const formatCurrencyLocal = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(amount);
  };

  const formatNumberLocal = (value: number) => {
    return new Intl.NumberFormat('en-US').format(value);
  };

  const insights: Array<{
    type: string;
    icon: JSX.Element;
    title: string;
    description: string;
    color: string;
  }> = [];
  
  // Calculate key metrics for analysis
  const acceptanceRate = data.transactions.accepted.rate;
  const declineRate = data.transactions.declined.rate;
  const manualReviewRate = data.transactions.manualReview.rate;
  const chargebackCount = data.transactions.chargebacks.count;
  const totalVolume = data.transactions.total.amount;
  
  // Generate acceptance rate insights
  if (acceptanceRate < 85) {
    insights.push({
      type: "critical",
      icon: <AlertTriangle className="w-4 h-4" />,
      title: `Low acceptance rate: ${acceptanceRate}%`,
      description: `Acceptance rate is below optimal threshold. ${filters.region !== 'all' ? `In ${filters.region} region, ` : ''}consider reviewing risk rules for ${filters.cardBrand !== 'all' ? filters.cardBrand : 'all card brands'}.`,
      color: "text-red-600 bg-red-50 border-red-200"
    });
  } else if (acceptanceRate > 95) {
    insights.push({
      type: "opportunity",
      icon: <TrendingUp className="w-4 h-4" />,
      title: `Excellent acceptance rate: ${acceptanceRate}%`,
      description: `High acceptance rate indicates optimal fraud protection balance. ${filters.timeRange !== 'all' ? `Performance in ${filters.timeRange} period ` : ''}exceeds industry benchmarks.`,
      color: "text-green-600 bg-green-50 border-green-200"
    });
  }
  
  // Generate decline rate insights
  if (declineRate > 15) {
    insights.push({
      type: "pattern",
      icon: <Brain className="w-4 h-4" />,
      title: `High decline rate detected: ${declineRate}%`,
      description: `${filters.currency !== 'all' ? `${filters.currency} transactions` : 'Transactions'} showing elevated decline rates. ${filters.paymentMethod !== 'all' ? `${filters.paymentMethod} method` : 'Payment methods'} may need optimization.`,
      color: "text-orange-600 bg-orange-50 border-orange-200"
    });
  }
  
  // Generate manual review insights
  if (manualReviewRate > 8) {
    insights.push({
      type: "anomaly",
      icon: <Eye className="w-4 h-4" />,
      title: `High manual review rate: ${manualReviewRate}%`,
      description: `Manual review volume is elevated. ${filters.txnType !== 'all' ? `${filters.txnType} transactions` : 'Transaction patterns'} may indicate need for rule adjustments.`,
      color: "text-purple-600 bg-purple-50 border-purple-200"
    });
  } else if (manualReviewRate < 3) {
    insights.push({
      type: "opportunity",
      icon: <TrendingUp className="w-4 h-4" />,
      title: `Efficient review process: ${manualReviewRate}% manual review`,
      description: `Low manual review rate with ${data.transactions.manualReview.avgReviewTime} min average review time. Automation performing effectively.`,
      color: "text-green-600 bg-green-50 border-green-200"
    });
  }
  
  // Generate volume-based insights
  if (totalVolume > 50000000) { // $50M+
    insights.push({
      type: "pattern",
      icon: <DollarSign className="w-4 h-4" />,
      title: `High transaction volume: ${formatCurrencyLocal(totalVolume)}`,
      description: `Transaction volume indicates strong business performance. ${filters.region !== 'all' ? `${filters.region} region` : 'All regions'} contributing to growth.`,
      color: "text-blue-600 bg-blue-50 border-blue-200"
    });
  }
  
  // Generate chargeback insights
  if (chargebackCount > 100) {
    insights.push({
      type: "critical",
      icon: <AlertTriangle className="w-4 h-4" />,
      title: `Elevated chargeback count: ${formatNumberLocal(chargebackCount)}`,
      description: `Chargeback volume requires attention. ${data.transactions.chargebacks.fraudToSalesRatio}% fraud-to-sales ratio needs monitoring.`,
      color: "text-red-600 bg-red-50 border-red-200"
    });
  }
  
  // Generate filter-specific insights
  if (filters.region !== 'all') {
    insights.push({
      type: "pattern",
      icon: <Globe className="w-4 h-4" />,
      title: `Regional focus: ${filters.region} analysis`,
      description: `Filtered view shows ${filters.region} performance. Consider comparing with other regions for optimization opportunities.`,
      color: "text-indigo-600 bg-indigo-50 border-indigo-200"
    });
  }
  
  if (filters.cardBrand !== 'all') {
    insights.push({
      type: "pattern",
      icon: <CreditCard className="w-4 h-4" />,
      title: `Card brand analysis: ${filters.cardBrand}`,
      description: `${filters.cardBrand} specific performance metrics. Cross-brand comparison could reveal optimization strategies.`,
      color: "text-cyan-600 bg-cyan-50 border-cyan-200"
    });
  }
  
  // Ensure we have at least 4 insights, add generic ones if needed
  if (insights.length < 4) {
    insights.push({
      type: "opportunity",
      icon: <Brain className="w-4 h-4" />,
      title: "Data-driven optimization opportunity",
      description: `Current filter combination (${Object.values(filters).filter(v => v !== 'all').length} active filters) provides focused analysis for targeted improvements.`,
      color: "text-green-600 bg-green-50 border-green-200"
    });
  }
  
  return insights.slice(0, 4); // Return maximum 4 insights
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

export default function KPIAnalytics() {
  // Panel ordering state
  const [panelOrder, setPanelOrder] = useState([
    'transaction-analytics',
    'fraud-prevention', 
    'decision-analysis',
    'financial-impact',
    'distribution-overview',
    'cross-dimensional-analysis'
  ]);

  // Cross-dimensional analysis state
  const [crossAnalysis, setCrossAnalysis] = useState({
    primaryDimension: 'region',
    secondaryDimension: 'cardBrand',
    chartType: 'stacked-bar',
    metricType: 'count'
  });

  const [filters, setFilters] = useState<KPIFilters>({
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
  });

  const [showInsights, setShowInsights] = useState(false);
  const [activeMetric, setActiveMetric] = useState('count');
  const [aiQuery, setAiQuery] = useState('');
  const [savedViews, setSavedViews] = useState(['Default View', 'Fraud Focus', 'Volume Analysis']);

  // Drag and drop sensors
  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  // Handle drag end
  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;

    if (over && active.id !== over.id) {
      setPanelOrder((items) => {
        const oldIndex = items.indexOf(active.id as string);
        const newIndex = items.indexOf(over.id as string);
        return arrayMove(items, oldIndex, newIndex);
      });
    }
  };

  const updateFilter = (key: keyof KPIFilters, value: string | Date | undefined) => {
    setFilters(prev => ({ ...prev, [key]: value }));
  };

  // Generate time-based data according to selected time range
  const generateTimeBasedData = (timeRange: string, multiplier: number) => {
    switch (timeRange) {
      case 'last1h':
        return Array.from({ length: 60 }, (_, i) => ({
          time: `${Math.floor(i / 60) === 0 ? new Date().getHours() : new Date().getHours() - 1}:${(i % 60).toString().padStart(2, '0')}`,
          transactions: Math.floor((Math.random() * 5000 + 15000) * multiplier),
          transactionsAmount: Math.floor((Math.random() * 12000000 + 45000000) * multiplier),
          accepted: Math.floor((Math.random() * 4800 + 14500) * multiplier),
          acceptedAmount: Math.floor((Math.random() * 11500000 + 43200000) * multiplier),
          declined: Math.floor((Math.random() * 200 + 300) * multiplier),
          declinedAmount: Math.floor((Math.random() * 500000 + 1800000) * multiplier),
          chargebacks: Math.floor((Math.random() * 10 + 20) * multiplier),
          chargebacksAmount: Math.floor((Math.random() * 25000 + 75000) * multiplier)
        }));
      
      case 'today':
        return Array.from({ length: 24 }, (_, i) => ({
          time: `${i.toString().padStart(2, '0')}:00`,
          transactions: Math.floor((Math.random() * 50000 + 100000) * multiplier),
          transactionsAmount: Math.floor((Math.random() * 120000000 + 450000000) * multiplier),
          accepted: Math.floor((Math.random() * 48000 + 96000) * multiplier),
          acceptedAmount: Math.floor((Math.random() * 115000000 + 432000000) * multiplier),
          declined: Math.floor((Math.random() * 2000 + 3000) * multiplier),
          declinedAmount: Math.floor((Math.random() * 5000000 + 18000000) * multiplier),
          chargebacks: Math.floor((Math.random() * 100 + 200) * multiplier),
          chargebacksAmount: Math.floor((Math.random() * 250000 + 750000) * multiplier)
        }));
      
      case 'yesterday':
        return Array.from({ length: 24 }, (_, i) => ({
          time: `${i.toString().padStart(2, '0')}:00`,
          transactions: Math.floor((Math.random() * 45000 + 95000) * multiplier),
          transactionsAmount: Math.floor((Math.random() * 108000000 + 427500000) * multiplier),
          accepted: Math.floor((Math.random() * 43000 + 91000) * multiplier),
          acceptedAmount: Math.floor((Math.random() * 103000000 + 409500000) * multiplier),
          declined: Math.floor((Math.random() * 1800 + 2800) * multiplier),
          declinedAmount: Math.floor((Math.random() * 4500000 + 16200000) * multiplier),
          chargebacks: Math.floor((Math.random() * 90 + 180) * multiplier),
          chargebacksAmount: Math.floor((Math.random() * 225000 + 675000) * multiplier)
        }));
      
      case 'lastWeek':
        return Array.from({ length: 7 }, (_, i) => ({
          time: format(subDays(new Date(), 6 - i), 'EEE'),
          transactions: Math.floor((Math.random() * 800000 + 1200000) * multiplier),
          transactionsAmount: Math.floor((Math.random() * 1920000000 + 7200000000) * multiplier),
          accepted: Math.floor((Math.random() * 760000 + 1150000) * multiplier),
          acceptedAmount: Math.floor((Math.random() * 1824000000 + 6900000000) * multiplier),
          declined: Math.floor((Math.random() * 40000 + 45000) * multiplier),
          declinedAmount: Math.floor((Math.random() * 96000000 + 270000000) * multiplier),
          chargebacks: Math.floor((Math.random() * 2000 + 3500) * multiplier),
          chargebacksAmount: Math.floor((Math.random() * 4800000 + 15750000) * multiplier)
        }));
      
      case 'lastMonth':
        return Array.from({ length: 30 }, (_, i) => ({
          time: format(subDays(new Date(), 29 - i), 'MMM dd'),
          transactions: Math.floor((Math.random() * 200000 + 800000) * multiplier),
          transactionsAmount: Math.floor((Math.random() * 480000000 + 1800000000) * multiplier),
          accepted: Math.floor((Math.random() * 190000 + 770000) * multiplier),
          acceptedAmount: Math.floor((Math.random() * 456000000 + 1728000000) * multiplier),
          declined: Math.floor((Math.random() * 15000 + 25000) * multiplier),
          declinedAmount: Math.floor((Math.random() * 36000000 + 54000000) * multiplier),
          chargebacks: Math.floor((Math.random() * 500 + 1000) * multiplier),
          chargebacksAmount: Math.floor((Math.random() * 1200000 + 3600000) * multiplier)
        }));
      
      case 'last3Months':
        return Array.from({ length: 12 }, (_, i) => ({
          time: format(subMonths(new Date(), 11 - i), 'MMM'),
          transactions: Math.floor((Math.random() * 5000000 + 20000000) * multiplier),
          transactionsAmount: Math.floor((Math.random() * 12000000000 + 45000000000) * multiplier),
          accepted: Math.floor((Math.random() * 4800000 + 19200000) * multiplier),
          acceptedAmount: Math.floor((Math.random() * 11520000000 + 43200000000) * multiplier),
          declined: Math.floor((Math.random() * 200000 + 600000) * multiplier),
          declinedAmount: Math.floor((Math.random() * 480000000 + 1350000000) * multiplier),
          chargebacks: Math.floor((Math.random() * 15000 + 30000) * multiplier),
          chargebacksAmount: Math.floor((Math.random() * 36000000 + 135000000) * multiplier)
        }));
      
      case 'last6Months':
        return Array.from({ length: 6 }, (_, i) => ({
          time: format(subMonths(new Date(), 5 - i), 'MMM yyyy'),
          transactions: Math.floor((Math.random() * 15000000 + 60000000) * multiplier),
          transactionsAmount: Math.floor((Math.random() * 36000000000 + 135000000000) * multiplier),
          accepted: Math.floor((Math.random() * 14400000 + 57600000) * multiplier),
          acceptedAmount: Math.floor((Math.random() * 34560000000 + 129600000000) * multiplier),
          declined: Math.floor((Math.random() * 600000 + 1800000) * multiplier),
          declinedAmount: Math.floor((Math.random() * 1440000000 + 4050000000) * multiplier),
          chargebacks: Math.floor((Math.random() * 45000 + 90000) * multiplier),
          chargebacksAmount: Math.floor((Math.random() * 108000000 + 405000000) * multiplier)
        }));
      
      case 'last12Months':
        return Array.from({ length: 12 }, (_, i) => ({
          time: format(subMonths(new Date(), 11 - i), 'MMM yyyy'),
          transactions: Math.floor((Math.random() * 20000000 + 80000000) * multiplier),
          transactionsAmount: Math.floor((Math.random() * 48000000000 + 180000000000) * multiplier),
          accepted: Math.floor((Math.random() * 19200000 + 76800000) * multiplier),
          acceptedAmount: Math.floor((Math.random() * 46080000000 + 172800000000) * multiplier),
          declined: Math.floor((Math.random() * 800000 + 2400000) * multiplier),
          declinedAmount: Math.floor((Math.random() * 1920000000 + 5400000000) * multiplier),
          chargebacks: Math.floor((Math.random() * 60000 + 120000) * multiplier),
          chargebacksAmount: Math.floor((Math.random() * 144000000 + 540000000) * multiplier)
        }));
      
      default: // last24h
        return Array.from({ length: 24 }, (_, i) => ({
          time: `${i.toString().padStart(2, '0')}:00`,
          transactions: Math.floor((Math.random() * 50000 + 100000) * multiplier),
          transactionsAmount: Math.floor((Math.random() * 120000000 + 450000000) * multiplier),
          accepted: Math.floor((Math.random() * 48000 + 96000) * multiplier),
          acceptedAmount: Math.floor((Math.random() * 115000000 + 432000000) * multiplier),
          declined: Math.floor((Math.random() * 2000 + 3000) * multiplier),
          declinedAmount: Math.floor((Math.random() * 5000000 + 18000000) * multiplier),
          chargebacks: Math.floor((Math.random() * 100 + 200) * multiplier),
          chargebacksAmount: Math.floor((Math.random() * 250000 + 750000) * multiplier)
        }));
    }
  };

  // Generate filtered data based on current filters
  const getFilteredData = useMemo(() => {
    let multiplier = 1;
    
    // Apply filter-based multipliers
    if (filters.region !== 'all') {
      const regionMultipliers = {
        'North America': 1.2,
        'Europe': 0.9,
        'Asia Pacific': 1.1,
        'Latin America': 0.8,
        'Middle East': 0.7
      };
      multiplier *= regionMultipliers[filters.region as keyof typeof regionMultipliers] || 1;
    }

    if (filters.cardBrand !== 'all') {
      const brandMultipliers = {
        'Visa': 1.3,
        'Mastercard': 1.1,
        'American Express': 0.7,
        'Discover': 0.4
      };
      multiplier *= brandMultipliers[filters.cardBrand as keyof typeof brandMultipliers] || 1;
    }

    if (filters.currency !== 'all') {
      const currencyMultipliers = {
        'EUR': 0.85,
        'GBP': 0.6,
        'JPY': 1.4,
        'CAD': 1.05,
        'AUD': 0.95
      };
      multiplier *= currencyMultipliers[filters.currency as keyof typeof currencyMultipliers] || 1;
    }

    if (filters.txnType !== 'all') {
      const txnTypeMultipliers = {
        'E-commerce': 1.2,
        'POS': 0.8,
        'ATM': 0.6,
        'Online': 1.15,
        'Mobile': 1.25,
        'Recurring': 0.9
      };
      multiplier *= txnTypeMultipliers[filters.txnType as keyof typeof txnTypeMultipliers] || 1;
    }

    if (filters.paymentMethod !== 'all') {
      const paymentMethodMultipliers = {
        'Credit Card': 1.1,
        'Debit Card': 0.9,
        'Digital Wallet': 1.3,
        'Bank Transfer': 0.7,
        'BNPL': 1.4
      };
      multiplier *= paymentMethodMultipliers[filters.paymentMethod as keyof typeof paymentMethodMultipliers] || 1;
    }

    // Generate time-based trends data
    const timeBasedData = generateTimeBasedData(filters.timeRange, multiplier);

    // Calculate totals based on aggregated time range data
    const totalTransactions = timeBasedData.reduce((sum, d) => sum + d.transactions, 0);
    const totalAccepted = timeBasedData.reduce((sum, d) => sum + d.accepted, 0);
    const totalDeclined = timeBasedData.reduce((sum, d) => sum + d.declined, 0);
    const totalChargebacks = timeBasedData.reduce((sum, d) => sum + d.chargebacks, 0);
    
    const totalTransactionsAmount = timeBasedData.reduce((sum, d) => sum + d.transactionsAmount, 0);
    const totalAcceptedAmount = timeBasedData.reduce((sum, d) => sum + d.acceptedAmount, 0);
    const totalDeclinedAmount = timeBasedData.reduce((sum, d) => sum + d.declinedAmount, 0);
    const totalChargebacksAmount = timeBasedData.reduce((sum, d) => sum + d.chargebacksAmount, 0);

    const manualReviewCount = Math.floor(totalTransactions * 0.15); // 15% of transactions go to manual review
    const manualReviewAmount = Math.floor(totalTransactionsAmount * 0.15);

    return {
      transactions: {
        total: {
          count: totalTransactions,
          amount: totalTransactionsAmount,
          rate: 100
        },
        accepted: {
          count: totalAccepted,
          amount: totalAcceptedAmount,
          rate: totalTransactions > 0 ? Number(((totalAccepted / totalTransactions) * 100).toFixed(1)) : 0
        },
        declined: {
          count: totalDeclined,
          amount: totalDeclinedAmount,
          rate: totalTransactions > 0 ? Number(((totalDeclined / totalTransactions) * 100).toFixed(1)) : 0
        },
        manualReview: {
          count: manualReviewCount,
          amount: manualReviewAmount,
          rate: totalTransactions > 0 ? Number(((manualReviewCount / totalTransactions) * 100).toFixed(1)) : 0,
          avgReviewTime: Number((4.5 + Math.random() * 2).toFixed(1)) // 4.5-6.5 minutes
        },
        chargebacks: {
          count: totalChargebacks,
          amount: totalChargebacksAmount,
          fraudToSalesRatio: totalTransactionsAmount > 0 ? Number(((totalChargebacksAmount / totalTransactionsAmount) * 100).toFixed(3)) : 0
        }
      },
      issuer: {
        approved: {
          count: totalAccepted, // Issuer approved = accepted transactions
          amount: totalAcceptedAmount,
          rate: totalTransactions > 0 ? Number(((totalAccepted / totalTransactions) * 100).toFixed(1)) : 0
        },
        declined: {
          count: totalDeclined, // Issuer declined = declined transactions
          amount: totalDeclinedAmount,
          rate: totalTransactions > 0 ? Number(((totalDeclined / totalTransactions) * 100).toFixed(1)) : 0
        }
      },
      trends: {
        data: timeBasedData,
        // Keep legacy properties for backward compatibility
        hourly: timeBasedData,
        daily: timeBasedData
      }
    };
  }, [filters]);

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(amount);
  };

  const formatNumber = (value: number) => {
    return new Intl.NumberFormat('en-US').format(value);
  };

  const getActiveFiltersCount = () => {
    return Object.values(filters).filter(v => v !== 'all' && v !== undefined && v !== '').length - 1; // -1 for timeRange
  };

  // Generate dynamic AI insights based on current data and filters
  const aiInsights = generateAIInsights(getFilteredData, filters);

  // Panel render function
  const renderPanel = (panelId: string) => {
    switch (panelId) {
      case 'transaction-analytics':
        return (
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
                          formatCurrency(getFilteredData.transactions.total.amount) :
                          formatNumber(getFilteredData.transactions.total.count)
                        }
                      </div>
                      <div className="text-xs text-green-600">+12.5% vs last period</div>
                    </div>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={300}>
                    <ComposedChart data={getFilteredData.trends.data.map((item, index) => ({
                      ...item,
                      changePercent: index > 0 ? 
                        ((activeMetric === 'amount' ? item.transactionsAmount : item.transactions) - 
                         (activeMetric === 'amount' ? getFilteredData.trends.data[index - 1].transactionsAmount : getFilteredData.trends.data[index - 1].transactions)) / 
                        (activeMetric === 'amount' ? getFilteredData.trends.data[index - 1].transactionsAmount : getFilteredData.trends.data[index - 1].transactions) * 100 : 0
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
                        Accept Rate: {getFilteredData.transactions.accepted.rate}%
                      </div>
                    </div>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={300}>
                    <ComposedChart data={getFilteredData.trends.data}>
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
        );

      case 'fraud-prevention':
        return (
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
                    <div className="text-lg font-bold text-red-600">{formatNumber(getFilteredData.transactions.declined.count)}</div>
                    <div className="text-xs text-gray-600">Transactions Declined</div>
                    <div className="text-xs text-green-600">-5.2%</div>
                  </div>
                  <div className="text-center p-3 bg-orange-50 rounded-lg">
                    <div className="text-lg font-bold text-orange-600">{formatCurrency(getFilteredData.transactions.declined.amount)}</div>
                    <div className="text-xs text-gray-600">Amount Saved</div>
                    <div className="text-xs text-green-600">-3.8%</div>
                  </div>
                  <div className="text-center p-3 bg-purple-50 rounded-lg">
                    <div className="text-lg font-bold text-purple-600">{getFilteredData.transactions.declined.rate}%</div>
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
                        {((getFilteredData.transactions.declined.amount / getFilteredData.transactions.total.amount) * 100).toFixed(2)}%
                      </div>
                      <div className="text-xs text-gray-600">Fraud Prevention Rate</div>
                    </div>
                  </CardTitle>
                </CardHeader>
                <CardContent className="pt-0">
                  <ResponsiveContainer width="100%" height={220}>
                    <ComposedChart data={getFilteredData.trends.data}>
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
        );

      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 p-6 space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">KPI Analytics Dashboard</h1>
          <p className="text-gray-600 mt-1">Real-time payment processing metrics and insights</p>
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

      {/* AI Insights Section */}
      <Card>
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between cursor-pointer" onClick={() => setShowInsights(!showInsights)}>
            <div className="flex items-center space-x-2">
              <Sparkles className="w-5 h-5 text-purple-600" />
              <CardTitle className="text-lg">AI-Generated Insights</CardTitle>
              <Badge variant="secondary" className="text-xs">
                {aiInsights.length} insights
              </Badge>
            </div>
            {showInsights ? (
              <ChevronUp className="w-5 h-5 text-gray-500" />
            ) : (
              <ChevronDown className="w-5 h-5 text-gray-500" />
            )}
          </div>
        </CardHeader>
        
        {showInsights && (
          <CardContent className="pt-0">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
              {aiInsights.map((insight, index) => (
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
                  placeholder="Ask AI about your data... (e.g., 'Show me decline patterns by region')"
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
          </CardContent>
        )}
      </Card>

      {/* Filters Section */}
      <Card>
        <CardContent className="p-6">
          <div className="flex items-center gap-2 mb-4">
            <Filter className="w-5 h-5 text-gray-600" />
            <h3 className="font-semibold">Filters & Dimensions</h3>
            <Badge variant="outline" className="ml-auto">
              {getActiveFiltersCount()} active
            </Badge>
          </div>
          
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
            <div>
              <Label className="text-sm font-medium">Time Range</Label>
              <Select value={filters.timeRange} onValueChange={(value) => updateFilter('timeRange', value)}>
                <SelectTrigger className="w-full mt-1">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {timeRangeOptions.map(option => (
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
                <SelectTrigger className="w-full mt-1">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Regions</SelectItem>
                  {filterOptions.regions.map(region => (
                    <SelectItem key={region} value={region}>{region}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label className="text-sm font-medium">Card Brand</Label>
              <Select value={filters.cardBrand} onValueChange={(value) => updateFilter('cardBrand', value)}>
                <SelectTrigger className="w-full mt-1">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Brands</SelectItem>
                  {filterOptions.cardBrands.map(brand => (
                    <SelectItem key={brand} value={brand}>{brand}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label className="text-sm font-medium">Currency</Label>
              <Select value={filters.currency} onValueChange={(value) => updateFilter('currency', value)}>
                <SelectTrigger className="w-full mt-1">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Currencies</SelectItem>
                  {filterOptions.currencies.map(currency => (
                    <SelectItem key={currency} value={currency}>{currency}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label className="text-sm font-medium">Transaction Type</Label>
              <Select value={filters.txnType} onValueChange={(value) => updateFilter('txnType', value)}>
                <SelectTrigger className="w-full mt-1">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Types</SelectItem>
                  {filterOptions.txnTypes.map(type => (
                    <SelectItem key={type} value={type}>{type}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label className="text-sm font-medium">Payment Method</Label>
              <Select value={filters.paymentMethod} onValueChange={(value) => updateFilter('paymentMethod', value)}>
                <SelectTrigger className="w-full mt-1">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Methods</SelectItem>
                  {filterOptions.paymentMethods.map(method => (
                    <SelectItem key={method} value={method}>{method}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Show active filters */}
          {getActiveFiltersCount() > 0 && (
            <div className="mt-4 p-3 bg-blue-50 rounded-lg">
              <p className="text-sm font-medium text-blue-800 mb-2">Active Filters:</p>
              <div className="flex flex-wrap gap-2">
                {filters.region !== 'all' && (
                  <Badge variant="outline" className="bg-white">
                    <Globe className="w-3 h-3 mr-1" />
                    Region: {filters.region}
                  </Badge>
                )}
                {filters.cardBrand !== 'all' && (
                  <Badge variant="outline" className="bg-white">
                    <CreditCard className="w-3 h-3 mr-1" />
                    Card: {filters.cardBrand}
                  </Badge>
                )}
                {filters.currency !== 'all' && (
                  <Badge variant="outline" className="bg-white">
                    <DollarSign className="w-3 h-3 mr-1" />
                    Currency: {filters.currency}
                  </Badge>
                )}
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* KPI Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Transactions</CardTitle>
            <Activity className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatNumber(getFilteredData.transactions.total.count)}</div>
            <div className="text-xs text-green-600 flex items-center mt-1">
              <TrendingUp className="h-3 w-3 mr-1" />
              +12.5% from last period
            </div>
            <div className="text-xs text-gray-500 mt-1">
              Volume: {formatCurrency(getFilteredData.transactions.total.amount)}
            </div>
            {/* Mini trend chart */}
            <div className="mt-3">
              <ResponsiveContainer width="100%" height={40}>
                <LineChart data={getFilteredData.trends.data.slice(-7)}>
                  <Tooltip 
                    content={({ active, payload, label }) => {
                      if (active && payload && payload.length) {
                        return (
                          <div className="bg-white p-2 border rounded shadow-lg text-xs">
                            <p className="font-medium">{label}</p>
                            <p className="text-blue-600">
                              Transactions: {formatNumber(Number(payload[0].value || 0))}
                            </p>
                          </div>
                        );
                      }
                      return null;
                    }}
                  />
                  <Line 
                    type="monotone" 
                    dataKey="transactions" 
                    stroke="#3b82f6" 
                    strokeWidth={2}
                    dot={false}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Acceptance Rate</CardTitle>
            <CheckCircle className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">{getFilteredData.transactions.accepted.rate}%</div>
            <div className="text-xs text-green-600 flex items-center mt-1">
              <TrendingUp className="h-3 w-3 mr-1" />
              +0.8% from last period
            </div>
            <div className="text-xs text-gray-500 mt-1">
              {formatNumber(getFilteredData.transactions.accepted.count)} transactions
            </div>
            {/* Mini trend chart */}
            <div className="mt-3">
              <ResponsiveContainer width="100%" height={40}>
                <LineChart data={getFilteredData.trends.data.slice(-7).map(d => ({ 
                  ...d, 
                  acceptanceRate: Math.round((d.accepted / d.transactions) * 100) 
                }))}>
                  <Tooltip 
                    content={({ active, payload, label }) => {
                      if (active && payload && payload.length) {
                        const data = payload[0].payload;
                        return (
                          <div className="bg-white p-2 border rounded shadow-lg text-xs">
                            <p className="font-medium">{label}</p>
                            <p className="text-green-600">
                              Acceptance Rate: {payload[0].value}%
                            </p>
                            <p className="text-gray-600">
                              Accepted: {formatNumber(data.accepted)}
                            </p>
                            <p className="text-gray-600">
                              Total: {formatNumber(data.transactions)}
                            </p>
                          </div>
                        );
                      }
                      return null;
                    }}
                  />
                  <Line 
                    type="monotone" 
                    dataKey="acceptanceRate" 
                    stroke="#10b981" 
                    strokeWidth={2}
                    dot={false}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Decline Rate</CardTitle>
            <XCircle className="h-4 w-4 text-red-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">{getFilteredData.transactions.declined.rate}%</div>
            <div className="text-xs text-red-600 flex items-center mt-1">
              <TrendingDown className="h-3 w-3 mr-1" />
              -0.8% from last period
            </div>
            <div className="text-xs text-gray-500 mt-1">
              {formatNumber(getFilteredData.transactions.declined.count)} transactions
            </div>
            {/* Mini trend chart */}
            <div className="mt-3">
              <ResponsiveContainer width="100%" height={40}>
                <LineChart data={getFilteredData.trends.data.slice(-7).map(d => ({ 
                  ...d, 
                  declineRate: Math.round((d.declined / d.transactions) * 100) 
                }))}>
                  <Tooltip 
                    content={({ active, payload, label }) => {
                      if (active && payload && payload.length) {
                        const data = payload[0].payload;
                        return (
                          <div className="bg-white p-2 border rounded shadow-lg text-xs">
                            <p className="font-medium">{label}</p>
                            <p className="text-red-600">
                              Decline Rate: {Number(payload[0].value || 0)}%
                            </p>
                            <p className="text-gray-600">
                              Declined: {formatNumber(data.declined)}
                            </p>
                            <p className="text-gray-600">
                              Total: {formatNumber(data.transactions)}
                            </p>
                          </div>
                        );
                      }
                      return null;
                    }}
                  />
                  <Line 
                    type="monotone" 
                    dataKey="declineRate" 
                    stroke="#ef4444" 
                    strokeWidth={2}
                    dot={false}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Manual Review Rate</CardTitle>
            <Eye className="h-4 w-4 text-orange-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-orange-600">{getFilteredData.transactions.manualReview.rate}%</div>
            <div className="text-xs text-green-600 flex items-center mt-1">
              <TrendingDown className="h-3 w-3 mr-1" />
              -0.3% from last period
            </div>
            <div className="text-xs text-gray-500 mt-1">
              Avg review: {getFilteredData.transactions.manualReview.avgReviewTime} min
            </div>
            {/* Mini trend chart */}
            <div className="mt-3">
              <ResponsiveContainer width="100%" height={40}>
                <LineChart data={getFilteredData.trends.data.slice(-7)}>
                  <Tooltip 
                    content={({ active, payload, label }) => {
                      if (active && payload && payload.length) {
                        const data = payload[0].payload;
                        return (
                          <div className="bg-white p-2 border rounded shadow-lg text-xs">
                            <p className="font-medium">{label}</p>
                            <p className="text-orange-600">
                              Chargebacks: {formatNumber(Number(payload[0].value || 0))}
                            </p>
                            <p className="text-gray-600">
                              Review Rate: {getFilteredData.transactions.manualReview.rate}%
                            </p>
                            <p className="text-gray-600">
                              Avg Review: {getFilteredData.transactions.manualReview.avgReviewTime} min
                            </p>
                          </div>
                        );
                      }
                      return null;
                    }}
                  />
                  <Line 
                    type="monotone" 
                    dataKey="chargebacks" 
                    stroke="#f59e0b" 
                    strokeWidth={2}
                    dot={false}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Transaction Volume Section */}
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
                      formatCurrency(getFilteredData.transactions.total.amount) :
                      formatNumber(getFilteredData.transactions.total.count)
                    }
                  </div>
                  <div className="text-xs text-green-600">+12.5% vs last period</div>
                </div>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <ComposedChart data={getFilteredData.trends.data.map((item, index) => ({
                  ...item,
                  changePercent: index > 0 ? 
                    ((activeMetric === 'amount' ? item.transactionsAmount : item.transactions) - 
                     (activeMetric === 'amount' ? getFilteredData.trends.data[index - 1].transactionsAmount : getFilteredData.trends.data[index - 1].transactions)) / 
                    (activeMetric === 'amount' ? getFilteredData.trends.data[index - 1].transactionsAmount : getFilteredData.trends.data[index - 1].transactions) * 100 : 0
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
                    Accept Rate: {getFilteredData.transactions.accepted.rate}%
                  </div>
                </div>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <ComposedChart data={getFilteredData.trends.data}>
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

      {/* Fraud Prevention Section - Compact Layout */}
      <div className="space-y-4">
        <div>
          <h2 className="text-xl font-bold text-gray-900">Fraud Prevention</h2>
          <p className="text-sm text-gray-600">Track declined transactions and fraud prevention effectiveness</p>
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-10 gap-4">
          {/* Fraud Prevention Metrics - 30% width */}
          <Card className="lg:col-span-3">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm">Prevention Metrics</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 pt-0">
              <div className="text-center p-3 bg-red-50 rounded-lg">
                <div className="text-lg font-bold text-red-600">{formatNumber(getFilteredData.transactions.declined.count)}</div>
                <div className="text-xs text-gray-600">Transactions Declined</div>
                <div className="text-xs text-green-600">-5.2%</div>
              </div>
              <div className="text-center p-3 bg-orange-50 rounded-lg">
                <div className="text-lg font-bold text-orange-600">{formatCurrency(getFilteredData.transactions.declined.amount)}</div>
                <div className="text-xs text-gray-600">Amount Saved</div>
                <div className="text-xs text-green-600">-3.8%</div>
              </div>
              <div className="text-center p-3 bg-purple-50 rounded-lg">
                <div className="text-lg font-bold text-purple-600">{getFilteredData.transactions.declined.rate}%</div>
                <div className="text-xs text-gray-600">Decline Rate</div>
                <div className="text-xs text-green-600">-1.2%</div>
              </div>
            </CardContent>
          </Card>

          {/* Fraud Prevention Trends - 70% width */}
          <Card className="lg:col-span-7">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm flex items-center justify-between">
                <div className="flex items-center">
                  <div className="w-2 h-2 bg-red-500 rounded-full mr-2"></div>
                  Fraud Prevention Trends
                </div>
                <div className="text-right">
                  <div className="text-sm font-bold text-red-600">
                    {((getFilteredData.transactions.declined.amount / getFilteredData.transactions.total.amount) * 100).toFixed(2)}%
                  </div>
                  <div className="text-xs text-gray-600">Fraud Prevention Rate</div>
                </div>
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-0">
              <ResponsiveContainer width="100%" height={220}>
                <ComposedChart data={getFilteredData.trends.data}>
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

      {/* Decision Analysis Section */}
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
                {/* Decision Metrics Cards */}
                <div className="grid grid-cols-3 gap-4">
                  <div className="text-center p-4 bg-green-50 rounded-lg border-l-4 border-green-500">
                    <div className="text-2xl font-bold text-green-600">
                      {formatNumber(getFilteredData.transactions.accepted.count)}
                    </div>
                    <div className="text-sm text-gray-600">Accepted</div>
                    <div className="text-xs text-green-600 mt-1">
                      {((getFilteredData.transactions.accepted.count / 
                        (getFilteredData.transactions.accepted.count + 
                         getFilteredData.transactions.declined.count + 
                         getFilteredData.transactions.manualReview.count)) * 100).toFixed(1)}%
                    </div>
                  </div>
                  <div className="text-center p-4 bg-red-50 rounded-lg border-l-4 border-red-500">
                    <div className="text-2xl font-bold text-red-600">
                      {formatNumber(getFilteredData.transactions.declined.count)}
                    </div>
                    <div className="text-sm text-gray-600">Declined</div>
                    <div className="text-xs text-red-600 mt-1">
                      {((getFilteredData.transactions.declined.count / 
                        (getFilteredData.transactions.accepted.count + 
                         getFilteredData.transactions.declined.count + 
                         getFilteredData.transactions.manualReview.count)) * 100).toFixed(1)}%
                    </div>
                  </div>
                  <div className="text-center p-4 bg-yellow-50 rounded-lg border-l-4 border-yellow-500">
                    <div className="text-2xl font-bold text-yellow-600">
                      {formatNumber(getFilteredData.transactions.manualReview.count)}
                    </div>
                    <div className="text-sm text-gray-600">Manual Review</div>
                    <div className="text-xs text-yellow-600 mt-1">
                      {((getFilteredData.transactions.manualReview.count / 
                        (getFilteredData.transactions.accepted.count + 
                         getFilteredData.transactions.declined.count + 
                         getFilteredData.transactions.manualReview.count)) * 100).toFixed(1)}%
                    </div>
                  </div>
                </div>

                {/* Visual Progress Bars */}
                <div className="space-y-4">
                  {[
                    { 
                      name: 'Accepted', 
                      value: getFilteredData.transactions.accepted.count, 
                      color: 'bg-green-500',
                      bgColor: 'bg-green-100'
                    },
                    { 
                      name: 'Declined', 
                      value: getFilteredData.transactions.declined.count, 
                      color: 'bg-red-500',
                      bgColor: 'bg-red-100'
                    },
                    { 
                      name: 'Manual Review', 
                      value: getFilteredData.transactions.manualReview.count, 
                      color: 'bg-yellow-500',
                      bgColor: 'bg-yellow-100'
                    }
                  ].map((item, index) => {
                    const total = getFilteredData.transactions.accepted.count + 
                                  getFilteredData.transactions.declined.count + 
                                  getFilteredData.transactions.manualReview.count;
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
                <AreaChart data={getFilteredData.trends.data}>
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

      {/* Issuer Performance Section */}
      {/* Combined Financial Impact, Issuer Performance & Risk Analysis */}
      <div className="space-y-4">
        <div>
          <h2 className="text-xl font-bold text-gray-900">Financial Impact, Issuer Performance & Risk Analysis</h2>
          <p className="text-sm text-gray-600">Track financial performance, issuer metrics, chargebacks, and risk analysis</p>
        </div>
        
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-4">
          {/* Financial Impact Chart with Issuer Trends */}
          <Card className="lg:col-span-3">
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center justify-between text-base">
                <div className="flex items-center">
                  <div className="w-2 h-2 bg-green-500 rounded-full mr-2"></div>
                  Financial Impact & Issuer Trends
                </div>
                <div className="text-right">
                  <div className="text-lg font-bold text-green-600">
                    {formatCurrency(getFilteredData.transactions.total.amount)}
                  </div>
                  <div className="text-xs text-green-600">Total Volume</div>
                </div>
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-0">
              <ResponsiveContainer width="100%" height={280}>
                <ComposedChart data={getFilteredData.trends.data}>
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

          {/* Issuer Performance Metrics */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm">Issuer Metrics</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 pt-0">
              <div className="text-center p-3 bg-green-50 rounded-lg">
                <div className="text-lg font-bold text-green-600">{getFilteredData.issuer.approved.rate}%</div>
                <div className="text-xs text-gray-600">Approval Rate</div>
                <div className="text-xs text-gray-500">{formatNumber(getFilteredData.issuer.approved.count)}</div>
              </div>
              <div className="text-center p-3 bg-red-50 rounded-lg">
                <div className="text-lg font-bold text-red-600">{getFilteredData.issuer.declined.rate}%</div>
                <div className="text-xs text-gray-600">Decline Rate</div>
                <div className="text-xs text-gray-500">{formatNumber(getFilteredData.issuer.declined.count)}</div>
              </div>
              <div className="text-center p-3 bg-blue-50 rounded-lg">
                <div className="text-lg font-bold text-blue-600">{Math.round((getFilteredData.issuer.approved.rate / (getFilteredData.issuer.approved.rate + getFilteredData.issuer.declined.rate)) * 100)}%</div>
                <div className="text-xs text-gray-600">Success Rate</div>
                <div className="text-xs text-green-600">+2.1%</div>
              </div>
            </CardContent>
          </Card>

          {/* Risk Metrics */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm">Risk Metrics</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 pt-0">
              <div className="text-center p-3 bg-red-50 rounded-lg">
                <div className="text-lg font-bold text-red-600">{formatNumber(getFilteredData.transactions.chargebacks.count)}</div>
                <div className="text-xs text-gray-600">Chargebacks</div>
                <div className="text-xs text-green-600">-12.3%</div>
              </div>
              <div className="text-center p-3 bg-orange-50 rounded-lg">
                <div className="text-lg font-bold text-orange-600">{getFilteredData.transactions.chargebacks.fraudToSalesRatio}%</div>
                <div className="text-xs text-gray-600">Fraud-to-Sales</div>
                <div className="text-xs text-green-600">-0.08%</div>
              </div>
              <div className="text-center p-3 bg-purple-50 rounded-lg">
                <div className="text-lg font-bold text-purple-600">{formatCurrency(getFilteredData.transactions.chargebacks.amount)}</div>
                <div className="text-xs text-gray-600">Loss Amount</div>
                <div className="text-xs text-green-600">-15.7%</div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Compact Distribution Overview */}
      <div className="space-y-4">
        <div>
          <h2 className="text-xl font-bold text-gray-900">Distribution Overview</h2>
          <p className="text-sm text-gray-600">Transaction breakdown across key dimensions</p>
        </div>
        
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {/* Left Column - Charts */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Transaction Type */}
            <Card className="hover:shadow-md transition-shadow">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm flex items-center">
                  <div className="w-2 h-2 bg-blue-500 rounded-full mr-2"></div>
                  Transaction Type
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-0">
                <ResponsiveContainer width="100%" height={180}>
                  <PieChart>
                    <Pie
                      data={[
                        { name: 'Purchase', value: 45, color: '#3b82f6' },
                        { name: 'Refund', value: 15, color: '#10b981' },
                        { name: 'Auth', value: 25, color: '#f59e0b' },
                        { name: 'Chargeback', value: 15, color: '#ef4444' }
                      ]}
                      cx="50%"
                      cy="50%"
                      innerRadius={25}
                      outerRadius={60}
                      dataKey="value"
                    >
                      {[
                        { name: 'Purchase', value: 45, color: '#3b82f6' },
                        { name: 'Refund', value: 15, color: '#10b981' },
                        { name: 'Auth', value: 25, color: '#f59e0b' },
                        { name: 'Chargeback', value: 15, color: '#ef4444' }
                      ].map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip formatter={(value) => `${value}%`} />
                  </PieChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            {/* Region Distribution */}
            <Card className="hover:shadow-md transition-shadow">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm flex items-center">
                  <div className="w-2 h-2 bg-green-500 rounded-full mr-2"></div>
                  Regions
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-0">
                <ResponsiveContainer width="100%" height={180}>
                  <BarChart data={[
                    { region: 'NA', transactions: 35000 },
                    { region: 'EU', transactions: 28000 },
                    { region: 'APAC', transactions: 15000 },
                    { region: 'LATAM', transactions: 5000 }
                  ]}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                    <XAxis dataKey="region" tick={{ fontSize: 11 }} />
                    <YAxis 
                      tickFormatter={(value) => `${(value / 1000).toFixed(0)}K`}
                      width={40}
                      tick={{ fontSize: 10 }}
                    />
                    <Tooltip formatter={(value) => [`${formatNumber(Number(value))}`, 'Transactions']} />
                    <Bar dataKey="transactions" fill="#10b981" radius={[2, 2, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </div>

          {/* Right Column - Compact Lists */}
          <div className="space-y-4">
            {/* Card Brands */}
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm flex items-center">
                  <div className="w-2 h-2 bg-purple-500 rounded-full mr-2"></div>
                  Card Brands
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-0 space-y-2">
                {[
                  { name: 'Visa', percentage: 40, color: 'bg-blue-600' },
                  { name: 'Mastercard', percentage: 30, color: 'bg-red-500' },
                  { name: 'Amex', percentage: 20, color: 'bg-blue-400' },
                  { name: 'Discover', percentage: 10, color: 'bg-orange-500' }
                ].map((item, index) => (
                  <div key={index} className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <div className={`w-2 h-2 rounded-full ${item.color}`}></div>
                      <span className="text-sm text-gray-700">{item.name}</span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <div className="w-16 bg-gray-200 rounded-full h-1.5">
                        <div 
                          className={`h-1.5 rounded-full ${item.color}`}
                          style={{ width: `${item.percentage}%` }}
                        ></div>
                      </div>
                      <span className="text-xs font-medium w-8">{item.percentage}%</span>
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>

            {/* Currencies */}
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm flex items-center">
                  <div className="w-2 h-2 bg-yellow-500 rounded-full mr-2"></div>
                  Top Currencies
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-0 space-y-2">
                {[
                  { currency: 'USD', volume: '$125M', percentage: 62 },
                  { currency: 'EUR', volume: '$45M', percentage: 22 },
                  { currency: 'GBP', volume: '$20M', percentage: 10 },
                  { currency: 'CAD', volume: '$8M', percentage: 4 }
                ].map((item, index) => (
                  <div key={index} className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <span className="text-sm font-medium text-gray-700">{item.currency}</span>
                      <span className="text-xs text-gray-500">{item.volume}</span>
                    </div>
                    <span className="text-xs font-medium">{item.percentage}%</span>
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>

      {/* Interactive Cross-Dimensional Analysis */}
        <div className="space-y-6">
          <div>
            <h3 className="text-lg font-semibold text-gray-900">Interactive Cross-Dimensional Analysis</h3>
            <p className="text-sm text-gray-600">Explore relationships between different transaction dimensions with customizable visualizations</p>
          </div>
          
          <Card className="hover:shadow-lg transition-shadow duration-300">
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                <div className="flex items-center">
                  <div className="w-3 h-3 bg-purple-500 rounded-full mr-2"></div>
                  Cross-Dimensional Explorer
                </div>
                <Badge variant="secondary" className="bg-purple-100 text-purple-700">
                  Interactive
                </Badge>
              </CardTitle>
            </CardHeader>
            <CardContent>
              {/* Analysis Configuration Panel */}
              <div className="bg-gray-50 rounded-lg p-6 mb-6 border">
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                  {/* Primary Dimension */}
                  <div className="space-y-2">
                    <Label htmlFor="primary-dimension" className="text-sm font-medium text-gray-700">
                      Primary Dimension
                    </Label>
                    <Select 
                      value={crossAnalysis.primaryDimension} 
                      onValueChange={(value) => setCrossAnalysis(prev => ({...prev, primaryDimension: value}))}
                    >
                      <SelectTrigger className="bg-white">
                        <SelectValue placeholder="Select primary dimension" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="region">Region</SelectItem>
                        <SelectItem value="cardBrand">Card Brand</SelectItem>
                        <SelectItem value="currency">Currency</SelectItem>
                        <SelectItem value="paymentMethod">Payment Method</SelectItem>
                        <SelectItem value="transactionType">Transaction Type</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  {/* Secondary Dimension */}
                  <div className="space-y-2">
                    <Label htmlFor="secondary-dimension" className="text-sm font-medium text-gray-700">
                      Secondary Dimension
                    </Label>
                    <Select 
                      value={crossAnalysis.secondaryDimension} 
                      onValueChange={(value) => setCrossAnalysis(prev => ({...prev, secondaryDimension: value}))}
                    >
                      <SelectTrigger className="bg-white">
                        <SelectValue placeholder="Select secondary dimension" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="cardBrand">Card Brand</SelectItem>
                        <SelectItem value="region">Region</SelectItem>
                        <SelectItem value="currency">Currency</SelectItem>
                        <SelectItem value="paymentMethod">Payment Method</SelectItem>
                        <SelectItem value="transactionType">Transaction Type</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  {/* Chart Type */}
                  <div className="space-y-2">
                    <Label htmlFor="chart-type" className="text-sm font-medium text-gray-700">
                      Visualization Type
                    </Label>
                    <Select 
                      value={crossAnalysis.chartType} 
                      onValueChange={(value) => setCrossAnalysis(prev => ({...prev, chartType: value}))}
                    >
                      <SelectTrigger className="bg-white">
                        <SelectValue placeholder="Select chart type" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="stacked-bar">Stacked Bar Chart</SelectItem>
                        <SelectItem value="grouped-bar">Grouped Bar Chart</SelectItem>
                        <SelectItem value="heatmap">Heatmap</SelectItem>
                        <SelectItem value="treemap">Treemap</SelectItem>
                        <SelectItem value="scatter">Scatter Plot</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  {/* Metric Type */}
                  <div className="space-y-2">
                    <Label htmlFor="metric-type" className="text-sm font-medium text-gray-700">
                      Metric
                    </Label>
                    <Select 
                      value={crossAnalysis.metricType} 
                      onValueChange={(value) => setCrossAnalysis(prev => ({...prev, metricType: value}))}
                    >
                      <SelectTrigger className="bg-white">
                        <SelectValue placeholder="Select metric" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="count">Transaction Count</SelectItem>
                        <SelectItem value="amount">Transaction Amount</SelectItem>
                        <SelectItem value="avgAmount">Average Amount</SelectItem>
                        <SelectItem value="percentage">Percentage Share</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                {/* Advanced Options */}
                <div className="mt-4 pt-4 border-t border-gray-200">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-4">
                      <Button variant="outline" size="sm" className="text-xs">
                        <Download className="w-3 h-3 mr-1" />
                        Export Data
                      </Button>
                      <Button variant="outline" size="sm" className="text-xs">
                        <Eye className="w-3 h-3 mr-1" />
                        View Details
                      </Button>
                    </div>
                    <div className="flex items-center space-x-2 text-xs text-gray-600">
                      <span>Auto-refresh:</span>
                      <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                      <span>Live</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Main Visualization */}
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h4 className="text-lg font-semibold text-gray-800">
                    {crossAnalysis.secondaryDimension === 'cardBrand' ? 'Card Brands' : 
                     crossAnalysis.secondaryDimension === 'region' ? 'Regions' :
                     crossAnalysis.secondaryDimension === 'currency' ? 'Currencies' :
                     crossAnalysis.secondaryDimension === 'paymentMethod' ? 'Payment Methods' :
                     'Transaction Types'} by {crossAnalysis.primaryDimension === 'region' ? 'Region' :
                     crossAnalysis.primaryDimension === 'cardBrand' ? 'Card Brand' :
                     crossAnalysis.primaryDimension === 'currency' ? 'Currency' :
                     crossAnalysis.primaryDimension === 'paymentMethod' ? 'Payment Method' :
                     'Transaction Type'}
                  </h4>
                  <div className="flex items-center space-x-2 text-sm text-gray-600">
                    <span>Chart type:</span>
                    <Badge variant="outline">{crossAnalysis.chartType}</Badge>
                  </div>
                </div>

                <ResponsiveContainer width="100%" height={450}>
                  {(() => {
                    // Generate dynamic data based on selected dimensions
                    const generateCrossAnalysisData = () => {
                      const dimensionMappings = {
                        region: ['North America', 'Europe', 'Asia Pacific', 'Latin America'],
                        cardBrand: ['Visa', 'Mastercard', 'American Express', 'Discover'],
                        currency: ['USD', 'EUR', 'GBP', 'JPY'],
                        paymentMethod: ['Credit Card', 'Debit Card', 'Digital Wallet', 'Bank Transfer'],
                        transactionType: ['Purchase', 'Refund', 'Authorization', 'Chargeback']
                      };

                      const primaryItems = dimensionMappings[crossAnalysis.primaryDimension as keyof typeof dimensionMappings];
                      const secondaryItems = dimensionMappings[crossAnalysis.secondaryDimension as keyof typeof dimensionMappings];

                      return primaryItems.map((primaryItem, index) => {
                        const dataPoint: any = { [crossAnalysis.primaryDimension]: primaryItem };
                        
                        secondaryItems.forEach((secondaryItem, secIndex) => {
                          // Generate realistic transaction data based on dimensions
                          let baseValue = 5000 + (index * 2000) + (secIndex * 1000);
                          
                          // Apply realistic variations based on combinations
                          if (crossAnalysis.primaryDimension === 'region') {
                            if (primaryItem === 'North America') baseValue *= 1.5;
                            else if (primaryItem === 'Latin America') baseValue *= 0.4;
                          }
                          
                          if (crossAnalysis.secondaryDimension === 'cardBrand') {
                            if (secondaryItem === 'Visa') baseValue *= 1.3;
                            else if (secondaryItem === 'Discover') baseValue *= 0.3;
                          }

                          dataPoint[secondaryItem] = Math.round(baseValue + (Math.random() * 1000));
                        });
                        
                        return dataPoint;
                      });
                    };

                    // Generate heatmap data for heat visualization
                    const generateHeatmapData = () => {
                      const dimensionMappings = {
                        region: ['North America', 'Europe', 'Asia Pacific', 'Latin America'],
                        cardBrand: ['Visa', 'Mastercard', 'American Express', 'Discover'],
                        currency: ['USD', 'EUR', 'GBP', 'JPY'],
                        paymentMethod: ['Credit Card', 'Debit Card', 'Digital Wallet', 'Bank Transfer'],
                        transactionType: ['Purchase', 'Refund', 'Authorization', 'Chargeback']
                      };

                      const primaryItems = dimensionMappings[crossAnalysis.primaryDimension as keyof typeof dimensionMappings];
                      const secondaryItems = dimensionMappings[crossAnalysis.secondaryDimension as keyof typeof dimensionMappings];
                      const heatData: Array<{
                        x: number;
                        y: number;
                        value: number;
                        primaryItem: string;
                        secondaryItem: string;
                      }> = [];

                      primaryItems.forEach((primaryItem, primaryIndex) => {
                        secondaryItems.forEach((secondaryItem, secondaryIndex) => {
                          let value = 50 + (primaryIndex * 20) + (secondaryIndex * 10) + Math.random() * 30;
                          
                          // Apply realistic variations
                          if (crossAnalysis.primaryDimension === 'region' && primaryItem === 'North America') value *= 1.3;
                          if (crossAnalysis.secondaryDimension === 'cardBrand' && secondaryItem === 'Visa') value *= 1.2;
                          
                          heatData.push({
                            x: primaryIndex,
                            y: secondaryIndex,
                            value: Math.round(value),
                            primaryItem,
                            secondaryItem
                          });
                        });
                      });

                      return { heatData, primaryItems, secondaryItems };
                    };

                    const chartData = generateCrossAnalysisData();
                    const primaryKey = crossAnalysis.primaryDimension;
                    const secondaryItems = chartData.length > 0 ? Object.keys(chartData[0]).filter(key => key !== primaryKey) : [];

                    // Color palette for consistent branding
                    const colors = crossAnalysis.secondaryDimension === 'cardBrand' 
                      ? ['#1a1f71', '#eb001b', '#006fcf', '#ff6000'] // Authentic card brand colors
                      : ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#06b6d4'];

                    // Render different chart types based on selection
                    if (crossAnalysis.chartType === 'heatmap') {
                      const { heatData, primaryItems, secondaryItems: heatSecondaryItems } = generateHeatmapData();
                      const maxValue = Math.max(...heatData.map(d => d.value));
                      
                      return (
                        <div className="w-full h-[450px] bg-white rounded-lg border overflow-hidden">
                          <div className="p-4 border-b bg-gray-50">
                            <h4 className="text-sm font-semibold text-gray-800">Heatmap Visualization</h4>
                            <p className="text-xs text-gray-600 mt-1">Intensity represents {crossAnalysis.metricType} values</p>
                          </div>
                          <div className="p-4">
                            <div className="flex">
                              {/* Y-axis labels */}
                              <div className="w-24 flex flex-col justify-around h-80 mr-4">
                                {heatSecondaryItems.map((item, index) => (
                                  <div key={index} className="text-xs text-gray-600 text-right">{item}</div>
                                ))}
                              </div>
                              {/* Heatmap grid */}
                              <div className="flex-1">
                                <div className="grid gap-1" style={{ gridTemplateColumns: `repeat(${primaryItems.length}, 1fr)` }}>
                                  {heatData.map((cell, index) => {
                                    const intensity = cell.value / maxValue;
                                    const backgroundColor = `rgba(59, 130, 246, ${intensity})`;
                                    return (
                                      <div
                                        key={index}
                                        className="relative group cursor-pointer border border-gray-200 rounded h-16 flex items-center justify-center transition-all hover:border-blue-400 hover:shadow-md"
                                        style={{ backgroundColor }}
                                        title={`${cell.primaryItem} × ${cell.secondaryItem}: ${cell.value}`}
                                      >
                                        <span className={`text-xs font-medium ${intensity > 0.6 ? 'text-white' : 'text-gray-800'}`}>
                                          {cell.value}
                                        </span>
                                        {/* Tooltip */}
                                        <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 px-2 py-1 bg-gray-800 text-white text-xs rounded opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap z-10">
                                          {cell.primaryItem} × {cell.secondaryItem}: {formatNumber(cell.value)}
                                        </div>
                                      </div>
                                    );
                                  })}
                                </div>
                                {/* X-axis labels */}
                                <div className="grid gap-1 mt-2" style={{ gridTemplateColumns: `repeat(${primaryItems.length}, 1fr)` }}>
                                  {primaryItems.map((item, index) => (
                                    <div key={index} className="text-xs text-gray-600 text-center">{item}</div>
                                  ))}
                                </div>
                              </div>
                            </div>
                            {/* Color scale legend */}
                            <div className="mt-4 flex items-center justify-center">
                              <span className="text-xs text-gray-600 mr-2">Low</span>
                              <div className="w-32 h-4 bg-gradient-to-r from-blue-100 to-blue-600 rounded"></div>
                              <span className="text-xs text-gray-600 ml-2">High</span>
                            </div>
                          </div>
                        </div>
                      );
                    }

                    if (crossAnalysis.chartType === 'scatter') {
                      // Generate scatter plot data with proper typing
                      const scatterData = chartData.flatMap((item, primaryIndex) => 
                        secondaryItems.map((secItem, secIndex) => ({
                          x: primaryIndex + Math.random() * 0.8 - 0.4,
                          y: item[secItem] + Math.random() * 1000 - 500,
                          category: secItem,
                          primaryItem: item[primaryKey]
                        }))
                      );

                      return (
                        <div className="w-full h-[450px] bg-white rounded-lg border overflow-hidden">
                          <div className="p-4 border-b bg-gray-50">
                            <h4 className="text-sm font-semibold text-gray-800">Scatter Plot Visualization</h4>
                            <p className="text-xs text-gray-600 mt-1">Correlation analysis between dimensions</p>
                          </div>
                          <div className="p-4">
                            <div className="grid gap-2" style={{ gridTemplateColumns: `repeat(${chartData.length}, 1fr)`, height: '350px' }}>
                              {scatterData.map((point, index) => (
                                <div 
                                  key={index}
                                  className="relative group"
                                  style={{
                                    gridColumn: Math.floor(point.x) + 1,
                                    gridRow: Math.floor((point.y - Math.min(...scatterData.map(p => p.y))) / (Math.max(...scatterData.map(p => p.y)) - Math.min(...scatterData.map(p => p.y))) * 10) + 1
                                  }}
                                >
                                  <div 
                                    className="w-3 h-3 rounded-full border-2 border-white shadow-md cursor-pointer transition-all hover:scale-125"
                                    style={{ backgroundColor: colors[secondaryItems.indexOf(point.category) % colors.length] }}
                                    title={`${point.primaryItem} - ${point.category}: ${formatNumber(point.y)}`}
                                  />
                                  <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 px-2 py-1 bg-gray-800 text-white text-xs rounded opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap z-10">
                                    {point.primaryItem} - {point.category}: {formatNumber(point.y)}
                                  </div>
                                </div>
                              ))}
                            </div>
                            {/* Legend */}
                            <div className="mt-4 flex flex-wrap gap-3">
                              {secondaryItems.map((item, index) => (
                                <div key={item} className="flex items-center text-xs">
                                  <div 
                                    className="w-3 h-3 rounded-full mr-2"
                                    style={{ backgroundColor: colors[index % colors.length] }}
                                  />
                                  {item}
                                </div>
                              ))}
                            </div>
                          </div>
                        </div>
                      );
                    }

                    if (crossAnalysis.chartType === 'treemap') {
                      // Generate treemap data
                      const treemapData = chartData.flatMap((item) => 
                        secondaryItems.map((secItem) => ({
                          name: `${item[primaryKey]} - ${secItem}`,
                          size: item[secItem],
                          category: secItem,
                          primaryItem: item[primaryKey],
                          fill: colors[secondaryItems.indexOf(secItem) % colors.length]
                        }))
                      );

                      return (
                        <div className="w-full h-[450px] bg-white rounded-lg border overflow-hidden">
                          <div className="p-4 border-b bg-gray-50">
                            <h4 className="text-sm font-semibold text-gray-800">Treemap Visualization</h4>
                            <p className="text-xs text-gray-600 mt-1">Hierarchical view of {crossAnalysis.metricType} distribution</p>
                          </div>
                          <div className="p-4">
                            <Treemap
                              width={800}
                              height={350}
                              data={treemapData}
                              dataKey="size"
                              stroke="#fff"
                              fill="#8884d8"
                              content={(props) => {
                                const { x, y, width, height, name, size } = props;
                                if (width < 50 || height < 30) return null;
                                
                                return (
                                  <g>
                                    <rect
                                      x={x}
                                      y={y}
                                      width={width}
                                      height={height}
                                      style={{
                                        fill: props.payload?.fill || '#8884d8',
                                        stroke: '#fff',
                                        strokeWidth: 2,
                                        strokeOpacity: 1,
                                      }}
                                    />
                                    <text
                                      x={x + width / 2}
                                      y={y + height / 2 - 5}
                                      textAnchor="middle"
                                      fill="#fff"
                                      fontSize="11"
                                      fontWeight="bold"
                                    >
                                      {name?.split(' - ')[1]}
                                    </text>
                                    <text
                                      x={x + width / 2}
                                      y={y + height / 2 + 8}
                                      textAnchor="middle"
                                      fill="#fff"
                                      fontSize="9"
                                    >
                                      {formatNumber(size)}
                                    </text>
                                  </g>
                                );
                              }}
                            />
                            {/* Legend */}
                            <div className="mt-4 flex flex-wrap gap-3">
                              {secondaryItems.map((item, index) => (
                                <div key={item} className="flex items-center text-xs">
                                  <div 
                                    className="w-3 h-3 rounded mr-2"
                                    style={{ backgroundColor: colors[index % colors.length] }}
                                  />
                                  {item}
                                </div>
                              ))}
                            </div>
                          </div>
                        </div>
                      );
                    }

                    // Default bar chart visualization
                    return (
                      <BarChart data={chartData}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                        <XAxis 
                          dataKey={primaryKey} 
                          tick={{ fontSize: 12 }} 
                          angle={primaryKey === 'paymentMethod' ? -45 : 0}
                          textAnchor={primaryKey === 'paymentMethod' ? 'end' : 'middle'}
                          height={primaryKey === 'paymentMethod' ? 80 : 60}
                        />
                        <YAxis 
                          tickFormatter={(value) => {
                            if (crossAnalysis.metricType === 'amount') return `$${(value / 1000).toFixed(0)}K`;
                            if (crossAnalysis.metricType === 'percentage') return `${value}%`;
                            return `${(value / 1000).toFixed(0)}K`;
                          }}
                          width={70}
                          tick={{ fontSize: 12 }}
                          axisLine={{ stroke: '#e5e7eb' }}
                          tickLine={{ stroke: '#e5e7eb' }}
                        />
                        <Tooltip 
                          formatter={(value, name) => [
                            crossAnalysis.metricType === 'amount' ? formatCurrency(Number(value)) :
                            crossAnalysis.metricType === 'percentage' ? `${value}%` :
                            formatNumber(Number(value)), 
                            String(name)
                          ]}
                          labelStyle={{ color: '#374151' }}
                          contentStyle={{ 
                            backgroundColor: '#fff', 
                            border: '1px solid #e5e7eb',
                            borderRadius: '8px',
                            boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'
                          }}
                        />
                        <Legend />
                        {secondaryItems.map((item, index) => (
                          <Bar 
                            key={item}
                            dataKey={item} 
                            stackId={crossAnalysis.chartType === 'stacked-bar' ? 'a' : undefined}
                            fill={colors[index % colors.length]} 
                            radius={index === secondaryItems.length - 1 ? [2, 2, 0, 0] : [0, 0, 0, 0]}
                          />
                        ))}
                      </BarChart>
                    );
                  })()}
                </ResponsiveContainer>
              </div>

              {/* Dynamic Summary Statistics */}
              <div className="mt-6 bg-blue-50 rounded-lg p-4">
                <h5 className="text-sm font-semibold text-blue-900 mb-3">Analysis Insights</h5>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                  {(() => {
                    // Generate dynamic insights based on selected dimensions
                    const generateInsights = () => {
                      const insights = [];
                      
                      // Primary dimension insights
                      if (crossAnalysis.primaryDimension === 'region') {
                        insights.push({
                          title: "Geographic Distribution",
                          content: crossAnalysis.secondaryDimension === 'cardBrand' 
                            ? "North America dominates with 45% of total volume"
                            : "Regional performance varies significantly across dimensions"
                        });
                      } else if (crossAnalysis.primaryDimension === 'cardBrand') {
                        insights.push({
                          title: "Card Brand Performance",
                          content: crossAnalysis.secondaryDimension === 'region'
                            ? "Visa maintains market leadership across all regions"
                            : "Brand preferences vary by transaction type and currency"
                        });
                      } else if (crossAnalysis.primaryDimension === 'currency') {
                        insights.push({
                          title: "Currency Distribution",
                          content: "USD accounts for 62% of global transaction volume"
                        });
                      } else if (crossAnalysis.primaryDimension === 'paymentMethod') {
                        insights.push({
                          title: "Payment Preferences",
                          content: "Credit cards remain the dominant payment method at 65%"
                        });
                      } else {
                        insights.push({
                          title: "Transaction Types",
                          content: "Purchase transactions account for majority of volume"
                        });
                      }

                      // Secondary dimension insights
                      if (crossAnalysis.secondaryDimension === 'cardBrand') {
                        insights.push({
                          title: "Brand Insights",
                          content: crossAnalysis.primaryDimension === 'region'
                            ? "Visa and Mastercard show strong regional consistency"
                            : "Card brand adoption varies by merchant category"
                        });
                      } else if (crossAnalysis.secondaryDimension === 'region') {
                        insights.push({
                          title: "Regional Patterns",
                          content: "APAC shows highest growth potential for expansion"
                        });
                      } else if (crossAnalysis.secondaryDimension === 'currency') {
                        insights.push({
                          title: "Currency Trends",
                          content: "Multi-currency support drives 38% of international volume"
                        });
                      } else if (crossAnalysis.secondaryDimension === 'paymentMethod') {
                        insights.push({
                          title: "Payment Evolution",
                          content: "Digital wallets growing 15% YoY across all segments"
                        });
                      } else {
                        insights.push({
                          title: "Transaction Behavior",
                          content: "Authorization patterns indicate healthy fraud prevention"
                        });
                      }

                      // Metric-specific insights
                      if (crossAnalysis.metricType === 'amount') {
                        insights.push({
                          title: "Value Distribution",
                          content: crossAnalysis.chartType === 'stacked-bar'
                            ? "Stacked view reveals cumulative revenue impact"
                            : "Individual segments show distinct value patterns"
                        });
                      } else if (crossAnalysis.metricType === 'percentage') {
                        insights.push({
                          title: "Market Share",
                          content: "Percentage analysis highlights competitive positioning"
                        });
                      } else if (crossAnalysis.metricType === 'avgAmount') {
                        insights.push({
                          title: "Average Ticket",
                          content: "Higher average amounts correlate with premium segments"
                        });
                      } else {
                        insights.push({
                          title: "Volume Analysis",
                          content: crossAnalysis.chartType === 'grouped-bar'
                            ? "Side-by-side comparison reveals performance gaps"
                            : "Volume distribution shows clear market leaders"
                        });
                      }

                      return insights;
                    };

                    const dynamicInsights = generateInsights();
                    
                    return dynamicInsights.map((insight, index) => (
                      <div key={index} className="bg-white rounded p-3 border-l-4 border-blue-500">
                        <div className="text-blue-600 font-semibold">{insight.title}</div>
                        <div className="text-gray-700 mt-1">{insight.content}</div>
                      </div>
                    ));
                  })()}
                </div>
                
                {/* Additional Context */}
                <div className="mt-4 pt-4 border-t border-blue-200">
                  <div className="flex items-center justify-between text-xs text-blue-700">
                    <span>
                      Analysis: {crossAnalysis.primaryDimension} vs {crossAnalysis.secondaryDimension} 
                      • {crossAnalysis.metricType} • {crossAnalysis.chartType}
                    </span>
                    <span className="flex items-center">
                      <div className="w-1.5 h-1.5 bg-green-500 rounded-full mr-1 animate-pulse"></div>
                      Live Data
                    </span>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>



      {/* Comprehensive Trends Section */}
      <div className="space-y-4">
        <div>
          <h2 className="text-xl font-bold text-gray-900">Comprehensive Overview</h2>
          <p className="text-sm text-gray-600">Complete view of all transaction trends and patterns</p>
        </div>
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base">All Transaction Trends</CardTitle>
          </CardHeader>
          <CardContent className="pt-0">
            <ResponsiveContainer width="100%" height={300}>
              <ComposedChart data={getFilteredData.trends.data}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis 
                  dataKey="time" 
                  tick={{ fontSize: 11 }}
                  tickLine={{ stroke: '#e0e0e0' }}
                />
                <YAxis 
                  yAxisId="left"
                  tickFormatter={(value) => `${(value / 1000).toFixed(0)}K`}
                  width={60}
                  tick={{ fontSize: 11 }}
                  axisLine={{ stroke: '#e5e7eb' }}
                  tickLine={{ stroke: '#e5e7eb' }}
                />
                <YAxis 
                  yAxisId="right" 
                  orientation="right"
                  tickFormatter={(value) => `${value}`}
                  width={50}
                  tick={{ fontSize: 11 }}
                  axisLine={{ stroke: '#e5e7eb' }}
                  tickLine={{ stroke: '#e5e7eb' }}
                />
                <Tooltip />
                <Legend />
                <Area 
                  yAxisId="left"
                  type="monotone" 
                  dataKey="transactions" 
                  fill="#3b82f6" 
                  fillOpacity={0.1}
                  name="Total Transactions"
                />
                <Line 
                  yAxisId="left"
                  type="monotone" 
                  dataKey="accepted" 
                  stroke="#10b981" 
                  strokeWidth={2}
                  name="Accepted"
                />
                <Line 
                  yAxisId="left"
                  type="monotone" 
                  dataKey="declined" 
                  stroke="#ef4444" 
                  strokeWidth={2}
                  name="Declined"
                />
                <Line 
                  yAxisId="right"
                  type="monotone" 
                  dataKey="chargebacks" 
                  stroke="#f59e0b" 
                  strokeWidth={2}
                  strokeDasharray="5 5"
                  name="Chargebacks"
                />
              </ComposedChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Footer */}
      <div className="text-center text-sm text-gray-500 py-4">
        Last updated: {new Date().toLocaleString()} | Data refreshed in real-time
      </div>
    </div>
  );
}