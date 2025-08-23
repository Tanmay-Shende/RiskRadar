import { useState, useRef } from "react";
import { DndContext, closestCenter, KeyboardSensor, PointerSensor, useSensor, useSensors, DragEndEvent } from '@dnd-kit/core';
import { arrayMove, SortableContext, sortableKeyboardCoordinates, rectSortingStrategy } from '@dnd-kit/sortable';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Separator } from "@/components/ui/separator";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { 
  ResponsiveContainer, 
  LineChart, 
  Line, 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend,
  PieChart,
  Pie,
  Cell,
  ComposedChart,
  ScatterChart,
  Scatter,
  Treemap
} from 'recharts';
import { 
  Shield, 
  TrendingUp, 
  AlertTriangle, 
  DollarSign, 
  BarChart3, 
  Activity,
  Brain,
  Sparkles,
  Target,
  CheckCircle,
  Smartphone,
  Globe,
  Zap,
  CreditCard,
  MapPin,
  Network,
  ChevronRight,
  Info,
  GripVertical,
  Filter,
  Download,
  RefreshCw
} from "lucide-react";
import { formatCurrency, formatNumber } from "@/lib/utils";
import { useQuery } from "@tanstack/react-query";

interface DashboardCard {
  id: string;
  title: string;
  description: string;
  size: 'large' | 'medium' | 'standard';
  category: string;
  icon: any;
  position: { row: number; col: number };
}

function SortableCard({ card }: { card: DashboardCard }) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: card.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.8 : 1,
    zIndex: isDragging ? 1000 : 1,
  };

  const cardSizeClasses = {
    large: "lg:col-span-6 lg:row-span-2",
    medium: "lg:col-span-4 lg:row-span-2", 
    standard: "lg:col-span-3 lg:row-span-1"
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`${cardSizeClasses[card.size]} col-span-12`}
      {...attributes}
    >
      <Card className="h-full group hover:shadow-lg transition-all duration-300 bg-gradient-to-br from-white to-gray-50 border-gray-200">
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className={`p-2 rounded-lg bg-gradient-to-br ${getCardColor(card.category)}`}>
                <card.icon className="w-5 h-5 text-white" />
              </div>
              <div>
                <CardTitle className="text-lg font-bold text-gray-900">{card.title}</CardTitle>
                <p className="text-sm text-gray-600">{card.description}</p>
              </div>
            </div>
            <div className="flex items-center space-x-2">
              <Button
                variant="ghost"
                size="sm"
                className="opacity-0 group-hover:opacity-100 transition-opacity"
                title="AI Insights"
              >
                <Brain className="w-4 h-4 text-blue-600" />
              </Button>
              <div 
                {...listeners}
                className="p-1 cursor-grab active:cursor-grabbing opacity-0 group-hover:opacity-100 transition-opacity"
              >
                <GripVertical className="w-4 h-4 text-gray-400" />
              </div>
            </div>
          </div>
        </CardHeader>
        <CardContent className="pt-0">
          {renderCardContent(card)}
        </CardContent>
      </Card>
    </div>
  );
}

function getCardColor(category: string): string {
  const colors = {
    fraud: "from-red-500 to-red-600",
    decision: "from-blue-500 to-blue-600", 
    financial: "from-green-500 to-green-600",
    issuer: "from-purple-500 to-purple-600",
    risk: "from-orange-500 to-orange-600",
    distribution: "from-indigo-500 to-indigo-600"
  };
  return colors[category as keyof typeof colors] || "from-gray-500 to-gray-600";
}

function renderCardContent(card: DashboardCard) {
  switch(card.id) {
    case 'fraud-prevention':
      return <FraudPreventionContent />;
    case 'decision-analysis': 
      return <DecisionAnalysisContent />;
    case 'financial-impact':
      return <FinancialImpactContent />;
    case 'issuer-performance':
      return <IssuerPerformanceContent />;
    case 'risk-analysis':
      return <RiskAnalysisContent />;
    case 'distribution-overview':
      return <EnhancedDistributionOverview />;
    default:
      return <div className="text-gray-500">Content loading...</div>;
  }
}

