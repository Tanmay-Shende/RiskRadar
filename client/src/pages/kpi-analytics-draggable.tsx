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
                    <div>
                      <h2 className="text-2xl font-bold text-gray-900 mb-2">Transaction Analytics</h2>
                      <p className="text-sm text-gray-600 mb-4">Monitor transaction volume, acceptance rates, and decision trends</p>
                      <div className="h-64 bg-gray-100 rounded-lg flex items-center justify-center text-gray-500">
                        Transaction Analytics Content (Drag me!)
                      </div>
                    </div>
                  )}
                  
                  {panelId === 'fraud-prevention' && (
                    <div>
                      <h2 className="text-xl font-bold text-gray-900 mb-2">Fraud Prevention</h2>
                      <p className="text-sm text-gray-600 mb-4">Track declined transactions and fraud prevention effectiveness</p>
                      <div className="h-48 bg-red-50 rounded-lg flex items-center justify-center text-red-500">
                        Fraud Prevention Content (30% metrics, 70% trends)
                      </div>
                    </div>
                  )}
                  
                  {panelId === 'decision-analysis' && (
                    <div>
                      <h2 className="text-2xl font-bold text-gray-900 mb-2">Decision Analysis</h2>
                      <p className="text-sm text-gray-600 mb-4">Analyze accept/decline/review decisions and their relative proportions</p>
                      <div className="h-64 bg-blue-50 rounded-lg flex items-center justify-center text-blue-500">
                        Decision Analysis Content
                      </div>
                    </div>
                  )}
                  
                  {panelId === 'financial-impact' && (
                    <div>
                      <h2 className="text-xl font-bold text-gray-900 mb-2">Financial Impact & Risk Analysis</h2>
                      <p className="text-sm text-gray-600 mb-4">Track financial performance, issuer metrics, chargebacks, and risk analysis</p>
                      <div className="h-64 bg-green-50 rounded-lg flex items-center justify-center text-green-500">
                        Financial Impact Content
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