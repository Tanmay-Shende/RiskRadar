import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import {
  Settings,
  Plus,
  Search,
  Filter,
  Eye,
  Edit,
  Trash2,
  Copy,
  Code,
  CheckCircle,
  Shield,
  Workflow,
  Brain,
  Zap,
  Clock,
  ChevronRight,
  ChevronDown,
  Parentheses,
  Calculator,
  History,
  List,
  Lock,
  X,
  GitBranch,
  RotateCcw,
  CheckCircle2,
  AlertCircle,
  Users,
  Calendar,
  FileText,
  Network,
  Share2,
  TreePine,
  Expand,
  Layers,
  Target,
  ArrowRight,
  Minimize2,
  BarChart3
} from 'lucide-react';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';

export default function ManageStrategy() {
  const [activeTab, setActiveTab] = useState<string>('strategy');
  const [ruleSearchTerm, setRuleSearchTerm] = useState<string>('');
  const [editingRule, setEditingRule] = useState<string | null>(null);
  const [ruleBuilderMode, setRuleBuilderMode] = useState<'classic' | 'radar' | 'visual'>('classic');
  const [ruleConditions, setRuleConditions] = useState<any[]>([
    { field: 'device_score', operator: 'greater_equal', value: '85', dataType: 'number', connector: 'AND' },
    { field: 'amount', operator: 'greater_than', value: '500', dataType: 'number', connector: 'AND' }
  ]);
  const [isCreateRuleOpen, setIsCreateRuleOpen] = useState(false);
  const [codeInput, setCodeInput] = useState('::block if amount > $500 and device_score >= 85');
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [suggestions, setSuggestions] = useState<string[]>([]);

  // Autocomplete data
  const fields = [
    'amount', 'currency', 'merchant_category', 'shipping_cost',
    'customer_risk_score', 'account_age_days', 'avg_order_value', 'previous_max_amount',
    'device_score', 'ip_country', 'billing_shipping_mismatch',
    'txn_count_1h', 'amount_sum_24h', 'unique_cards_24h'
  ];
  
  const operators = ['>', '<', '>=', '<=', '==', '!=', 'in', 'not in', 'matches', 'and', 'or', 'not'];
  const actions = ['::block', '::review', '::allow', '::step_up'];
  const keywords = ['if', 'then', 'and', 'or', 'not', 'in', 'customer', 'billing', 'shipping'];

  const handleCodeInput = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const value = e.target.value;
    const cursorPos = e.target.selectionStart || 0;
    setCodeInput(value);
    
    // Extract the current word being typed
    const words = value.substring(0, cursorPos).split(/\s+/);
    const currentWord = words[words.length - 1];
    
    if (currentWord && currentWord.length > 0) {
      const allSuggestions = [...fields, ...operators, ...actions, ...keywords];
      const filtered = allSuggestions.filter(item => 
        item.toLowerCase().includes(currentWord.toLowerCase())
      ).slice(0, 6);
      
      if (filtered.length > 0) {
        setSuggestions(filtered);
        setShowSuggestions(true);
      } else {
        setShowSuggestions(false);
      }
    } else {
      setShowSuggestions(false);
    }
  };

  const insertSuggestion = (suggestion: string) => {
    const textarea = document.getElementById('manage-code-input') as HTMLTextAreaElement;
    if (!textarea) return;
    
    const cursorPos = textarea.selectionStart || 0;
    const words = codeInput.substring(0, cursorPos).split(/\s+/);
    const currentWord = words[words.length - 1] || '';
    
    const beforeCursor = codeInput.substring(0, cursorPos - currentWord.length);
    const afterCursor = codeInput.substring(cursorPos);
    const newValue = beforeCursor + suggestion + afterCursor;
    
    setCodeInput(newValue);
    setShowSuggestions(false);
    
    // Focus back to textarea
    setTimeout(() => {
      if (textarea) {
        textarea.focus();
        textarea.setSelectionRange(
          beforeCursor.length + suggestion.length,
          beforeCursor.length + suggestion.length
        );
      }
    }, 0);
  };

  // Sample strategy data with version control
  const currentStrategy = {
    name: "E-commerce Fraud Protection v2.1",
    description: "Comprehensive fraud detection strategy for high-volume e-commerce transactions with advanced risk scoring",
    status: "Active",
    version: "2.1",
    lastModified: "2 hours ago",
    author: "Sarah Johnson",
    playbooks: 3,
    totalRules: 24,
    performance: {
      accuracy: 94.2,
      falsePositiveRate: 2.1,
      avgProcessingTime: "12ms"
    },
    versions: [
      {
        version: "2.1",
        status: "Active",
        createdAt: "2024-01-15T14:30:00Z",
        author: "Sarah Johnson",
        changes: "Added velocity monitoring rules, improved device fingerprinting",
        changeType: "minor",
        approvedBy: "Mike Chen",
        deployedAt: "2024-01-15T16:45:00Z"
      },
      {
        version: "2.0",
        status: "Previous",
        createdAt: "2024-01-10T09:15:00Z",
        author: "Sarah Johnson", 
        changes: "Major update: ML risk scoring integration, new customer protection playbook",
        changeType: "major",
        approvedBy: "Lisa Rodriguez",
        deployedAt: "2024-01-10T11:30:00Z"
      },
      {
        version: "1.9",
        status: "Previous",
        createdAt: "2024-01-05T16:20:00Z",
        author: "David Kim",
        changes: "Bug fixes and performance improvements",
        changeType: "patch",
        approvedBy: "Sarah Johnson",
        deployedAt: "2024-01-05T17:00:00Z"
      }
    ]
  };

  const playbooks = [
    {
      id: 'pb001',
      name: 'High-Value Transactions',
      description: 'Rules for transactions over $1000',
      rules: 8,
      status: 'Active',
      lastUpdated: '1 hour ago',
      priority: 'High',
      version: '1.2',
      author: 'Sarah Johnson',
      versions: [
        {
          version: '1.2',
          status: 'Active',
          createdAt: '2024-01-15T13:30:00Z',
          author: 'Sarah Johnson',
          changes: 'Added currency validation rules, updated thresholds for international transactions',
          changeType: 'minor',
          approvedBy: 'Mike Chen'
        },
        {
          version: '1.1',
          status: 'Previous',
          createdAt: '2024-01-12T10:15:00Z',
          author: 'David Kim',
          changes: 'Fixed edge case with zero-amount transactions',
          changeType: 'patch',
          approvedBy: 'Sarah Johnson'
        }
      ]
    },
    {
      id: 'pb002', 
      name: 'New Customer Protection',
      description: 'Enhanced screening for first-time customers',
      rules: 12,
      status: 'Active',
      lastUpdated: '3 hours ago',
      priority: 'Medium',
      version: '2.0',
      author: 'Lisa Rodriguez',
      versions: [
        {
          version: '2.0',
          status: 'Active',
          createdAt: '2024-01-15T11:00:00Z',
          author: 'Lisa Rodriguez',
          changes: 'Major overhaul: ML-based customer risk scoring, behavioral analysis integration',
          changeType: 'major',
          approvedBy: 'Sarah Johnson'
        },
        {
          version: '1.5',
          status: 'Previous',
          createdAt: '2024-01-08T14:20:00Z',
          author: 'Lisa Rodriguez',
          changes: 'Added device fingerprinting checks',
          changeType: 'minor',
          approvedBy: 'Mike Chen'
        }
      ]
    },
    {
      id: 'pb003',
      name: 'Velocity Monitoring',
      description: 'Transaction frequency and pattern analysis',
      rules: 4,
      status: 'Testing',
      lastUpdated: '1 day ago',
      priority: 'High',
      version: '1.0-beta',
      author: 'David Kim',
      versions: [
        {
          version: '1.0-beta',
          status: 'Testing',
          createdAt: '2024-01-14T09:45:00Z',
          author: 'David Kim',
          changes: 'Initial implementation of velocity monitoring with time window analysis',
          changeType: 'major',
          approvedBy: 'Sarah Johnson'
        }
      ]
    }
  ];

  const rules = [
    {
      id: 'rule001',
      name: 'High Amount Block',
      description: 'Block transactions over $2500 from new accounts',
      playbook: 'High-Value Transactions',
      status: 'Active',
      action: 'Block',
      priority: 1,
      conditions: 'amount > $2500 AND account_age < 30 days',
      performance: { triggered: 1240, blocked: 1180, falsePositive: 60 },
      version: '1.3',
      author: 'Sarah Johnson',
      versions: [
        {
          version: '1.3',
          status: 'Active',
          createdAt: '2024-01-15T15:20:00Z',
          author: 'Sarah Johnson',
          changes: 'Lowered threshold from $3000 to $2500 based on fraud pattern analysis',
          changeType: 'minor',
          approvedBy: 'Mike Chen',
          conditions: 'amount > $2500 AND account_age < 30 days'
        },
        {
          version: '1.2',
          status: 'Previous',
          createdAt: '2024-01-12T09:30:00Z',
          author: 'David Kim',
          changes: 'Added account age condition to reduce false positives',
          changeType: 'minor',
          approvedBy: 'Sarah Johnson',
          conditions: 'amount > $3000 AND account_age < 30 days'
        },
        {
          version: '1.1',
          status: 'Previous',
          createdAt: '2024-01-08T14:15:00Z',
          author: 'Sarah Johnson',
          changes: 'Initial rule creation',
          changeType: 'major',
          approvedBy: 'Lisa Rodriguez',
          conditions: 'amount > $3000'
        }
      ]
    },
    {
      id: 'rule002',
      name: 'Device Mismatch Review',
      description: 'Review when device fingerprint differs significantly',
      playbook: 'New Customer Protection',
      status: 'Active',
      action: 'Review',
      priority: 2,
      conditions: 'device_score < 75 AND previous_devices > 0',
      performance: { triggered: 890, blocked: 45, falsePositive: 12 },
      version: '2.1',
      author: 'Lisa Rodriguez',
      versions: [
        {
          version: '2.1',
          status: 'Active',
          createdAt: '2024-01-14T11:45:00Z',
          author: 'Lisa Rodriguez',
          changes: 'Improved device scoring algorithm integration',
          changeType: 'minor',
          approvedBy: 'Sarah Johnson',
          conditions: 'device_score < 75 AND previous_devices > 0'
        },
        {
          version: '2.0',
          status: 'Previous',
          createdAt: '2024-01-10T16:20:00Z',
          author: 'Lisa Rodriguez',
          changes: 'Major rewrite: switched from simple device mismatch to ML-based device scoring',
          changeType: 'major',
          approvedBy: 'Mike Chen',
          conditions: 'device_score < 70 AND previous_devices > 0'
        }
      ]
    },
    {
      id: 'rule003',
      name: 'Velocity Check',
      description: 'Block multiple high-value transactions in short time',
      playbook: 'Velocity Monitoring',
      status: 'Testing',
      action: 'Block',
      priority: 1,
      conditions: 'txn_count_1h > 5 AND amount_sum_1h > $5000',
      performance: { triggered: 450, blocked: 435, falsePositive: 15 },
      version: '1.0-beta.2',
      author: 'David Kim',
      versions: [
        {
          version: '1.0-beta.2',
          status: 'Testing',
          createdAt: '2024-01-14T10:30:00Z',
          author: 'David Kim',
          changes: 'Fine-tuned velocity thresholds based on initial testing feedback',
          changeType: 'patch',
          approvedBy: 'Sarah Johnson',
          conditions: 'txn_count_1h > 5 AND amount_sum_1h > $5000'
        },
        {
          version: '1.0-beta.1',
          status: 'Previous',
          createdAt: '2024-01-13T14:00:00Z',
          author: 'David Kim',
          changes: 'Initial beta implementation of velocity monitoring',
          changeType: 'major',
          approvedBy: 'Lisa Rodriguez',
          conditions: 'txn_count_1h > 3 AND amount_sum_1h > $3000'
        }
      ]
    }
  ];

  const getFieldType = (fieldName: string) => {
    if (['amount', 'device_score', 'customer_risk_score', 'account_age_days', 'avg_order_value', 'previous_max_amount', 'shipping_cost', 'txn_count_1h', 'amount_sum_24h', 'unique_cards_24h'].includes(fieldName)) return 'number';
    if (['ip_country', 'currency'].includes(fieldName)) return 'country';
    if (['merchant_category'].includes(fieldName)) return 'mcc';
    if (['billing_shipping_mismatch'].includes(fieldName)) return 'boolean';
    return 'string';
  };

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Manage Strategy</h1>
          <p className="text-gray-600 mt-1">Configure and manage your fraud detection strategy</p>
        </div>
        <div className="flex gap-3">
          <Button variant="outline">
            <Copy className="w-4 h-4 mr-2" />
            Clone Strategy
          </Button>
          <Button variant="outline">
            <Eye className="w-4 h-4 mr-2" />
            Preview Impact
          </Button>
          <Button className="bg-blue-600 hover:bg-blue-700">
            <Settings className="w-4 h-4 mr-2" />
            Deploy Changes
          </Button>
        </div>
      </div>

      {/* Strategy Overview */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                {currentStrategy.name}
                <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200">
                  {currentStrategy.status}
                </Badge>
              </CardTitle>
              <CardDescription>{currentStrategy.description}</CardDescription>
            </div>
            <div className="text-right text-sm text-gray-500">
              <div>Version {currentStrategy.version}</div>
              <div>Modified {currentStrategy.lastModified}</div>
              <div>by {currentStrategy.author}</div>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
            <div className="text-center">
              <div className="text-2xl font-bold text-blue-600">{currentStrategy.playbooks}</div>
              <div className="text-sm text-gray-600">Playbooks</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-green-600">{currentStrategy.totalRules}</div>
              <div className="text-sm text-gray-600">Total Rules</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-purple-600">{currentStrategy.performance.accuracy}%</div>
              <div className="text-sm text-gray-600">Accuracy</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-orange-600">{currentStrategy.performance.falsePositiveRate}%</div>
              <div className="text-sm text-gray-600">False Positive</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-teal-600">{currentStrategy.performance.avgProcessingTime}</div>
              <div className="text-sm text-gray-600">Avg Process Time</div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Main Content Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
        <TabsList className="grid w-full grid-cols-5">
          <TabsTrigger value="strategy">Strategy Overview</TabsTrigger>
          <TabsTrigger value="playbooks">Playbooks ({playbooks.length})</TabsTrigger>
          <TabsTrigger value="rules">Rules ({rules.length})</TabsTrigger>
          <TabsTrigger value="visualization">Strategy Visualization</TabsTrigger>
          <TabsTrigger value="versions">Version History</TabsTrigger>
        </TabsList>

        <TabsContent value="strategy" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Strategy Configuration</CardTitle>
                <CardDescription>Basic strategy settings and metadata</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label htmlFor="strategy-name">Strategy Name</Label>
                  <Input id="strategy-name" value={currentStrategy.name} className="mt-1" />
                </div>
                <div>
                  <Label htmlFor="strategy-description">Description</Label>
                  <Textarea id="strategy-description" value={currentStrategy.description} className="mt-1" />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="strategy-version">Version</Label>
                    <Input id="strategy-version" value={currentStrategy.version} className="mt-1" />
                  </div>
                  <div>
                    <Label htmlFor="strategy-status">Status</Label>
                    <select id="strategy-status" className="w-full p-2 border border-gray-300 rounded-md mt-1">
                      <option value="Active">Active</option>
                      <option value="Testing">Testing</option>
                      <option value="Inactive">Inactive</option>
                    </select>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Performance Metrics</CardTitle>
                <CardDescription>Current strategy performance indicators</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex justify-between items-center">
                    <span className="text-sm font-medium">Accuracy Rate</span>
                    <span className="text-sm text-green-600 font-bold">94.2%</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm font-medium">False Positive Rate</span>
                    <span className="text-sm text-orange-600 font-bold">2.1%</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm font-medium">Processing Time</span>
                    <span className="text-sm text-blue-600 font-bold">12ms</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm font-medium">Daily Volume</span>
                    <span className="text-sm text-purple-600 font-bold">~45K txns</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="playbooks" className="space-y-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                <Input 
                  placeholder="Search playbooks..." 
                  className="pl-10 w-64"
                />
              </div>
              <Button variant="outline" size="sm">
                <Filter className="w-4 h-4 mr-2" />
                Filter
              </Button>
            </div>
            <Button className="bg-blue-600 hover:bg-blue-700">
              <Plus className="w-4 h-4 mr-2" />
              Create Playbook
            </Button>
          </div>

          <div className="grid gap-4">
            {playbooks.map((playbook) => (
              <Card key={playbook.id} className="hover:shadow-md transition-shadow">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <h3 className="font-semibold text-lg">{playbook.name}</h3>
                        <Badge 
                          variant="outline" 
                          className={`
                            ${playbook.status === 'Active' ? 'bg-green-50 text-green-700 border-green-200' : ''}
                            ${playbook.status === 'Testing' ? 'bg-yellow-50 text-yellow-700 border-yellow-200' : ''}
                          `}
                        >
                          {playbook.status}
                        </Badge>
                        <Badge 
                          variant="outline"
                          className={`
                            ${playbook.priority === 'High' ? 'bg-red-50 text-red-700 border-red-200' : ''}
                            ${playbook.priority === 'Medium' ? 'bg-orange-50 text-orange-700 border-orange-200' : ''}
                          `}
                        >
                          {playbook.priority} Priority
                        </Badge>
                        <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-200">
                          v{playbook.version}
                        </Badge>
                      </div>
                      <p className="text-gray-600 mb-3">{playbook.description}</p>
                      <div className="flex items-center gap-6 text-sm text-gray-500">
                        <span>{playbook.rules} rules</span>
                        <span>Updated {playbook.lastUpdated}</span>
                        <span>by {playbook.author}</span>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Button variant="outline" size="sm">
                        <Eye className="w-4 h-4 mr-2" />
                        View
                      </Button>
                      <Button variant="outline" size="sm">
                        <Edit className="w-4 h-4 mr-2" />
                        Edit
                      </Button>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="sm">
                            <ChevronDown className="w-4 h-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent>
                          <DropdownMenuItem>
                            <Copy className="w-4 h-4 mr-2" />
                            Duplicate
                          </DropdownMenuItem>
                          <DropdownMenuItem>
                            <Trash2 className="w-4 h-4 mr-2" />
                            Delete
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="rules" className="space-y-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                <Input 
                  placeholder="Search rules..." 
                  className="pl-10 w-64"
                  value={ruleSearchTerm}
                  onChange={(e) => setRuleSearchTerm(e.target.value)}
                />
              </div>
              <Button variant="outline" size="sm">
                <Filter className="w-4 h-4 mr-2" />
                Filter
              </Button>
            </div>
            <Dialog open={isCreateRuleOpen} onOpenChange={setIsCreateRuleOpen}>
              <DialogTrigger asChild>
                <Button className="bg-green-600 hover:bg-green-700">
                  <Plus className="w-4 h-4 mr-2" />
                  Create Rule
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-[95vw] max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                  <DialogTitle>Create New Rule</DialogTitle>
                  <DialogDescription>
                    Build a new fraud detection rule for your strategy
                  </DialogDescription>
                </DialogHeader>

                <div className="grid grid-cols-2 gap-8 py-4">
                  {/* Rule Builder - Left Column */}
                  <div className="space-y-6">
                    <div className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-xl p-4 border border-blue-200">
                      {/* Top Section - 6 columns */}
                      <div className="grid grid-cols-6 gap-3 mb-6">
                        <div>
                          <Label htmlFor="rule-name" className="text-xs text-blue-800">Rule Name</Label>
                          <Input id="rule-name" placeholder="Rule name" className="border-0 bg-white focus:ring-2 focus:ring-blue-200 text-sm" />
                        </div>
                        <div>
                          <Label htmlFor="rule-type" className="text-xs text-blue-800">Rule Type</Label>
                          <select id="rule-type" className="w-full p-2 border-0 bg-white focus:ring-2 focus:ring-blue-200 rounded-lg text-sm">
                            <option value="fraud">Fraud Detection</option>
                            <option value="velocity">Velocity Check</option>
                            <option value="compliance">Compliance</option>
                            <option value="risk">Risk Assessment</option>
                          </select>
                        </div>
                        <div>
                          <Label htmlFor="rule-owner" className="text-xs text-blue-800">Owner</Label>
                          <Input id="rule-owner" placeholder="Rule owner" className="border-0 bg-white focus:ring-2 focus:ring-blue-200 text-sm" />
                        </div>
                        <div>
                          <Label htmlFor="rule-playbook" className="text-xs text-blue-800">Playbook</Label>
                          <select id="rule-playbook" className="w-full p-2 border-0 bg-white focus:ring-2 focus:ring-blue-200 rounded-lg text-sm">
                            <option value="">Select Playbook</option>
                            <option value="high-value">High-Value Transactions</option>
                            <option value="new-customer">New Customer Protection</option>
                            <option value="velocity">Velocity Monitoring</option>
                          </select>
                        </div>
                        <div>
                          <Label htmlFor="rule-precedence" className="text-xs text-blue-800">Precedence</Label>
                          <Input id="rule-precedence" type="number" placeholder="1" className="border-0 bg-white focus:ring-2 focus:ring-blue-200 text-sm" />
                        </div>
                        <div>
                          <Label htmlFor="rule-tags" className="text-xs text-blue-800">Tags</Label>
                          <Input id="rule-tags" placeholder="Tags" className="border-0 bg-white focus:ring-2 focus:ring-blue-200 text-sm" />
                        </div>
                      </div>

                      {/* Rule Builder Mode Selector */}
                      <div className="mb-4">
                        <Label className="text-xs text-blue-800">Rule Builder Mode</Label>
                        <div className="flex gap-2 mt-2">
                          <Button
                            size="sm"
                            variant={ruleBuilderMode === 'classic' ? 'default' : 'outline'}
                            onClick={() => setRuleBuilderMode('classic')}
                          >
                            <Settings className="w-3 h-3 mr-1" />
                            Classic Builder
                          </Button>
                          <Button
                            size="sm"
                            variant={ruleBuilderMode === 'radar' ? 'default' : 'outline'}
                            onClick={() => setRuleBuilderMode('radar')}
                          >
                            <Code className="w-3 h-3 mr-1" />
                            Code Builder
                          </Button>
                          <Button
                            size="sm"
                            variant={ruleBuilderMode === 'visual' ? 'default' : 'outline'}
                            onClick={() => setRuleBuilderMode('visual')}
                          >
                            <Workflow className="w-3 h-3 mr-1" />
                            Visual Builder
                          </Button>
                        </div>
                      </div>

                      {/* Classic Builder Mode */}
                      {ruleBuilderMode === 'classic' && (
                        <div className="space-y-4">
                          {ruleConditions.map((condition, index) => (
                            <div key={index} className="bg-white rounded-lg p-3 border border-blue-200">
                              <div className="flex items-center gap-3">
                                {/* Connector */}
                                {index > 0 && (
                                  <div className="flex-shrink-0">
                                    <select 
                                      className="text-xs border-0 bg-gray-50 focus:ring-1 focus:ring-blue-200 rounded px-2 py-1"
                                      value={condition.connector}
                                      onChange={(e) => {
                                        const newConditions = [...ruleConditions];
                                        newConditions[index].connector = e.target.value;
                                        setRuleConditions(newConditions);
                                      }}
                                    >
                                      <option value="AND">AND</option>
                                      <option value="OR">OR</option>
                                    </select>
                                  </div>
                                )}

                                {/* Field Selection */}
                                <div className="flex-1">
                                  <select 
                                    className="w-full text-sm border-0 bg-gray-50 focus:ring-2 focus:ring-blue-200 rounded-lg p-2"
                                    value={condition.field}
                                    onChange={(e) => {
                                      const newConditions = [...ruleConditions];
                                      newConditions[index].field = e.target.value;
                                      newConditions[index].dataType = getFieldType(e.target.value);
                                      setRuleConditions(newConditions);
                                    }}
                                  >
                                    <option value="">Select Field</option>
                                    {fields.map(field => (
                                      <option key={field} value={field}>{field}</option>
                                    ))}
                                  </select>
                                </div>

                                {/* Operator */}
                                <div className="flex-shrink-0">
                                  <select 
                                    className="text-sm border-0 bg-gray-50 focus:ring-2 focus:ring-blue-200 rounded-lg p-2"
                                    value={condition.operator}
                                    onChange={(e) => {
                                      const newConditions = [...ruleConditions];
                                      newConditions[index].operator = e.target.value;
                                      setRuleConditions(newConditions);
                                    }}
                                  >
                                    <option value="">Operator</option>
                                    <option value="greater_than">&gt;</option>
                                    <option value="less_than">&lt;</option>
                                    <option value="greater_equal">&gt;=</option>
                                    <option value="less_equal">&lt;=</option>
                                    <option value="equals">==</option>
                                    <option value="not_equals">!=</option>
                                    <option value="in">in</option>
                                    <option value="not_in">not in</option>
                                  </select>
                                </div>

                                {/* Value Input with Intelligent Types */}
                                <div className="flex-1">
                                  {(() => {
                                    const fieldType = getFieldType(condition.field);
                                    
                                    if (fieldType === 'country') {
                                      return (
                                        <select 
                                          className="w-full text-sm border-0 bg-transparent focus:ring-2 focus:ring-blue-200 rounded-lg p-2"
                                          value={condition.value}
                                          onChange={(e) => {
                                            const newConditions = [...ruleConditions];
                                            newConditions[index].value = e.target.value;
                                            setRuleConditions(newConditions);
                                          }}
                                        >
                                          <option value="">Select Country</option>
                                          <option value="US">United States</option>
                                          <option value="CA">Canada</option>
                                          <option value="GB">United Kingdom</option>
                                          <option value="DE">Germany</option>
                                          <option value="FR">France</option>
                                          <option value="AU">Australia</option>
                                          <option value="JP">Japan</option>
                                          <option value="CN">China</option>
                                        </select>
                                      );
                                    } else if (fieldType === 'mcc') {
                                      return (
                                        <select 
                                          className="w-full text-sm border-0 bg-transparent focus:ring-2 focus:ring-blue-200 rounded-lg p-2"
                                          value={condition.value}
                                          onChange={(e) => {
                                            const newConditions = [...ruleConditions];
                                            newConditions[index].value = e.target.value;
                                            setRuleConditions(newConditions);
                                          }}
                                        >
                                          <option value="">Select MCC</option>
                                          <option value="5993">Cigar Stores (5993)</option>
                                          <option value="7995">Gambling/Gaming (7995)</option>
                                          <option value="4816">Computer Network Services (4816)</option>
                                          <option value="5411">Grocery Stores (5411)</option>
                                          <option value="5812">Eating/Restaurants (5812)</option>
                                        </select>
                                      );
                                    } else if (fieldType === 'boolean') {
                                      return (
                                        <select 
                                          className="w-full text-sm border-0 bg-transparent focus:ring-2 focus:ring-blue-200 rounded-lg p-2"
                                          value={condition.value}
                                          onChange={(e) => {
                                            const newConditions = [...ruleConditions];
                                            newConditions[index].value = e.target.value;
                                            setRuleConditions(newConditions);
                                          }}
                                        >
                                          <option value="">Select Value</option>
                                          <option value="true">True</option>
                                          <option value="false">False</option>
                                        </select>
                                      );
                                    } else {
                                      return (
                                        <Input 
                                          placeholder="Enter value" 
                                          className="border-0 bg-transparent focus:ring-2 focus:ring-blue-200 text-sm"
                                          value={condition.value}
                                          onChange={(e) => {
                                            const newConditions = [...ruleConditions];
                                            newConditions[index].value = e.target.value;
                                            setRuleConditions(newConditions);
                                          }}
                                        />
                                      );
                                    }
                                  })()}
                                </div>

                                {/* Remove Button */}
                                <div className="flex-shrink-0">
                                  <Button 
                                    size="sm" 
                                    variant="ghost" 
                                    className="h-8 w-8 p-0 text-red-500 hover:bg-red-50 hover:text-red-700 rounded-full"
                                    onClick={() => {
                                      const newConditions = [...ruleConditions];
                                      newConditions.splice(index, 1);
                                      setRuleConditions(newConditions);
                                    }}
                                  >
                                    <X className="w-4 h-4" />
                                  </Button>
                                </div>
                              </div>
                            </div>
                          ))}
                          
                          <div className="flex justify-center">
                            <Button
                              size="sm"
                              variant="outline"
                              className="bg-blue-50 border-blue-200 text-blue-700 hover:bg-blue-100"
                              onClick={() => setRuleConditions([...ruleConditions, { field: '', operator: '', value: '', dataType: 'string', connector: 'AND' }])}
                            >
                              <Plus className="w-4 h-4 mr-2" />
                              Add Another Condition
                            </Button>
                          </div>

                          <div className="flex gap-2 flex-wrap justify-center mt-6 pt-4 border-t border-gray-100">
                            <Button size="sm" variant="outline" className="text-xs">
                              <Parentheses className="w-3 h-3 mr-1" />
                              Group (AND/OR)
                            </Button>
                            <Button size="sm" variant="outline" className="text-xs">
                              <Calculator className="w-3 h-3 mr-1" />
                              Math Expression
                            </Button>
                            <Button size="sm" variant="outline" className="text-xs">
                              <History className="w-3 h-3 mr-1" />
                              Historic Analysis
                            </Button>
                            <Button size="sm" variant="outline" className="text-xs">
                              <List className="w-3 h-3 mr-1" />
                              Custom List
                            </Button>
                          </div>
                        </div>
                      )}

                      {/* Code Builder Mode */}
                      {ruleBuilderMode === 'radar' && (
                        <div className="space-y-4">
                          <div className="bg-gradient-to-br from-indigo-50 to-blue-50 rounded-lg p-4 border border-indigo-200">
                            <h4 className="font-medium text-sm mb-3 text-indigo-900 flex items-center gap-2">
                              <Code className="w-4 h-4" />
                              Smart Code Builder
                            </h4>
                            <div className="relative">
                              <Textarea
                                id="manage-code-input"
                                value={codeInput}
                                onChange={handleCodeInput}
                                onBlur={() => setTimeout(() => setShowSuggestions(false), 200)}
                                placeholder="Start typing... e.g. ::block if amount"
                                className="font-mono text-sm bg-white border-indigo-200 focus:border-indigo-400 min-h-[120px] pr-4"
                                style={{
                                  background: `linear-gradient(90deg, rgba(99, 102, 241, 0.05) 0%, rgba(139, 92, 246, 0.05) 50%, rgba(59, 130, 246, 0.05) 100%)`
                                }}
                              />
                              
                              {/* Syntax highlighting for fields in quotes */}
                              <div className="absolute inset-2 pointer-events-none font-mono text-sm whitespace-pre-wrap break-words">
                                {codeInput.split(/(\[[^\]]*\]|'[^']*'|"[^"]*")/).map((part, index) => {
                                  if (part.match(/\[[^\]]*\]/) || part.match(/'[^']*'/) || part.match(/"[^"]*"/)) {
                                    return <span key={index} className="text-emerald-600 font-bold bg-emerald-50 px-1 rounded">{part}</span>;
                                  }
                                  return <span key={index} className="text-transparent">{part}</span>;
                                })}
                              </div>
                              
                              {/* Autocomplete Suggestions */}
                              {showSuggestions && suggestions.length > 0 && (
                                <div className="absolute top-full left-0 right-0 bg-white border border-gray-200 rounded-lg shadow-lg z-10 max-h-48 overflow-y-auto">
                                  {suggestions.map((suggestion, index) => (
                                    <div
                                      key={index}
                                      className="px-3 py-2 hover:bg-indigo-50 cursor-pointer text-sm font-mono flex items-center gap-2"
                                      onClick={() => insertSuggestion(suggestion)}
                                    >
                                      <span className={`
                                        ${actions.includes(suggestion) ? 'text-red-600 font-bold' : ''}
                                        ${fields.includes(suggestion) ? 'text-blue-600 font-medium' : ''}
                                        ${operators.includes(suggestion) ? 'text-purple-600' : ''}
                                        ${keywords.includes(suggestion) ? 'text-orange-600' : ''}
                                      `}>
                                        {suggestion}
                                      </span>
                                      <span className="text-xs text-gray-500 ml-auto">
                                        {actions.includes(suggestion) && '(action)'}
                                        {fields.includes(suggestion) && '(field)'}
                                        {operators.includes(suggestion) && '(operator)'}
                                        {keywords.includes(suggestion) && '(keyword)'}
                                      </span>
                                    </div>
                                  ))}
                                </div>
                              )}
                            </div>
                            
                            <div className="mt-3 text-xs text-indigo-800 space-y-1">
                              <div className="flex flex-wrap gap-4">
                                <span><span className="text-red-600 font-bold">::actions</span> - block, review, allow</span>
                                <span><span className="text-blue-600 font-medium">fields</span> - amount, device_score, country</span>
                                <span><span className="text-purple-600">operators</span> - &gt;, &lt;, &gt;=, in, and, or</span>
                                <span><span className="text-emerald-600 font-bold">quotes/arrays</span> - highlighted in green</span>
                              </div>
                            </div>
                          </div>
                          
                          <div className="grid grid-cols-4 gap-2 text-xs">
                            <Button 
                              size="sm" 
                              variant="outline" 
                              className="bg-red-50 border-red-200 text-red-700 hover:bg-red-100"
                              onClick={() => setCodeInput(codeInput + '::block ')}
                            >
                              <Code className="w-3 h-3 mr-1" />
                              ::block
                            </Button>
                            <Button 
                              size="sm" 
                              variant="outline"
                              className="bg-yellow-50 border-yellow-200 text-yellow-700 hover:bg-yellow-100"
                              onClick={() => setCodeInput(codeInput + '::review ')}
                            >
                              <Eye className="w-3 h-3 mr-1" />
                              ::review
                            </Button>
                            <Button 
                              size="sm" 
                              variant="outline"
                              className="bg-green-50 border-green-200 text-green-700 hover:bg-green-100"
                              onClick={() => setCodeInput(codeInput + '::allow ')}
                            >
                              <CheckCircle className="w-3 h-3 mr-1" />
                              ::allow
                            </Button>
                            <Button 
                              size="sm" 
                              variant="outline"
                              className="bg-blue-50 border-blue-200 text-blue-700 hover:bg-blue-100"
                              onClick={() => setCodeInput(codeInput + '::step_up ')}
                            >
                              <Shield className="w-3 h-3 mr-1" />
                              ::step_up
                            </Button>
                          </div>
                        </div>
                      )}

                      {/* Visual Builder Mode */}
                      {ruleBuilderMode === 'visual' && (
                        <div className="space-y-4">
                          <div className="bg-green-50 rounded-lg p-4">
                            <h4 className="font-medium text-sm mb-3">Visual Flow Builder</h4>
                            <div className="space-y-3">
                              <div className="flex items-center gap-2">
                                <div className="bg-blue-100 px-3 py-1 rounded text-xs font-medium">IF</div>
                                <ChevronRight className="w-3 h-3" />
                                <select className="border rounded px-2 py-1 text-xs">
                                  <option>Select Condition</option>
                                  <option>Amount &gt; Value</option>
                                  <option>Country Risk Check</option>
                                  <option>Device Score Check</option>
                                  <option>Velocity Check</option>
                                </select>
                                <ChevronRight className="w-3 h-3" />
                                <select className="border rounded px-2 py-1 text-xs">
                                  <option>DECLINE</option>
                                  <option>REVIEW</option>
                                  <option>ALLOW</option>
                                  <option>STEP-UP</option>
                                </select>
                              </div>
                            </div>
                            <div className="mt-3 flex gap-2">
                              <Button size="sm" variant="outline">
                                <Plus className="w-3 h-3 mr-1" />
                                Add Condition
                              </Button>
                              <Button size="sm" variant="outline">
                                <Workflow className="w-3 h-3 mr-1" />
                                Add Logic Gate
                              </Button>
                            </div>
                          </div>
                        </div>
                      )}

                      {/* Generated Logic Preview */}
                      <div className="border-t pt-3">
                        <Label className="text-xs text-gray-500">Generated Logic Preview</Label>
                        <div className="bg-gray-100 rounded p-2 font-mono text-xs mt-1">
                          if amount &gt; 500 and device_score ≥ 85 then decline
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Template & Impact - Right Column */}
                  <div className="space-y-6">
                    <div className="bg-gradient-to-br from-orange-50 to-amber-50 rounded-xl p-4 border border-orange-200">
                      <h3 className="font-medium text-sm text-orange-900 mb-3 flex items-center gap-2">
                        <Brain className="w-4 h-4" />
                        Quick Templates
                      </h3>
                      <div>
                        <Label htmlFor="rule-template" className="text-xs text-orange-800">Apply Template</Label>
                        <select id="rule-template" className="w-full mt-1 p-2 border border-orange-200 rounded-lg bg-white text-sm">
                          <option value="">Custom Rule</option>
                          <option value="high-amount">High Amount Transaction</option>
                          <option value="new-customer">New Customer Risk</option>
                          <option value="velocity">Velocity Check</option>
                          <option value="device-mismatch">Device Mismatch</option>
                          <option value="ml-score">ML Risk Score</option>
                          <option value="country-risk">Country Risk</option>
                          <option value="step-up">Step-Up Auth</option>
                        </select>
                      </div>
                    </div>

                    <div className="bg-gradient-to-br from-green-50 to-emerald-50 rounded-xl p-4 border border-green-200">
                      <h3 className="font-medium text-sm text-green-900 mb-3">Estimated Impact</h3>
                      <div className="grid grid-cols-2 gap-3 text-sm">
                        <div>
                          <div className="text-xs text-green-700 font-medium">Volume/Day</div>
                          <div className="font-bold text-green-900">~25K</div>
                        </div>
                        <div>
                          <div className="text-xs text-green-700 font-medium">Process Time</div>
                          <div className="font-bold text-green-900">~3ms</div>
                        </div>
                        <div>
                          <div className="text-xs text-yellow-700 font-medium">False Positive</div>
                          <div className="font-bold text-yellow-800">2.5%</div>
                        </div>
                        <div>
                          <div className="text-xs text-emerald-700 font-medium">Risk Reduction</div>
                          <div className="font-bold text-emerald-900">18%</div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="flex justify-between pt-6 border-t">
                  <div className="flex items-center gap-2">
                    <Button variant="outline" onClick={() => setIsCreateRuleOpen(false)}>
                      Cancel
                    </Button>
                    <Button variant="outline" size="sm">
                      <Eye className="w-4 h-4 mr-2" />
                      Test Rule
                    </Button>
                  </div>
                  <div className="flex gap-2">
                    <Button variant="outline">
                      <Clock className="w-4 h-4 mr-2" />
                      Save as Draft
                    </Button>
                    <Button className="bg-green-600 hover:bg-green-700">
                      <Plus className="w-4 h-4 mr-2" />
                      Create Rule
                    </Button>
                  </div>
                </div>
              </DialogContent>
            </Dialog>
          </div>

          <div className="grid gap-4">
            {rules
              .filter(rule => 
                ruleSearchTerm === '' || 
                rule.name.toLowerCase().includes(ruleSearchTerm.toLowerCase()) ||
                rule.description.toLowerCase().includes(ruleSearchTerm.toLowerCase()) ||
                rule.conditions.toLowerCase().includes(ruleSearchTerm.toLowerCase())
              )
              .map((rule) => (
              <Card key={rule.id} className="hover:shadow-md transition-shadow">
                <CardContent className="p-6">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <h3 className="font-semibold text-lg">{rule.name}</h3>
                        <Badge 
                          variant="outline" 
                          className={`
                            ${rule.status === 'Active' ? 'bg-green-50 text-green-700 border-green-200' : ''}
                            ${rule.status === 'Testing' ? 'bg-yellow-50 text-yellow-700 border-yellow-200' : ''}
                          `}
                        >
                          {rule.status}
                        </Badge>
                        <Badge 
                          variant="outline"
                          className={`
                            ${rule.action === 'Block' ? 'bg-red-50 text-red-700 border-red-200' : ''}
                            ${rule.action === 'Review' ? 'bg-orange-50 text-orange-700 border-orange-200' : ''}
                            ${rule.action === 'Allow' ? 'bg-green-50 text-green-700 border-green-200' : ''}
                          `}
                        >
                          {rule.action}
                        </Badge>
                        <Badge variant="outline" className="bg-purple-50 text-purple-700 border-purple-200">
                          v{rule.version}
                        </Badge>
                        <span className="text-xs text-gray-500">Priority {rule.priority}</span>
                      </div>
                      <p className="text-gray-600 mb-2">{rule.description}</p>
                      <div className="font-mono text-xs bg-gray-100 p-2 rounded mb-3">{rule.conditions}</div>
                      <div className="flex items-center gap-6 text-sm text-gray-500">
                        <span>Playbook: {rule.playbook}</span>
                        <span>Triggered: {rule.performance.triggered}</span>
                        <span>Blocked: {rule.performance.blocked}</span>
                        <span>False +: {rule.performance.falsePositive}</span>
                        <span>by {rule.author}</span>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Button variant="outline" size="sm">
                        <Eye className="w-4 h-4 mr-2" />
                        View
                      </Button>
                      <Button variant="outline" size="sm" onClick={() => setEditingRule(rule.id)}>
                        <Edit className="w-4 h-4 mr-2" />
                        Edit
                      </Button>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="sm">
                            <ChevronDown className="w-4 h-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent>
                          <DropdownMenuItem>
                            <Copy className="w-4 h-4 mr-2" />
                            Duplicate
                          </DropdownMenuItem>
                          <DropdownMenuItem>
                            <Lock className="w-4 h-4 mr-2" />
                            Disable
                          </DropdownMenuItem>
                          <DropdownMenuItem>
                            <Trash2 className="w-4 h-4 mr-2" />
                            Delete
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="visualization" className="space-y-6">
          <div className="grid gap-6">
            {/* Visualization Header */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Network className="w-5 h-5 text-indigo-600" />
                  Strategy Architecture Visualization
                </CardTitle>
                <CardDescription>
                  Interactive tree view of your fraud detection strategy hierarchy: Strategy → Playbooks → Rules
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="flex items-center gap-4 mb-6">
                  <Button variant="outline" size="sm" className="bg-blue-50 border-blue-300 text-blue-800">
                    <Expand className="w-4 h-4 mr-2" />
                    Expand All
                  </Button>
                  <Button variant="outline" size="sm" className="bg-gray-50 border-gray-300 text-gray-800">
                    <Minimize2 className="w-4 h-4 mr-2" />
                    Collapse All
                  </Button>
                  <Button variant="outline" size="sm" className="bg-green-50 border-green-300 text-green-800">
                    <Layers className="w-4 h-4 mr-2" />
                    Show Details
                  </Button>
                  <Button variant="outline" size="sm" className="bg-purple-50 border-purple-300 text-purple-800">
                    <Target className="w-4 h-4 mr-2" />
                    Focus Mode
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* Strategy Tree Visualization */}
            <Card className="min-h-[800px]">
              <CardContent className="p-0">
                <div className="bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 min-h-[800px] relative overflow-auto">
                  {/* Strategy Root Node */}
                  <div className="p-8">
                    <div className="flex justify-center mb-8">
                      <div className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-xl p-6 shadow-lg border-4 border-blue-200 min-w-[300px] text-center">
                        <div className="flex items-center justify-center gap-3 mb-2">
                          <Shield className="w-6 h-6" />
                          <h2 className="text-xl font-bold">{currentStrategy.name}</h2>
                        </div>
                        <p className="text-blue-100 text-sm mb-3">{currentStrategy.description}</p>
                        <div className="flex items-center justify-center gap-4 text-sm">
                          <Badge className="bg-white/20 text-white border-white/30">
                            v{currentStrategy.version}
                          </Badge>
                          <Badge className="bg-green-500/80 text-white border-green-300">
                            {currentStrategy.status}
                          </Badge>
                          <span className="text-blue-100">{currentStrategy.playbooks} Playbooks</span>
                          <span className="text-blue-100">{currentStrategy.totalRules} Rules</span>
                        </div>
                      </div>
                    </div>

                    {/* Connection Lines to Playbooks */}
                    <div className="flex justify-center mb-4">
                      <div className="w-px h-8 bg-gradient-to-b from-blue-400 to-purple-400"></div>
                    </div>
                    <div className="flex justify-center mb-4">
                      <div className="h-px w-96 bg-gradient-to-r from-transparent via-purple-400 to-transparent"></div>
                    </div>

                    {/* Playbooks Level */}
                    <div className="grid grid-cols-3 gap-8 mb-8">
                      {playbooks.map((playbook, index) => (
                        <div key={playbook.id} className="flex flex-col items-center">
                          {/* Connection Line Down */}
                          <div className="w-px h-8 bg-gradient-to-b from-purple-400 to-green-400 mb-4"></div>
                          
                          {/* Playbook Node */}
                          <div className={`bg-gradient-to-r ${
                            index === 0 ? 'from-purple-500 to-pink-500' : 
                            index === 1 ? 'from-green-500 to-teal-500' : 
                            'from-orange-500 to-red-500'
                          } text-white rounded-lg p-4 shadow-lg border-2 border-white/20 min-w-[250px] text-center mb-4`}>
                            <div className="flex items-center justify-center gap-2 mb-2">
                              <Workflow className="w-5 h-5" />
                              <h3 className="font-semibold">{playbook.name}</h3>
                            </div>
                            <p className="text-xs text-white/80 mb-3">{playbook.description}</p>
                            <div className="flex items-center justify-center gap-3 text-xs">
                              <Badge className="bg-white/20 text-white border-white/30">
                                v{playbook.version}
                              </Badge>
                              <Badge className={`border-white/30 ${
                                playbook.status === 'Active' ? 'bg-green-500/80 text-white' : 'bg-yellow-500/80 text-white'
                              }`}>
                                {playbook.status}
                              </Badge>
                              <span className="text-white/90">{playbook.rules} Rules</span>
                            </div>
                          </div>

                          {/* Connection Line to Rules */}
                          <div className="w-px h-6 bg-gradient-to-b from-green-400 to-blue-400 mb-4"></div>
                          <div className="h-px w-32 bg-gradient-to-r from-transparent via-blue-400 to-transparent mb-4"></div>

                          {/* Rules for this Playbook */}
                          <div className="space-y-3">
                            {rules
                              .filter(rule => rule.playbook === playbook.name)
                              .map((rule, ruleIndex) => (
                              <div key={rule.id} className="flex flex-col items-center">
                                {/* Connection Line */}
                                <div className="w-px h-4 bg-gradient-to-b from-blue-400 to-gray-400 mb-2"></div>
                                
                                {/* Rule Node */}
                                <div className={`bg-gradient-to-r ${
                                  rule.action === 'Block' ? 'from-red-400 to-pink-400' :
                                  rule.action === 'Review' ? 'from-yellow-400 to-orange-400' :
                                  'from-green-400 to-teal-400'
                                } text-white rounded-md p-3 shadow-md border border-white/20 min-w-[200px] text-center text-sm`}>
                                  <div className="flex items-center justify-center gap-2 mb-1">
                                    <Target className="w-4 h-4" />
                                    <span className="font-medium">{rule.name}</span>
                                  </div>
                                  <p className="text-xs text-white/80 mb-2">{rule.description}</p>
                                  <div className="flex items-center justify-center gap-2 text-xs">
                                    <Badge className="bg-white/20 text-white border-white/30">
                                      v{rule.version}
                                    </Badge>
                                    <Badge className={`border-white/30 ${
                                      rule.action === 'Block' ? 'bg-red-600/80' :
                                      rule.action === 'Review' ? 'bg-orange-600/80' :
                                      'bg-green-600/80'
                                    } text-white`}>
                                      {rule.action}
                                    </Badge>
                                    <span className="text-white/90">P{rule.priority}</span>
                                  </div>
                                  
                                  {/* Rule Performance Indicator */}
                                  <div className="mt-2 pt-2 border-t border-white/20">
                                    <div className="text-xs text-white/90">
                                      <span>Triggered: {rule.performance.triggered}</span>
                                      <span className="mx-2">•</span>
                                      <span>Accuracy: {((rule.performance.triggered - rule.performance.falsePositive) / rule.performance.triggered * 100).toFixed(1)}%</span>
                                    </div>
                                  </div>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>

                    {/* Strategy Performance Summary */}
                    <div className="flex justify-center mt-12">
                      <div className="bg-gradient-to-r from-gray-700 to-gray-800 text-white rounded-lg p-4 shadow-lg min-w-[400px] text-center">
                        <h4 className="font-semibold mb-3 flex items-center justify-center gap-2">
                          <BarChart3 className="w-5 h-5" />
                          Overall Strategy Performance
                        </h4>
                        <div className="grid grid-cols-3 gap-4 text-sm">
                          <div>
                            <div className="text-green-400 font-bold text-lg">{currentStrategy.performance.accuracy}%</div>
                            <div className="text-gray-300">Accuracy</div>
                          </div>
                          <div>
                            <div className="text-orange-400 font-bold text-lg">{currentStrategy.performance.falsePositiveRate}%</div>
                            <div className="text-gray-300">False Positive</div>
                          </div>
                          <div>
                            <div className="text-blue-400 font-bold text-lg">{currentStrategy.performance.avgProcessingTime}</div>
                            <div className="text-gray-300">Avg Processing</div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Interactive Legend and Controls */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Layers className="w-5 h-5 text-gray-600" />
                  Visualization Legend & Controls
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 gap-8">
                  {/* Legend */}
                  <div>
                    <h4 className="font-medium mb-4">Component Types</h4>
                    <div className="space-y-3">
                      <div className="flex items-center gap-3">
                        <div className="w-4 h-4 bg-gradient-to-r from-blue-600 to-indigo-600 rounded"></div>
                        <span className="text-sm">Strategy (Root Level)</span>
                      </div>
                      <div className="flex items-center gap-3">
                        <div className="w-4 h-4 bg-gradient-to-r from-purple-500 to-pink-500 rounded"></div>
                        <span className="text-sm">High-Value Transactions Playbook</span>
                      </div>
                      <div className="flex items-center gap-3">
                        <div className="w-4 h-4 bg-gradient-to-r from-green-500 to-teal-500 rounded"></div>
                        <span className="text-sm">New Customer Protection Playbook</span>
                      </div>
                      <div className="flex items-center gap-3">
                        <div className="w-4 h-4 bg-gradient-to-r from-orange-500 to-red-500 rounded"></div>
                        <span className="text-sm">Velocity Monitoring Playbook</span>
                      </div>
                    </div>
                  </div>

                  {/* Action Types */}
                  <div>
                    <h4 className="font-medium mb-4">Rule Actions</h4>
                    <div className="space-y-3">
                      <div className="flex items-center gap-3">
                        <div className="w-4 h-4 bg-gradient-to-r from-red-400 to-pink-400 rounded"></div>
                        <span className="text-sm">Block Action Rules</span>
                      </div>
                      <div className="flex items-center gap-3">
                        <div className="w-4 h-4 bg-gradient-to-r from-yellow-400 to-orange-400 rounded"></div>
                        <span className="text-sm">Review Action Rules</span>
                      </div>
                      <div className="flex items-center gap-3">
                        <div className="w-4 h-4 bg-gradient-to-r from-green-400 to-teal-400 rounded"></div>
                        <span className="text-sm">Allow Action Rules</span>
                      </div>
                      <div className="flex items-center gap-3">
                        <div className="w-4 h-4 bg-gradient-to-r from-gray-700 to-gray-800 rounded"></div>
                        <span className="text-sm">Performance Summary</span>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="mt-6 pt-6 border-t">
                  <h4 className="font-medium mb-4">Quick Actions</h4>
                  <div className="flex gap-3 flex-wrap">
                    <Button variant="outline" size="sm" className="bg-blue-50 border-blue-300 text-blue-800">
                      <Eye className="w-4 h-4 mr-2" />
                      View Rule Details
                    </Button>
                    <Button variant="outline" size="sm" className="bg-green-50 border-green-300 text-green-800">
                      <Edit className="w-4 h-4 mr-2" />
                      Edit Strategy
                    </Button>
                    <Button variant="outline" size="sm" className="bg-purple-50 border-purple-300 text-purple-800">
                      <Share2 className="w-4 h-4 mr-2" />
                      Export Diagram
                    </Button>
                    <Button variant="outline" size="sm" className="bg-orange-50 border-orange-300 text-orange-800">
                      <Copy className="w-4 h-4 mr-2" />
                      Clone Strategy
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="versions" className="space-y-6">
          <div className="grid gap-6">
            {/* Strategy Version History */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <GitBranch className="w-5 h-5 text-blue-600" />
                  Strategy Version History
                </CardTitle>
                <CardDescription>
                  Track changes and manage versions of your fraud detection strategy
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {currentStrategy.versions.map((version, index) => (
                    <div key={version.version} className="border rounded-lg p-4 bg-gradient-to-r from-blue-50 to-indigo-50">
                      <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center gap-3">
                          <Badge 
                            variant="outline" 
                            className={`font-bold ${
                              version.status === 'Active' ? 'bg-green-100 text-green-800 border-green-300' : 'bg-gray-100 text-gray-700 border-gray-300'
                            }`}
                          >
                            v{version.version}
                          </Badge>
                          <Badge 
                            variant="outline"
                            className={`
                              ${version.changeType === 'major' ? 'bg-red-100 text-red-800 border-red-300' : ''}
                              ${version.changeType === 'minor' ? 'bg-orange-100 text-orange-800 border-orange-300' : ''}
                              ${version.changeType === 'patch' ? 'bg-blue-100 text-blue-800 border-blue-300' : ''}
                            `}
                          >
                            {version.changeType}
                          </Badge>
                          {version.status === 'Active' && (
                            <CheckCircle2 className="w-4 h-4 text-green-600" />
                          )}
                        </div>
                        <div className="flex items-center gap-2">
                          {version.status !== 'Active' && (
                            <Button variant="outline" size="sm" className="bg-yellow-50 border-yellow-300 text-yellow-800 hover:bg-yellow-100">
                              <RotateCcw className="w-4 h-4 mr-2" />
                              Rollback
                            </Button>
                          )}
                          <Button variant="outline" size="sm">
                            <Eye className="w-4 h-4 mr-2" />
                            Compare
                          </Button>
                        </div>
                      </div>
                      
                      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-3">
                        <div className="flex items-center gap-2 text-sm">
                          <Users className="w-4 h-4 text-gray-500" />
                          <span className="text-gray-600">Author:</span>
                          <span className="font-medium">{version.author}</span>
                        </div>
                        <div className="flex items-center gap-2 text-sm">
                          <CheckCircle2 className="w-4 h-4 text-gray-500" />
                          <span className="text-gray-600">Approved by:</span>
                          <span className="font-medium">{version.approvedBy}</span>
                        </div>
                        <div className="flex items-center gap-2 text-sm">
                          <Calendar className="w-4 h-4 text-gray-500" />
                          <span className="text-gray-600">Created:</span>
                          <span className="font-medium">{new Date(version.createdAt).toLocaleDateString()}</span>
                        </div>
                        <div className="flex items-center gap-2 text-sm">
                          <Clock className="w-4 h-4 text-gray-500" />
                          <span className="text-gray-600">Deployed:</span>
                          <span className="font-medium">{version.deployedAt ? new Date(version.deployedAt).toLocaleDateString() : 'Not deployed'}</span>
                        </div>
                      </div>
                      
                      <div className="bg-white rounded-lg p-3 border border-blue-200">
                        <div className="flex items-start gap-2">
                          <FileText className="w-4 h-4 text-blue-600 mt-0.5" />
                          <div>
                            <span className="text-sm font-medium text-blue-900">Changes:</span>
                            <p className="text-sm text-gray-700 mt-1">{version.changes}</p>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Playbook Version Tracking */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <GitBranch className="w-5 h-5 text-purple-600" />
                  Playbook Versions
                </CardTitle>
                <CardDescription>
                  Recent version changes across all playbooks
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {playbooks.map((playbook) => (
                    <div key={playbook.id} className="border rounded-lg p-3 bg-gradient-to-r from-purple-50 to-pink-50">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <h4 className="font-medium">{playbook.name}</h4>
                          <Badge variant="outline" className="bg-purple-100 text-purple-800 border-purple-300">
                            v{playbook.version}
                          </Badge>
                          <span className="text-xs text-gray-500">by {playbook.author}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <Button variant="outline" size="sm" className="text-xs">
                            <History className="w-3 h-3 mr-1" />
                            View History
                          </Button>
                          <Button variant="outline" size="sm" className="text-xs">
                            <GitBranch className="w-3 h-3 mr-1" />
                            Branch
                          </Button>
                        </div>
                      </div>
                      {playbook.versions && playbook.versions[0] && (
                        <p className="text-xs text-gray-600 mt-2 bg-white rounded p-2 border border-purple-200">
                          Latest: {playbook.versions[0].changes}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Rule Version Tracking */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <GitBranch className="w-5 h-5 text-orange-600" />
                  Rule Version Changes
                </CardTitle>
                <CardDescription>
                  Track individual rule modifications and performance impact
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {rules.map((rule) => (
                    <div key={rule.id} className="border rounded-lg p-3 bg-gradient-to-r from-orange-50 to-yellow-50">
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center gap-3">
                          <h4 className="font-medium">{rule.name}</h4>
                          <Badge variant="outline" className="bg-orange-100 text-orange-800 border-orange-300">
                            v{rule.version}
                          </Badge>
                          <Badge 
                            variant="outline"
                            className={`text-xs
                              ${rule.action === 'Block' ? 'bg-red-100 text-red-800 border-red-300' : ''}
                              ${rule.action === 'Review' ? 'bg-yellow-100 text-yellow-800 border-yellow-300' : ''}
                              ${rule.action === 'Allow' ? 'bg-green-100 text-green-800 border-green-300' : ''}
                            `}
                          >
                            {rule.action}
                          </Badge>
                          <span className="text-xs text-gray-500">by {rule.author}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <Button variant="outline" size="sm" className="text-xs">
                            <History className="w-3 h-3 mr-1" />
                            History
                          </Button>
                          <Button variant="outline" size="sm" className="text-xs">
                            <Copy className="w-3 h-3 mr-1" />
                            Compare
                          </Button>
                        </div>
                      </div>
                      
                      <div className="bg-white rounded p-2 border border-orange-200 mb-2">
                        <div className="text-xs text-gray-600 mb-1">Current Conditions:</div>
                        <div className="font-mono text-xs text-gray-800">{rule.conditions}</div>
                      </div>
                      
                      {rule.versions && rule.versions[0] && (
                        <div className="bg-white rounded p-2 border border-orange-200">
                          <div className="text-xs text-gray-600 mb-1">Latest Change:</div>
                          <div className="text-xs text-gray-700">{rule.versions[0].changes}</div>
                        </div>
                      )}
                      
                      <div className="flex items-center gap-4 mt-2 text-xs text-gray-500">
                        <span>Triggered: {rule.performance.triggered}</span>
                        <span>Accuracy: {((rule.performance.triggered - rule.performance.falsePositive) / rule.performance.triggered * 100).toFixed(1)}%</span>
                        <span className="text-orange-600">False+: {rule.performance.falsePositive}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Version Control Actions */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Settings className="w-5 h-5 text-gray-600" />
                  Version Control Actions
                </CardTitle>
                <CardDescription>
                  Manage strategy versioning and deployment workflows
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <Button variant="outline" className="bg-blue-50 border-blue-300 text-blue-800 hover:bg-blue-100">
                    <GitBranch className="w-4 h-4 mr-2" />
                    Create New Version
                  </Button>
                  <Button variant="outline" className="bg-orange-50 border-orange-300 text-orange-800 hover:bg-orange-100">
                    <Copy className="w-4 h-4 mr-2" />
                    Compare Versions
                  </Button>
                  <Button variant="outline" className="bg-green-50 border-green-300 text-green-800 hover:bg-green-100">
                    <CheckCircle2 className="w-4 h-4 mr-2" />
                    Submit for Approval
                  </Button>
                </div>
                
                <div className="mt-6 p-4 bg-gray-50 rounded-lg border">
                  <h4 className="font-medium mb-2 flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 text-amber-600" />
                    Pending Approval Queue
                  </h4>
                  <div className="text-sm text-gray-600">
                    <p className="mb-2">2 strategy changes awaiting approval:</p>
                    <ul className="space-y-1 text-xs">
                      <li className="flex items-center gap-2">
                        <div className="w-2 h-2 bg-yellow-400 rounded-full"></div>
                        <span>Velocity Monitoring v1.0 → v1.1 (David Kim)</span>
                      </li>
                      <li className="flex items-center gap-2">
                        <div className="w-2 h-2 bg-yellow-400 rounded-full"></div>
                        <span>High Amount Block rule threshold update (Sarah Johnson)</span>
                      </li>
                    </ul>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}