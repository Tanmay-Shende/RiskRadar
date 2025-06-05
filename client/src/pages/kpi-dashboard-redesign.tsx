import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { 
  AreaChart, Area, LineChart, Line, BarChart, Bar, ComposedChart,
  PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer
} from 'recharts';
import { 
  TrendingUp, TrendingDown, Activity, DollarSign, Shield, AlertTriangle, 
  Clock, Users, BarChart3, Brain, Target, CheckCircle, Eye, CreditCard, 
  Globe, MapPin, GripVertical, Settings, Smartphone, UserCheck, Zap,
  Filter, ChevronRight, Info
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
  rectSortingStrategy,
} from '@dnd-kit/sortable';
import {
  useSortable,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';

// AI Insights data for each card
const cardInsights = {
  'fraud-prevention': {
    title: "Critical Fraud Alert",
    description: "Card testing attacks increased 156% in last 6 hours. New velocity patterns detected from Southeast Asia.",
    impact: "Critical",
    recommendation: "Enable adaptive velocity controls immediately"
  },
  'decision-analysis': {
    title: "Revenue Optimization",
    description: "$1.8M revenue opportunity identified. 23% of declined transactions could be approved with enhanced ML scoring.",
    impact: "High", 
    recommendation: "Deploy gradient boosting model"
  },
  'financial-impact': {
    title: "Protection ROI",
    description: "Current fraud prevention saves $4.2M monthly. Chargeback ratio maintained at 0.47%.",
    impact: "Medium",
    recommendation: "Implement risk-based pricing"
  },
  'issuer-performance': {
    title: "Issuer Optimization",
    description: "Bank A approval rate 89% vs 94% average. Routing optimization could improve 3.2%.",
    impact: "High",
    recommendation: "Optimize issuer routing logic"
  },
  'risk-analysis': {
    title: "Model Recalibration",
    description: "Model accuracy 94.2% but false positives up 12%. Seasonal pattern adjustment needed.",
    impact: "High", 
    recommendation: "Update risk model seasonality"
  },
  'distribution-overview': {
    title: "Channel Performance",
    description: "Mobile transactions show 12% higher approval rates. Web channel declining performance.",
    impact: "Medium",
    recommendation: "Enhance web validation"
  }
};

// Sortable card wrapper component
function SortableCard({ id, children, className = "" }: { 
  id: string; 
  children: React.ReactNode; 
  className?: string;
}) {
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
    <div
      ref={setNodeRef}
      style={style}
      className={`${className} ${isDragging ? 'z-50' : ''}`}
      {...attributes}
    >
      <Card className="h-full hover:shadow-xl transition-all duration-300 border-2 border-transparent hover:border-blue-300 bg-white">
        {children}
        <div 
          {...listeners}
          className="absolute top-4 right-4 cursor-grab active:cursor-grabbing opacity-0 group-hover:opacity-100 transition-opacity"
        >
          <GripVertical className="h-4 w-4 text-gray-400" />
        </div>
      </Card>
    </div>
  );
}

// AI Info Button component
function AIInfoButton({ cardId }: { cardId: string }) {
  const insight = cardInsights[cardId as keyof typeof cardInsights];
  if (!insight) return null;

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
                'border-blue-400 text-blue-700'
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
}

// Individual card components
function FraudPreventionCard() {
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
    <div className="space-y-6">
      <div className="flex justify-between items-start">
        <div>
          <div className="text-3xl font-bold text-gray-900">1,295</div>
          <div className="text-sm text-gray-600">Fraud Attempts Blocked</div>
          <div className="flex items-center mt-2 text-red-600">
            <TrendingUp className="h-4 w-4 mr-1" />
            <span className="text-sm font-medium">+156% velocity attacks</span>
          </div>
        </div>
        <div className="text-right">
          <div className="text-lg font-bold text-green-600">92.3%</div>
          <div className="text-xs text-gray-500">Success Rate</div>
        </div>
      </div>
      <ResponsiveContainer width="100%" height={280}>
        <ComposedChart data={fraudData}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="day" />
          <YAxis />
          <Tooltip />
          <Bar dataKey="prevented" fill="#10b981" name="Prevented" />
          <Bar dataKey="attempted" fill="#ef4444" name="Attempted" opacity={0.7} />
          <Legend />
        </ComposedChart>
      </ResponsiveContainer>
      <div className="grid grid-cols-3 gap-4 pt-4">
        <div className="text-center p-3 bg-green-50 rounded-lg">
          <div className="text-lg font-bold text-green-700">643</div>
          <div className="text-xs text-green-600">This Week</div>
        </div>
        <div className="text-center p-3 bg-red-50 rounded-lg">
          <div className="text-lg font-bold text-red-700">89</div>
          <div className="text-xs text-red-600">False Positives</div>
        </div>
        <div className="text-center p-3 bg-blue-50 rounded-lg">
          <div className="text-lg font-bold text-blue-700">$2.4M</div>
          <div className="text-xs text-blue-600">Protected</div>
        </div>
      </div>
    </div>
  );
}

