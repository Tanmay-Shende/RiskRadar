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
    'distribution-overview',
    'cross-dimensional-analysis'
  ]);

  // State management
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

  // Generate AI insights
  const aiInsights = generateAIInsights(baseKPIData, filters);

  return (
    <div className="min-h-screen bg-gray-50 p-6 space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">KPI Analytics Dashboard</h1>
          <p className="text-gray-600 mt-1">Real-time payment processing metrics and insights - Drag panels to reorder</p>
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

      {/* Draggable Panels Container */}
      <DndContext 
        sensors={sensors}
        collisionDetection={closestCenter}
        onDragEnd={handleDragEnd}
      >
        <SortableContext items={panelOrder} strategy={verticalListSortingStrategy}>
          <div className="space-y-6">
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
                                    formatCurrency(baseKPIData.transactions.total.amount) :
                                    formatNumber(baseKPIData.transactions.total.count)
                                  }
                                </div>
                                <div className="text-xs text-green-600">+12.5% vs last period</div>
                              </div>
                            </CardTitle>
                          </CardHeader>
                          <CardContent>
                            <ResponsiveContainer width="100%" height={300}>
                              <ComposedChart data={baseKPIData.trends.data.map((item, index) => ({
                                ...item,
                                changePercent: index > 0 ? 
                                  ((activeMetric === 'amount' ? item.transactionsAmount : item.transactions) - 
                                   (activeMetric === 'amount' ? baseKPIData.trends.data[index - 1].transactionsAmount : baseKPIData.trends.data[index - 1].transactions)) / 
                                  (activeMetric === 'amount' ? baseKPIData.trends.data[index - 1].transactionsAmount : baseKPIData.trends.data[index - 1].transactions) * 100 : 0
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
                                  Accept Rate: {baseKPIData.transactions.accepted.rate}%
                                </div>
                              </div>
                            </CardTitle>
                          </CardHeader>
                          <CardContent>
                            <ResponsiveContainer width="100%" height={300}>
                              <ComposedChart data={baseKPIData.trends.data}>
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
                              <div className="text-lg font-bold text-red-600">{formatNumber(baseKPIData.transactions.declined.count)}</div>
                              <div className="text-xs text-gray-600">Transactions Declined</div>
                              <div className="text-xs text-green-600">-5.2%</div>
                            </div>
                            <div className="text-center p-3 bg-orange-50 rounded-lg">
                              <div className="text-lg font-bold text-orange-600">{formatCurrency(baseKPIData.transactions.declined.amount)}</div>
                              <div className="text-xs text-gray-600">Amount Saved</div>
                              <div className="text-xs text-green-600">-3.8%</div>
                            </div>
                            <div className="text-center p-3 bg-purple-50 rounded-lg">
                              <div className="text-lg font-bold text-purple-600">{baseKPIData.transactions.declined.rate}%</div>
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
                                  {((baseKPIData.transactions.declined.amount / baseKPIData.transactions.total.amount) * 100).toFixed(2)}%
                                </div>
                                <div className="text-xs text-gray-600">Fraud Prevention Rate</div>
                              </div>
                            </CardTitle>
                          </CardHeader>
                          <CardContent className="pt-0">
                            <ResponsiveContainer width="100%" height={220}>
                              <ComposedChart data={baseKPIData.trends.data}>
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
                                <div className="text-center p-4 bg-green-50 rounded-lg border-l-4 border-green-500">
                                  <div className="text-2xl font-bold text-green-600">
                                    {formatNumber(baseKPIData.transactions.accepted.count)}
                                  </div>
                                  <div className="text-sm text-gray-600">Accepted</div>
                                  <div className="text-xs text-green-600 mt-1">
                                    {baseKPIData.transactions.accepted.rate}%
                                  </div>
                                </div>
                                <div className="text-center p-4 bg-red-50 rounded-lg border-l-4 border-red-500">
                                  <div className="text-2xl font-bold text-red-600">
                                    {formatNumber(baseKPIData.transactions.declined.count)}
                                  </div>
                                  <div className="text-sm text-gray-600">Declined</div>
                                  <div className="text-xs text-red-600 mt-1">
                                    {baseKPIData.transactions.declined.rate}%
                                  </div>
                                </div>
                                <div className="text-center p-4 bg-yellow-50 rounded-lg border-l-4 border-yellow-500">
                                  <div className="text-2xl font-bold text-yellow-600">
                                    {formatNumber(baseKPIData.transactions.manualReview.count)}
                                  </div>
                                  <div className="text-sm text-gray-600">Manual Review</div>
                                  <div className="text-xs text-yellow-600 mt-1">
                                    {baseKPIData.transactions.manualReview.rate}%
                                  </div>
                                </div>
                              </div>

                              <div className="space-y-4">
                                {[
                                  { 
                                    name: 'Accepted', 
                                    value: baseKPIData.transactions.accepted.count, 
                                    color: 'bg-green-500',
                                    bgColor: 'bg-green-100'
                                  },
                                  { 
                                    name: 'Declined', 
                                    value: baseKPIData.transactions.declined.count, 
                                    color: 'bg-red-500',
                                    bgColor: 'bg-red-100'
                                  },
                                  { 
                                    name: 'Manual Review', 
                                    value: baseKPIData.transactions.manualReview.count, 
                                    color: 'bg-yellow-500',
                                    bgColor: 'bg-yellow-100'
                                  }
                                ].map((item, index) => {
                                  const total = baseKPIData.transactions.accepted.count + 
                                                baseKPIData.transactions.declined.count + 
                                                baseKPIData.transactions.manualReview.count;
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
                              <AreaChart data={baseKPIData.trends.data}>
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
                                  {formatCurrency(baseKPIData.transactions.total.amount)}
                                </div>
                                <div className="text-xs text-green-600">Total Volume</div>
                              </div>
                            </CardTitle>
                          </CardHeader>
                          <CardContent className="pt-0">
                            <ResponsiveContainer width="100%" height={280}>
                              <ComposedChart data={baseKPIData.trends.data}>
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
                              <div className="text-lg font-bold text-green-600">{baseKPIData.issuer.approved.rate}%</div>
                              <div className="text-xs text-gray-600">Approval Rate</div>
                              <div className="text-xs text-gray-500">{formatNumber(baseKPIData.issuer.approved.count)}</div>
                            </div>
                            <div className="text-center p-3 bg-red-50 rounded-lg">
                              <div className="text-lg font-bold text-red-600">{baseKPIData.issuer.declined.rate}%</div>
                              <div className="text-xs text-gray-600">Decline Rate</div>
                              <div className="text-xs text-gray-500">{formatNumber(baseKPIData.issuer.declined.count)}</div>
                            </div>
                            <div className="text-center p-3 bg-blue-50 rounded-lg">
                              <div className="text-lg font-bold text-blue-600">{Math.round((baseKPIData.issuer.approved.rate / (baseKPIData.issuer.approved.rate + baseKPIData.issuer.declined.rate)) * 100)}%</div>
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
                              <div className="text-lg font-bold text-red-600">{formatNumber(baseKPIData.transactions.chargebacks.count)}</div>
                              <div className="text-xs text-gray-600">Chargebacks</div>
                              <div className="text-xs text-green-600">-12.3%</div>
                            </div>
                            <div className="text-center p-3 bg-orange-50 rounded-lg">
                              <div className="text-lg font-bold text-orange-600">{baseKPIData.transactions.chargebacks.fraudToSalesRatio}%</div>
                              <div className="text-xs text-gray-600">Fraud-to-Sales</div>
                              <div className="text-xs text-green-600">-0.08%</div>
                            </div>
                            <div className="text-center p-3 bg-purple-50 rounded-lg">
                              <div className="text-lg font-bold text-purple-600">{formatCurrency(baseKPIData.transactions.chargebacks.amount)}</div>
                              <div className="text-xs text-gray-600">Loss Amount</div>
                              <div className="text-xs text-green-600">-15.7%</div>
                            </div>
                          </CardContent>
                        </Card>
                      </div>
                    </div>
                  )}
                  
                  {panelId === 'distribution-overview' && (
                    <div>
                      <h2 className="text-xl font-bold text-gray-900 mb-2">Distribution Overview</h2>
                      <p className="text-sm text-gray-600 mb-4">Transaction breakdown across key dimensions</p>
                      <div className="h-48 bg-purple-50 rounded-lg flex items-center justify-center text-purple-500">
                        Distribution Overview Content
                      </div>
                    </div>
                  )}
                  
                  {panelId === 'cross-dimensional-analysis' && (
                    <div>
                      <h2 className="text-xl font-bold text-gray-900 mb-2">Cross-Dimensional Analysis</h2>
                      <p className="text-sm text-gray-600 mb-4">Advanced multi-dimensional data exploration</p>
                      <div className="h-64 bg-orange-50 rounded-lg flex items-center justify-center text-orange-500">
                        Cross-Dimensional Analysis Content
                      </div>
                    </div>
                  )}
                </div>
              </SortablePanel>
            ))}
          </div>
        </SortableContext>
      </DndContext>

      {/* Panel Order Debug Info */}
      <Card className="mt-6">
        <CardHeader>
          <CardTitle className="text-sm">Current Panel Order</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-2">
            {panelOrder.map((panelId, index) => (
              <Badge key={panelId} variant="outline" className="text-xs">
                {index + 1}. {panelId.replace('-', ' ')}
              </Badge>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}