function FraudPreventionContent() {
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div className="text-center p-4 bg-red-50 rounded-lg">
          <div className="text-2xl font-bold text-red-600">147</div>
          <div className="text-xs text-gray-600">Blocked Today</div>
        </div>
        <div className="text-center p-4 bg-green-50 rounded-lg">
          <div className="text-2xl font-bold text-green-600">99.8%</div>
          <div className="text-xs text-gray-600">Detection Rate</div>
        </div>
      </div>
      <ResponsiveContainer width="100%" height={120}>
        <LineChart data={[
          { time: '00:00', blocked: 12, flagged: 23 },
          { time: '06:00', blocked: 19, flagged: 31 },
          { time: '12:00', blocked: 25, flagged: 42 },
          { time: '18:00', blocked: 18, flagged: 29 }
        ]}>
          <XAxis dataKey="time" tick={{ fontSize: 10 }} />
          <YAxis tick={{ fontSize: 10 }} />
          <Tooltip />
          <Line type="monotone" dataKey="blocked" stroke="#ef4444" strokeWidth={2} />
          <Line type="monotone" dataKey="flagged" stroke="#f59e0b" strokeWidth={2} />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}

function DecisionAnalysisContent() {
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-3 gap-2 text-center">
        <div className="p-3 bg-green-50 rounded">
          <div className="text-lg font-bold text-green-600">87.3%</div>
          <div className="text-xs text-gray-600">Approved</div>
        </div>
        <div className="p-3 bg-yellow-50 rounded">
          <div className="text-lg font-bold text-yellow-600">8.2%</div>
          <div className="text-xs text-gray-600">Review</div>
        </div>
        <div className="p-3 bg-red-50 rounded">
          <div className="text-lg font-bold text-red-600">4.5%</div>
          <div className="text-xs text-gray-600">Declined</div>
        </div>
      </div>
      <ResponsiveContainer width="100%" height={120}>
        <BarChart data={[
          { hour: '00', approved: 87, declined: 13 },
          { hour: '06', approved: 91, declined: 9 },
          { hour: '12', approved: 85, declined: 15 },
          { hour: '18', approved: 89, declined: 11 }
        ]}>
          <XAxis dataKey="hour" tick={{ fontSize: 10 }} />
          <YAxis tick={{ fontSize: 10 }} />
          <Tooltip />
          <Bar dataKey="approved" fill="#10b981" />
          <Bar dataKey="declined" fill="#ef4444" />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

function FinancialImpactContent() {
  return (
    <div className="space-y-3">
      <div className="flex justify-between items-center p-3 bg-green-50 rounded-lg">
        <span className="text-sm font-medium">Revenue Protected</span>
        <span className="text-lg font-bold text-green-600">{formatCurrency(2456789)}</span>
      </div>
      <div className="flex justify-between items-center p-3 bg-red-50 rounded-lg">
        <span className="text-sm font-medium">Losses Prevented</span>
        <span className="text-lg font-bold text-red-600">{formatCurrency(456789)}</span>
      </div>
      <div className="flex justify-between items-center p-3 bg-blue-50 rounded-lg">
        <span className="text-sm font-medium">ROI This Month</span>
        <span className="text-lg font-bold text-blue-600">247%</span>
      </div>
    </div>
  );
}

function IssuerPerformanceContent() {
  return (
    <div className="space-y-3">
      {[
        { issuer: 'Network A', rate: 96.2, trend: '+2.1%', color: 'text-blue-600' },
        { issuer: 'Network B', rate: 94.8, trend: '+1.8%', color: 'text-orange-600' },
        { issuer: 'Network C', rate: 98.1, trend: '+0.9%', color: 'text-green-600' },
        { issuer: 'Network D', rate: 92.3, trend: '-0.5%', color: 'text-purple-600' }
      ].map((item, index) => (
        <div key={index} className="flex justify-between items-center p-2 bg-gray-50 rounded">
          <span className="text-sm font-medium">{item.issuer}</span>
          <div className="text-right">
            <div className="text-sm font-bold">{item.rate}%</div>
            <div className={`text-xs ${item.trend.startsWith('+') ? 'text-green-600' : 'text-red-600'}`}>
              {item.trend}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

function RiskAnalysisContent() {
  return (
    <div className="space-y-3">
      <ResponsiveContainer width="100%" height={100}>
        <PieChart>
          <Pie
            data={[
              { name: 'Low', value: 78, color: '#10b981' },
              { name: 'Medium', value: 15, color: '#f59e0b' },
              { name: 'High', value: 7, color: '#ef4444' }
            ]}
            cx="50%"
            cy="50%"
            innerRadius={20}
            outerRadius={40}
            dataKey="value"
          >
            {[
              { name: 'Low', value: 78, color: '#10b981' },
              { name: 'Medium', value: 15, color: '#f59e0b' },
              { name: 'High', value: 7, color: '#ef4444' }
            ].map((entry, index) => (
              <Cell key={`cell-${index}`} fill={entry.color} />
            ))}
          </Pie>
          <Tooltip />
        </PieChart>
      </ResponsiveContainer>
      <div className="text-center">
        <div className="text-lg font-bold text-gray-900">Average Risk Score</div>
        <div className="text-2xl font-bold text-blue-600">3.2</div>
      </div>
    </div>
  );
}

function EnhancedDistributionOverview() {
  return (
    <div className="space-y-4">
      {/* Real-Time Transaction Flow */}
      <div className="bg-gradient-to-br from-blue-50 to-indigo-50 p-4 rounded-lg border border-blue-200">
        <h4 className="font-semibold text-gray-800 mb-3 flex items-center">
          <Activity className="w-4 h-4 text-blue-600 mr-2" />
          Global Transaction Flow
        </h4>
        
        <div className="grid grid-cols-2 gap-4">
          {/* Volume by Region */}
          <div>
            <ResponsiveContainer width="100%" height={140}>
              <ComposedChart data={[
                { region: 'NA', volume: 35000, risk: 2.1 },
                { region: 'EU', volume: 28000, risk: 3.4 },
                { region: 'APAC', volume: 15000, risk: 4.2 },
                { region: 'LATAM', volume: 5000, risk: 6.8 }
              ]}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="region" tick={{ fontSize: 10 }} />
                <YAxis yAxisId="left" tickFormatter={(value) => `${(value / 1000).toFixed(0)}K`} tick={{ fontSize: 9 }} />
                <YAxis yAxisId="right" orientation="right" domain={[0, 10]} tick={{ fontSize: 9 }} />
                <Tooltip />
                <Bar yAxisId="left" dataKey="volume" fill="#3b82f6" radius={[2, 2, 0, 0]} />
                <Line yAxisId="right" type="monotone" dataKey="risk" stroke="#ef4444" strokeWidth={2} />
              </ComposedChart>
            </ResponsiveContainer>
          </div>

          {/* Transaction Types */}
          <div>
            <ResponsiveContainer width="100%" height={140}>
              <PieChart>
                <Pie
                  data={[
                    { name: 'Purchase', value: 45, amount: 12450000 },
                    { name: 'Auth', value: 25, amount: 6890000 },
                    { name: 'Refund', value: 15, amount: 4120000 },
                    { name: 'Chargeback', value: 15, amount: 1230000 }
                  ]}
                  cx="50%"
                  cy="50%"
                  innerRadius={25}
                  outerRadius={60}
                  dataKey="value"
                >
                  {[
                    { color: '#3b82f6' },
                    { color: '#f59e0b' },
                    { color: '#10b981' },
                    { color: '#ef4444' }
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
      </div>

      {/* Channel Performance */}
      <div className="bg-gradient-to-br from-green-50 to-emerald-50 p-3 rounded-lg border border-green-200">
        <h4 className="font-semibold text-gray-800 mb-2 flex items-center text-sm">
          <CheckCircle className="w-3 h-3 text-green-600 mr-1" />
          Channel Performance
        </h4>
        <div className="space-y-2">
          {[
            { channel: 'Mobile App', volume: 2456789, share: 42.3, trend: 8.3, icon: Smartphone },
            { channel: 'Web Portal', volume: 1893456, share: 32.5, trend: 5.7, icon: Globe },
            { channel: 'API Direct', volume: 934567, share: 16.1, trend: 12.4, icon: Zap },
            { channel: 'POS', volume: 523789, share: 9.1, trend: -2.1, icon: CreditCard }
          ].map((item, index) => {
            const Icon = item.icon;
            return (
              <div key={index} className="flex items-center justify-between p-2 bg-white rounded border text-xs">
                <div className="flex items-center space-x-2">
                  <Icon className="w-3 h-3 text-blue-600" />
                  <span className="font-medium">{item.channel}</span>
                </div>
                <div className="text-right">
                  <div className="font-bold">{formatNumber(item.volume)}</div>
                  <div className={item.trend > 0 ? 'text-green-600' : 'text-red-600'}>
                    {item.trend > 0 ? '+' : ''}{item.trend}%
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

function CrossDimensionalIntelligence() {
  const [chartType, setChartType] = useState('risk-heatmap');
  const [primaryDimension, setPrimaryDimension] = useState('region');
  const [secondaryDimension, setSecondaryDimension] = useState('cardBrand');

  return (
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
          <Select value={chartType} onValueChange={setChartType}>
            <SelectTrigger className="w-40">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="risk-heatmap">Risk Heatmap</SelectItem>
              <SelectItem value="correlation-matrix">Correlation Matrix</SelectItem>
              <SelectItem value="scatter-analysis">Scatter Analysis</SelectItem>
              <SelectItem value="treemap">Volume Treemap</SelectItem>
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
              <Select value={primaryDimension} onValueChange={setPrimaryDimension}>
                <SelectTrigger className="w-full mt-1">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="region">Geographic Region</SelectItem>
                  <SelectItem value="cardBrand">Card Brand</SelectItem>
                  <SelectItem value="paymentMethod">Payment Method</SelectItem>
                  <SelectItem value="merchantCategory">Merchant Category</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label className="text-xs font-medium text-gray-700">Secondary Dimension</Label>
              <Select value={secondaryDimension} onValueChange={setSecondaryDimension}>
                <SelectTrigger className="w-full mt-1">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="cardBrand">Card Brand</SelectItem>
                  <SelectItem value="region">Geographic Region</SelectItem>
                  <SelectItem value="paymentMethod">Payment Method</SelectItem>
                  <SelectItem value="riskLevel">Risk Level</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label className="text-xs font-medium text-gray-700">Metric Focus</Label>
              <Select defaultValue="fraudRate">
                <SelectTrigger className="w-full mt-1">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="fraudRate">Fraud Rate (%)</SelectItem>
                  <SelectItem value="approvalRate">Approval Rate (%)</SelectItem>
                  <SelectItem value="amount">Transaction Volume</SelectItem>
                  <SelectItem value="riskScore">Risk Score</SelectItem>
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
                </SelectContent>
              </Select>
            </div>
            <div className="flex items-end">
              <Button className="w-full" size="sm">
                <Sparkles className="w-4 h-4 mr-2" />
                Generate Insights
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Main Visualization */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        <div className="xl:col-span-2">
          <Card className="h-full">
            <CardHeader>
              <CardTitle className="text-lg flex items-center">
                <Brain className="w-5 h-5 text-blue-600 mr-2" />
                {primaryDimension} vs {secondaryDimension} Intelligence
              </CardTitle>
            </CardHeader>
            <CardContent>
              {chartType === 'risk-heatmap' && (
                <div className="space-y-4">
                  <div className="grid grid-cols-6 gap-3">
                    {[
                      { region: 'NA-Net1', risk: 2.1, volume: 1423, color: 'bg-green-500' },
                      { region: 'NA-MC', risk: 2.8, volume: 987, color: 'bg-green-400' },
                      { region: 'NA-Amex', risk: 3.2, volume: 437, color: 'bg-yellow-400' },
                      { region: 'EU-Net1', risk: 3.4, volume: 945, color: 'bg-yellow-400' },
                      { region: 'EU-MC', risk: 4.1, volume: 678, color: 'bg-yellow-500' },
                      { region: 'EU-Amex', risk: 4.8, volume: 269, color: 'bg-orange-400' },
                      { region: 'APAC-Net1', risk: 5.2, volume: 617, color: 'bg-orange-500' },
                      { region: 'APAC-MC', risk: 6.1, volume: 432, color: 'bg-red-400' },
                      { region: 'APAC-Amex', risk: 7.3, volume: 185, color: 'bg-red-500' },
                      { region: 'LATAM-Net1', risk: 6.8, volume: 234, color: 'bg-red-400' },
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

              {chartType === 'correlation-matrix' && (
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
                    description: 'North America Network 1 shows declining risk trend (-12% this month)',
                    severity: 'low',
                    action: 'Consider reducing friction for NA-Net1 transactions'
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
  );
}

export default function KPIDashboardEnhanced() {
  const [cards, setCards] = useState<DashboardCard[]>([
    {
      id: 'fraud-prevention',
      title: 'Fraud Prevention',
      description: 'Real-time threat detection and blocking',
      size: 'large',
      category: 'fraud',
      icon: Shield,
      position: { row: 1, col: 1 }
    },
    {
      id: 'decision-analysis',
      title: 'Decision Analysis',
      description: 'Transaction approval patterns and trends',
      size: 'large', 
      category: 'decision',
      icon: BarChart3,
      position: { row: 1, col: 7 }
    },
    {
      id: 'financial-impact',
      title: 'Financial Impact',
      description: 'Revenue protection and ROI metrics',
      size: 'medium',
      category: 'financial',
      icon: DollarSign,
      position: { row: 3, col: 1 }
    },
    {
      id: 'issuer-performance',
      title: 'Issuer Performance',
      description: 'Bank and card network analytics',
      size: 'medium',
      category: 'issuer', 
      icon: CreditCard,
      position: { row: 3, col: 5 }
    },
    {
      id: 'risk-analysis',
      title: 'Risk Analysis',
      description: 'Risk score distribution and patterns',
      size: 'medium',
      category: 'risk',
      icon: AlertTriangle,
      position: { row: 3, col: 9 }
    },
    {
      id: 'distribution-overview',
      title: 'Distribution Overview',
      description: 'Transaction breakdown across key dimensions',
      size: 'standard',
      category: 'distribution',
      icon: Activity,
      position: { row: 5, col: 1 }
    }
  ]);

  const [activeTab, setActiveTab] = useState('overview');

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event;

    if (active.id !== over?.id) {
      setCards((items) => {
        const oldIndex = items.findIndex((item) => item.id === active.id);
        const newIndex = items.findIndex((item) => item.id === over?.id);

        return arrayMove(items, oldIndex, newIndex);
      });
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-blue-50 to-indigo-50">
      <div className="container mx-auto p-6">
        {/* Header */}
        <div className="flex justify-between items-center mb-6">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Enhanced KPI Dashboard</h1>
            <p className="text-gray-600">Real-time fraud detection and risk analytics</p>
          </div>
          <div className="flex items-center space-x-3">
            <Button variant="outline" size="sm">
              <Download className="w-4 h-4 mr-2" />
              Export
            </Button>
            <Button variant="outline" size="sm">
              <RefreshCw className="w-4 h-4 mr-2" />
              Refresh
            </Button>
            <Button size="sm">
              <Filter className="w-4 h-4 mr-2" />
              Filters
            </Button>
          </div>
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="grid w-full grid-cols-2 lg:w-96">
            <TabsTrigger value="overview">Dashboard Overview</TabsTrigger>
            <TabsTrigger value="analysis">Cross-Dimensional Analysis</TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-6">
            <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
              <SortableContext items={cards.map(card => card.id)} strategy={rectSortingStrategy}>
                <div className="grid grid-cols-12 gap-6 auto-rows-min">
                  {cards.map((card) => (
                    <SortableCard key={card.id} card={card} />
                  ))}
                </div>
              </SortableContext>
            </DndContext>
          </TabsContent>

          <TabsContent value="analysis" className="space-y-6">
            <CrossDimensionalIntelligence />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}