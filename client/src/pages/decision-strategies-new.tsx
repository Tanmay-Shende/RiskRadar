import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { 
  Shield, 
  Brain, 
  FileText, 
  Plus,
  Code,
  Users,
  Target,
  Upload,
  Filter,
  Edit,
  Archive,
  Copy,
  GitBranch,
  Database,
  Zap,
  Workflow,
  MessageSquare,
  FileCode,
  Calendar,
  Clock,
  TrendingUp,
  Network,
  CheckCircle,
  AlertTriangle
} from 'lucide-react';

export default function DecisionStrategiesNew() {
  const [activeTab, setActiveTab] = useState<'cohorts' | 'models' | 'rules' | 'lists' | 'velocity' | 'workflows' | 'objectives' | 'inheritance'>('cohorts');
  const [activeMode, setActiveMode] = useState<'create' | 'edit' | 'import' | 'template'>('create');

  // Mock data for comprehensive strategy management
  const cohorts = [
    {
      id: 'default-cohort',
      name: 'Default Cohort',
      description: 'Catch-all cohort for unmatched transactions',
      isDefault: true,
      isActive: true,
      priority: 0,
      transactionCount: 45230,
      status: 'active',
      tags: ['core', 'default']
    },
    {
      id: 'high-risk-cohort',
      name: 'High Risk Transactions',
      description: 'Transactions flagged as high risk requiring review',
      isDefault: false,
      isActive: true,
      priority: 1,
      transactionCount: 2140,
      status: 'active',
      tags: ['risk', 'review']
    },
    {
      id: 'velocity-cohort',
      name: 'Velocity Screening',
      description: 'Rapid-fire transaction detection',
      isDefault: false,
      isActive: false,
      priority: 2,
      transactionCount: 890,
      status: 'passive',
      tags: ['velocity', 'monitoring']
    }
  ];

  const models = [
    {
      id: 'ml-model-v2',
      name: 'ML Risk Model v2.1',
      type: 'ml',
      isDefault: true,
      accuracy: 94.2,
      performance: { precision: 0.91, recall: 0.89, f1Score: 0.90 },
      status: 'active'
    },
    {
      id: 'rule-based-model',
      name: 'Rule-Based Engine',
      type: 'rule_based',
      isDefault: false,
      accuracy: 87.5,
      performance: { precision: 0.88, recall: 0.84, f1Score: 0.86 },
      status: 'active'
    }
  ];

  const rules = [
    {
      id: 'rule-001',
      name: 'High Amount Velocity Check',
      category: 'velocity',
      businessType: 'fraud',
      priority: 1,
      status: 'active',
      description: 'Flag transactions exceeding velocity thresholds',
      cohorts: ['default-cohort', 'high-risk-cohort'],
      actions: ['review', 'increase_risk_score']
    },
    {
      id: 'rule-002', 
      name: 'Geographic Risk Assessment',
      category: 'location',
      businessType: 'fraud',
      priority: 2,
      status: 'active',
      description: 'Evaluate transaction location risk',
      cohorts: ['default-cohort'],
      actions: ['monitor', 'add_risk_score']
    }
  ];

  const customLists = [
    {
      id: 'positive-list-001',
      name: 'Trusted Merchants',
      type: 'positive',
      entriesCount: 2341,
      status: 'active',
      lastUpdated: '2025-08-20'
    },
    {
      id: 'negative-list-001',
      name: 'Blocked IPs',
      type: 'negative', 
      entriesCount: 15672,
      status: 'active',
      lastUpdated: '2025-08-23'
    }
  ];

  const velocityControls = [
    {
      id: 'velocity-001',
      name: 'Transaction Count Velocity',
      countType: 'transactions',
      timeWindows: ['1h', '24h', '7d'],
      thresholds: { '1h': 10, '24h': 50, '7d': 200 },
      status: 'active'
    }
  ];

  const objectives = [
    {
      id: 'obj-001',
      name: 'Fraud Catch Rate',
      type: 'fraud_catch_rate',
      targetValue: 95,
      tolerance: 3,
      currentValue: 92.8,
      status: 'active'
    },
    {
      id: 'obj-002',
      name: 'False Positive Rate',
      type: 'false_positive_rate',
      targetValue: 2,
      tolerance: 0.5,
      currentValue: 2.3,
      status: 'warning'
    }
  ];

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-3">
            <div className="p-2 bg-gradient-to-br from-blue-500 to-purple-500 rounded-lg">
              <Shield className="w-8 h-8 text-white" />
            </div>
            Comprehensive Strategy Management
          </h1>
          <p className="text-gray-600 mt-1">
            Senior Fraud Strategist tools for creating, managing, and deploying advanced fraud prevention strategies
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Button variant="outline" size="sm">
            <Upload className="w-4 h-4 mr-2" />
            Import Strategy
          </Button>
          <Button size="sm">
            <Plus className="w-4 h-4 mr-2" />
            New Strategy
          </Button>
        </div>
      </div>

      {/* Main Strategy Management Interface */}
      <Tabs value={activeTab} onValueChange={(value) => setActiveTab(value as typeof activeTab)} className="space-y-6">
        <TabsList className="grid w-full grid-cols-8">
          <TabsTrigger value="cohorts" className="flex items-center gap-2">
            <Users className="w-4 h-4" />
            Cohorts
          </TabsTrigger>
          <TabsTrigger value="models" className="flex items-center gap-2">
            <Brain className="w-4 h-4" />
            Models
          </TabsTrigger>
          <TabsTrigger value="rules" className="flex items-center gap-2">
            <Filter className="w-4 h-4" />
            Rules
          </TabsTrigger>
          <TabsTrigger value="lists" className="flex items-center gap-2">
            <Database className="w-4 h-4" />
            Lists
          </TabsTrigger>
          <TabsTrigger value="velocity" className="flex items-center gap-2">
            <Zap className="w-4 h-4" />
            Velocity
          </TabsTrigger>
          <TabsTrigger value="workflows" className="flex items-center gap-2">
            <Workflow className="w-4 h-4" />
            Workflows
          </TabsTrigger>
          <TabsTrigger value="objectives" className="flex items-center gap-2">
            <Target className="w-4 h-4" />
            Objectives
          </TabsTrigger>
          <TabsTrigger value="inheritance" className="flex items-center gap-2">
            <GitBranch className="w-4 h-4" />
            Hierarchy
          </TabsTrigger>
        </TabsList>

        {/* Cohorts Tab - Requirement 1 */}
        <TabsContent value="cohorts" className="space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl font-semibold">Transaction Cohorts</h2>
              <p className="text-gray-600">Define groups of similar transactions screened by the same strategy</p>
            </div>
            <div className="flex gap-2">
              <Button variant="outline" size="sm">
                <Archive className="w-4 h-4 mr-2" />
                Archive
              </Button>
              <Button size="sm">
                <Plus className="w-4 h-4 mr-2" />
                New Cohort
              </Button>
            </div>
          </div>

          <div className="grid gap-4">
            {cohorts.map((cohort) => (
              <Card key={cohort.id} className={`${cohort.isDefault ? 'border-blue-500 bg-blue-50' : ''}`}>
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <CardTitle className="text-lg">{cohort.name}</CardTitle>
                      {cohort.isDefault && <Badge variant="outline">Default</Badge>}
                      <Badge variant={cohort.status === 'active' ? 'default' : 'secondary'}>
                        {cohort.isActive ? 'Active' : 'Passive'}
                      </Badge>
                    </div>
                    <div className="flex gap-2">
                      <Button variant="ghost" size="sm">
                        <Edit className="w-4 h-4" />
                      </Button>
                      <Button variant="ghost" size="sm">
                        <Copy className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                  <CardDescription>{cohort.description}</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center justify-between text-sm">
                    <div className="flex gap-4">
                      <span className="text-gray-600">Priority: {cohort.priority}</span>
                      <span className="text-gray-600">Transactions: {cohort.transactionCount.toLocaleString()}</span>
                    </div>
                    <div className="flex gap-2">
                      {cohort.tags.map((tag) => (
                        <Badge key={tag} variant="outline" className="text-xs">{tag}</Badge>
                      ))}
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        {/* Models Tab - Requirement 2 */}
        <TabsContent value="models" className="space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl font-semibold">Strategy Models</h2>
              <p className="text-gray-600">Configure ML models and risk scoring engines</p>
            </div>
            <Button size="sm">
              <Plus className="w-4 h-4 mr-2" />
              Add Model
            </Button>
          </div>

          <div className="grid gap-4">
            {models.map((model) => (
              <Card key={model.id} className={`${model.isDefault ? 'border-green-500 bg-green-50' : ''}`}>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <CardTitle className="text-lg">{model.name}</CardTitle>
                      {model.isDefault && <Badge className="bg-green-100 text-green-700">Default</Badge>}
                      <Badge variant="outline">{model.type}</Badge>
                    </div>
                    <Badge variant={model.status === 'active' ? 'default' : 'secondary'}>
                      {model.status}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                    <div>
                      <span className="font-medium text-gray-700">Accuracy</span>
                      <div className="text-lg font-bold text-green-600">{model.accuracy}%</div>
                    </div>
                    <div>
                      <span className="font-medium text-gray-700">Precision</span>
                      <div className="text-lg font-bold">{model.performance.precision}</div>
                    </div>
                    <div>
                      <span className="font-medium text-gray-700">Recall</span>
                      <div className="text-lg font-bold">{model.performance.recall}</div>
                    </div>
                    <div>
                      <span className="font-medium text-gray-700">F1 Score</span>
                      <div className="text-lg font-bold">{model.performance.f1Score}</div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        {/* Rules Tab - Requirement 3 */}
        <TabsContent value="rules" className="space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl font-semibold">Strategy Rules</h2>
              <p className="text-gray-600">Create complex rules with nested conditions and multiple operators</p>
            </div>
            <div className="flex gap-2">
              <Button variant="outline" size="sm">
                <MessageSquare className="w-4 h-4 mr-2" />
                Natural Language
              </Button>
              <Button variant="outline" size="sm">
                <FileCode className="w-4 h-4 mr-2" />
                Code Editor
              </Button>
              <Button size="sm">
                <Plus className="w-4 h-4 mr-2" />
                New Rule
              </Button>
            </div>
          </div>

          <div className="grid gap-4">
            {rules.map((rule) => (
              <Card key={rule.id}>
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <CardTitle className="text-lg">{rule.name}</CardTitle>
                      <Badge variant="outline">{rule.category}</Badge>
                      <Badge variant={rule.businessType === 'fraud' ? 'destructive' : 'default'}>
                        {rule.businessType}
                      </Badge>
                    </div>
                    <div className="flex gap-2">
                      <Badge variant={rule.status === 'active' ? 'default' : 'secondary'}>
                        {rule.status}
                      </Badge>
                      <Button variant="ghost" size="sm">
                        <Edit className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                  <CardDescription>{rule.description}</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-gray-600">Priority: {rule.priority}</span>
                      <span className="text-gray-600">Cohorts: {rule.cohorts.length}</span>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {rule.actions.map((action) => (
                        <Badge key={action} variant="outline" className="text-xs">{action}</Badge>
                      ))}
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        {/* Lists Tab - Requirement 5 */}
        <TabsContent value="lists" className="space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl font-semibold">Custom Lists</h2>
              <p className="text-gray-600">Manage positive, negative, review, and custom lists with audit logging</p>
            </div>
            <Button size="sm">
              <Plus className="w-4 h-4 mr-2" />
              New List
            </Button>
          </div>

          <div className="grid gap-4">
            {customLists.map((list) => (
              <Card key={list.id}>
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <CardTitle className="text-lg">{list.name}</CardTitle>
                      <Badge variant={
                        list.type === 'positive' ? 'default' :
                        list.type === 'negative' ? 'destructive' : 'secondary'
                      }>
                        {list.type}
                      </Badge>
                    </div>
                    <Badge variant={list.status === 'active' ? 'default' : 'secondary'}>
                      {list.status}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-600">Entries: {list.entriesCount.toLocaleString()}</span>
                    <span className="text-gray-600">Updated: {list.lastUpdated}</span>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        {/* Velocity Tab - Requirement 9 */}
        <TabsContent value="velocity" className="space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl font-semibold">Velocity Controls</h2>
              <p className="text-gray-600">Configure transaction velocity monitoring with morphing detection</p>
            </div>
            <Button size="sm">
              <Plus className="w-4 h-4 mr-2" />
              New Control
            </Button>
          </div>

          <div className="grid gap-4">
            {velocityControls.map((control) => (
              <Card key={control.id}>
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-lg">{control.name}</CardTitle>
                    <Badge variant={control.status === 'active' ? 'default' : 'secondary'}>
                      {control.status}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <div className="flex items-center gap-4 text-sm">
                      <span className="text-gray-600">Type: {control.countType}</span>
                      <span className="text-gray-600">Windows: {control.timeWindows.join(', ')}</span>
                    </div>
                    <div className="grid grid-cols-3 gap-4 text-sm">
                      {Object.entries(control.thresholds).map(([window, threshold]) => (
                        <div key={window} className="p-2 bg-gray-50 rounded">
                          <div className="font-medium">{window}</div>
                          <div className="text-lg font-bold text-blue-600">{threshold}</div>
                        </div>
                      ))}
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        {/* Workflows Tab - Requirement 6 */}
        <TabsContent value="workflows" className="space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl font-semibold">Transaction Workflows</h2>
              <p className="text-gray-600">Design advanced orchestration logic with parallel processing and third-party integrations</p>
            </div>
            <Button size="sm">
              <Plus className="w-4 h-4 mr-2" />
              New Workflow
            </Button>
          </div>

          <Card>
            <CardContent className="p-6">
              <div className="text-center py-8">
                <Workflow className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-medium mb-2">Visual Workflow Editor</h3>
                <p className="text-gray-600 mb-4">
                  Create complex transaction screening workflows with drag-and-drop components
                </p>
                <Button>
                  Launch Workflow Designer
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Objectives Tab - Requirement 14 */}
        <TabsContent value="objectives" className="space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl font-semibold">Strategy Objectives</h2>
              <p className="text-gray-600">Set business objectives and tolerance levels for fraud detection performance</p>
            </div>
            <Button size="sm">
              <Plus className="w-4 h-4 mr-2" />
              New Objective
            </Button>
          </div>

          <div className="grid gap-4">
            {objectives.map((objective) => (
              <Card key={objective.id}>
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-lg">{objective.name}</CardTitle>
                    <Badge variant={
                      objective.status === 'active' ? 'default' :
                      objective.status === 'warning' ? 'destructive' : 'secondary'
                    }>
                      {objective.status}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-3 gap-4 text-sm">
                    <div>
                      <span className="font-medium text-gray-700">Target</span>
                      <div className="text-lg font-bold text-blue-600">{objective.targetValue}%</div>
                    </div>
                    <div>
                      <span className="font-medium text-gray-700">Current</span>
                      <div className={`text-lg font-bold ${
                        objective.currentValue >= objective.targetValue ? 'text-green-600' : 'text-red-600'
                      }`}>
                        {objective.currentValue}%
                      </div>
                    </div>
                    <div>
                      <span className="font-medium text-gray-700">Tolerance</span>
                      <div className="text-lg font-bold text-gray-600">±{objective.tolerance}%</div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        {/* Inheritance Tab - Requirement 10 */}
        <TabsContent value="inheritance" className="space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl font-semibold">Strategy Hierarchy</h2>
              <p className="text-gray-600">Manage cascading strategies and inheritance relationships</p>
            </div>
            <Button size="sm">
              <Plus className="w-4 h-4 mr-2" />
              Define Inheritance
            </Button>
          </div>

          <Card>
            <CardContent className="p-6">
              <div className="text-center py-8">
                <GitBranch className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-medium mb-2">Hierarchy Management</h3>
                <p className="text-gray-600 mb-4">
                  Configure parent-child strategy relationships with forced vs. optional inheritance
                </p>
                <Button>
                  Configure Hierarchy
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}