import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import OnboardingWizard from '@/components/decision-service/onboarding-wizard';
import ListManager from '@/components/decision-service/list-manager';
import { 
  Shield, 
  Brain, 
  FileText, 
  Plus,
  Wand2,
  Code,
  Users,
  Target,
  Upload,
  Download,
  Settings,
  Play,
  Eye,
  CheckCircle,
  Layers,
  Zap
} from 'lucide-react';

export default function DecisionStrategies() {
  const [activeMode, setActiveMode] = useState<'onboarding' | 'templates' | 'manual' | 'ai'>('onboarding');

  const strategyTemplates = [
    {
      id: 'ecommerce-basic',
      name: 'E-commerce Basic Protection',
      description: 'Fundamental fraud protection for online retail with velocity and location checks',
      category: 'E-commerce',
      rules: 8,
      accuracy: 92,
      complexity: 'Low',
      industries: ['E-commerce', 'Retail', 'Marketplace'],
      features: ['Transaction velocity', 'Geographic analysis', 'Device fingerprinting', 'Amount thresholds']
    },
    {
      id: 'fintech-advanced',
      name: 'Fintech Advanced Security',
      description: 'Comprehensive fraud detection for financial services with ML models',
      category: 'Financial',
      rules: 15,
      accuracy: 96,
      complexity: 'High',
      industries: ['Financial Services', 'Banking', 'Payments'],
      features: ['ML risk scoring', 'Behavioral analytics', 'KYC integration', 'AML compliance']
    },
    {
      id: 'gaming-velocity',
      name: 'Gaming Velocity Protection',
      description: 'Gaming-specific fraud detection focusing on account takeover and chargebacks',
      category: 'Gaming',
      rules: 12,
      accuracy: 94,
      complexity: 'Medium',
      industries: ['Gaming', 'Entertainment', 'SaaS'],
      features: ['Account takeover detection', 'Chargeback prevention', 'Player behavior analysis']
    },
    {
      id: 'travel-geo',
      name: 'Travel Geographic Analysis',
      description: 'Location-based fraud detection optimized for travel and booking platforms',
      category: 'Travel',
      rules: 10,
      accuracy: 89,
      complexity: 'Medium',
      industries: ['Travel', 'Hospitality', 'Events'],
      features: ['Itinerary analysis', 'Booking pattern detection', 'Cross-border validation']
    }
  ];

  const [selectedTemplate, setSelectedTemplate] = useState<string | null>(null);

  const handleTemplateSelect = (templateId: string) => {
    setSelectedTemplate(templateId);
  };

  const handleCreateStrategy = (mode: string) => {
    console.log(`Creating strategy using ${mode} mode`);
  };

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-3">
            <div className="p-2 bg-gradient-to-br from-blue-500 to-purple-500 rounded-lg">
              <Shield className="w-8 h-8 text-white" />
            </div>
            Decision Strategies
          </h1>
          <p className="text-gray-600 mt-1">
            Create, customize, and deploy fraud prevention strategies with multiple approaches
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Badge variant="outline" className="bg-blue-50 border-blue-300 text-blue-700">
            <CheckCircle className="w-3 h-3 mr-1" />
            RMaaS Platform
          </Badge>
        </div>
      </div>

      {/* Strategy Creation Methods */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card 
          className={`cursor-pointer transition-all hover:shadow-lg ${
            activeMode === 'onboarding' ? 'ring-2 ring-blue-500 bg-blue-50' : 'hover:bg-gray-50'
          }`}
          onClick={() => setActiveMode('onboarding')}
        >
          <CardContent className="pt-6 text-center">
            <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center mx-auto mb-3">
              <Target className="w-6 h-6 text-green-600" />
            </div>
            <h3 className="font-semibold mb-2">Guided Onboarding</h3>
            <p className="text-sm text-gray-600">Step-by-step wizard for first-time setup</p>
          </CardContent>
        </Card>

        <Card 
          className={`cursor-pointer transition-all hover:shadow-lg ${
            activeMode === 'templates' ? 'ring-2 ring-blue-500 bg-blue-50' : 'hover:bg-gray-50'
          }`}
          onClick={() => setActiveMode('templates')}
        >
          <CardContent className="pt-6 text-center">
            <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center mx-auto mb-3">
              <FileText className="w-6 h-6 text-blue-600" />
            </div>
            <h3 className="font-semibold mb-2">Strategy Templates</h3>
            <p className="text-sm text-gray-600">Pre-built industry-specific strategies</p>
          </CardContent>
        </Card>

        <Card 
          className={`cursor-pointer transition-all hover:shadow-lg ${
            activeMode === 'manual' ? 'ring-2 ring-blue-500 bg-blue-50' : 'hover:bg-gray-50'
          }`}
          onClick={() => setActiveMode('manual')}
        >
          <CardContent className="pt-6 text-center">
            <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center mx-auto mb-3">
              <Code className="w-6 h-6 text-purple-600" />
            </div>
            <h3 className="font-semibold mb-2">Manual Creation</h3>
            <p className="text-sm text-gray-600">Build custom rules and cohorts</p>
          </CardContent>
        </Card>

        <Card 
          className={`cursor-pointer transition-all hover:shadow-lg ${
            activeMode === 'ai' ? 'ring-2 ring-blue-500 bg-blue-50' : 'hover:bg-gray-50'
          }`}
          onClick={() => setActiveMode('ai')}
        >
          <CardContent className="pt-6 text-center">
            <div className="w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center mx-auto mb-3">
              <Brain className="w-6 h-6 text-orange-600" />
            </div>
            <h3 className="font-semibold mb-2">AI-Assisted</h3>
            <p className="text-sm text-gray-600">Natural language strategy generation</p>
          </CardContent>
        </Card>
      </div>

      {/* Content Area */}
      <div className="space-y-6">
        {/* Guided Onboarding */}
        {activeMode === 'onboarding' && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Target className="w-5 h-5 text-green-600" />
                Guided Strategy Onboarding
              </CardTitle>
              <CardDescription>
                Complete setup wizard for comprehensive fraud strategy creation
              </CardDescription>
            </CardHeader>
            <CardContent>
              <OnboardingWizard 
                onComplete={(data) => {
                  console.log('Strategy setup completed:', data);
                }}
                onSaveProgress={(data, step) => {
                  console.log('Progress saved:', { data, step });
                }}
              />
            </CardContent>
          </Card>
        )}

        {/* Strategy Templates */}
        {activeMode === 'templates' && (
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <FileText className="w-5 h-5 text-blue-600" />
                  Strategy Templates
                </CardTitle>
                <CardDescription>
                  Quick start with industry-optimized fraud prevention strategies
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  {strategyTemplates.map((template) => (
                    <Card 
                      key={template.id}
                      className={`cursor-pointer transition-all hover:shadow-md ${
                        selectedTemplate === template.id ? 'ring-2 ring-blue-500 bg-blue-50' : ''
                      }`}
                      onClick={() => handleTemplateSelect(template.id)}
                    >
                      <CardHeader>
                        <div className="flex items-center justify-between">
                          <CardTitle className="text-lg">{template.name}</CardTitle>
                          <Badge variant={template.complexity === 'High' ? 'destructive' : 
                                        template.complexity === 'Medium' ? 'default' : 'secondary'}>
                            {template.complexity}
                          </Badge>
                        </div>
                        <CardDescription>{template.description}</CardDescription>
                      </CardHeader>
                      <CardContent>
                        <div className="grid grid-cols-2 gap-3 mb-4 text-sm">
                          <div>
                            <span className="text-gray-500">Rules:</span>
                            <span className="ml-2 font-medium">{template.rules}</span>
                          </div>
                          <div>
                            <span className="text-gray-500">Accuracy:</span>
                            <span className="ml-2 font-medium text-green-600">{template.accuracy}%</span>
                          </div>
                        </div>
                        
                        <div className="space-y-3">
                          <div>
                            <Label className="text-xs font-medium text-gray-500">INDUSTRIES</Label>
                            <div className="flex flex-wrap gap-1 mt-1">
                              {template.industries.map(industry => (
                                <Badge key={industry} variant="outline" className="text-xs">
                                  {industry}
                                </Badge>
                              ))}
                            </div>
                          </div>
                          
                          <div>
                            <Label className="text-xs font-medium text-gray-500">KEY FEATURES</Label>
                            <ul className="mt-1 text-xs text-gray-600 space-y-1">
                              {template.features.slice(0, 3).map((feature, index) => (
                                <li key={index} className="flex items-center gap-2">
                                  <CheckCircle className="w-3 h-3 text-green-600" />
                                  {feature}
                                </li>
                              ))}
                            </ul>
                          </div>
                        </div>
                        
                        <div className="flex gap-2 mt-4 pt-3 border-t border-gray-100">
                          <Button className="flex-1">
                            Use Template
                          </Button>
                          <Button variant="outline" size="sm">
                            <Eye className="w-3 h-3 mr-1" />
                            Preview
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </CardContent>
            </Card>

            {selectedTemplate && (
              <Card>
                <CardHeader>
                  <CardTitle>Template Customization</CardTitle>
                  <CardDescription>
                    Customize the selected template to match your specific needs
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <Label htmlFor="strategy-name">Strategy Name</Label>
                      <Input 
                        id="strategy-name"
                        defaultValue={strategyTemplates.find(t => t.id === selectedTemplate)?.name}
                        className="mt-1"
                      />
                    </div>
                    <div>
                      <Label htmlFor="industry">Target Industry</Label>
                      <select id="industry" className="w-full p-2 border border-gray-300 rounded-md mt-1">
                        <option>E-commerce</option>
                        <option>Financial Services</option>
                        <option>Gaming</option>
                        <option>Travel</option>
                      </select>
                    </div>
                  </div>
                  
                  <div className="mt-4">
                    <Label htmlFor="description">Description</Label>
                    <Textarea 
                      id="description"
                      placeholder="Describe your fraud prevention strategy..."
                      className="mt-1"
                    />
                  </div>
                  
                  <Button className="mt-4">
                    <Wand2 className="w-4 h-4 mr-2" />
                    Deploy Custom Strategy
                  </Button>
                </CardContent>
              </Card>
            )}
          </div>
        )}

        {/* Manual Creation */}
        {activeMode === 'manual' && (
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Code className="w-5 h-5 text-purple-600" />
                  Manual Strategy Creation
                </CardTitle>
                <CardDescription>
                  Build custom fraud detection strategies with cohorts, rules, and lists
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Tabs defaultValue="cohorts" className="w-full">
                  <TabsList className="grid w-full grid-cols-3">
                    <TabsTrigger value="cohorts">Transaction Cohorts</TabsTrigger>
                    <TabsTrigger value="rules">Detection Rules</TabsTrigger>
                    <TabsTrigger value="lists">Fraud Lists</TabsTrigger>
                  </TabsList>
                  
                  <TabsContent value="cohorts" className="space-y-4">
                    <div className="flex items-center justify-between">
                      <h3 className="text-lg font-medium">Define Transaction Cohorts</h3>
                      <Button>
                        <Plus className="w-4 h-4 mr-2" />
                        Add Cohort
                      </Button>
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <Card>
                        <CardContent className="pt-4">
                          <div className="flex items-center justify-between mb-2">
                            <h4 className="font-medium">High Value Transactions</h4>
                            <Badge variant="default">REVIEW</Badge>
                          </div>
                          <p className="text-sm text-gray-600 mb-3">
                            Transactions above $1000 requiring enhanced security
                          </p>
                          <div className="text-xs bg-gray-50 p-2 rounded font-mono">
                            amount &gt; 1000 AND currency = USD
                          </div>
                          <div className="flex gap-2 mt-3">
                            <Button variant="outline" size="sm">
                              <Settings className="w-3 h-3 mr-1" />
                              Edit
                            </Button>
                            <Button variant="outline" size="sm">
                              <Play className="w-3 h-3 mr-1" />
                              Test
                            </Button>
                          </div>
                        </CardContent>
                      </Card>
                      
                      <Card>
                        <CardContent className="pt-4">
                          <div className="flex items-center justify-between mb-2">
                            <h4 className="font-medium">New User Accounts</h4>
                            <Badge variant="secondary">MONITOR</Badge>
                          </div>
                          <p className="text-sm text-gray-600 mb-3">
                            First-time users requiring additional verification
                          </p>
                          <div className="text-xs bg-gray-50 p-2 rounded font-mono">
                            account_age &lt; 30_days OR transaction_count &lt; 5
                          </div>
                          <div className="flex gap-2 mt-3">
                            <Button variant="outline" size="sm">
                              <Settings className="w-3 h-3 mr-1" />
                              Edit
                            </Button>
                            <Button variant="outline" size="sm">
                              <Play className="w-3 h-3 mr-1" />
                              Test
                            </Button>
                          </div>
                        </CardContent>
                      </Card>
                    </div>
                  </TabsContent>
                  
                  <TabsContent value="rules" className="space-y-4">
                    <div className="flex items-center justify-between">
                      <h3 className="text-lg font-medium">Detection Rules</h3>
                      <div className="flex gap-2">
                        <Button variant="outline">
                          <Layers className="w-4 h-4 mr-2" />
                          Visual Builder
                        </Button>
                        <Button>
                          <Plus className="w-4 h-4 mr-2" />
                          Add Rule
                        </Button>
                      </div>
                    </div>
                    
                    <div className="space-y-3">
                      <Card>
                        <CardContent className="pt-4">
                          <div className="flex items-center justify-between mb-2">
                            <div className="flex items-center gap-2">
                              <Badge variant="outline" className="text-xs">#1</Badge>
                              <h4 className="font-medium">Velocity Check</h4>
                              <CheckCircle className="w-4 h-4 text-green-600" />
                            </div>
                            <div className="flex gap-1">
                              <Button variant="ghost" size="sm">
                                <Eye className="w-3 h-3" />
                              </Button>
                              <Button variant="ghost" size="sm">
                                <Settings className="w-3 h-3" />
                              </Button>
                            </div>
                          </div>
                          <p className="text-sm text-gray-600 mb-3">
                            Detect unusual transaction frequency patterns
                          </p>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm">
                            <div>
                              <Label className="text-xs text-gray-500">CONDITIONS</Label>
                              <div className="bg-gray-50 p-2 rounded font-mono text-xs">
                                transactions_per_hour &gt; 5 AND user_age &lt; 30_days
                              </div>
                            </div>
                            <div>
                              <Label className="text-xs text-gray-500">ACTION</Label>
                              <div className="bg-blue-50 p-2 rounded font-mono text-xs">
                                flag_for_review
                              </div>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    </div>
                  </TabsContent>
                  
                  <TabsContent value="lists" className="space-y-4">
                    <ListManager />
                  </TabsContent>
                </Tabs>
              </CardContent>
            </Card>
          </div>
        )}

        {/* AI-Assisted Creation */}
        {activeMode === 'ai' && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Brain className="w-5 h-5 text-orange-600" />
                AI-Assisted Strategy Creation
              </CardTitle>
              <CardDescription>
                Describe your fraud prevention needs in natural language
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div>
                <Label htmlFor="business-context">Business Context & Requirements</Label>
                <Textarea
                  id="business-context"
                  placeholder="As a Senior Fraud Strategist, I need the system to help me create a Day One fraud strategy based on my historic data and fraud markings. I operate an e-commerce platform with high transaction volumes and need to balance security with customer experience..."
                  className="mt-1 h-32"
                />
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <Label>Industry</Label>
                  <select className="w-full p-2 border border-gray-300 rounded-md mt-1">
                    <option>E-commerce</option>
                    <option>Financial Services</option>
                    <option>Gaming</option>
                    <option>Travel</option>
                    <option>SaaS</option>
                  </select>
                </div>
                <div>
                  <Label>Transaction Volume</Label>
                  <select className="w-full p-2 border border-gray-300 rounded-md mt-1">
                    <option>Low (&lt;1K/month)</option>
                    <option>Medium (1K-10K/month)</option>
                    <option>High (10K-100K/month)</option>
                    <option>Very High (&gt;100K/month)</option>
                  </select>
                </div>
                <div>
                  <Label>Risk Tolerance</Label>
                  <select className="w-full p-2 border border-gray-300 rounded-md mt-1">
                    <option>Conservative</option>
                    <option>Balanced</option>
                    <option>Aggressive</option>
                  </select>
                </div>
              </div>
              
              <div className="bg-gradient-to-r from-orange-50 to-yellow-50 rounded-lg p-6 border border-orange-200">
                <div className="flex items-center gap-3 mb-3">
                  <Brain className="w-6 h-6 text-orange-600" />
                  <h3 className="font-medium text-orange-900">AI Strategy Generation</h3>
                </div>
                <p className="text-sm text-orange-800 mb-4">
                  Our AI will analyze your requirements and generate a comprehensive fraud strategy including:
                </p>
                <ul className="text-sm text-orange-800 space-y-1 mb-4">
                  <li>• Optimal rule configurations for your industry</li>
                  <li>• Transaction cohort definitions</li>
                  <li>• Risk thresholds and decision logic</li>
                  <li>• Performance optimization suggestions</li>
                </ul>
                <Button className="bg-orange-600 hover:bg-orange-700">
                  <Zap className="w-4 h-4 mr-2" />
                  Generate AI Strategy
                </Button>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}