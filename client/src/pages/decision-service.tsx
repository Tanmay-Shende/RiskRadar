import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Alert, AlertDescription } from '@/components/ui/alert';
import OnboardingWizard from '@/components/decision-service/onboarding-wizard';
import ListManager from '@/components/decision-service/list-manager';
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

        {/* Alerts Tab */}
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

        {/* Strategies Tab */}
        <TabsContent value="strategies">
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-xl font-bold text-gray-900 flex items-center gap-2">
                  <Shield className="w-6 h-6 text-blue-600" />
                  Create New Fraud Strategy
                </h3>
                <p className="text-gray-600 mt-1">
                  Build comprehensive fraud prevention strategies using templates, wizards, or custom rules
                </p>
              </div>
              <div className="flex gap-2">
                <Button variant="outline">
                  <FileText className="w-4 h-4 mr-2" />
                  Import Strategy
                </Button>
                <Button>
                  <Brain className="w-4 h-4 mr-2" />
                  AI Strategy Builder
                </Button>
              </div>
            </div>

            {/* Strategy Templates */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[
                {
                  name: 'E-commerce Basic Protection',
                  description: 'Fundamental fraud protection for online retail with velocity and location checks',
                  rules: 8,
                  accuracy: 92,
                  complexity: 'Low',
                  industries: ['E-commerce', 'Retail', 'Marketplace']
                },
                {
                  name: 'Fintech Advanced Security',
                  description: 'Comprehensive fraud detection for financial services with ML models',
                  rules: 15,
                  accuracy: 96,
                  complexity: 'High',
                  industries: ['Financial Services', 'Banking', 'Payments']
                },
                {
                  name: 'Gaming Velocity Protection',
                  description: 'Gaming-specific fraud detection focusing on account takeover and chargebacks',
                  rules: 12,
                  accuracy: 94,
                  complexity: 'Medium',
                  industries: ['Gaming', 'Entertainment', 'SaaS']
                },
                {
                  name: 'Travel Geographic Analysis',
                  description: 'Location-based fraud detection optimized for travel and booking platforms',
                  rules: 10,
                  accuracy: 89,
                  complexity: 'Medium',
                  industries: ['Travel', 'Hospitality', 'Events']
                }
              ].map((template, index) => (
                <Card key={index} className="cursor-pointer hover:shadow-md transition-all hover:ring-2 hover:ring-blue-500">
                  <CardHeader>
                    <div className="flex items-center justify-between mb-2">
                      <CardTitle className="text-base">{template.name}</CardTitle>
                      <Badge variant={template.complexity === 'High' ? 'destructive' : 
                                    template.complexity === 'Medium' ? 'default' : 'secondary'}>
                        {template.complexity}
                      </Badge>
                    </div>
                    <CardDescription>{template.description}</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-2 gap-2 text-sm mb-3">
                      <div>
                        <span className="text-gray-500">Rules:</span>
                        <span className="ml-1 font-medium">{template.rules}</span>
                      </div>
                      <div>
                        <span className="text-gray-500">Accuracy:</span>
                        <span className="ml-1 font-medium text-green-600">{template.accuracy}%</span>
                      </div>
                    </div>
                    
                    <div className="flex flex-wrap gap-1 mb-3">
                      {template.industries.slice(0, 2).map(industry => (
                        <Badge key={industry} variant="outline" className="text-xs">
                          {industry}
                        </Badge>
                      ))}
                      {template.industries.length > 2 && (
                        <Badge variant="outline" className="text-xs">
                          +{template.industries.length - 2}
                        </Badge>
                      )}
                    </div>
                    
                    <Button className="w-full">
                      Use Template
                    </Button>
                  </CardContent>
                </Card>
              ))}
            </div>

            {/* List Management Section */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Users className="w-5 h-5" />
                  Cohort & List Management
                </CardTitle>
                <CardDescription>
                  Manage transaction cohorts and fraud detection lists
                </CardDescription>
              </CardHeader>
              <CardContent>
                <ListManager />
              </CardContent>
            </Card>
          </div>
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