function DecisionAnalysisCard() {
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
      <div className="flex justify-between items-start">
        <div>
          <div className="text-3xl font-bold text-gray-900">$1.8M</div>
          <div className="text-sm text-gray-600">Revenue Opportunity</div>
          <div className="flex items-center mt-2 text-green-600">
            <Target className="h-4 w-4 mr-1" />
            <span className="text-sm font-medium">23% improvable decisions</span>
          </div>
        </div>
        <div className="text-right">
          <div className="text-lg font-bold text-blue-600">94.2%</div>
          <div className="text-xs text-gray-500">Approval Rate</div>
        </div>
      </div>
      <ResponsiveContainer width="100%" height={280}>
        <ComposedChart data={decisionData}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="hour" />
          <YAxis />
          <Tooltip />
          <Bar dataKey="approved" fill="#10b981" name="Approved" />
          <Bar dataKey="declined" fill="#ef4444" name="Declined" />
          <Line type="monotone" dataKey="manual" stroke="#f59e0b" strokeWidth={3} name="Manual Review" />
          <Legend />
        </ComposedChart>
      </ResponsiveContainer>
      <div className="grid grid-cols-3 gap-4 pt-4">
        <div className="text-center p-3 bg-green-50 rounded-lg">
          <div className="text-lg font-bold text-green-700">94.2%</div>
          <div className="text-xs text-green-600">Auto Approved</div>
        </div>
        <div className="text-center p-3 bg-red-50 rounded-lg">
          <div className="text-lg font-bold text-red-700">4.6%</div>
          <div className="text-xs text-red-600">Auto Declined</div>
        </div>
        <div className="text-center p-3 bg-yellow-50 rounded-lg">
          <div className="text-lg font-bold text-yellow-700">1.2%</div>
          <div className="text-xs text-yellow-600">Manual Review</div>
        </div>
      </div>
    </div>
  );
}

function FinancialImpactCard() {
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
}

function IssuerPerformanceCard() {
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
}

function RiskAnalysisCard() {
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
}

function DistributionOverviewCard() {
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
}

