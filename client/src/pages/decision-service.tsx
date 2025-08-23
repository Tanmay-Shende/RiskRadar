import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Alert, AlertDescription } from '@/components/ui/alert';
import OnboardingWizard from '@/components/decision-service/onboarding-wizard';
import { 
  Shield, 
  Brain, 
  TrendingUp, 
  AlertTriangle, 
  Settings, 
  FileText, 
  Activity,
  Zap,
  Target,
  BarChart3,
  Users,
  Clock,
  CheckCircle,
  XCircle,
  Eye
} from 'lucide-react';

export default function DecisionService() {
  const [activeStrategy, setActiveStrategy] = useState('default');
  const [deploymentStatus, setDeploymentStatus] = useState<'idle' | 'deploying' | 'success' | 'error'>('idle');

  // Mock data for the dashboard
  const strategyMetrics = {
    acceptRate: 87.3,
    rejectRate: 8.2,
    reviewRate: 4.5,
    fraudCatchRate: 94.7,
    customerInsultRate: 2.1
  };

  const recentAlerts = [
    {
      id: 1,
      type: 'anomaly',
      severity: 'high',
      title: 'Unusual transaction velocity detected',
      description: 'Transaction volume increased 340% in the last hour from IP range 192.168.1.0/24',
      timestamp: '2 minutes ago',
      mitigated: false
    },
    {
      id: 2,
      type: 'strategy',
      severity: 'medium',
      title: 'Strategy performance degradation',
      description: 'Accept rate dropped below threshold (85%) for high-value transactions',
      timestamp: '15 minutes ago',
      mitigated: true
    },
    {
      id: 3,
      type: 'enumeration',
      severity: 'critical',
      title: 'Potential enumeration attack',
      description: 'Multiple failed login attempts detected across 50+ user accounts',
      timestamp: '1 hour ago',
      mitigated: false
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
      reasoning: 'Analysis shows new users with high velocity have 40% higher fraud probability'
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
      reasoning: 'Geographic analysis reveals significant risk concentration in specific regions'
    }
  ];

  const handleDeployStrategy = async () => {
    setDeploymentStatus('deploying');
    // Simulate deployment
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
            <div className="p-2 bg-gradient-to-br from-purple-500 to-pink-500 rounded-lg">
              <Brain className="w-8 h-8 text-white" />
            </div>
            Decision as a Service
          </h1>
          <p className="text-gray-600 mt-1">
            AI-powered fraud prevention strategy management and optimization platform
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Badge variant="outline" className="bg-green-50 border-green-300 text-green-700">
            <CheckCircle className="w-3 h-3 mr-1" />
            Strategy Active
          </Badge>
          <Button onClick={handleDeployStrategy} disabled={deploymentStatus === 'deploying'}>
            {deploymentStatus === 'deploying' ? 'Deploying...' : 'Deploy Changes'}
          </Button>
        </div>
      </div>

      {/* Deployment Status Alert */}
      {deploymentStatus === 'success' && (
        <Alert className="bg-green-50 border-green-300 text-green-800">
          <CheckCircle className="h-4 w-4" />
          <AlertDescription>
            Strategy deployed successfully. Changes are now live and monitoring for impact.
          </AlertDescription>
        </Alert>
      )}

      <Tabs defaultValue="overview" className="w-full">
        <TabsList className="grid w-full grid-cols-6">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="onboarding">Onboarding</TabsTrigger>
          <TabsTrigger value="alerts">Alerts</TabsTrigger>
          <TabsTrigger value="strategies">Strategies</TabsTrigger>
          <TabsTrigger value="deployment">Deployment</TabsTrigger>
          <TabsTrigger value="analytics">Analytics</TabsTrigger>
        </TabsList>

        {/* Overview Tab */}
        <TabsContent value="overview" className="space-y-6">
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
                <p className="text-xs text-gray-600">+2.3% from last week</p>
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
                <p className="text-xs text-gray-600">-1.1% from last week</p>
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
                <p className="text-xs text-gray-600">-0.8% from last week</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium flex items-center gap-2">
                  <Shield className="w-4 h-4 text-blue-600" />
                  Fraud Catch
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-blue-600">{strategyMetrics.fraudCatchRate}%</div>
                <p className="text-xs text-gray-600">+3.2% from last week</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium flex items-center gap-2">
                  <Users className="w-4 h-4 text-purple-600" />
                  Insult Rate
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-purple-600">{strategyMetrics.customerInsultRate}%</div>
                <p className="text-xs text-gray-600">-0.3% from last week</p>
              </CardContent>
            </Card>
          </div>

          {/* Recent Alerts and Recommendations */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Recent Alerts */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <AlertTriangle className="w-5 h-5 text-red-600" />
                  Critical Alerts
                </CardTitle>
                <CardDescription>
                  Real-time threats requiring immediate attention
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {recentAlerts.map((alert) => (
                  <div key={alert.id} className="flex items-start gap-3 p-3 border border-gray-200 rounded-lg">
                    <div className={`p-1 rounded ${
                      alert.severity === 'critical' ? 'bg-red-100' :
                      alert.severity === 'high' ? 'bg-orange-100' : 'bg-yellow-100'
                    }`}>
                      <AlertTriangle className={`w-4 h-4 ${
                        alert.severity === 'critical' ? 'text-red-600' :
                        alert.severity === 'high' ? 'text-orange-600' : 'text-yellow-600'
                      }`} />
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center justify-between">
                        <h4 className="font-medium text-sm">{alert.title}</h4>
                        <Badge variant={alert.mitigated ? 'default' : 'destructive'} className="text-xs">
                          {alert.mitigated ? 'Mitigated' : 'Active'}
                        </Badge>
                      </div>
                      <p className="text-xs text-gray-600 mt-1">{alert.description}</p>
                      <p className="text-xs text-gray-500 mt-2">{alert.timestamp}</p>
                    </div>
                  </div>
                ))}
                <Button variant="outline" className="w-full">
                  View All Alerts
                </Button>
              </CardContent>
            </Card>

            {/* Strategy Recommendations */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Zap className="w-5 h-5 text-blue-600" />
                  AI Recommendations
                </CardTitle>
                <CardDescription>
                  System-suggested strategy optimizations
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {strategyRecommendations.map((rec) => (
                  <div key={rec.id} className="p-3 border border-gray-200 rounded-lg">
                    <div className="flex items-center justify-between mb-2">
                      <h4 className="font-medium text-sm">{rec.title}</h4>
                      <Badge variant="outline" className="text-xs">
                        {rec.confidence}% confidence
                      </Badge>
                    </div>
                    <p className="text-xs text-gray-600 mb-3">{rec.reasoning}</p>
                    
                    <div className="grid grid-cols-3 gap-2 text-xs">
                      <div className="text-center">
                        <div className={`font-medium ${rec.impact.acceptRate < 0 ? 'text-red-600' : 'text-green-600'}`}>
                          {rec.impact.acceptRate > 0 ? '+' : ''}{rec.impact.acceptRate}%
                        </div>
                        <div className="text-gray-500">Accept</div>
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
                        <div className="text-gray-500">Insult</div>
                      </div>
                    </div>
                    
                    <div className="flex gap-2 mt-3">
                      <Button size="sm" variant="outline" className="flex-1 text-xs">
                        Review Details
                      </Button>
                      <Button size="sm" className="flex-1 text-xs">
                        Apply Change
                      </Button>
                    </div>
                  </div>
                ))}
                <Button variant="outline" className="w-full">
                  Generate New Recommendations
                </Button>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Onboarding Tab */}
        <TabsContent value="onboarding" className="space-y-6">
          <OnboardingWizard 
            onComplete={(data) => {
              console.log('Strategy setup completed:', data);
              // Handle strategy completion
            }}
            onSaveProgress={(data, step) => {
              console.log('Progress saved:', { data, step });
              // Handle progress saving
            }}
          />
        </TabsContent>

        {/* Other tabs would be implemented similarly */}
        <TabsContent value="alerts">
          <Card>
            <CardHeader>
              <CardTitle>Alert Management</CardTitle>
              <CardDescription>
                Real-time monitoring and anomaly detection
              </CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-gray-600">Alert management interface coming soon...</p>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="strategies">
          <Card>
            <CardHeader>
              <CardTitle>Strategy Management</CardTitle>
              <CardDescription>
                Create, test, and optimize fraud prevention strategies
              </CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-gray-600">Strategy management interface coming soon...</p>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="deployment">
          <Card>
            <CardHeader>
              <CardTitle>Deployment & Change Log</CardTitle>
              <CardDescription>
                Deploy changes and track strategy modifications
              </CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-gray-600">Deployment interface coming soon...</p>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="analytics">
          <Card>
            <CardHeader>
              <CardTitle>Analytics & Impact Forecasting</CardTitle>
              <CardDescription>
                Analyze strategy performance and predict impact of changes
              </CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-gray-600">Analytics interface coming soon...</p>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}