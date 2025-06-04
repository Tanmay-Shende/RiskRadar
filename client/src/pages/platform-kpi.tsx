import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { 
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, 
  LineChart, Line, BarChart, Bar, PieChart, Pie, Cell, RadialBarChart, RadialBar,
  ComposedChart, Scatter, ScatterChart
} from 'recharts';
import { 
  TrendingUp, TrendingDown, Zap, Brain, Shield, Users, Activity, 
  Clock, Target, AlertTriangle, CheckCircle, XCircle, Cpu, Database,
  Network, BarChart3, PieChart as PieChartIcon, LineChart as LineChartIcon,
  Eye, EyeOff, Sparkles, Bot
} from 'lucide-react';

// AI Platform Performance Data
const platformMetricsData = [
  { month: 'Jan', accuracy: 94.2, processingTime: 45, throughput: 12500, confidence: 89.3 },
  { month: 'Feb', accuracy: 95.1, processingTime: 42, throughput: 13200, confidence: 91.2 },
  { month: 'Mar', accuracy: 96.3, processingTime: 38, throughput: 14100, confidence: 92.8 },
  { month: 'Apr', accuracy: 97.1, processingTime: 35, throughput: 15300, confidence: 94.1 },
  { month: 'May', accuracy: 97.8, processingTime: 32, throughput: 16800, confidence: 95.7 },
  { month: 'Jun', accuracy: 98.2, processingTime: 29, throughput: 18200, confidence: 96.4 }
];

const modelPerformanceData = [
  { model: 'Fraud Detection V3', accuracy: 98.2, precision: 96.8, recall: 94.5, f1Score: 95.6 },
  { model: 'Identity Verification', accuracy: 97.9, precision: 95.3, recall: 96.7, f1Score: 96.0 },
  { model: 'Risk Scoring Engine', accuracy: 96.5, precision: 94.1, recall: 95.8, f1Score: 94.9 },
  { model: 'Pattern Recognition', accuracy: 95.8, precision: 93.2, recall: 94.1, f1Score: 93.6 }
];

const realtimeMetrics = [
  { metric: 'Active Models', value: 847, change: 12, status: 'active' },
  { metric: 'Prediction Latency', value: 23, unit: 'ms', change: -8, status: 'good' },
  { metric: 'API Requests/sec', value: 15420, change: 18, status: 'active' },
  { metric: 'Model Accuracy', value: 98.2, unit: '%', change: 0.4, status: 'good' },
  { metric: 'Training Jobs', value: 156, change: -3, status: 'warning' },
  { metric: 'GPU Utilization', value: 87.3, unit: '%', change: 5.2, status: 'active' }
];

const aiInsightsData = [
  { category: 'Anomaly Detection', detected: 1247, resolved: 1198, pending: 49 },
  { category: 'Pattern Recognition', detected: 2890, resolved: 2856, pending: 34 },
  { category: 'Behavioral Analysis', detected: 945, resolved: 921, pending: 24 },
  { category: 'Risk Assessment', detected: 3456, resolved: 3401, pending: 55 }
];

const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#06b6d4'];

interface ViewMode {
  type: 'grid' | 'chart' | 'minimal';
  label: string;
  icon: React.ReactNode;
}

