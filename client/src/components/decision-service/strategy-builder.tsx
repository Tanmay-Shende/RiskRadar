import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { 
  Plus, 
  Copy, 
  Wand2, 
  Code, 
  Users, 
  Target, 
  Shield,
  FileText,
  Upload,
  Download,
  Save,
  Eye,
  Play,
  Settings,
  Layers,
  GitBranch,
  Brain,
  Zap,
  CheckCircle,
  AlertTriangle
} from 'lucide-react';

interface StrategyTemplate {
  id: string;
  name: string;
  description: string;
  category: string;
  rules: number;
  accuracy: number;
  complexity: 'Low' | 'Medium' | 'High';
  industries: string[];
}

interface TransactionCohort {
  id: string;
  name: string;
  description: string;
  conditions: Array<{
    field: string;
    operator: string;
    value: string;
    logic?: 'AND' | 'OR';
  }>;
  decision: 'accept' | 'reject' | 'review' | 'monitor';
  priority: number;
}

interface Rule {
  id: string;
  name: string;
  description: string;
  cohortId: string;
  conditions: string;
  action: string;
  priority: number;
  enabled: boolean;
}

function StrategyBuilder() {
  const [activeTab, setActiveTab] = useState('templates');
  const [selectedTemplate, setSelectedTemplate] = useState<string | null>(null);
  const [cohorts, setCohorts] = useState<TransactionCohort[]>([]);
  const [rules, setRules] = useState<Rule[]>([]);
  const [isBuilding, setIsBuilding] = useState(false);

  // Strategy templates
  const strategyTemplates: StrategyTemplate[] = [
    {
      id: 'ecommerce-basic',
      name: 'E-commerce Basic Protection',
      description: 'Fundamental fraud protection for online retail with velocity and location checks',
      category: 'E-commerce',
      rules: 8,
      accuracy: 92,
      complexity: 'Low',
      industries: ['E-commerce', 'Retail', 'Marketplace']
    },
    {
      id: 'fintech-advanced',
      name: 'Fintech Advanced Security',
      description: 'Comprehensive fraud detection for financial services with ML models',
      category: 'Financial',
      rules: 15,
      accuracy: 96,
      complexity: 'High',
      industries: ['Financial Services', 'Banking', 'Payments']
    },
    {
      id: 'gaming-velocity',
      name: 'Gaming Velocity Protection',
      description: 'Gaming-specific fraud detection focusing on account takeover and chargebacks',
      category: 'Gaming',
      rules: 12,
      accuracy: 94,
      complexity: 'Medium',
      industries: ['Gaming', 'Entertainment', 'SaaS']
    },
    {
      id: 'travel-geo',
      name: 'Travel Geographic Analysis',
      description: 'Location-based fraud detection optimized for travel and booking platforms',
      category: 'Travel',
      rules: 10,
      accuracy: 89,
      complexity: 'Medium',
      industries: ['Travel', 'Hospitality', 'Events']
    }
  ];

  // Predefined cohorts
  const defaultCohorts: TransactionCohort[] = [
    {
      id: 'high-value',
      name: 'High Value Transactions',
      description: 'Transactions above $1000 requiring enhanced security',
      conditions: [
        { field: 'amount', operator: '>', value: '1000', logic: 'AND' },
        { field: 'currency', operator: '=', value: 'USD' }
      ],
      decision: 'review',
      priority: 1
    },
    {
      id: 'new-users',
      name: 'New User Accounts',
      description: 'First-time users requiring additional verification',
      conditions: [
        { field: 'account_age_days', operator: '<', value: '30', logic: 'OR' },
        { field: 'transaction_count', operator: '<', value: '5' }
      ],
      decision: 'review',
      priority: 2
    },
    {
      id: 'high-risk-countries',
      name: 'High Risk Geographic Locations',
      description: 'Transactions from high-risk countries or regions',
      conditions: [
        { field: 'country_risk_score', operator: '>', value: '70' }
      ],
      decision: 'reject',
      priority: 3
    }
  ];

  const handleTemplateSelect = (templateId: string) => {
    setSelectedTemplate(templateId);
    // Auto-populate cohorts and rules based on template
    const template = strategyTemplates.find(t => t.id === templateId);
    if (template) {
      setCohorts(defaultCohorts);
      generateRulesFromTemplate(template);
    }
  };

  const generateRulesFromTemplate = (template: StrategyTemplate) => {
    const templateRules: Rule[] = [
      {
        id: 'velocity-check',
        name: 'Transaction Velocity Check',
        description: 'Detect unusual transaction frequency patterns',
        cohortId: 'new-users',
        conditions: 'transactions_per_hour > 5 AND user_age < 30_days',
        action: 'flag_for_review',
        priority: 1,
        enabled: true
      },
      {
        id: 'amount-threshold',
        name: 'Amount Threshold Monitor',
        description: 'Flag transactions exceeding normal user patterns',
        cohortId: 'high-value',
        conditions: 'amount > user_avg_amount * 3',
        action: 'require_verification',
        priority: 2,
        enabled: true
      },
      {
        id: 'geo-risk',
        name: 'Geographic Risk Assessment',
        description: 'Evaluate transaction location risk factors',
        cohortId: 'high-risk-countries',
        conditions: 'country_risk_score > 70 OR ip_proxy_detected = true',
        action: 'block_transaction',
        priority: 3,
        enabled: true
      }
    ];
    setRules(templateRules);
  };

  const handleCreateFromScratch = () => {
    setSelectedTemplate(null);
    setCohorts([]);
    setRules([]);
    setActiveTab('cohorts');
  };

  const handleImportStrategy = () => {
    // Handle strategy import functionality
    console.log('Import strategy from external platform');
  };

  const addNewCohort = () => {
    const newCohort: TransactionCohort = {
      id: `cohort-${Date.now()}`,
      name: 'New Cohort',
      description: 'Enter cohort description',
      conditions: [
        { field: 'amount', operator: '>', value: '0' }
      ],
      decision: 'review',
      priority: cohorts.length + 1
    };
    setCohorts([...cohorts, newCohort]);
  };

  const addNewRule = () => {
    const newRule: Rule = {
      id: `rule-${Date.now()}`,
      name: 'New Rule',
      description: 'Enter rule description',
      cohortId: cohorts[0]?.id || '',
      conditions: 'amount > 0',
      action: 'flag_for_review',
      priority: rules.length + 1,
      enabled: true
    };
    setRules([...rules, newRule]);
  };

  const handleBuildStrategy = async () => {
    setIsBuilding(true);
    // Simulate strategy building process
    setTimeout(() => {
      setIsBuilding(false);
    }, 2000);
  };

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
            <Shield className="w-7 h-7 text-blue-600" />
            Create New Fraud Strategy
          </h2>
          <p className="text-gray-600 mt-1">
            Build comprehensive fraud prevention strategies using templates, wizards, or custom rules
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={handleImportStrategy}>
            <Upload className="w-4 h-4 mr-2" />
            Import Strategy
          </Button>
          <Button onClick={handleBuildStrategy} disabled={isBuilding}>
            {isBuilding ? (
              <>
                <div className="animate-spin w-4 h-4 mr-2 border-2 border-white border-t-transparent rounded-full" />
                Building...
              </>
            ) : (
              <>
                <Wand2 className="w-4 h-4 mr-2" />
                Build Strategy
              </>
            )}
          </Button>
        </div>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="grid w-full grid-cols-6">
          <TabsTrigger value="templates">Templates</TabsTrigger>
          <TabsTrigger value="cohorts">Cohorts</TabsTrigger>
          <TabsTrigger value="rules">Rules</TabsTrigger>
          <TabsTrigger value="visual">Visual Builder</TabsTrigger>
          <TabsTrigger value="ai-builder">AI Builder</TabsTrigger>
          <TabsTrigger value="preview">Preview</TabsTrigger>
        </TabsList>

        {/* Templates Tab */}
        <TabsContent value="templates" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Card className="md:col-span-2">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <FileText className="w-5 h-5" />
                  Strategy Templates
                </CardTitle>
                <CardDescription>
                  Quick start with pre-built fraud prevention strategies
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                  {strategyTemplates.map((template) => (
                    <Card 
                      key={template.id}
                      className={`cursor-pointer transition-all hover:shadow-md ${
                        selectedTemplate === template.id ? 'ring-2 ring-blue-500 bg-blue-50' : ''
                      }`}
                      onClick={() => handleTemplateSelect(template.id)}
                    >
                      <CardContent className="pt-4">
                        <div className="flex items-center justify-between mb-2">
                          <h3 className="font-medium text-sm">{template.name}</h3>
                          <Badge variant={template.complexity === 'High' ? 'destructive' : 
                                        template.complexity === 'Medium' ? 'default' : 'secondary'}>
                            {template.complexity}
                          </Badge>
                        </div>
                        <p className="text-xs text-gray-600 mb-3">{template.description}</p>
                        
                        <div className="grid grid-cols-2 gap-2 text-xs">
                          <div>
                            <span className="text-gray-500">Rules:</span>
                            <span className="ml-1 font-medium">{template.rules}</span>
                          </div>
                          <div>
                            <span className="text-gray-500">Accuracy:</span>
                            <span className="ml-1 font-medium text-green-600">{template.accuracy}%</span>
                          </div>
                        </div>
                        
                        <div className="mt-3 flex flex-wrap gap-1">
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
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Quick Actions</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <Button 
                  onClick={handleCreateFromScratch} 
                  variant="outline" 
                  className="w-full justify-start"
                >
                  <Plus className="w-4 h-4 mr-2" />
                  Create from Scratch
                </Button>
                
                <Button 
                  onClick={handleImportStrategy} 
                  variant="outline" 
                  className="w-full justify-start"
                >
                  <Upload className="w-4 h-4 mr-2" />
                  Import Existing Strategy
                </Button>
                
                <Button 
                  onClick={() => setActiveTab('ai-builder')} 
                  variant="outline" 
                  className="w-full justify-start"
                >
                  <Brain className="w-4 h-4 mr-2" />
                  AI-Powered Builder
                </Button>

                {selectedTemplate && (
                  <div className="pt-3 border-t border-gray-200">
                    <h4 className="font-medium text-sm mb-2">Selected Template</h4>
                    <div className="text-xs text-gray-600">
                      {strategyTemplates.find(t => t.id === selectedTemplate)?.name}
                    </div>
                    <Button 
                      onClick={() => setActiveTab('cohorts')} 
                      size="sm" 
                      className="w-full mt-2"
                    >
                      Customize Template
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Cohorts Tab */}
        <TabsContent value="cohorts" className="space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-lg font-semibold">Transaction Cohorts</h3>
              <p className="text-sm text-gray-600">Define user groups and transaction profiles</p>
            </div>
            <Button onClick={addNewCohort}>
              <Plus className="w-4 h-4 mr-2" />
              Add Cohort
            </Button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {cohorts.map((cohort) => (
              <Card key={cohort.id}>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-base">{cohort.name}</CardTitle>
                    <Badge variant={
                      cohort.decision === 'reject' ? 'destructive' :
                      cohort.decision === 'review' ? 'default' :
                      cohort.decision === 'monitor' ? 'secondary' : 'outline'
                    }>
                      {cohort.decision.toUpperCase()}
                    </Badge>
                  </div>
                  <CardDescription>{cohort.description}</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <div>
                      <Label className="text-xs font-medium text-gray-500">CONDITIONS</Label>
                      <div className="mt-1 space-y-1">
                        {cohort.conditions.map((condition, index) => (
                          <div key={index} className="flex items-center gap-2 text-sm">
                            <span className="bg-gray-100 px-2 py-1 rounded text-xs">
                              {condition.field}
                            </span>
                            <span className="text-gray-500">{condition.operator}</span>
                            <span className="font-mono bg-blue-50 px-2 py-1 rounded text-xs">
                              {condition.value}
                            </span>
                            {condition.logic && index < cohort.conditions.length - 1 && (
                              <Badge variant="outline" className="text-xs">
                                {condition.logic}
                              </Badge>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                    
                    <div className="flex gap-2 pt-2">
                      <Button variant="outline" size="sm">
                        <Settings className="w-3 h-3 mr-1" />
                        Edit
                      </Button>
                      <Button variant="outline" size="sm">
                        <Copy className="w-3 h-3 mr-1" />
                        Clone
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}

            {cohorts.length === 0 && (
              <div className="lg:col-span-2 text-center py-12 text-gray-500">
                <Users className="w-12 h-12 mx-auto mb-3 text-gray-300" />
                <p>No cohorts defined yet. Add your first cohort to get started.</p>
              </div>
            )}
          </div>
        </TabsContent>

        {/* Rules Tab */}
        <TabsContent value="rules" className="space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-lg font-semibold">Fraud Detection Rules</h3>
              <p className="text-sm text-gray-600">Create and manage rule logic with nesting and precedence</p>
            </div>
            <Button onClick={addNewRule}>
              <Plus className="w-4 h-4 mr-2" />
              Add Rule
            </Button>
          </div>

          <div className="space-y-4">
            {rules.map((rule) => (
              <Card key={rule.id}>
                <CardContent className="pt-4">
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-3">
                      <div className="flex items-center gap-2">
                        <Badge variant="outline" className="text-xs">
                          #{rule.priority}
                        </Badge>
                        <h4 className="font-medium">{rule.name}</h4>
                        {rule.enabled ? (
                          <CheckCircle className="w-4 h-4 text-green-600" />
                        ) : (
                          <AlertTriangle className="w-4 h-4 text-gray-400" />
                        )}
                      </div>
                    </div>
                    <div className="flex gap-1">
                      <Button variant="ghost" size="sm">
                        <Eye className="w-3 h-3" />
                      </Button>
                      <Button variant="ghost" size="sm">
                        <Settings className="w-3 h-3" />
                      </Button>
                      <Button variant="ghost" size="sm">
                        <Copy className="w-3 h-3" />
                      </Button>
                    </div>
                  </div>
                  
                  <p className="text-sm text-gray-600 mb-3">{rule.description}</p>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                    <div>
                      <Label className="text-xs font-medium text-gray-500">CONDITIONS</Label>
                      <div className="mt-1 bg-gray-50 p-2 rounded font-mono text-xs">
                        {rule.conditions}
                      </div>
                    </div>
                    <div>
                      <Label className="text-xs font-medium text-gray-500">ACTION</Label>
                      <div className="mt-1 bg-blue-50 p-2 rounded font-mono text-xs">
                        {rule.action}
                      </div>
                    </div>
                  </div>
                  
                  <div className="flex items-center justify-between mt-3 pt-3 border-t border-gray-100">
                    <div className="text-xs text-gray-500">
                      Cohort: {cohorts.find(c => c.id === rule.cohortId)?.name || 'Unknown'}
                    </div>
                    <div className="flex gap-2">
                      <Button variant="outline" size="sm">
                        <Play className="w-3 h-3 mr-1" />
                        Test Rule
                      </Button>
                      <Button variant="outline" size="sm">
                        <Code className="w-3 h-3 mr-1" />
                        View Code
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}

            {rules.length === 0 && (
              <div className="text-center py-12 text-gray-500">
                <GitBranch className="w-12 h-12 mx-auto mb-3 text-gray-300" />
                <p>No rules created yet. Add your first rule to start building your strategy.</p>
              </div>
            )}
          </div>
        </TabsContent>

        {/* Visual Builder Tab */}
        <TabsContent value="visual" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Layers className="w-5 h-5" />
                Visual Rule Builder
              </CardTitle>
              <CardDescription>
                Drag and drop interface for non-technical users
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="bg-gray-50 rounded-lg p-8 text-center">
                <div className="w-16 h-16 bg-blue-100 rounded-lg flex items-center justify-center mx-auto mb-4">
                  <Layers className="w-8 h-8 text-blue-600" />
                </div>
                <h3 className="text-lg font-medium mb-2">Visual Rule Builder</h3>
                <p className="text-gray-600 mb-4">
                  Drag and drop components to build complex fraud detection rules without coding
                </p>
                <Button>
                  <Plus className="w-4 h-4 mr-2" />
                  Open Visual Builder
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* AI Builder Tab */}
        <TabsContent value="ai-builder" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Brain className="w-5 h-5" />
                AI-Powered Rule Builder
              </CardTitle>
              <CardDescription>
                Translate business requirements into fraud detection logic using natural language
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label htmlFor="business-requirement">Describe Your Fraud Prevention Needs</Label>
                <Textarea
                  id="business-requirement"
                  placeholder="Example: As a Senior Fraud Strategist, I need the system to help me create a Day One fraud strategy based on my historic data and fraud markings..."
                  className="mt-1 h-32"
                />
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label>Industry Context</Label>
                  <select className="w-full p-2 border border-gray-300 rounded-md mt-1">
                    <option>E-commerce</option>
                    <option>Financial Services</option>
                    <option>Gaming</option>
                    <option>Travel</option>
                    <option>SaaS</option>
                  </select>
                </div>
                <div>
                  <Label>Strategy Complexity</Label>
                  <select className="w-full p-2 border border-gray-300 rounded-md mt-1">
                    <option>Basic Protection</option>
                    <option>Advanced Security</option>
                    <option>Enterprise Grade</option>
                  </select>
                </div>
              </div>
              
              <Alert className="bg-blue-50 border-blue-300">
                <Brain className="h-4 w-4" />
                <AlertDescription>
                  AI will analyze your requirements and suggest optimal rule configurations, 
                  cohort definitions, and strategy templates.
                </AlertDescription>
              </Alert>
              
              <Button className="w-full">
                <Zap className="w-4 h-4 mr-2" />
                Generate AI Strategy
              </Button>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Preview Tab */}
        <TabsContent value="preview" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Eye className="w-5 h-5" />
                Strategy Preview
              </CardTitle>
              <CardDescription>
                Review your complete fraud prevention strategy before deployment
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="bg-blue-50 rounded-lg p-4 text-center">
                    <Target className="w-8 h-8 text-blue-600 mx-auto mb-2" />
                    <div className="font-medium">{cohorts.length} Cohorts</div>
                    <div className="text-sm text-gray-600">Transaction profiles</div>
                  </div>
                  <div className="bg-green-50 rounded-lg p-4 text-center">
                    <GitBranch className="w-8 h-8 text-green-600 mx-auto mb-2" />
                    <div className="font-medium">{rules.length} Rules</div>
                    <div className="text-sm text-gray-600">Detection logic</div>
                  </div>
                  <div className="bg-purple-50 rounded-lg p-4 text-center">
                    <Zap className="w-8 h-8 text-purple-600 mx-auto mb-2" />
                    <div className="font-medium">Ready</div>
                    <div className="text-sm text-gray-600">For deployment</div>
                  </div>
                </div>
                
                <div className="flex gap-3">
                  <Button variant="outline">
                    <Save className="w-4 h-4 mr-2" />
                    Save Draft
                  </Button>
                  <Button variant="outline">
                    <Download className="w-4 h-4 mr-2" />
                    Export Strategy
                  </Button>
                  <Button>
                    <Play className="w-4 h-4 mr-2" />
                    Deploy Strategy
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}

export default StrategyBuilder;