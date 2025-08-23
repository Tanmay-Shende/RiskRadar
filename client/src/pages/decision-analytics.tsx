import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { 
  BarChart3,
  TrendingUp,
  AlertTriangle,
  Shield,
  CheckCircle,
  XCircle,
  Eye,
  Users,
  Clock,
  Target,
  Activity,
  Zap,
  Brain,
  FileText,
  Download,
  Filter,
  RefreshCw
} from 'lucide-react';

import { Link } from 'wouter';

export default function DecisionAnalytics() {
  const [timeRange, setTimeRange] = useState('7d');
  const [deploymentStatus, setDeploymentStatus] = useState<'idle' | 'deploying' | 'success' | 'error'>('idle');

  // Mock analytics data
  const strategyMetrics = {
    acceptRate: 87.3,
    rejectRate: 8.2,
    reviewRate: 4.5,
    fraudCatchRate: 94.7,
    customerInsultRate: 2.1,
    trend: {
      acceptRate: +2.3,
      rejectRate: -1.1,
      reviewRate: -0.8,
      fraudCatchRate: +3.2,
      customerInsultRate: -0.3
    }
  };

  const recentAlerts = [
    {
      id: 1,
      type: 'anomaly',
      severity: 'critical',
      title: 'Unusual transaction velocity detected',
      description: 'Transaction volume increased 340% in the last hour from IP range 192.168.1.0/24',
      timestamp: '2 minutes ago',
      mitigated: false,
      affectedTransactions: 1247,
      riskScore: 95
    },
    {
      id: 2,
      type: 'strategy',
      severity: 'high',
      title: 'Strategy performance degradation',
      description: 'Accept rate dropped below threshold (85%) for high-value transactions',
      timestamp: '15 minutes ago',
      mitigated: true,
      affectedTransactions: 432,
      riskScore: 78
    },
    {
      id: 3,
      type: 'enumeration',
      severity: 'critical',
      title: 'Potential enumeration attack',
      description: 'Multiple failed login attempts detected across 50+ user accounts',
      timestamp: '1 hour ago',
      mitigated: false,
      affectedTransactions: 856,
      riskScore: 92
    },
    {
      id: 4,
      type: 'geographic',
      severity: 'medium',
      title: 'Geographic risk spike',
      description: 'Increased transaction volume from high-risk countries',
      timestamp: '2 hours ago',
      mitigated: true,
      affectedTransactions: 234,
      riskScore: 67
    }
  ];

  const strategyRecommendations = [
    {
      id: 1,
      title: 'Reduce velocity thresholds for new users',
      impact: {
        acceptRate: -2.1,
        fraudCatch: +8.3,
        insultRate: +0.4
      },
      confidence: 87,
      reasoning: 'Analysis shows new users with high velocity have 40% higher fraud probability',
      priority: 'high',
      estimatedImplementationTime: '2 hours'
    },
    {
      id: 2,
      title: 'Add geolocation risk scoring',
      impact: {
        acceptRate: -0.8,
        fraudCatch: +12.1,
        insultRate: +0.2
      },
      confidence: 94,
      reasoning: 'Geographic analysis reveals significant risk concentration in specific regions',
      priority: 'medium',
      estimatedImplementationTime: '4 hours'
    },
    {
      id: 3,
      title: 'Implement device fingerprinting',
      impact: {
        acceptRate: -1.5,
        fraudCatch: +15.7,
        insultRate: +0.6
      },
      confidence: 91,
      reasoning: 'Device analysis shows 65% of fraud attempts use compromised or suspicious devices',
      priority: 'high',
      estimatedImplementationTime: '6 hours'
    }
  ];

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'critical': return 'bg-red-100 text-red-800 border-red-300';
      case 'high': return 'bg-orange-100 text-orange-800 border-orange-300';
      case 'medium': return 'bg-yellow-100 text-yellow-800 border-yellow-300';
      default: return 'bg-blue-100 text-blue-800 border-blue-300';
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high': return 'bg-red-100 text-red-800';
      case 'medium': return 'bg-yellow-100 text-yellow-800';
      default: return 'bg-green-100 text-green-800';
    }
  };

  const handleDeployStrategy = async () => {
    setDeploymentStatus('deploying');
    setTimeout(() => {
      setDeploymentStatus('success');
      setTimeout(() => setDeploymentStatus('idle'), 3000);
    }, 2000);
  };

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-3">
            <div className="p-2 bg-gradient-to-br from-green-500 to-blue-500 rounded-lg">
              <BarChart3 className="w-8 h-8 text-white" />
            </div>
            Decision Analytics & Monitoring
          </h1>
          <p className="text-gray-600 mt-1">
            Real-time strategy performance, alerts, and AI-powered optimization recommendations
          </p>
        </div>
        <div className="flex items-center gap-3">
          <select 
            value={timeRange}
            onChange={(e) => setTimeRange(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-md"
          >
            <option value="1h">Last Hour</option>
            <option value="24h">Last 24 Hours</option>
            <option value="7d">Last 7 Days</option>
            <option value="30d">Last 30 Days</option>
          </select>
          <Button variant="outline">
            <RefreshCw className="w-4 h-4 mr-2" />
            Refresh
          </Button>
          <Button onClick={handleDeployStrategy} disabled={deploymentStatus === 'deploying'}>
            {deploymentStatus === 'deploying' ? (
              <>
                <div className="animate-spin w-4 h-4 mr-2 border-2 border-white border-t-transparent rounded-full" />
                Deploying...
              </>
            ) : (
              <>
                <Zap className="w-4 h-4 mr-2" />
                Deploy Changes
              </>
            )}
          </Button>
        </div>
      </div>

      {/* Quick Navigation */}
      <Card className="bg-gradient-to-r from-green-50 to-blue-50 border-green-200">
        <CardContent className="pt-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Brain className="w-8 h-8 text-green-600" />
              <div>
                <h3 className="font-semibold text-gray-900">Decision as a Service Sub-Modules</h3>
                <p className="text-sm text-gray-600">Navigate between strategy tools</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <Link href="/decision-strategies">
                <Button variant="outline" size="sm">
                  <Brain className="w-4 h-4 mr-2" />
                  Create Strategy
                </Button>
              </Link>
              <Link href="/strategy-viewer">
                <Button variant="outline" size="sm">
                  <Eye className="w-4 h-4 mr-2" />
                  View Strategies
                </Button>
              </Link>
              <Link href="/decision-service">
                <Button variant="outline" size="sm">
                  <Shield className="w-4 h-4 mr-2" />
                  Overview
                </Button>
              </Link>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Deployment Status Alert */}
      {deploymentStatus === 'success' && (
        <Alert className="bg-green-50 border-green-300 text-green-800">
          <CheckCircle className="h-4 w-4" />
          <AlertDescription>
            Strategy changes deployed successfully. Monitoring impact across all transaction flows.
          </AlertDescription>
        </Alert>
      )}

      <Tabs defaultValue="dashboard" className="w-full">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="dashboard">Performance Dashboard</TabsTrigger>
          <TabsTrigger value="alerts">Real-time Alerts</TabsTrigger>
          <TabsTrigger value="recommendations">AI Recommendations</TabsTrigger>
        </TabsList>

        {/* Performance Dashboard */}
        <TabsContent value="dashboard" className="space-y-6">
          {/* Key Metrics */}
          <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium flex items-center gap-2">
                  <TrendingUp className="w-4 h-4 text-green-600" />
                  Accept Rate
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-green-600">{strategyMetrics.acceptRate}%</div>
                <p className="text-xs text-gray-600">
                  <span className={`${strategyMetrics.trend.acceptRate > 0 ? 'text-green-600' : 'text-red-600'}`}>
                    {strategyMetrics.trend.acceptRate > 0 ? '+' : ''}{strategyMetrics.trend.acceptRate}%
                  </span> from last week
                </p>
                <Progress value={strategyMetrics.acceptRate} className="mt-2 h-1" />
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium flex items-center gap-2">
                  <XCircle className="w-4 h-4 text-red-600" />
                  Reject Rate
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-red-600">{strategyMetrics.rejectRate}%</div>
                <p className="text-xs text-gray-600">
                  <span className={`${strategyMetrics.trend.rejectRate < 0 ? 'text-green-600' : 'text-red-600'}`}>
                    {strategyMetrics.trend.rejectRate > 0 ? '+' : ''}{strategyMetrics.trend.rejectRate}%
                  </span> from last week
                </p>
                <Progress value={strategyMetrics.rejectRate} className="mt-2 h-1" />
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium flex items-center gap-2">
                  <Eye className="w-4 h-4 text-yellow-600" />
                  Review Rate
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-yellow-600">{strategyMetrics.reviewRate}%</div>
                <p className="text-xs text-gray-600">
                  <span className={`${strategyMetrics.trend.reviewRate < 0 ? 'text-green-600' : 'text-red-600'}`}>
                    {strategyMetrics.trend.reviewRate > 0 ? '+' : ''}{strategyMetrics.trend.reviewRate}%
                  </span> from last week
                </p>
                <Progress value={strategyMetrics.reviewRate} className="mt-2 h-1" />
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium flex items-center gap-2">
                  <Shield className="w-4 h-4 text-blue-600" />
                  Fraud Catch Rate
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-blue-600">{strategyMetrics.fraudCatchRate}%</div>
                <p className="text-xs text-gray-600">
                  <span className={`${strategyMetrics.trend.fraudCatchRate > 0 ? 'text-green-600' : 'text-red-600'}`}>
                    {strategyMetrics.trend.fraudCatchRate > 0 ? '+' : ''}{strategyMetrics.trend.fraudCatchRate}%
                  </span> from last week
                </p>
                <Progress value={strategyMetrics.fraudCatchRate} className="mt-2 h-1" />
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium flex items-center gap-2">
                  <Users className="w-4 h-4 text-purple-600" />
                  Customer Insult Rate
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-purple-600">{strategyMetrics.customerInsultRate}%</div>
                <p className="text-xs text-gray-600">
                  <span className={`${strategyMetrics.trend.customerInsultRate < 0 ? 'text-green-600' : 'text-red-600'}`}>
                    {strategyMetrics.trend.customerInsultRate > 0 ? '+' : ''}{strategyMetrics.trend.customerInsultRate}%
                  </span> from last week
                </p>
                <Progress value={strategyMetrics.customerInsultRate} className="mt-2 h-1" />
              </CardContent>
            </Card>
          </div>

          {/* Performance Charts */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Strategy Performance Trends</CardTitle>
                <CardDescription>
                  Key metrics over time showing strategy effectiveness
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="h-64 bg-gradient-to-br from-blue-50 to-purple-50 rounded-lg flex items-center justify-center">
                  <div className="text-center">
                    <BarChart3 className="w-12 h-12 text-blue-400 mx-auto mb-2" />
                    <p className="text-gray-600">Performance trend chart</p>
                    <p className="text-sm text-gray-500">Shows 7-day fraud catch and false positive rates</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Transaction Volume Analysis</CardTitle>
                <CardDescription>
                  Transaction patterns and risk distribution
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="h-64 bg-gradient-to-br from-green-50 to-blue-50 rounded-lg flex items-center justify-center">
                  <div className="text-center">
                    <Activity className="w-12 h-12 text-green-400 mx-auto mb-2" />
                    <p className="text-gray-600">Volume analysis chart</p>
                    <p className="text-sm text-gray-500">Real-time transaction flow and risk scoring</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Strategy Health Status */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Target className="w-5 h-5 text-blue-600" />
                Active Strategy Health
              </CardTitle>
              <CardDescription>
                Current strategy performance and component status
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="bg-green-50 rounded-lg p-4">
                  <div className="flex items-center justify-between mb-2">
                    <h4 className="font-medium text-green-900">Core Rules</h4>
                    <CheckCircle className="w-5 h-5 text-green-600" />
                  </div>
                  <p className="text-sm text-green-800">12 rules active</p>
                  <p className="text-xs text-green-600 mt-1">All performing within thresholds</p>
                </div>
                
                <div className="bg-yellow-50 rounded-lg p-4">
                  <div className="flex items-center justify-between mb-2">
                    <h4 className="font-medium text-yellow-900">ML Models</h4>
                    <AlertTriangle className="w-5 h-5 text-yellow-600" />
                  </div>
                  <p className="text-sm text-yellow-800">3 models active</p>
                  <p className="text-xs text-yellow-600 mt-1">Model drift detected in velocity scoring</p>
                </div>
                
                <div className="bg-blue-50 rounded-lg p-4">
                  <div className="flex items-center justify-between mb-2">
                    <h4 className="font-medium text-blue-900">Data Sources</h4>
                    <CheckCircle className="w-5 h-5 text-blue-600" />
                  </div>
                  <p className="text-sm text-blue-800">8 sources connected</p>
                  <p className="text-xs text-blue-600 mt-1">All feeds operational</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Real-time Alerts */}
        <TabsContent value="alerts" className="space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-lg font-semibold">Real-time Threat Alerts</h3>
              <p className="text-sm text-gray-600">Critical threats requiring immediate attention</p>
            </div>
            <div className="flex gap-2">
              <Button variant="outline" size="sm">
                <Filter className="w-4 h-4 mr-2" />
                Filter
              </Button>
              <Button variant="outline" size="sm">
                <Download className="w-4 h-4 mr-2" />
                Export
              </Button>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {recentAlerts.map((alert) => (
              <Card key={alert.id} className="hover:shadow-md transition-shadow">
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <AlertTriangle className={`w-5 h-5 ${
                        alert.severity === 'critical' ? 'text-red-600' :
                        alert.severity === 'high' ? 'text-orange-600' : 'text-yellow-600'
                      }`} />
                      <CardTitle className="text-base">{alert.title}</CardTitle>
                    </div>
                    <div className="flex gap-2">
                      <Badge className={`text-xs ${getSeverityColor(alert.severity)}`}>
                        {alert.severity.toUpperCase()}
                      </Badge>
                      <Badge variant={alert.mitigated ? 'default' : 'destructive'} className="text-xs">
                        {alert.mitigated ? 'MITIGATED' : 'ACTIVE'}
                      </Badge>
                    </div>
                  </div>
                  <CardDescription>{alert.description}</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-3 gap-4 text-sm mb-4">
                    <div>
                      <span className="text-gray-500">Risk Score:</span>
                      <div className="font-medium text-red-600">{alert.riskScore}/100</div>
                    </div>
                    <div>
                      <span className="text-gray-500">Affected:</span>
                      <div className="font-medium">{alert.affectedTransactions.toLocaleString()}</div>
                    </div>
                    <div>
                      <span className="text-gray-500">Time:</span>
                      <div className="font-medium">{alert.timestamp}</div>
                    </div>
                  </div>
                  
                  <div className="flex gap-2">
                    <Button size="sm" variant="outline" className="flex-1">
                      <Eye className="w-3 h-3 mr-1" />
                      Investigate
                    </Button>
                    <Button size="sm" variant="outline" className="flex-1">
                      <Shield className="w-3 h-3 mr-1" />
                      Mitigate
                    </Button>
                    {!alert.mitigated && (
                      <Button size="sm" className="flex-1">
                        <Zap className="w-3 h-3 mr-1" />
                        Auto-Fix
                      </Button>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          {/* Alert Summary */}
          <Card>
            <CardHeader>
              <CardTitle>Alert Summary</CardTitle>
              <CardDescription>
                Overview of threat landscape and response metrics
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div className="bg-red-50 rounded-lg p-4 text-center">
                  <div className="text-2xl font-bold text-red-600">2</div>
                  <div className="text-sm text-red-800">Critical Alerts</div>
                  <div className="text-xs text-red-600 mt-1">Requiring immediate action</div>
                </div>
                <div className="bg-orange-50 rounded-lg p-4 text-center">
                  <div className="text-2xl font-bold text-orange-600">1</div>
                  <div className="text-sm text-orange-800">High Priority</div>
                  <div className="text-xs text-orange-600 mt-1">Under investigation</div>
                </div>
                <div className="bg-green-50 rounded-lg p-4 text-center">
                  <div className="text-2xl font-bold text-green-600">2</div>
                  <div className="text-sm text-green-800">Mitigated</div>
                  <div className="text-xs text-green-600 mt-1">Successfully resolved</div>
                </div>
                <div className="bg-blue-50 rounded-lg p-4 text-center">
                  <div className="text-2xl font-bold text-blue-600">94%</div>
                  <div className="text-sm text-blue-800">Response Rate</div>
                  <div className="text-xs text-blue-600 mt-1">Average resolution time: 12 min</div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* AI Recommendations */}
        <TabsContent value="recommendations" className="space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-lg font-semibold">AI-Powered Strategy Recommendations</h3>
              <p className="text-sm text-gray-600">System-generated optimizations based on performance analysis</p>
            </div>
            <Button>
              <Brain className="w-4 h-4 mr-2" />
              Generate New Recommendations
            </Button>
          </div>

          <div className="space-y-4">
            {strategyRecommendations.map((rec) => (
              <Card key={rec.id} className="hover:shadow-md transition-shadow">
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-base">{rec.title}</CardTitle>
                    <div className="flex gap-2">
                      <Badge className={`text-xs ${getPriorityColor(rec.priority)}`}>
                        {rec.priority.toUpperCase()}
                      </Badge>
                      <Badge variant="outline" className="text-xs">
                        {rec.confidence}% confidence
                      </Badge>
                    </div>
                  </div>
                  <CardDescription>{rec.reasoning}</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <h4 className="font-medium text-sm mb-3">Predicted Impact</h4>
                      <div className="grid grid-cols-3 gap-2 text-xs">
                        <div className="text-center">
                          <div className={`font-medium ${rec.impact.acceptRate < 0 ? 'text-red-600' : 'text-green-600'}`}>
                            {rec.impact.acceptRate > 0 ? '+' : ''}{rec.impact.acceptRate}%
                          </div>
                          <div className="text-gray-500">Accept Rate</div>
                        </div>
                        <div className="text-center">
                          <div className="font-medium text-green-600">
                            +{rec.impact.fraudCatch}%
                          </div>
                          <div className="text-gray-500">Fraud Catch</div>
                        </div>
                        <div className="text-center">
                          <div className={`font-medium ${rec.impact.insultRate > 0 ? 'text-red-600' : 'text-green-600'}`}>
                            +{rec.impact.insultRate}%
                          </div>
                          <div className="text-gray-500">Insult Rate</div>
                        </div>
                      </div>
                    </div>
                    
                    <div>
                      <h4 className="font-medium text-sm mb-3">Implementation</h4>
                      <div className="space-y-2 text-xs">
                        <div className="flex justify-between">
                          <span className="text-gray-500">Est. Time:</span>
                          <span className="font-medium">{rec.estimatedImplementationTime}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-500">Priority:</span>
                          <span className="font-medium capitalize">{rec.priority}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-500">Confidence:</span>
                          <span className="font-medium">{rec.confidence}%</span>
                        </div>
                      </div>
                    </div>
                  </div>
                  
                  <div className="flex gap-2 mt-6 pt-4 border-t border-gray-100">
                    <Button size="sm" variant="outline" className="flex-1">
                      <FileText className="w-3 h-3 mr-1" />
                      View Details
                    </Button>
                    <Button size="sm" variant="outline" className="flex-1">
                      <Eye className="w-3 h-3 mr-1" />
                      Simulate Impact
                    </Button>
                    <Button size="sm" className="flex-1">
                      <Zap className="w-3 h-3 mr-1" />
                      Apply Change
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          {/* Recommendation Insights */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Brain className="w-5 h-5 text-purple-600" />
                AI Insights Summary
              </CardTitle>
              <CardDescription>
                Key findings from continuous strategy analysis
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="bg-purple-50 rounded-lg p-4">
                  <h4 className="font-medium text-purple-900 mb-2">Performance Trends</h4>
                  <p className="text-sm text-purple-800">
                    Fraud catch rate improved 12% over last 30 days. Consider expanding successful rule patterns.
                  </p>
                </div>
                <div className="bg-blue-50 rounded-lg p-4">
                  <h4 className="font-medium text-blue-900 mb-2">Risk Patterns</h4>
                  <p className="text-sm text-blue-800">
                    New attack vectors detected in gaming transactions. Geographic risk modeling recommended.
                  </p>
                </div>
                <div className="bg-green-50 rounded-lg p-4">
                  <h4 className="font-medium text-green-900 mb-2">Optimization Opportunities</h4>
                  <p className="text-sm text-green-800">
                    3 underperforming rules identified. Automated tuning could improve efficiency by 18%.
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}