export default function PlatformKPIDashboard() {
  const [viewMode, setViewMode] = useState<'grid' | 'chart' | 'minimal'>('grid');
  const [aiInsights, setAiInsights] = useState(true);
  const [autoRefresh, setAutoRefresh] = useState(true);
  const [timeRange, setTimeRange] = useState('24h');

  const viewModes: ViewMode[] = [
    { type: 'grid', label: 'Grid View', icon: <BarChart3 className="w-4 h-4" /> },
    { type: 'chart', label: 'Chart View', icon: <LineChartIcon className="w-4 h-4" /> },
    { type: 'minimal', label: 'Minimal View', icon: <PieChartIcon className="w-4 h-4" /> }
  ];

  // Simulate real-time updates
  useEffect(() => {
    if (autoRefresh) {
      const interval = setInterval(() => {
        // Update metrics with slight variations
      }, 5000);
      return () => clearInterval(interval);
    }
  }, [autoRefresh]);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return 'text-green-600 bg-green-50';
      case 'good': return 'text-blue-600 bg-blue-50';
      case 'warning': return 'text-yellow-600 bg-yellow-50';
      case 'critical': return 'text-red-600 bg-red-50';
      default: return 'text-gray-600 bg-gray-50';
    }
  };

  const GridView = () => (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {realtimeMetrics.map((metric, index) => (
        <Card key={metric.metric} className="relative overflow-hidden group hover:shadow-lg transition-all duration-300">
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-4">
              <div className={`p-2 rounded-lg ${getStatusColor(metric.status)}`}>
                {index % 3 === 0 && <Cpu className="w-5 h-5" />}
                {index % 3 === 1 && <Zap className="w-5 h-5" />}
                {index % 3 === 2 && <Brain className="w-5 h-5" />}
              </div>
              <Badge variant="outline" className="text-xs">
                {metric.change > 0 ? '+' : ''}{metric.change}%
              </Badge>
            </div>
            <div className="space-y-2">
              <p className="text-sm font-medium text-gray-600">{metric.metric}</p>
              <div className="flex items-baseline space-x-2">
                <span className="text-2xl font-bold">{metric.value.toLocaleString()}</span>
                {metric.unit && <span className="text-sm text-gray-500">{metric.unit}</span>}
              </div>
              <div className="flex items-center space-x-1">
                {metric.change > 0 ? (
                  <TrendingUp className="w-4 h-4 text-green-500" />
                ) : (
                  <TrendingDown className="w-4 h-4 text-red-500" />
                )}
                <span className={`text-xs ${metric.change > 0 ? 'text-green-500' : 'text-red-500'}`}>
                  {Math.abs(metric.change)}% from last hour
                </span>
              </div>
            </div>
            <div className="absolute top-0 right-0 w-20 h-20 opacity-10 group-hover:opacity-20 transition-opacity">
              <Sparkles className="w-full h-full text-blue-500" />
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );

  const ChartView = () => (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Brain className="w-5 h-5 text-blue-500" />
              <span>AI Model Performance Trends</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <ComposedChart data={platformMetricsData}>
                <CartesianGrid strokeDasharray="3 3" className="opacity-30" />
                <XAxis dataKey="month" />
                <YAxis yAxisId="left" />
                <YAxis yAxisId="right" orientation="right" />
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: 'rgba(255, 255, 255, 0.95)', 
                    border: 'none', 
                    borderRadius: '12px',
                    boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1)'
                  }}
                />
                <Area yAxisId="left" type="monotone" dataKey="confidence" fill="#3b82f6" fillOpacity={0.2} stroke="#3b82f6" />
                <Line yAxisId="left" type="monotone" dataKey="accuracy" stroke="#10b981" strokeWidth={3} />
                <Bar yAxisId="right" dataKey="throughput" fill="#8b5cf6" opacity={0.7} />
              </ComposedChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Target className="w-5 h-5 text-green-500" />
              <span>Model Accuracy Distribution</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <RadialBarChart cx="50%" cy="50%" innerRadius="30%" outerRadius="90%" data={modelPerformanceData}>
                <RadialBar dataKey="accuracy" cornerRadius={10} fill="#3b82f6" />
                <Tooltip formatter={(value) => [`${value}%`, 'Accuracy']} />
              </RadialBarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Activity className="w-5 h-5 text-purple-500" />
            <span>AI Insights & Detection Results</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={aiInsightsData}>
              <CartesianGrid strokeDasharray="3 3" className="opacity-30" />
              <XAxis dataKey="category" />
              <YAxis />
              <Tooltip />
              <Bar dataKey="resolved" stackId="a" fill="#10b981" name="Resolved" />
              <Bar dataKey="pending" stackId="a" fill="#f59e0b" name="Pending" />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>
    </div>
  );

  const MinimalView = () => (
    <div className="space-y-8">
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {realtimeMetrics.slice(0, 4).map((metric, index) => (
          <div key={metric.metric} className="text-center p-6 bg-gradient-to-br from-blue-50 to-purple-50 rounded-xl">
            <div className="text-3xl font-bold text-gray-900">{metric.value.toLocaleString()}</div>
            <div className="text-sm text-gray-600 mt-1">{metric.metric}</div>
            <div className={`text-xs mt-2 ${metric.change > 0 ? 'text-green-600' : 'text-red-600'}`}>
              {metric.change > 0 ? '+' : ''}{metric.change}%
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <Card className="bg-gradient-to-br from-blue-500 to-purple-600 text-white">
          <CardContent className="p-6">
            <h3 className="text-xl font-semibold mb-4 flex items-center space-x-2">
              <Bot className="w-6 h-6" />
              <span>AI Performance Score</span>
            </h3>
            <div className="text-4xl font-bold mb-2">98.2%</div>
            <div className="text-blue-100">Overall platform accuracy</div>
            <div className="mt-4 flex items-center space-x-2">
              <TrendingUp className="w-4 h-4" />
              <span className="text-sm">+2.3% from last week</span>
            </div>
          </CardContent>
        </Card>

        <div className="grid grid-cols-2 gap-4">
          {[
            { label: 'Active Models', value: 847, icon: <Database className="w-5 h-5" /> },
            { label: 'Processing Speed', value: '23ms', icon: <Zap className="w-5 h-5" /> },
            { label: 'Daily Predictions', value: '2.4M', icon: <Brain className="w-5 h-5" /> },
            { label: 'GPU Efficiency', value: '87%', icon: <Cpu className="w-5 h-5" /> }
          ].map((item, index) => (
            <Card key={item.label} className="p-4">
              <div className="flex items-center space-x-3">
                <div className="p-2 bg-blue-100 rounded-lg text-blue-600">
                  {item.icon}
                </div>
                <div>
                  <div className="font-semibold">{item.value}</div>
                  <div className="text-xs text-gray-600">{item.label}</div>
                </div>
              </div>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50/30 p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4">
          <div className="space-y-2">
            <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
              AI Platform KPIs
            </h1>
            <p className="text-gray-600">Real-time monitoring and performance analytics</p>
          </div>
          
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center space-x-2">
              <Switch
                id="ai-insights"
                checked={aiInsights}
                onCheckedChange={setAiInsights}
              />
              <Label htmlFor="ai-insights" className="text-sm flex items-center space-x-1">
                <Sparkles className="w-4 h-4" />
                <span>AI Insights</span>
              </Label>
            </div>

            <div className="flex items-center space-x-2">
              <Switch
                id="auto-refresh"
                checked={autoRefresh}
                onCheckedChange={setAutoRefresh}
              />
              <Label htmlFor="auto-refresh" className="text-sm flex items-center space-x-1">
                <Activity className="w-4 h-4" />
                <span>Auto Refresh</span>
              </Label>
            </div>

            <Select value={timeRange} onValueChange={setTimeRange}>
              <SelectTrigger className="w-32">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="1h">1 Hour</SelectItem>
                <SelectItem value="24h">24 Hours</SelectItem>
                <SelectItem value="7d">7 Days</SelectItem>
                <SelectItem value="30d">30 Days</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* View Mode Selector */}
        <Card className="p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <span className="text-sm font-medium text-gray-700">View Mode:</span>
              <div className="flex space-x-2">
                {viewModes.map((mode) => (
                  <Button
                    key={mode.type}
                    variant={viewMode === mode.type ? "default" : "outline"}
                    size="sm"
                    onClick={() => setViewMode(mode.type)}
                    className="flex items-center space-x-2"
                  >
                    {mode.icon}
                    <span>{mode.label}</span>
                  </Button>
                ))}
              </div>
            </div>
            
            {autoRefresh && (
              <div className="flex items-center space-x-2 text-green-600">
                <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                <span className="text-xs">Live</span>
              </div>
            )}
          </div>
        </Card>

        {/* AI Insights Banner */}
        {aiInsights && (
          <Card className="bg-gradient-to-r from-purple-500 to-blue-600 text-white">
            <CardContent className="p-6">
              <div className="flex items-center space-x-4">
                <div className="p-3 bg-white/20 rounded-full">
                  <Brain className="w-6 h-6" />
                </div>
                <div className="flex-1">
                  <h3 className="text-lg font-semibold">AI System Health: Excellent</h3>
                  <p className="text-purple-100 text-sm">
                    All models performing optimally. Detected 3 potential optimizations in fraud detection pipeline.
                  </p>
                </div>
                <Button variant="secondary" size="sm">
                  View Details
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Dynamic Content Based on View Mode */}
        <div className="space-y-6">
          {viewMode === 'grid' && <GridView />}
          {viewMode === 'chart' && <ChartView />}
          {viewMode === 'minimal' && <MinimalView />}
        </div>

        {/* Model Performance Table */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Shield className="w-5 h-5 text-blue-500" />
              <span>Model Performance Matrix</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b">
                    <th className="text-left p-3 font-semibold">Model</th>
                    <th className="text-center p-3 font-semibold">Accuracy</th>
                    <th className="text-center p-3 font-semibold">Precision</th>
                    <th className="text-center p-3 font-semibold">Recall</th>
                    <th className="text-center p-3 font-semibold">F1 Score</th>
                    <th className="text-center p-3 font-semibold">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {modelPerformanceData.map((model, index) => (
                    <tr key={model.model} className="border-b hover:bg-gray-50">
                      <td className="p-3 font-medium">{model.model}</td>
                      <td className="p-3 text-center">
                        <Badge variant="outline" className="bg-green-50 text-green-700">
                          {model.accuracy}%
                        </Badge>
                      </td>
                      <td className="p-3 text-center">{model.precision}%</td>
                      <td className="p-3 text-center">{model.recall}%</td>
                      <td className="p-3 text-center">{model.f1Score}%</td>
                      <td className="p-3 text-center">
                        <CheckCircle className="w-5 h-5 text-green-500 mx-auto" />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>

        {/* Footer Info */}
        <div className="text-center text-sm text-gray-500 py-4">
          Last updated: {new Date().toLocaleString()} | 
          Data refreshed every {autoRefresh ? '5 seconds' : 'manually'}
        </div>
      </div>
    </div>
  );
}