export default function KPIDashboardRedesign() {
  const [showRightPanel, setShowRightPanel] = useState(false);
  const [activeTab, setActiveTab] = useState('overview');
  
  // Card layout configuration with positioning
  const [cardItems, setCardItems] = useState([
    'fraud-prevention',
    'decision-analysis', 
    'financial-impact',
    'issuer-performance',
    'risk-analysis',
    'distribution-overview'
  ]);

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;

    if (over && active.id !== over.id) {
      setCardItems((items) => {
        const oldIndex = items.indexOf(active.id as string);
        const newIndex = items.indexOf(over.id as string);
        return arrayMove(items, oldIndex, newIndex);
      });
    }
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
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex">
      {/* Main Content */}
      <div className={`flex-1 transition-all duration-300 ${showRightPanel ? 'mr-80' : 'mr-0'} p-6 space-y-6`}>
        {/* Header */}
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Risk Analytics Dashboard</h1>
            <p className="text-gray-600 mt-1">Real-time fraud prevention and decision intelligence</p>
          </div>
          <div className="flex items-center space-x-4">
            <Badge variant="outline" className="text-green-700 border-green-300 bg-green-50">
              System Optimal
            </Badge>
            <div className="text-right">
              <div className="text-sm font-medium text-gray-900">Live Processing</div>
              <div className="text-xs text-gray-500">Updated 2 seconds ago</div>
            </div>
          </div>
        </div>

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
                {showRightPanel ? (
                  <ChevronRight className="h-3 w-3 ml-1 rotate-180 transition-transform" />
                ) : (
                  <ChevronRight className="h-3 w-3 ml-1 transition-transform" />
                )}
              </Button>
            </div>
          </div>
        </div>

        {/* Dashboard Content */}
        {activeTab === 'overview' && (
          <DndContext 
            sensors={sensors}
            collisionDetection={closestCenter}
            onDragEnd={handleDragEnd}
          >
            <SortableContext items={cardItems} strategy={rectSortingStrategy}>
              <div className="space-y-6">
                <div className="text-sm text-gray-600 mb-4">
                  Drag cards to reposition • AI-powered insights with real-time analytics
                </div>
                
                {/* Dashboard Grid */}
                <div className="grid grid-cols-12 gap-6 auto-rows-min">
                  {/* Large Cards - Span multiple columns */}
                  <SortableCard id="fraud-prevention" className="col-span-12 lg:col-span-6 group">
                    <CardHeader className="pb-4">
                      <div className="flex items-center justify-between">
                        <CardTitle className="text-xl font-bold text-gray-900 flex items-center">
                          <Shield className="h-5 w-5 mr-2 text-red-600" />
                          Fraud Prevention
                        </CardTitle>
                        <AIInfoButton cardId="fraud-prevention" />
                      </div>
                    </CardHeader>
                    <CardContent className="pt-0">
                      <FraudPreventionCard />
                    </CardContent>
                  </SortableCard>

                  <SortableCard id="decision-analysis" className="col-span-12 lg:col-span-6 group">
                    <CardHeader className="pb-4">
                      <div className="flex items-center justify-between">
                        <CardTitle className="text-xl font-bold text-gray-900 flex items-center">
                          <Target className="h-5 w-5 mr-2 text-blue-600" />
                          Decision Analysis
                        </CardTitle>
                        <AIInfoButton cardId="decision-analysis" />
                      </div>
                    </CardHeader>
                    <CardContent className="pt-0">
                      <DecisionAnalysisCard />
                    </CardContent>
                  </SortableCard>

                  {/* Medium Cards */}
                  <SortableCard id="financial-impact" className="col-span-12 md:col-span-6 lg:col-span-4 group">
                    <CardHeader className="pb-4">
                      <div className="flex items-center justify-between">
                        <CardTitle className="text-lg font-semibold text-gray-900 flex items-center">
                          <DollarSign className="h-4 w-4 mr-2 text-green-600" />
                          Financial Impact
                        </CardTitle>
                        <AIInfoButton cardId="financial-impact" />
                      </div>
                    </CardHeader>
                    <CardContent className="pt-0">
                      <FinancialImpactCard />
                    </CardContent>
                  </SortableCard>

                  <SortableCard id="issuer-performance" className="col-span-12 md:col-span-6 lg:col-span-4 group">
                    <CardHeader className="pb-4">
                      <div className="flex items-center justify-between">
                        <CardTitle className="text-lg font-semibold text-gray-900 flex items-center">
                          <CreditCard className="h-4 w-4 mr-2 text-purple-600" />
                          Issuer Performance
                        </CardTitle>
                        <AIInfoButton cardId="issuer-performance" />
                      </div>
                    </CardHeader>
                    <CardContent className="pt-0">
                      <IssuerPerformanceCard />
                    </CardContent>
                  </SortableCard>

                  <SortableCard id="risk-analysis" className="col-span-12 md:col-span-6 lg:col-span-4 group">
                    <CardHeader className="pb-4">
                      <div className="flex items-center justify-between">
                        <CardTitle className="text-lg font-semibold text-gray-900 flex items-center">
                          <AlertTriangle className="h-4 w-4 mr-2 text-orange-600" />
                          Risk Analysis
                        </CardTitle>
                        <AIInfoButton cardId="risk-analysis" />
                      </div>
                    </CardHeader>
                    <CardContent className="pt-0">
                      <RiskAnalysisCard />
                    </CardContent>
                  </SortableCard>

                  {/* Standard Cards */}
                  <SortableCard id="distribution-overview" className="col-span-12 md:col-span-6 group">
                    <CardHeader className="pb-4">
                      <div className="flex items-center justify-between">
                        <CardTitle className="text-lg font-semibold text-gray-900 flex items-center">
                          <Globe className="h-4 w-4 mr-2 text-indigo-600" />
                          Distribution Overview
                        </CardTitle>
                        <AIInfoButton cardId="distribution-overview" />
                      </div>
                    </CardHeader>
                    <CardContent className="pt-0">
                      <DistributionOverviewCard />
                    </CardContent>
                  </SortableCard>
                </div>
              </div>
            </SortableContext>
          </DndContext>
        )}

        {/* Other Tab Contents */}
        {activeTab !== 'overview' && (
          <div className="bg-white rounded-lg shadow-sm border p-8 text-center">
            <div className="text-gray-500">
              <BarChart3 className="h-12 w-12 mx-auto mb-4 opacity-50" />
              <h3 className="text-lg font-semibold mb-2">{tabs.find(t => t.id === activeTab)?.label} Content</h3>
              <p>This section is coming soon with advanced analytics and insights.</p>
            </div>
          </div>
        )}
      </div>

      {/* Right Panel - Filters */}
      {showRightPanel && (
        <div className="fixed right-0 top-0 h-full w-80 bg-white shadow-xl border-l z-40 overflow-y-auto">
          <div className="p-6">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-semibold text-gray-900">Filters & Controls</h3>
              <Button
                onClick={() => setShowRightPanel(false)}
                variant="ghost"
                size="sm"
              >
                ×
              </Button>
            </div>
            <div className="space-y-4">
              <div className="text-sm text-gray-600">
                Advanced filtering options will be available here to customize your dashboard view and data analysis.
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}