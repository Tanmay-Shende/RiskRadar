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
  ChevronUp,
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
  BarChart3,
  Download,
  Save,
  TestTube,
  Play,
  AlertTriangle,
  TrendingUp,
  GitCompare,
  Square
} from 'lucide-react';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import { ContextualHelpTooltip } from '@/components/ui/tooltip-with-ai';
import WorkflowCanvas from '@/components/workflow/WorkflowCanvas';
import hierarchyImage from "@assets/generated_images/Detailed_hierarchy_with_examples_d6477c62.png";

export default function ManageStrategy() {
  // Strategy Hierarchy Tree Component
  const StrategyHierarchyTree = () => {
    const [expandedStrategies, setExpandedStrategies] = useState<Set<string>>(new Set());
    const [expandedPolicies, setExpandedPolicies] = useState<Set<string>>(new Set());
    
    // Mock data for the hierarchy
    const strategies = [
      {
        id: 'str-1',
        name: 'E-commerce Fraud Prevention',
        description: 'Comprehensive fraud detection for online transactions',
        status: 'Active',
        performance: { fraudCatch: 94.2, falsePositive: 2.1, volume: 125000 },
        policies: [
          {
            id: 'pol-1-1',
            name: 'High Amount Blocking',
            description: 'Block transactions above risk thresholds',
            status: 'Active',
            ruleCount: 8,
            performance: { triggered: 450, blocked: 420, falsePositive: 30 },
            rules: [
              { id: 'rule-1-1-1', name: 'Amount > $5000 Block', status: 'Active', triggered: 120, blocked: 115 },
              { id: 'rule-1-1-2', name: 'Velocity Amount Check', status: 'Active', triggered: 85, blocked: 82 },
              { id: 'rule-1-1-3', name: 'Cross-border High Amount', status: 'Active', triggered: 67, blocked: 64 },
              { id: 'rule-1-1-4', name: 'Weekend High Amount', status: 'Active', triggered: 43, blocked: 41 }
            ]
          },
          {
            id: 'pol-1-2',
            name: 'Velocity Monitoring',
            description: 'Monitor transaction frequency patterns',
            status: 'Active',
            ruleCount: 12,
            performance: { triggered: 780, blocked: 650, falsePositive: 130 },
            rules: [
              { id: 'rule-1-2-1', name: 'Card Velocity 1H', status: 'Active', triggered: 156, blocked: 142 },
              { id: 'rule-1-2-2', name: 'Card Velocity 24H', status: 'Active', triggered: 134, blocked: 125 },
              { id: 'rule-1-2-3', name: 'IP Velocity Check', status: 'Active', triggered: 98, blocked: 89 },
              { id: 'rule-1-2-4', name: 'Merchant Velocity', status: 'Active', triggered: 87, blocked: 78 }
            ]
          }
        ]
      },
      {
        id: 'str-2',
        name: 'Account Takeover Protection',
        description: 'Prevent unauthorized account access attempts',
        status: 'Active',
        performance: { fraudCatch: 91.8, falsePositive: 3.2, volume: 85000 },
        policies: [
          {
            id: 'pol-2-1',
            name: 'Login Behavior Analysis',
            description: 'Analyze login patterns and anomalies',
            status: 'Active',
            ruleCount: 15,
            performance: { triggered: 890, blocked: 812, falsePositive: 78 },
            rules: [
              { id: 'rule-2-1-1', name: 'Unusual Login Time', status: 'Active', triggered: 156, blocked: 142 },
              { id: 'rule-2-1-2', name: 'New Device Login', status: 'Active', triggered: 134, blocked: 125 }
            ]
          }
        ]
      },
      {
        id: 'str-3',
        name: 'Payment Card Fraud Detection',
        description: 'Card-not-present and card-present fraud prevention',
        status: 'Active',
        performance: { fraudCatch: 96.1, falsePositive: 1.8, volume: 200000 },
        policies: [
          {
            id: 'pol-3-1',
            name: 'Card Validation',
            description: 'Comprehensive card verification checks',
            status: 'Active',
            ruleCount: 18,
            performance: { triggered: 1200, blocked: 1156, falsePositive: 44 },
            rules: [
              { id: 'rule-3-1-1', name: 'CVV Validation', status: 'Active', triggered: 234, blocked: 230 },
              { id: 'rule-3-1-2', name: 'AVS Mismatch', status: 'Active', triggered: 187, blocked: 182 }
            ]
          }
        ]
      }
    ];

    const toggleStrategy = (strategyId: string) => {
      const newExpanded = new Set(expandedStrategies);
      if (newExpanded.has(strategyId)) {
        newExpanded.delete(strategyId);
      } else {
        newExpanded.add(strategyId);
      }
      setExpandedStrategies(newExpanded);
    };

    const togglePolicy = (policyId: string) => {
      const newExpanded = new Set(expandedPolicies);
      if (newExpanded.has(policyId)) {
        newExpanded.delete(policyId);
      } else {
        newExpanded.add(policyId);
      }
      setExpandedPolicies(newExpanded);
    };

    const getPerformanceColor = (value: number, type: 'fraudCatch' | 'falsePositive') => {
      if (type === 'fraudCatch') {
        return value >= 95 ? 'text-green-600' : value >= 90 ? 'text-yellow-600' : 'text-red-600';
      } else {
        return value <= 2 ? 'text-green-600' : value <= 5 ? 'text-yellow-600' : 'text-red-600';
      }
    };

    return (
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <TreePine className="w-5 h-5 text-blue-600" />
              Risk Management Organization
            </CardTitle>
            <div className="flex items-center gap-2">
              <Button variant="outline" size="sm" onClick={() => setExpandedStrategies(new Set(strategies.map(s => s.id)))}>
                <Expand className="w-4 h-4 mr-1" />
                Expand All
              </Button>
              <Button variant="outline" size="sm" onClick={() => setExpandedStrategies(new Set())}>
                <Minimize2 className="w-4 h-4 mr-1" />
                Collapse All
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {strategies.map((strategy) => (
              <div key={strategy.id} className="border rounded-lg">
                {/* Strategy Level */}
                <div 
                  className="p-4 bg-blue-50 hover:bg-blue-100 cursor-pointer transition-colors"
                  onClick={() => toggleStrategy(strategy.id)}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="flex items-center">
                        {expandedStrategies.has(strategy.id) ? (
                          <ChevronDown className="w-4 h-4 text-blue-600" />
                        ) : (
                          <ArrowRight className="w-4 h-4 text-blue-600" />
                        )}
                        <Shield className="w-5 h-5 text-blue-600 ml-2" />
                      </div>
                      <div>
                        <h3 className="font-semibold text-gray-900">{strategy.name}</h3>
                        <p className="text-sm text-gray-600">{strategy.description}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-6 text-sm">
                      <div className="text-center">
                        <div className={`font-bold ${getPerformanceColor(strategy.performance.fraudCatch, 'fraudCatch')}`}>
                          {strategy.performance.fraudCatch}%
                        </div>
                        <div className="text-xs text-gray-500">Fraud Catch</div>
                      </div>
                      <div className="text-center">
                        <div className={`font-bold ${getPerformanceColor(strategy.performance.falsePositive, 'falsePositive')}`}>
                          {strategy.performance.falsePositive}%
                        </div>
                        <div className="text-xs text-gray-500">False Positive</div>
                      </div>
                      <div className="text-center">
                        <div className="font-bold text-gray-700">{strategy.performance.volume.toLocaleString()}</div>
                        <div className="text-xs text-gray-500">Volume</div>
                      </div>
                      <Badge className={`${strategy.status === 'Active' ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-600'}`}>
                        {strategy.status}
                      </Badge>
                    </div>
                  </div>
                </div>

                {/* Policies Level */}
                {expandedStrategies.has(strategy.id) && (
                  <div className="pl-8 py-2 bg-gray-50">
                    {strategy.policies.map((policy) => (
                      <div key={policy.id} className="mb-4 border rounded-lg bg-white">
                        <div 
                          className="p-3 bg-green-50 hover:bg-green-100 cursor-pointer transition-colors"
                          onClick={() => togglePolicy(policy.id)}
                        >
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-3">
                              <div className="flex items-center">
                                {expandedPolicies.has(policy.id) ? (
                                  <ChevronDown className="w-4 h-4 text-green-600" />
                                ) : (
                                  <ArrowRight className="w-4 h-4 text-green-600" />
                                )}
                                <FileText className="w-4 h-4 text-green-600 ml-2" />
                              </div>
                              <div>
                                <h4 className="font-medium text-gray-900">{policy.name}</h4>
                                <p className="text-xs text-gray-600">{policy.description}</p>
                              </div>
                            </div>
                            <div className="flex items-center gap-4 text-xs">
                              <div className="text-center">
                                <div className="font-bold text-blue-600">{policy.performance.triggered}</div>
                                <div className="text-gray-500">Triggered</div>
                              </div>
                              <div className="text-center">
                                <div className="font-bold text-red-600">{policy.performance.blocked}</div>
                                <div className="text-gray-500">Blocked</div>
                              </div>
                              <div className="text-center">
                                <div className="font-bold text-orange-600">{policy.performance.falsePositive}</div>
                                <div className="text-gray-500">False +</div>
                              </div>
                              <div className="text-center">
                                <div className="font-bold text-gray-700">{policy.ruleCount}</div>
                                <div className="text-gray-500">Rules</div>
                              </div>
                            </div>
                          </div>
                        </div>

                        {/* Rules Level */}
                        {expandedPolicies.has(policy.id) && (
                          <div className="pl-6 py-2 bg-gray-50">
                            <div className="grid grid-cols-1 lg:grid-cols-2 gap-2">
                              {policy.rules.map((rule) => (
                                <div key={rule.id} className="p-3 bg-white rounded border hover:shadow-sm transition-shadow">
                                  <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-2">
                                      <Code className="w-3 h-3 text-purple-600" />
                                      <span className="text-sm font-medium text-gray-900">{rule.name}</span>
                                    </div>
                                    <Badge className={`text-xs ${
                                      rule.status === 'Active' ? 'bg-green-100 text-green-700' : 
                                      rule.status === 'Draft' ? 'bg-gray-100 text-gray-600' : 
                                      'bg-yellow-100 text-yellow-700'
                                    }`}>
                                      {rule.status}
                                    </Badge>
                                  </div>
                                  <div className="flex items-center gap-4 mt-2 text-xs">
                                    <span className="text-blue-600">T: {rule.triggered}</span>
                                    <span className="text-red-600">B: {rule.blocked}</span>
                                    <span className="text-gray-500">
                                      {rule.triggered > 0 ? `${((rule.blocked / rule.triggered) * 100).toFixed(1)}%` : 'N/A'}
                                    </span>
                                  </div>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    );
  };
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
  const [selectedRiskPolicy, setSelectedRiskPolicy] = useState<string | null>(null);
  const [showRiskPolicyDetails, setShowRiskPolicyDetails] = useState(false);
  const [expandAllRiskPolicies, setExpandAllRiskPolicies] = useState(false);
  const [focusMode, setFocusMode] = useState(false);
  const [aiAssistantExpanded, setAiAssistantExpanded] = useState(false);
  const [isCreateRiskPolicyOpen, setIsCreateRiskPolicyOpen] = useState(false);
  const [newRiskPolicy, setNewRiskPolicy] = useState({
    name: '',
    description: '',
    priority: 'Medium' as 'High' | 'Medium' | 'Low'
  });
  const [isHierarchyGuideOpen, setIsHierarchyGuideOpen] = useState(false);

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

  // Calculate risk policy performance metrics
  const calculateRiskPolicyPerformance = (riskPolicyName: string) => {
    const riskPolicyRules = rules.filter(rule => rule.riskPolicy === riskPolicyName);
    if (riskPolicyRules.length === 0) return { accuracy: 0, totalTriggered: 0, totalBlocked: 0, falsePositives: 0, score: 0 };

    const totalTriggered = riskPolicyRules.reduce((sum, rule) => sum + rule.performance.triggered, 0);
    const totalBlocked = riskPolicyRules.reduce((sum, rule) => sum + rule.performance.blocked, 0);
    const falsePositives = riskPolicyRules.reduce((sum, rule) => sum + rule.performance.falsePositive, 0);
    const accuracy = totalTriggered > 0 ? ((totalTriggered - falsePositives) / totalTriggered * 100) : 0;
    
    // Calculate overall performance score (0-100)
    const blockingEffectiveness = totalTriggered > 0 ? (totalBlocked / totalTriggered * 100) : 0;
    const falsePositiveRate = totalTriggered > 0 ? (falsePositives / totalTriggered * 100) : 0;
    const score = Math.max(0, Math.min(100, accuracy * 0.6 + blockingEffectiveness * 0.3 - falsePositiveRate * 0.1));

    return { accuracy, totalTriggered, totalBlocked, falsePositives, score };
  };

  // Get performance indicator color and icon
  const getPerformanceIndicator = (score: number) => {
    if (score >= 80) return { color: 'text-green-500', bg: 'bg-green-100', icon: '🟢', label: 'Excellent' };
    if (score >= 60) return { color: 'text-yellow-500', bg: 'bg-yellow-100', icon: '🟡', label: 'Good' };
    if (score >= 40) return { color: 'text-orange-500', bg: 'bg-orange-100', icon: '🟠', label: 'Fair' };
    return { color: 'text-red-500', bg: 'bg-red-100', icon: '🔴', label: 'Needs Attention' };
  };

  // Handle creating new risk policy
  const handleCreateRiskPolicy = () => {
    if (!newRiskPolicy.name || !newRiskPolicy.description) {
      return; // Could add validation feedback here
    }
    
    // Create new risk policy in draft mode (this would normally save to backend)
    const newId = `rp${Date.now()}`;
    const currentUser = 'Current User'; // This would come from auth context
    
    console.log('Creating new risk policy:', {
      id: newId,
      name: newRiskPolicy.name,
      description: newRiskPolicy.description,
      priority: newRiskPolicy.priority,
      status: 'Draft',
      approvalStatus: 'draft',
      author: currentUser,
      reviewer: null,
      deployer: null,
      rules: 0,
      version: '1.0-draft',
      lastUpdated: 'Just now'
    });
    
    // Reset form and close dialog
    setNewRiskPolicy({ name: '', description: '', priority: 'Medium' });
    setIsCreateRiskPolicyOpen(false);
    
    // In a real app, you would refresh the risk policies list here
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

  const riskPolicies = [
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
      approvalStatus: 'approved',
      reviewer: 'Mike Chen',
      deployer: 'System Admin',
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
      rules: 9,
      status: 'Active',
      lastUpdated: '3 hours ago',
      priority: 'Medium',
      version: '2.0',
      author: 'Lisa Rodriguez',
      approvalStatus: 'approved',
      reviewer: 'Sarah Johnson',
      deployer: 'System Admin',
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
      rules: 7,
      status: 'Testing',
      lastUpdated: '1 day ago',
      priority: 'High',
      version: '1.0-beta',
      author: 'David Kim',
      approvalStatus: 'under_review',
      reviewer: 'Sarah Johnson',
      deployer: null,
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
    },
    {
      id: 'pb004',
      name: 'Cross-Border Payments',
      description: 'Enhanced controls for international transactions',
      rules: 12,
      status: 'Draft',
      lastUpdated: '30 minutes ago',
      priority: 'High',
      version: '1.0-draft',
      author: 'Alex Thompson',
      approvalStatus: 'draft',
      reviewer: null,
      deployer: null,
      versions: [
        {
          version: '1.0-draft',
          status: 'Draft',
          createdAt: '2024-01-15T14:30:00Z',
          author: 'Alex Thompson',
          changes: 'Initial draft with currency conversion monitoring and sanctions screening',
          changeType: 'major',
          approvedBy: null
        }
      ]
    },
    {
      id: 'pb005',
      name: 'Mobile Payment Security',
      description: 'Specialized rules for mobile app transactions',
      rules: 6,
      status: 'Draft',
      lastUpdated: '2 hours ago',
      priority: 'Medium',
      version: '2.1-draft',
      author: 'Emma Wilson',
      approvalStatus: 'pending_review',
      reviewer: 'Mike Chen',
      deployer: null,
      versions: [
        {
          version: '2.1-draft',
          status: 'Pending Review',
          createdAt: '2024-01-15T12:00:00Z',
          author: 'Emma Wilson',
          changes: 'Updated device binding requirements and biometric authentication rules',
          changeType: 'minor',
          approvedBy: null
        }
      ]
    }
  ];

  const rules = [
    // High-Value Transactions (8 rules)
    { id: 'rule001', name: 'High Amount Block', description: 'Block transactions over $2500 from new accounts', riskPolicy: 'High-Value Transactions', status: 'Active', action: 'Block', priority: 1, conditions: 'amount > $2500 AND account_age < 30 days', performance: { triggered: 1240, blocked: 1205, falsePositive: 35 }, version: '1.3', author: 'Sarah Johnson' },
    { id: 'rule002', name: 'Luxury Merchant Review', description: 'Review high-value purchases at luxury retailers', riskPolicy: 'High-Value Transactions', status: 'Active', action: 'Review', priority: 2, conditions: 'amount > $1000 AND merchant_category = "luxury"', performance: { triggered: 890, blocked: 320, falsePositive: 45 }, version: '1.1', author: 'Mike Chen' },
    { id: 'rule003', name: 'International High Value', description: 'Flag high-value international transactions', riskPolicy: 'High-Value Transactions', status: 'Active', action: 'Review', priority: 2, conditions: 'amount > $1500 AND ip_country != billing_country', performance: { triggered: 670, blocked: 201, falsePositive: 67 }, version: '2.0', author: 'Lisa Rodriguez' },
    { id: 'rule004', name: 'Weekend High Amount', description: 'Extra scrutiny for weekend high-value transactions', riskPolicy: 'High-Value Transactions', status: 'Active', action: 'Review', priority: 3, conditions: 'amount > $2000 AND day_of_week IN ["saturday", "sunday"]', performance: { triggered: 520, blocked: 156, falsePositive: 31 }, version: '1.0', author: 'David Kim' },
    { id: 'rule005', name: 'Multiple High Value', description: 'Block customers with multiple high-value attempts', riskPolicy: 'High-Value Transactions', status: 'Active', action: 'Block', priority: 1, conditions: 'amount > $1000 AND high_value_attempts_24h >= 3', performance: { triggered: 340, blocked: 330, falsePositive: 10 }, version: '1.2', author: 'Sarah Johnson' },
    { id: 'rule006', name: 'New Card High Value', description: 'Review first transaction on new payment methods over $500', riskPolicy: 'High-Value Transactions', status: 'Active', action: 'Review', priority: 2, conditions: 'amount > $500 AND card_first_use = true', performance: { triggered: 780, blocked: 234, falsePositive: 78 }, version: '1.0', author: 'Alex Turner' },
    { id: 'rule007', name: 'Off-Hours High Value', description: 'Flag high-value transactions outside business hours', riskPolicy: 'High-Value Transactions', status: 'Active', action: 'Review', priority: 3, conditions: 'amount > $1500 AND (hour < 6 OR hour > 22)', performance: { triggered: 290, blocked: 87, falsePositive: 29 }, version: '1.1', author: 'Mike Chen' },
    { id: 'rule008', name: 'Cash Advance Block', description: 'Block high-value cash advances from new accounts', riskPolicy: 'High-Value Transactions', status: 'Active', action: 'Block', priority: 1, conditions: 'transaction_type = "cash_advance" AND amount > $1000 AND account_age < 60 days', performance: { triggered: 180, blocked: 175, falsePositive: 5 }, version: '1.0', author: 'Lisa Rodriguez' },

    // New Customer Protection (9 rules)
    { id: 'rule009', name: 'Device Mismatch Review', description: 'Review when device fingerprint differs significantly', playbook: 'New Customer Protection', status: 'Active', action: 'Review', priority: 2, conditions: 'device_score < 75 AND previous_devices > 0', performance: { triggered: 890, blocked: 425, falsePositive: 68 }, version: '2.1', author: 'Lisa Rodriguez' },
    { id: 'rule010', name: 'New Account Limit', description: 'Limit transaction amounts for accounts under 7 days', playbook: 'New Customer Protection', status: 'Active', action: 'Block', priority: 1, conditions: 'account_age < 7 days AND amount > $300', performance: { triggered: 1200, blocked: 1140, falsePositive: 60 }, version: '1.0', author: 'Sarah Johnson' },
    { id: 'rule011', name: 'Email Domain Check', description: 'Review transactions from suspicious email domains', playbook: 'New Customer Protection', status: 'Active', action: 'Review', priority: 2, conditions: 'email_domain IN ["temp-mail.org", "10minutemail.com"] OR email_age < 1 day', performance: { triggered: 450, blocked: 315, falsePositive: 45 }, version: '1.3', author: 'David Kim' },
    { id: 'rule012', name: 'Address Verification', description: 'Block new customers with unverified billing addresses', playbook: 'New Customer Protection', status: 'Active', action: 'Block', priority: 1, conditions: 'account_age < 14 days AND address_verified = false AND amount > $100', performance: { triggered: 780, blocked: 720, falsePositive: 60 }, version: '1.1', author: 'Mike Chen' },
    { id: 'rule013', name: 'Phone Verification', description: 'Review new accounts without phone verification', playbook: 'New Customer Protection', status: 'Active', action: 'Review', priority: 2, conditions: 'account_age < 30 days AND phone_verified = false', performance: { triggered: 920, blocked: 276, falsePositive: 92 }, version: '1.0', author: 'Lisa Rodriguez' },
    { id: 'rule014', name: 'IP Reputation Check', description: 'Block transactions from known bad IP ranges', playbook: 'New Customer Protection', status: 'Active', action: 'Block', priority: 1, conditions: 'ip_reputation_score < 30 AND account_age < 90 days', performance: { triggered: 340, blocked: 325, falsePositive: 15 }, version: '2.0', author: 'Alex Turner' },
    { id: 'rule015', name: 'Identity Verification', description: 'Require additional verification for new high-risk profiles', playbook: 'New Customer Protection', status: 'Active', action: 'Review', priority: 1, conditions: 'account_age < 21 days AND customer_risk_score > 75', performance: { triggered: 560, blocked: 420, falsePositive: 56 }, version: '1.2', author: 'Sarah Johnson' },
    { id: 'rule016', name: 'Social Security Check', description: 'Verify SSN for new accounts with suspicious patterns', playbook: 'New Customer Protection', status: 'Active', action: 'Review', priority: 2, conditions: 'account_age < 30 days AND ssn_validation_score < 60', performance: { triggered: 420, blocked: 294, falsePositive: 42 }, version: '1.0', author: 'David Kim' },
    { id: 'rule017', name: 'Rapid Registration Block', description: 'Block rapid account creation from same device/IP', playbook: 'New Customer Protection', status: 'Active', action: 'Block', priority: 1, conditions: 'accounts_created_24h > 3 AND (same_device = true OR same_ip = true)', performance: { triggered: 180, blocked: 172, falsePositive: 8 }, version: '1.1', author: 'Mike Chen' },

    // Velocity Monitoring (7 rules)
    { id: 'rule018', name: 'Velocity Check', description: 'Block multiple high-value transactions in short time', playbook: 'Velocity Monitoring', status: 'Testing', action: 'Block', priority: 1, conditions: 'txn_count_1h > 5 AND amount_sum_1h > $5000', performance: { triggered: 450, blocked: 435, falsePositive: 15 }, version: '1.0-beta.2', author: 'David Kim' },
    { id: 'rule019', name: 'Card Testing Prevention', description: 'Block rapid small transactions (card testing)', playbook: 'Velocity Monitoring', status: 'Active', action: 'Block', priority: 1, conditions: 'txn_count_10min > 10 AND amount < $5', performance: { triggered: 890, blocked: 867, falsePositive: 23 }, version: '2.1', author: 'Alex Turner' },
    { id: 'rule020', name: 'Daily Limit Exceeded', description: 'Review when daily transaction limits are exceeded', playbook: 'Velocity Monitoring', status: 'Active', action: 'Review', priority: 2, conditions: 'txn_count_24h > 20 OR amount_sum_24h > $10000', performance: { triggered: 320, blocked: 96, falsePositive: 32 }, version: '1.3', author: 'Sarah Johnson' },
    { id: 'rule021', name: 'Geographic Velocity', description: 'Flag transactions from multiple countries in short time', playbook: 'Velocity Monitoring', status: 'Active', action: 'Block', priority: 1, conditions: 'unique_countries_2h > 2 AND physical_card = true', performance: { triggered: 240, blocked: 228, falsePositive: 12 }, version: '1.0', author: 'Lisa Rodriguez' },
    { id: 'rule022', name: 'Merchant Category Velocity', description: 'Review rapid transactions across different merchant types', playbook: 'Velocity Monitoring', status: 'Active', action: 'Review', priority: 2, conditions: 'unique_merchant_categories_1h > 5', performance: { triggered: 380, blocked: 114, falsePositive: 38 }, version: '1.1', author: 'Mike Chen' },
    { id: 'rule023', name: 'Failed Attempt Velocity', description: 'Block after multiple failed transaction attempts', playbook: 'Velocity Monitoring', status: 'Active', action: 'Block', priority: 1, conditions: 'failed_attempts_5min > 3', performance: { triggered: 670, blocked: 650, falsePositive: 20 }, version: '1.2', author: 'David Kim' },
    { id: 'rule024', name: 'Weekend Velocity', description: 'Enhanced monitoring for weekend transaction spikes', playbook: 'Velocity Monitoring', status: 'Active', action: 'Review', priority: 3, conditions: 'day_of_week IN ["saturday", "sunday"] AND txn_count_2h > 8', performance: { triggered: 190, blocked: 57, falsePositive: 19 }, version: '1.0', author: 'Alex Turner' }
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
        <div className="flex items-center gap-2">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Manage Strategy</h1>
            <p className="text-gray-600 mt-1">Configure and manage your fraud detection strategy</p>
          </div>
          <ContextualHelpTooltip context="strategy-version" trigger="hover" />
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

      {/* Organizational Hierarchy Guide - Collapsible */}
      <Card className="border-blue-200 bg-gradient-to-r from-blue-50 to-indigo-50">
        <Collapsible open={isHierarchyGuideOpen} onOpenChange={setIsHierarchyGuideOpen}>
          <CollapsibleTrigger asChild>
            <CardHeader className="cursor-pointer hover:bg-blue-100/50 transition-colors">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Layers className="w-5 h-5 text-blue-600" />
                  <CardTitle className="text-lg text-blue-900">How Strategy Management Works</CardTitle>
                  <Badge variant="outline" className="bg-blue-100 text-blue-700 text-xs">Quick Guide</Badge>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-sm text-blue-600">
                    {isHierarchyGuideOpen ? 'Hide Guide' : 'Show Guide'}
                  </span>
                  {isHierarchyGuideOpen ? 
                    <ChevronUp className="w-4 h-4 text-blue-600" /> : 
                    <ChevronDown className="w-4 h-4 text-blue-600" />
                  }
                </div>
              </div>
            </CardHeader>
          </CollapsibleTrigger>
          <CollapsibleContent>
            <CardContent className="space-y-4">
              {/* Visual Hierarchy */}
              <div className="flex justify-center">
                <img 
                  src={hierarchyImage} 
                  alt="Organizational Hierarchy: Organization → Strategies → Playbooks → Rules" 
                  className="max-w-full h-auto rounded-lg shadow-sm"
                />
              </div>
              
              {/* Detailed Hierarchy Examples */}
              <div className="space-y-4 mt-4">
                {/* Organization Level */}
                <div className="bg-white rounded-lg border border-blue-200 p-4">
                  <div className="flex items-center gap-3 mb-3">
                    <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                      <TreePine className="w-5 h-5 text-blue-600" />
                    </div>
                    <div>
                      <h4 className="font-semibold text-blue-900">1 Organization</h4>
                      <p className="text-xs text-blue-700">Your company managing fraud prevention</p>
                    </div>
                  </div>
                  <div className="bg-blue-50 rounded p-2">
                    <span className="text-sm font-medium text-blue-800">Example: FinTech Corp</span>
                  </div>
                </div>

                {/* Strategies Level */}
                <div className="bg-white rounded-lg border border-green-200 p-4">
                  <div className="flex items-center gap-3 mb-3">
                    <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
                      <Target className="w-5 h-5 text-green-600" />
                    </div>
                    <div>
                      <h4 className="font-semibold text-green-900">3 Strategies</h4>
                      <p className="text-xs text-green-700">Different business line approaches</p>
                    </div>
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    <div className="bg-green-50 rounded p-2 text-center">
                      <span className="text-xs font-medium text-green-800">E-commerce Strategy</span>
                    </div>
                    <div className="bg-green-50 rounded p-2 text-center">
                      <span className="text-xs font-medium text-green-800">Banking Strategy</span>
                    </div>
                    <div className="bg-green-50 rounded p-2 text-center">
                      <span className="text-xs font-medium text-green-800">Mobile Strategy</span>
                    </div>
                  </div>
                </div>

                {/* Risk Policies Level */}
                <div className="bg-white rounded-lg border border-purple-200 p-4">
                  <div className="flex items-center gap-3 mb-3">
                    <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center">
                      <FileText className="w-5 h-5 text-purple-600" />
                    </div>
                    <div>
                      <h4 className="font-semibold text-purple-900">9 Risk Policies (3 per Strategy)</h4>
                      <p className="text-xs text-purple-700">Specific scenario handling</p>
                    </div>
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    <div className="bg-purple-50 rounded p-2">
                      <span className="text-xs font-medium text-purple-800">High-Value Transactions</span>
                    </div>
                    <div className="bg-purple-50 rounded p-2">
                      <span className="text-xs font-medium text-purple-800">New User Onboarding</span>
                    </div>
                    <div className="bg-purple-50 rounded p-2">
                      <span className="text-xs font-medium text-purple-800">Velocity Checks</span>
                    </div>
                  </div>
                </div>

                {/* Rules Level */}
                <div className="bg-white rounded-lg border border-orange-200 p-4">
                  <div className="flex items-center gap-3 mb-3">
                    <div className="w-10 h-10 bg-orange-100 rounded-lg flex items-center justify-center">
                      <Shield className="w-5 h-5 text-orange-600" />
                    </div>
                    <div>
                      <h4 className="font-semibold text-orange-900">36+ Rules (4+ per Risk Policy)</h4>
                      <p className="text-xs text-orange-700">Individual conditions and actions</p>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div className="bg-orange-50 rounded p-2">
                      <span className="text-xs font-medium text-orange-800">Amount &gt; $500 = Review</span>
                    </div>
                    <div className="bg-orange-50 rounded p-2">
                      <span className="text-xs font-medium text-orange-800">Device Score &lt; 30 = Block</span>
                    </div>
                    <div className="bg-orange-50 rounded p-2">
                      <span className="text-xs font-medium text-orange-800">New IP + High Amount = Flag</span>
                    </div>
                    <div className="bg-orange-50 rounded p-2">
                      <span className="text-xs font-medium text-orange-800">3+ Failed Login = Lock</span>
                    </div>
                  </div>
                </div>
              </div>
              
              {/* Quick Example */}
              <div className="bg-white rounded-lg border border-blue-200 p-3">
                <h4 className="font-medium text-blue-900 mb-2 flex items-center gap-2">
                  <CheckCircle className="w-4 h-4" />
                  Example Flow
                </h4>
                <div className="text-sm text-blue-800 flex items-center justify-between">
                  <span className="flex items-center gap-1">
                    <span className="px-2 py-1 bg-blue-100 rounded text-xs">FinTech Corp</span>
                    <ArrowRight className="w-3 h-3" />
                  </span>
                  <span className="flex items-center gap-1">
                    <span className="px-2 py-1 bg-green-100 rounded text-xs">E-commerce Strategy</span>
                    <ArrowRight className="w-3 h-3" />
                  </span>
                  <span className="flex items-center gap-1">
                    <span className="px-2 py-1 bg-purple-100 rounded text-xs">High-Value Transactions</span>
                    <ArrowRight className="w-3 h-3" />
                  </span>
                  <span className="px-2 py-1 bg-orange-100 rounded text-xs">Amount &gt; $500 = Review</span>
                </div>
              </div>
            </CardContent>
          </CollapsibleContent>
        </Collapsible>
      </Card>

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
              <div className="text-sm text-gray-600">Risk Policies</div>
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
        <TabsList className="grid w-full grid-cols-6">
          <TabsTrigger value="strategy">Strategy Overview</TabsTrigger>
          <TabsTrigger value="risk-policies">Risk Policies ({riskPolicies.length})</TabsTrigger>
          <TabsTrigger value="rules">Rules ({rules.length})</TabsTrigger>
          <TabsTrigger value="workflow">Workflow Orchestration</TabsTrigger>
          <TabsTrigger value="visualization">Strategy Visualization</TabsTrigger>
          <TabsTrigger value="versions">Version History</TabsTrigger>
        </TabsList>

        <TabsContent value="workflow" className="space-y-6">
          <div className="grid gap-6">
            {/* Transaction Workflow Orchestrator */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Workflow className="w-5 h-5 text-blue-600" />
                  Transaction Workflow Orchestrator
                  <ContextualHelpTooltip context="workflow-orchestration" trigger="hover" size="sm" />
                </CardTitle>
                <CardDescription>
                  Design and manage complex transaction screening workflows with advanced orchestration logic
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-6">
                  {/* AI Workflow Assistant - Compact */}
                  <Card className="bg-gradient-to-r from-blue-50 to-purple-50 border-blue-200">
                    <CardContent className="p-4">
                      <div className="flex items-center gap-3 mb-3">
                        <Brain className="w-5 h-5 text-blue-600" />
                        <div className="flex-1">
                          <Textarea 
                            placeholder="Describe your workflow in plain English (e.g., 'Create a high-risk e-commerce workflow with ThreatMatrix device checks, Jumio identity verification, and velocity rules for transactions over $500')"
                            className="min-h-[60px] border-blue-200 focus:border-blue-400 text-sm"
                          />
                        </div>
                        <div className="flex gap-2">
                          <Button className="bg-blue-600 hover:bg-blue-700">
                            <Brain className="w-4 h-4 mr-2" />
                            Generate
                          </Button>
                          <Button 
                            variant="outline" 
                            size="sm"
                            onClick={() => setAiAssistantExpanded(!aiAssistantExpanded)}
                            className="border-blue-300 text-blue-700 hover:bg-blue-50 px-2"
                          >
                            {aiAssistantExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                          </Button>
                        </div>
                      </div>

                      {aiAssistantExpanded && (
                        <div className="space-y-4 border-t border-blue-200 pt-4">
                          <div className="grid grid-cols-3 gap-3">
                            <div>
                              <Label className="text-xs text-blue-700">Transaction Type</Label>
                              <select className="w-full p-2 border border-blue-200 rounded-md text-sm">
                                <option>E-commerce</option>
                                <option>Banking Transfer</option>
                                <option>Mobile Payment</option>
                                <option>Crypto Exchange</option>
                                <option>P2P Transfer</option>
                              </select>
                            </div>
                            <div>
                              <Label className="text-xs text-blue-700">Risk Level</Label>
                              <select className="w-full p-2 border border-blue-200 rounded-md text-sm">
                                <option>High Risk</option>
                                <option>Medium Risk</option>
                                <option>Low Risk</option>
                                <option>All Levels</option>
                              </select>
                            </div>
                            <div>
                              <Label className="text-xs text-blue-700">Performance Priority</Label>
                              <select className="w-full p-2 border border-blue-200 rounded-md text-sm">
                                <option>Speed First</option>
                                <option>Accuracy First</option>
                                <option>Balanced</option>
                              </select>
                            </div>
                          </div>

                          <div className="flex gap-3">
                            <Button variant="outline" className="border-blue-300 text-blue-700 hover:bg-blue-50 flex-1">
                              <Eye className="w-4 h-4 mr-2" />
                              Test Strategy
                            </Button>
                            <Button variant="outline" className="border-blue-300 text-blue-700 hover:bg-blue-50 flex-1">
                              <Search className="w-4 h-4 mr-2" />
                              Find Similar
                            </Button>
                          </div>

                          {/* AI Suggestions & Results */}
                          <div className="grid grid-cols-2 gap-4">
                            <div className="bg-white rounded-lg border border-blue-200 p-3">
                              <h4 className="text-sm font-medium text-blue-800 mb-2">AI Suggestions</h4>
                              <div className="space-y-1 text-xs">
                                <div className="flex items-center gap-2 text-blue-700">
                                  <div className="w-1.5 h-1.5 bg-blue-400 rounded-full"></div>
                                  Add device fingerprinting first
                                </div>
                                <div className="flex items-center gap-2 text-blue-700">
                                  <div className="w-1.5 h-1.5 bg-blue-400 rounded-full"></div>
                                  Use parallel execution for identity checks
                                </div>
                                <div className="flex items-center gap-2 text-blue-700">
                                  <div className="w-1.5 h-1.5 bg-blue-400 rounded-full"></div>
                                  Include velocity rules for repeat detection
                                </div>
                              </div>
                            </div>

                            <div className="bg-white rounded-lg border border-green-200 p-3">
                              <h4 className="text-sm font-medium text-green-800 mb-2">Generated Preview</h4>
                              <div className="space-y-1 text-xs">
                                <div className="flex items-center gap-2">
                                  <div className="w-2 h-2 bg-green-500 rounded text-white flex items-center justify-center text-xs font-bold">1</div>
                                  <span className="text-green-700">ThreatMatrix Check</span>
                                </div>
                                <div className="flex items-center gap-2">
                                  <div className="w-2 h-2 bg-blue-500 rounded text-white flex items-center justify-center text-xs font-bold">2</div>
                                  <span className="text-blue-700">Identity + Geo</span>
                                </div>
                                <div className="flex items-center gap-2">
                                  <div className="w-2 h-2 bg-purple-500 rounded text-white flex items-center justify-center text-xs font-bold">3</div>
                                  <span className="text-purple-700">Velocity Rules</span>
                                </div>
                                <div className="flex items-center gap-1 mt-2 p-1 bg-green-50 rounded">
                                  <CheckCircle className="w-3 h-3 text-green-600" />
                                  <span className="text-green-700 font-medium text-xs">Est. 94.2% accuracy</span>
                                </div>
                              </div>
                            </div>
                          </div>

                          {/* Quick Start Templates */}
                          <div className="border-t border-blue-200 pt-3">
                            <h4 className="text-xs font-medium text-blue-800 mb-2">Quick Templates</h4>
                            <div className="grid grid-cols-3 gap-2">
                              <Button variant="outline" size="sm" className="text-xs p-1.5 h-auto border-blue-200 text-blue-700 hover:bg-blue-50">
                                High-Risk E-commerce
                              </Button>
                              <Button variant="outline" size="sm" className="text-xs p-1.5 h-auto border-blue-200 text-blue-700 hover:bg-blue-50">
                                Banking KYC Flow
                              </Button>
                              <Button variant="outline" size="sm" className="text-xs p-1.5 h-auto border-blue-200 text-blue-700 hover:bg-blue-50">
                                Mobile P2P Transfer
                              </Button>
                            </div>
                          </div>
                        </div>
                      )}
                    </CardContent>
                  </Card>

                  {/* Interactive Workflow Canvas */}
                  <WorkflowCanvas />

                  {/* Workflow Properties Panel */}
                  <div className="grid grid-cols-3 gap-6">
                    <Card>
                      <CardHeader>
                        <CardTitle className="text-sm">Workflow Properties</CardTitle>
                      </CardHeader>
                      <CardContent className="space-y-3">
                        <div>
                          <Label className="text-xs">Workflow Name</Label>
                          <Input defaultValue="E-commerce Transaction Flow" className="text-sm" />
                        </div>
                        <div>
                          <Label className="text-xs">Timeout (seconds)</Label>
                          <Input defaultValue="30" className="text-sm" />
                        </div>
                        <div>
                          <Label className="text-xs">Priority</Label>
                          <Input defaultValue="High" className="text-sm" />
                        </div>
                        <div>
                          <Label className="text-xs">Parallel Processing</Label>
                          <Input defaultValue="Enabled" className="text-sm" />
                        </div>
                      </CardContent>
                    </Card>

                    <Card>
                      <CardHeader>
                        <CardTitle className="text-sm">Third-Party Integrations</CardTitle>
                      </CardHeader>
                      <CardContent className="space-y-3">
                        <div className="space-y-2">
                          <div className="flex items-center justify-between text-xs">
                            <span>Credit Bureau API</span>
                            <Badge variant="outline" className="bg-green-50 text-green-700">Active</Badge>
                          </div>
                          <div className="flex items-center justify-between text-xs">
                            <span>Identity Verification</span>
                            <Badge variant="outline" className="bg-green-50 text-green-700">Active</Badge>
                          </div>
                          <div className="flex items-center justify-between text-xs">
                            <span>Device Fingerprinting</span>
                            <Badge variant="outline" className="bg-yellow-50 text-yellow-700">Testing</Badge>
                          </div>
                          <div className="flex items-center justify-between text-xs">
                            <span>Geolocation Service</span>
                            <Badge variant="outline" className="bg-gray-50 text-gray-700">Disabled</Badge>
                          </div>
                        </div>
                        <Button size="sm" variant="outline" className="w-full text-xs">
                          <Plus className="w-3 h-3 mr-1" />
                          Add Integration
                        </Button>
                      </CardContent>
                    </Card>

                    <Card>
                      <CardHeader>
                        <CardTitle className="text-sm">Execution Statistics</CardTitle>
                      </CardHeader>
                      <CardContent className="space-y-3">
                        <div className="grid grid-cols-2 gap-3 text-center">
                          <div>
                            <div className="text-lg font-bold text-blue-600">2.3s</div>
                            <div className="text-xs text-gray-600">Avg Duration</div>
                          </div>
                          <div>
                            <div className="text-lg font-bold text-green-600">98.5%</div>
                            <div className="text-xs text-gray-600">Success Rate</div>
                          </div>
                          <div>
                            <div className="text-lg font-bold text-orange-600">1,247</div>
                            <div className="text-xs text-gray-600">Today's Runs</div>
                          </div>
                          <div>
                            <div className="text-lg font-bold text-purple-600">3</div>
                            <div className="text-xs text-gray-600">Error Rate</div>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Workflow Templates */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <FileText className="w-5 h-5 text-green-600" />
                  Workflow Templates
                </CardTitle>
                <CardDescription>
                  Pre-built workflow templates for common transaction screening scenarios
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-3 gap-4">
                  <div className="border rounded-lg p-4 cursor-pointer hover:bg-gray-50 transition-colors">
                    <div className="flex items-center gap-2 mb-2">
                      <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center">
                        <Lock className="w-4 h-4 text-blue-600" />
                      </div>
                      <span className="font-medium">Basic Auth Flow</span>
                    </div>
                    <p className="text-sm text-gray-600 mb-3">Simple authentication and rule execution</p>
                    <div className="flex items-center justify-between">
                      <Badge variant="outline" className="text-xs">4 Steps</Badge>
                      <Button size="sm" variant="outline">Use Template</Button>
                    </div>
                  </div>

                  <div className="border rounded-lg p-4 cursor-pointer hover:bg-gray-50 transition-colors">
                    <div className="flex items-center gap-2 mb-2">
                      <div className="w-8 h-8 bg-purple-100 rounded-lg flex items-center justify-center">
                        <Network className="w-4 h-4 text-purple-600" />
                      </div>
                      <span className="font-medium">Enhanced KYC</span>
                    </div>
                    <p className="text-sm text-gray-600 mb-3">Multi-step identity verification with external APIs</p>
                    <div className="flex items-center justify-between">
                      <Badge variant="outline" className="text-xs">8 Steps</Badge>
                      <Button size="sm" variant="outline">Use Template</Button>
                    </div>
                  </div>

                  <div className="border rounded-lg p-4 cursor-pointer hover:bg-gray-50 transition-colors">
                    <div className="flex items-center gap-2 mb-2">
                      <div className="w-8 h-8 bg-orange-100 rounded-lg flex items-center justify-center">
                        <Brain className="w-4 h-4 text-orange-600" />
                      </div>
                      <span className="font-medium">ML-Enhanced</span>
                    </div>
                    <p className="text-sm text-gray-600 mb-3">Advanced workflow with machine learning integration</p>
                    <div className="flex items-center justify-between">
                      <Badge variant="outline" className="text-xs">12 Steps</Badge>
                      <Button size="sm" variant="outline">Use Template</Button>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Advanced Orchestration Configuration */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Settings className="w-5 h-5 text-purple-600" />
                  Advanced Orchestration Configuration
                  <ContextualHelpTooltip context="orchestration-config" trigger="hover" size="sm" />
                </CardTitle>
                <CardDescription>
                  Configure parallel processing, loops, delays, and conditional logic for complex workflows
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 gap-6">
                  {/* Parallel Processing Configuration */}
                  <div className="space-y-4">
                    <h4 className="font-semibold text-gray-800">Parallel Processing</h4>
                    <div className="space-y-3">
                      <div className="border rounded-lg p-4 bg-blue-50">
                        <div className="flex items-center justify-between mb-2">
                          <span className="font-medium">Authentication + Identity Check</span>
                          <Badge variant="outline" className="bg-blue-100 text-blue-700">Parallel</Badge>
                        </div>
                        <div className="text-sm text-gray-600 mb-3">Run authentication and identity verification simultaneously</div>
                        <div className="grid grid-cols-2 gap-2 text-xs">
                          <div>
                            <Label>Max Wait Time</Label>
                            <Input defaultValue="10s" className="text-xs" />
                          </div>
                          <div>
                            <Label>Failure Policy</Label>
                            <Input defaultValue="Wait All" className="text-xs" />
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Loop and Conditional Logic */}
                  <div className="space-y-4">
                    <h4 className="font-semibold text-gray-800">Loop & Conditional Logic</h4>
                    <div className="space-y-3">
                      <div className="border rounded-lg p-4 bg-orange-50">
                        <div className="flex items-center justify-between mb-2">
                          <span className="font-medium">Rule Execution Loop</span>
                          <Badge variant="outline" className="bg-orange-100 text-orange-700">Loop</Badge>
                        </div>
                        <div className="text-sm text-gray-600 mb-3">Execute all active risk policy rules in sequence</div>
                        <div className="grid grid-cols-2 gap-2 text-xs">
                          <div>
                            <Label>Break Condition</Label>
                            <Input defaultValue="BLOCK action" className="text-xs" />
                          </div>
                          <div>
                            <Label>Max Iterations</Label>
                            <Input defaultValue="50" className="text-xs" />
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Third-Party Service Configuration */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Network className="w-5 h-5 text-indigo-600" />
                  Third-Party Service Integration
                  <ContextualHelpTooltip context="third-party-services" trigger="hover" size="sm" />
                </CardTitle>
                <CardDescription>
                  Configure external API integrations for identity verification, credit checks, and fraud detection
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-6">
                  {/* Service Categories */}
                  <div className="grid grid-cols-3 gap-6">
                    <div className="space-y-3">
                      <h4 className="font-semibold text-gray-800 flex items-center gap-2">
                        <Users className="w-4 h-4 text-blue-600" />
                        Identity & Authentication
                      </h4>
                      <div className="space-y-2">
                        <div className="border rounded p-3 bg-blue-50">
                          <div className="flex items-center justify-between mb-2">
                            <span className="font-medium text-sm">Jumio KYC</span>
                            <Badge variant="outline" className="bg-green-50 text-green-700 text-xs">Active</Badge>
                          </div>
                          <div className="text-xs text-gray-600 mb-2">Document verification and liveness check</div>
                          <div className="grid grid-cols-2 gap-1 text-xs">
                            <div>Timeout: 15s</div>
                            <div>Retry: 2x</div>
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="space-y-3">
                      <h4 className="font-semibold text-gray-800 flex items-center gap-2">
                        <BarChart3 className="w-4 h-4 text-orange-600" />
                        Credit & Financial Data
                      </h4>
                      <div className="space-y-2">
                        <div className="border rounded p-3 bg-orange-50">
                          <div className="flex items-center justify-between mb-2">
                            <span className="font-medium text-sm">Experian Credit</span>
                            <Badge variant="outline" className="bg-green-50 text-green-700 text-xs">Active</Badge>
                          </div>
                          <div className="text-xs text-gray-600 mb-2">Credit score and history verification</div>
                          <div className="grid grid-cols-2 gap-1 text-xs">
                            <div>Timeout: 10s</div>
                            <div>Cache: 24h</div>
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="space-y-3">
                      <h4 className="font-semibold text-gray-800 flex items-center gap-2">
                        <Shield className="w-4 h-4 text-red-600" />
                        Fraud & Risk Detection
                      </h4>
                      <div className="space-y-2">
                        <div className="border rounded p-3 bg-red-50">
                          <div className="flex items-center justify-between mb-2">
                            <span className="font-medium text-sm">ThreatMetrix</span>
                            <Badge variant="outline" className="bg-green-50 text-green-700 text-xs">Active</Badge>
                          </div>
                          <div className="text-xs text-gray-600 mb-2">Device fingerprinting and behavioral analysis</div>
                          <div className="grid grid-cols-2 gap-1 text-xs">
                            <div>Timeout: 3s</div>
                            <div>Priority: High</div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Service Configuration Actions */}
                  <div className="flex items-center justify-between pt-4 border-t">
                    <div className="flex gap-2">
                      <Button className="bg-indigo-600 hover:bg-indigo-700">
                        <Plus className="w-4 h-4 mr-2" />
                        Add Service
                      </Button>
                      <Button variant="outline">
                        <Settings className="w-4 h-4 mr-2" />
                        Configure Endpoints
                      </Button>
                    </div>
                    <div className="flex gap-2">
                      <Button variant="outline" size="sm">
                        <Eye className="w-4 h-4 mr-1" />
                        Test All
                      </Button>
                      <Button variant="outline" size="sm">
                        <Download className="w-4 h-4 mr-1" />
                        Export Config
                      </Button>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="strategy" className="space-y-6">
          <div className="space-y-6">
            {/* Strategy Management Header */}
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-2xl font-bold text-gray-900">Strategy Management</h2>
                <p className="text-gray-600 mt-1">Manage, test, and compare your fraud detection strategies</p>
              </div>
              <Dialog>
                <DialogTrigger asChild>
                  <Button className="bg-blue-600 hover:bg-blue-700">
                    <Plus className="w-4 h-4 mr-2" />
                    Create New Strategy
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-2xl">
                  <DialogHeader>
                    <DialogTitle>Create New Fraud Detection Strategy</DialogTitle>
                    <DialogDescription>
                      Build a new strategy from scratch or use AI assistance to generate one based on your requirements
                    </DialogDescription>
                  </DialogHeader>
                  <div className="space-y-6 py-4">
                    {/* Strategy Creation Form */}
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="new-strategy-name">Strategy Name</Label>
                        <Input id="new-strategy-name" placeholder="E.g. E-commerce High-Risk Detection" className="mt-1" />
                      </div>
                      <div>
                        <Label htmlFor="strategy-type">Strategy Type</Label>
                        <select id="strategy-type" className="w-full p-2 border rounded-md mt-1">
                          <option>E-commerce Fraud Prevention</option>
                          <option>Account Takeover Protection</option>
                          <option>Payment Card Fraud Detection</option>
                          <option>Mobile Payment Security</option>
                          <option>Banking Transfer Protection</option>
                          <option>Custom Strategy</option>
                        </select>
                      </div>
                    </div>
                    
                    <div>
                      <Label htmlFor="strategy-description">Description</Label>
                      <Textarea 
                        id="strategy-description" 
                        placeholder="Describe what this strategy should detect and its primary focus areas..."
                        className="mt-1 min-h-[80px]"
                      />
                    </div>

                    {/* AI Strategy Generation */}
                    <Card className="bg-gradient-to-r from-blue-50 to-purple-50 border-blue-200">
                      <CardHeader className="pb-3">
                        <CardTitle className="text-lg flex items-center gap-2">
                          <Brain className="w-5 h-5 text-blue-600" />
                          AI Strategy Assistant
                        </CardTitle>
                      </CardHeader>
                      <CardContent>
                        <div className="space-y-4">
                          <Textarea 
                            placeholder="Describe your fraud detection needs in plain English (e.g., 'I need a strategy for high-volume e-commerce transactions that focuses on account takeover attempts and stolen credit cards, with low false positives for legitimate customers')"
                            className="min-h-[80px] border-blue-200 focus:border-blue-400"
                          />
                          <div className="grid grid-cols-3 gap-3">
                            <div>
                              <Label className="text-xs text-blue-700">Risk Tolerance</Label>
                              <select className="w-full p-2 border border-blue-200 rounded-md text-sm">
                                <option>Conservative (Low FP)</option>
                                <option>Balanced</option>
                                <option>Aggressive (High Detection)</option>
                              </select>
                            </div>
                            <div>
                              <Label className="text-xs text-blue-700">Transaction Volume</Label>
                              <select className="w-full p-2 border border-blue-200 rounded-md text-sm">
                                <option>High Volume (100K+/day)</option>
                                <option>Medium Volume (10K-100K/day)</option>
                                <option>Low Volume (under 10K/day)</option>
                              </select>
                            </div>
                            <div>
                              <Label className="text-xs text-blue-700">Industry Focus</Label>
                              <select className="w-full p-2 border border-blue-200 rounded-md text-sm">
                                <option>E-commerce</option>
                                <option>Banking</option>
                                <option>Fintech</option>
                                <option>Marketplace</option>
                              </select>
                            </div>
                          </div>
                          <Button className="bg-blue-600 hover:bg-blue-700 w-full">
                            <Brain className="w-4 h-4 mr-2" />
                            Generate AI Strategy
                          </Button>
                        </div>
                      </CardContent>
                    </Card>

                    {/* Template Selection */}
                    <div>
                      <Label className="text-sm font-medium">Or Choose from Templates</Label>
                      <div className="grid grid-cols-2 gap-3 mt-2">
                        <Card className="cursor-pointer hover:bg-gray-50 border-2">
                          <CardContent className="p-4">
                            <div className="flex items-center gap-2 mb-2">
                              <Shield className="w-5 h-5 text-blue-600" />
                              <span className="font-medium text-sm">High Security Template</span>
                            </div>
                            <p className="text-xs text-gray-600">Multi-layer detection with strict validation</p>
                          </CardContent>
                        </Card>
                        <Card className="cursor-pointer hover:bg-gray-50 border-2">
                          <CardContent className="p-4">
                            <div className="flex items-center gap-2 mb-2">
                              <TrendingUp className="w-5 h-5 text-green-600" />
                              <span className="font-medium text-sm">Balanced Template</span>
                            </div>
                            <p className="text-xs text-gray-600">Good detection with reasonable false positives</p>
                          </CardContent>
                        </Card>
                      </div>
                    </div>
                  </div>
                  <DialogFooter>
                    <Button variant="outline">Cancel</Button>
                    <Button className="bg-blue-600 hover:bg-blue-700">Create Strategy</Button>
                  </DialogFooter>
                </DialogContent>
              </Dialog>
            </div>

            {/* Strategy List */}
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="flex items-center gap-2">
                    <Shield className="w-5 h-5 text-blue-600" />
                    All Strategies
                  </CardTitle>
                  <div className="flex items-center gap-4">
                    <div className="flex items-center gap-2">
                      <Search className="w-4 h-4 text-gray-400" />
                      <Input placeholder="Search strategies..." className="w-64" />
                    </div>
                    <Button variant="outline" size="sm">
                      <Filter className="w-4 h-4 mr-2" />
                      Filter
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {/* Current Active Strategy */}
                  <Card className="border-2 border-green-200 bg-green-50">
                    <CardContent className="p-4">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
                            <Shield className="w-5 h-5 text-green-600" />
                          </div>
                          <div>
                            <div className="flex items-center gap-2">
                              <h3 className="font-semibold text-gray-900">E-commerce Fraud Prevention</h3>
                              <Badge className="bg-green-100 text-green-800">Active</Badge>
                            </div>
                            <p className="text-sm text-gray-600">Comprehensive fraud detection for online transactions</p>
                            <div className="flex items-center gap-4 mt-1 text-xs">
                              <span className="text-green-600">94.2% Fraud Catch</span>
                              <span className="text-orange-600">2.1% False Positive</span>
                              <span className="text-blue-600">125K Daily Volume</span>
                              <span className="text-gray-600">Created: Jan 15, 2025</span>
                            </div>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <Button size="sm" variant="outline">
                            <Eye className="w-4 h-4 mr-1" />
                            View Details
                          </Button>
                          <Button size="sm" className="bg-blue-600 hover:bg-blue-700">
                            <TestTube className="w-4 h-4 mr-1" />
                            Test Strategy
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>

                  {/* Other Strategies */}
                  <Card className="border-2 border-blue-200 hover:bg-blue-50 transition-colors">
                    <CardContent className="p-4">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                            <Users className="w-5 h-5 text-blue-600" />
                          </div>
                          <div>
                            <div className="flex items-center gap-2">
                              <h3 className="font-semibold text-gray-900">Account Takeover Protection</h3>
                              <Badge className="bg-yellow-100 text-yellow-800">Testing</Badge>
                            </div>
                            <p className="text-sm text-gray-600">Prevent unauthorized account access attempts</p>
                            <div className="flex items-center gap-4 mt-1 text-xs">
                              <span className="text-green-600">91.8% Fraud Catch</span>
                              <span className="text-orange-600">3.2% False Positive</span>
                              <span className="text-blue-600">85K Daily Volume</span>
                              <span className="text-gray-600">Created: Jan 10, 2025</span>
                            </div>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <Button size="sm" variant="outline">
                            <Eye className="w-4 h-4 mr-1" />
                            View Details
                          </Button>
                          <Button size="sm" className="bg-blue-600 hover:bg-blue-700">
                            <TestTube className="w-4 h-4 mr-1" />
                            Test Strategy
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>

                  <Card className="border-2 border-gray-200 hover:bg-gray-50 transition-colors">
                    <CardContent className="p-4">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center">
                            <Lock className="w-5 h-5 text-purple-600" />
                          </div>
                          <div>
                            <div className="flex items-center gap-2">
                              <h3 className="font-semibold text-gray-900">Payment Card Fraud Detection</h3>
                              <Badge className="bg-gray-100 text-gray-800">Draft</Badge>
                            </div>
                            <p className="text-sm text-gray-600">Card-not-present and card-present fraud prevention</p>
                            <div className="flex items-center gap-4 mt-1 text-xs">
                              <span className="text-gray-600">Not tested</span>
                              <span className="text-gray-600">Created: Jan 20, 2025</span>
                            </div>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <Button size="sm" variant="outline">
                            <Edit className="w-4 h-4 mr-1" />
                            Configure
                          </Button>
                          <Button size="sm" className="bg-blue-600 hover:bg-blue-700">
                            <TestTube className="w-4 h-4 mr-1" />
                            Test Strategy
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>

                  <Card className="border-2 border-red-200 hover:bg-red-50 transition-colors">
                    <CardContent className="p-4">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 bg-red-100 rounded-lg flex items-center justify-center">
                            <Brain className="w-5 h-5 text-red-600" />
                          </div>
                          <div>
                            <div className="flex items-center gap-2">
                              <h3 className="font-semibold text-gray-900">ML-Enhanced Detection (Challenger A)</h3>
                              <Badge className="bg-purple-100 text-purple-800">Passive Testing</Badge>
                            </div>
                            <p className="text-sm text-gray-600">Advanced machine learning enhanced fraud detection</p>
                            <div className="flex items-center gap-4 mt-1 text-xs">
                              <span className="text-green-600">96.1% Predicted Catch</span>
                              <span className="text-orange-600">2.8% Predicted FP</span>
                              <span className="text-blue-600">Testing on 25% traffic</span>
                              <span className="text-gray-600">Created: Jan 18, 2025</span>
                            </div>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <Button size="sm" variant="outline">
                            <BarChart3 className="w-4 h-4 mr-1" />
                            View Results
                          </Button>
                          <Button size="sm" className="bg-blue-600 hover:bg-blue-700">
                            <TestTube className="w-4 h-4 mr-1" />
                            Test Strategy
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </div>
              </CardContent>
            </Card>

            {/* Strategy Testing Section */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <TestTube className="w-5 h-5 text-blue-600" />
                  Strategy Testing Controls
                  <ContextualHelpTooltip context="strategy-testing" trigger="hover" size="sm" />
                </CardTitle>
                <CardDescription>
                  Test your selected strategy against historic transactions, run predictive analysis, and compare with other strategies
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-6">
                  {/* Strategy Selection for Testing */}
                  <div className="p-4 bg-blue-50 rounded-lg border border-blue-200">
                    <div className="flex items-center justify-between mb-3">
                      <div>
                        <h4 className="font-semibold text-blue-800">Selected Strategy for Testing</h4>
                        <p className="text-sm text-blue-600">Choose a strategy from the list above to run tests</p>
                      </div>
                      <Badge className="bg-blue-100 text-blue-700">E-commerce Fraud Prevention</Badge>
                    </div>
                    <div className="grid grid-cols-4 gap-3">
                      <Button size="sm" variant="outline" className="border-blue-300 text-blue-700 hover:bg-blue-100">
                        Switch Strategy
                      </Button>
                      <Button size="sm" className="bg-blue-600 hover:bg-blue-700">
                        <Settings className="w-3 h-3 mr-1" />
                        Configure Test
                      </Button>
                      <Button size="sm" variant="outline" className="border-blue-300 text-blue-700 hover:bg-blue-100">
                        <Eye className="w-3 h-3 mr-1" />
                        View Strategy
                      </Button>
                      <Button size="sm" variant="outline" className="border-green-300 text-green-700 hover:bg-green-100">
                        <Copy className="w-3 h-3 mr-1" />
                        Clone Strategy
                      </Button>
                    </div>
                  </div>

                  {/* Testing Mode Selection */}
                  <div className="grid grid-cols-4 gap-4">
                    <Card className="cursor-pointer hover:shadow-md transition-shadow bg-blue-50 border-blue-200">
                      <CardContent className="p-4 text-center">
                        <History className="w-8 h-8 text-blue-600 mx-auto mb-2" />
                        <div className="font-semibold text-sm">Historic Testing</div>
                        <div className="text-xs text-gray-600 mt-1">Run against past transactions</div>
                      </CardContent>
                    </Card>
                    
                    <Card className="cursor-pointer hover:shadow-md transition-shadow bg-green-50 border-green-200">
                      <CardContent className="p-4 text-center">
                        <TrendingUp className="w-8 h-8 text-green-600 mx-auto mb-2" />
                        <div className="font-semibold text-sm">Predictive Analysis</div>
                        <div className="text-xs text-gray-600 mt-1">Forecast future outcomes</div>
                      </CardContent>
                    </Card>
                    
                    <Card className="cursor-pointer hover:shadow-md transition-shadow bg-purple-50 border-purple-200">
                      <CardContent className="p-4 text-center">
                        <Eye className="w-8 h-8 text-purple-600 mx-auto mb-2" />
                        <div className="font-semibold text-sm">Passive Mode</div>
                        <div className="text-xs text-gray-600 mt-1">Test on live traffic</div>
                      </CardContent>
                    </Card>
                    
                    <Card className="cursor-pointer hover:shadow-md transition-shadow bg-orange-50 border-orange-200">
                      <CardContent className="p-4 text-center">
                        <GitCompare className="w-8 h-8 text-orange-600 mx-auto mb-2" />
                        <div className="font-semibold text-sm">Strategy Comparison</div>
                        <div className="text-xs text-gray-600 mt-1">Compare multiple strategies</div>
                      </CardContent>
                    </Card>
                  </div>

                  {/* Historic Testing Results */}
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    <Card>
                      <CardHeader>
                        <CardTitle className="text-lg flex items-center gap-2">
                          <History className="w-5 h-5 text-blue-600" />
                          Historic Transaction Testing
                        </CardTitle>
                        <CardDescription>Last 30 days performance analysis</CardDescription>
                      </CardHeader>
                      <CardContent>
                        <div className="space-y-4">
                          {/* Test Configuration */}
                          <div className="grid grid-cols-2 gap-4">
                            <div>
                              <Label className="text-xs">Time Period</Label>
                              <select className="w-full p-2 border rounded-md text-sm">
                                <option>Last 30 days</option>
                                <option>Last 7 days</option>
                                <option>Last 90 days</option>
                                <option>Custom Range</option>
                              </select>
                            </div>
                            <div>
                              <Label className="text-xs">Transaction Volume</Label>
                              <Input defaultValue="125,000" className="text-sm" readOnly />
                            </div>
                          </div>

                          {/* Results */}
                          <div className="space-y-3">
                            <div className="p-3 bg-red-50 rounded-lg border border-red-200">
                              <div className="flex items-center justify-between mb-2">
                                <span className="text-sm font-medium text-red-800">Fraud Blocked</span>
                                <AlertTriangle className="w-4 h-4 text-red-600" />
                              </div>
                              <div className="grid grid-cols-2 gap-4">
                                <div>
                                  <div className="text-2xl font-bold text-red-700">2,847</div>
                                  <div className="text-xs text-red-600">Transactions</div>
                                </div>
                                <div>
                                  <div className="text-2xl font-bold text-red-700">$456,780</div>
                                  <div className="text-xs text-red-600">Amount Saved</div>
                                </div>
                              </div>
                            </div>

                            <div className="p-3 bg-yellow-50 rounded-lg border border-yellow-200">
                              <div className="flex items-center justify-between mb-2">
                                <span className="text-sm font-medium text-yellow-800">Sent to Review</span>
                                <Eye className="w-4 h-4 text-yellow-600" />
                              </div>
                              <div className="grid grid-cols-2 gap-4">
                                <div>
                                  <div className="text-2xl font-bold text-yellow-700">1,234</div>
                                  <div className="text-xs text-yellow-600">Transactions</div>
                                </div>
                                <div>
                                  <div className="text-2xl font-bold text-yellow-700">$187,560</div>
                                  <div className="text-xs text-yellow-600">Review Amount</div>
                                </div>
                              </div>
                            </div>

                            <div className="p-3 bg-green-50 rounded-lg border border-green-200">
                              <div className="flex items-center justify-between mb-2">
                                <span className="text-sm font-medium text-green-800">Additional Fraud Stopped</span>
                                <CheckCircle className="w-4 h-4 text-green-600" />
                              </div>
                              <div className="grid grid-cols-2 gap-4">
                                <div>
                                  <div className="text-2xl font-bold text-green-700">+487</div>
                                  <div className="text-xs text-green-600">vs Previous Strategy</div>
                                </div>
                                <div>
                                  <div className="text-2xl font-bold text-green-700">+$78,920</div>
                                  <div className="text-xs text-green-600">Additional Savings</div>
                                </div>
                              </div>
                            </div>
                          </div>

                          <Button className="w-full bg-blue-600 hover:bg-blue-700">
                            <Play className="w-4 h-4 mr-2" />
                            Run Historic Test
                          </Button>
                        </div>
                      </CardContent>
                    </Card>

                    {/* Predictive Analysis */}
                    <Card>
                      <CardHeader>
                        <CardTitle className="text-lg flex items-center gap-2">
                          <TrendingUp className="w-5 h-5 text-green-600" />
                          Predictive Analysis
                        </CardTitle>
                        <CardDescription>30-day forecast based on current trends</CardDescription>
                      </CardHeader>
                      <CardContent>
                        <div className="space-y-4">
                          {/* Prediction Configuration */}
                          <div className="grid grid-cols-2 gap-4">
                            <div>
                              <Label className="text-xs">Forecast Period</Label>
                              <select className="w-full p-2 border rounded-md text-sm">
                                <option>Next 30 days</option>
                                <option>Next 7 days</option>
                                <option>Next 90 days</option>
                                <option>Next Quarter</option>
                              </select>
                            </div>
                            <div>
                              <Label className="text-xs">Confidence Level</Label>
                              <Input defaultValue="87%" className="text-sm" readOnly />
                            </div>
                          </div>

                          {/* Predictions */}
                          <div className="space-y-3">
                            <div className="p-3 bg-blue-50 rounded-lg border border-blue-200">
                              <div className="flex items-center justify-between mb-2">
                                <span className="text-sm font-medium text-blue-800">Predicted Volume</span>
                                <BarChart3 className="w-4 h-4 text-blue-600" />
                              </div>
                              <div className="grid grid-cols-2 gap-4">
                                <div>
                                  <div className="text-2xl font-bold text-blue-700">142,500</div>
                                  <div className="text-xs text-blue-600">Transactions (+14%)</div>
                                </div>
                                <div>
                                  <div className="text-2xl font-bold text-blue-700">$28.5M</div>
                                  <div className="text-xs text-blue-600">Transaction Value</div>
                                </div>
                              </div>
                            </div>

                            <div className="p-3 bg-red-50 rounded-lg border border-red-200">
                              <div className="flex items-center justify-between mb-2">
                                <span className="text-sm font-medium text-red-800">Predicted Fraud</span>
                                <AlertTriangle className="w-4 h-4 text-red-600" />
                              </div>
                              <div className="grid grid-cols-2 gap-4">
                                <div>
                                  <div className="text-2xl font-bold text-red-700">3,240</div>
                                  <div className="text-xs text-red-600">Blocked Transactions</div>
                                </div>
                                <div>
                                  <div className="text-2xl font-bold text-red-700">$521,000</div>
                                  <div className="text-xs text-red-600">Prevented Losses</div>
                                </div>
                              </div>
                            </div>

                            <div className="p-3 bg-yellow-50 rounded-lg border border-yellow-200">
                              <div className="flex items-center justify-between mb-2">
                                <span className="text-sm font-medium text-yellow-800">Review Queue</span>
                                <Clock className="w-4 h-4 text-yellow-600" />
                              </div>
                              <div className="grid grid-cols-2 gap-4">
                                <div>
                                  <div className="text-2xl font-bold text-yellow-700">1,405</div>
                                  <div className="text-xs text-yellow-600">Manual Reviews</div>
                                </div>
                                <div>
                                  <div className="text-2xl font-bold text-yellow-700">$213,400</div>
                                  <div className="text-xs text-yellow-600">Review Amount</div>
                                </div>
                              </div>
                            </div>
                          </div>

                          <Button className="w-full bg-green-600 hover:bg-green-700">
                            <TrendingUp className="w-4 h-4 mr-2" />
                            Generate Forecast
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  </div>

                  {/* Multi-Strategy Comparison */}
                  <Card>
                    <CardHeader>
                      <CardTitle className="text-lg flex items-center gap-2">
                        <GitCompare className="w-5 h-5 text-orange-600" />
                        Multi-Strategy Comparison
                      </CardTitle>
                      <CardDescription>Compare active strategy with challenger strategies A, B, and C</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-6">
                        {/* Strategy Selection */}
                        <div className="grid grid-cols-4 gap-4">
                          <div className="space-y-2">
                            <Label className="text-xs font-semibold">Active Strategy</Label>
                            <Card className="p-3 bg-blue-50 border-blue-200">
                              <div className="text-sm font-medium text-blue-800">Current Strategy</div>
                              <div className="text-xs text-blue-600 mt-1">E-commerce Fraud Prevention</div>
                              <Badge className="mt-2 bg-blue-100 text-blue-700">Active</Badge>
                            </Card>
                          </div>
                          
                          <div className="space-y-2">
                            <Label className="text-xs font-semibold">Challenger A</Label>
                            <Card className="p-3 bg-green-50 border-green-200">
                              <div className="text-sm font-medium text-green-800">Enhanced ML</div>
                              <div className="text-xs text-green-600 mt-1">ML-Enhanced Detection</div>
                              <Badge className="mt-2 bg-green-100 text-green-700">Testing</Badge>
                            </Card>
                          </div>
                          
                          <div className="space-y-2">
                            <Label className="text-xs font-semibold">Challenger B</Label>
                            <Card className="p-3 bg-purple-50 border-purple-200">
                              <div className="text-sm font-medium text-purple-800">Conservative</div>
                              <div className="text-xs text-purple-600 mt-1">Lower False Positives</div>
                              <Badge className="mt-2 bg-purple-100 text-purple-700">Testing</Badge>
                            </Card>
                          </div>
                          
                          <div className="space-y-2">
                            <Label className="text-xs font-semibold">Challenger C</Label>
                            <Card className="p-3 bg-red-50 border-red-200">
                              <div className="text-sm font-medium text-red-800">Aggressive</div>
                              <div className="text-xs text-red-600 mt-1">Maximum Protection</div>
                              <Badge className="mt-2 bg-red-100 text-red-700">Testing</Badge>
                            </Card>
                          </div>
                        </div>

                        {/* Comparison Results Table */}
                        <div className="border rounded-lg overflow-hidden">
                          <table className="w-full text-sm">
                            <thead className="bg-gray-50">
                              <tr>
                                <th className="text-left p-4 font-semibold">Metric</th>
                                <th className="text-center p-4 font-semibold text-blue-700">Current</th>
                                <th className="text-center p-4 font-semibold text-green-700">Challenger A</th>
                                <th className="text-center p-4 font-semibold text-purple-700">Challenger B</th>
                                <th className="text-center p-4 font-semibold text-red-700">Challenger C</th>
                              </tr>
                            </thead>
                            <tbody>
                              <tr className="border-t">
                                <td className="p-4 font-medium">Fraud Blocked (Count)</td>
                                <td className="text-center p-4">2,847</td>
                                <td className="text-center p-4 text-green-600 font-semibold">3,156 (+309)</td>
                                <td className="text-center p-4 text-red-600">2,634 (-213)</td>
                                <td className="text-center p-4 text-green-600 font-semibold">3,423 (+576)</td>
                              </tr>
                              <tr className="border-t bg-gray-50">
                                <td className="p-4 font-medium">Fraud Blocked (Amount)</td>
                                <td className="text-center p-4">$456,780</td>
                                <td className="text-center p-4 text-green-600 font-semibold">$512,340 (+$55,560)</td>
                                <td className="text-center p-4 text-red-600">$423,190 (-$33,590)</td>
                                <td className="text-center p-4 text-green-600 font-semibold">$578,920 (+$122,140)</td>
                              </tr>
                              <tr className="border-t">
                                <td className="p-4 font-medium">Review Queue (Count)</td>
                                <td className="text-center p-4">1,234</td>
                                <td className="text-center p-4 text-red-600">1,567 (+333)</td>
                                <td className="text-center p-4 text-green-600 font-semibold">987 (-247)</td>
                                <td className="text-center p-4 text-red-600">1,892 (+658)</td>
                              </tr>
                              <tr className="border-t bg-gray-50">
                                <td className="p-4 font-medium">Review Queue (Amount)</td>
                                <td className="text-center p-4">$187,560</td>
                                <td className="text-center p-4 text-red-600">$234,720 (+$47,160)</td>
                                <td className="text-center p-4 text-green-600 font-semibold">$145,890 (-$41,670)</td>
                                <td className="text-center p-4 text-red-600">$298,440 (+$110,880)</td>
                              </tr>
                              <tr className="border-t">
                                <td className="p-4 font-medium">False Positive Rate</td>
                                <td className="text-center p-4">2.1%</td>
                                <td className="text-center p-4 text-red-600">2.8% (+0.7%)</td>
                                <td className="text-center p-4 text-green-600 font-semibold">1.4% (-0.7%)</td>
                                <td className="text-center p-4 text-red-600">3.5% (+1.4%)</td>
                              </tr>
                              <tr className="border-t bg-gray-50">
                                <td className="p-4 font-medium">Overall Effectiveness</td>
                                <td className="text-center p-4">94.2%</td>
                                <td className="text-center p-4 text-green-600 font-semibold">96.1% (+1.9%)</td>
                                <td className="text-center p-4 text-red-600">92.8% (-1.4%)</td>
                                <td className="text-center p-4 text-green-600 font-semibold">97.3% (+3.1%)</td>
                              </tr>
                            </tbody>
                          </table>
                        </div>

                        {/* Recommendation */}
                        <Card className="bg-green-50 border-green-200">
                          <CardContent className="p-4">
                            <div className="flex items-start gap-3">
                              <CheckCircle className="w-5 h-5 text-green-600 mt-0.5" />
                              <div>
                                <h4 className="font-semibold text-green-800">Recommendation: Challenger A (Enhanced ML)</h4>
                                <p className="text-sm text-green-700 mt-1">
                                  Challenger A shows the best balance of fraud detection (+309 blocked transactions, +$55,560 saved) 
                                  with manageable increase in review queue. The 96.1% effectiveness represents a significant improvement 
                                  over the current strategy.
                                </p>
                                <div className="flex gap-2 mt-3">
                                  <Button size="sm" className="bg-green-600 hover:bg-green-700">
                                    <ArrowRight className="w-4 h-4 mr-1" />
                                    Deploy Challenger A
                                  </Button>
                                  <Button size="sm" variant="outline" className="border-green-300 text-green-700 hover:bg-green-50">
                                    <Eye className="w-4 h-4 mr-1" />
                                    Run Passive Test
                                  </Button>
                                </div>
                              </div>
                            </div>
                          </CardContent>
                        </Card>

                        {/* Comparison Actions */}
                        <div className="flex gap-3">
                          <Button className="bg-orange-600 hover:bg-orange-700 flex-1">
                            <GitCompare className="w-4 h-4 mr-2" />
                            Run Full Comparison
                          </Button>
                          <Button variant="outline" className="flex-1">
                            <Download className="w-4 h-4 mr-2" />
                            Export Results
                          </Button>
                          <Button variant="outline" className="flex-1">
                            <Settings className="w-4 h-4 mr-2" />
                            Configure Test
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>

                  {/* Passive Mode Testing */}
                  <Card>
                    <CardHeader>
                      <CardTitle className="text-lg flex items-center gap-2">
                        <Eye className="w-5 h-5 text-purple-600" />
                        Passive Mode Testing
                      </CardTitle>
                      <CardDescription>Test strategies on live traffic without affecting actual decisions</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-4">
                        {/* Passive Mode Configuration */}
                        <div className="grid grid-cols-3 gap-4">
                          <div>
                            <Label className="text-xs">Traffic Percentage</Label>
                            <select className="w-full p-2 border rounded-md text-sm">
                              <option>10% of traffic</option>
                              <option>25% of traffic</option>
                              <option>50% of traffic</option>
                              <option>100% of traffic</option>
                            </select>
                          </div>
                          <div>
                            <Label className="text-xs">Duration</Label>
                            <select className="w-full p-2 border rounded-md text-sm">
                              <option>7 days</option>
                              <option>14 days</option>
                              <option>30 days</option>
                              <option>Until stopped</option>
                            </select>
                          </div>
                          <div>
                            <Label className="text-xs">Test Strategy</Label>
                            <select className="w-full p-2 border rounded-md text-sm">
                              <option>Challenger A (Enhanced ML)</option>
                              <option>Challenger B (Conservative)</option>
                              <option>Challenger C (Aggressive)</option>
                            </select>
                          </div>
                        </div>

                        {/* Current Passive Tests */}
                        <div className="space-y-3">
                          <div className="flex items-center justify-between">
                            <h4 className="font-semibold text-gray-800">Active Passive Tests</h4>
                            <Badge className="bg-green-100 text-green-700">2 Running</Badge>
                          </div>
                          
                          <div className="border rounded-lg p-4 bg-purple-50">
                            <div className="flex items-center justify-between mb-3">
                              <div>
                                <div className="font-medium text-purple-800">Challenger A - Enhanced ML</div>
                                <div className="text-xs text-purple-600">Running for 5 days • 25% traffic</div>
                              </div>
                              <Badge className="bg-purple-100 text-purple-700">Active</Badge>
                            </div>
                            
                            <div className="grid grid-cols-4 gap-4 text-sm">
                              <div className="text-center">
                                <div className="text-lg font-bold text-purple-700">8,340</div>
                                <div className="text-xs text-purple-600">Transactions Tested</div>
                              </div>
                              <div className="text-center">
                                <div className="text-lg font-bold text-red-700">187</div>
                                <div className="text-xs text-red-600">Would Block</div>
                              </div>
                              <div className="text-center">
                                <div className="text-lg font-bold text-yellow-700">89</div>
                                <div className="text-xs text-yellow-600">Would Review</div>
                              </div>
                              <div className="text-center">
                                <div className="text-lg font-bold text-green-700">+$12,450</div>
                                <div className="text-xs text-green-600">Additional Savings</div>
                              </div>
                            </div>
                            
                            <div className="flex gap-2 mt-3">
                              <Button size="sm" variant="outline" className="border-purple-300 text-purple-700 hover:bg-purple-50">
                                <BarChart3 className="w-3 h-3 mr-1" />
                                View Details
                              </Button>
                              <Button size="sm" variant="outline" className="border-red-300 text-red-700 hover:bg-red-50">
                                <Square className="w-3 h-3 mr-1" />
                                Stop Test
                              </Button>
                            </div>
                          </div>
                        </div>

                        <Button className="w-full bg-purple-600 hover:bg-purple-700">
                          <Play className="w-4 h-4 mr-2" />
                          Start New Passive Test
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                </div>
              </CardContent>
            </Card>

          </div>
          
          {/* Strategy Configuration (Existing) */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Strategy Configuration</CardTitle>
                <CardDescription>Basic strategy settings and metadata</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label htmlFor="strategy-name">Strategy Name</Label>
                  <Input id="strategy-name" value={currentStrategy.name} className="mt-1" readOnly />
                </div>
                <div>
                  <Label htmlFor="strategy-description">Description</Label>
                  <Textarea id="strategy-description" value={currentStrategy.description} className="mt-1" readOnly />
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

        <TabsContent value="risk-policies" className="space-y-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                <Input 
                  placeholder="Search risk policies..." 
                  className="pl-10 w-64"
                />
              </div>
              <Button variant="outline" size="sm">
                <Filter className="w-4 h-4 mr-2" />
                Filter
              </Button>
              <div className="flex items-center gap-2">
                <Badge variant="outline" className="bg-gray-50 text-gray-700">
                  Draft: {riskPolicies.filter(p => p.approvalStatus === 'draft').length}
                </Badge>
                <Badge variant="outline" className="bg-yellow-50 text-yellow-700">
                  Review: {riskPolicies.filter(p => p.approvalStatus === 'pending_review' || p.approvalStatus === 'under_review').length}
                </Badge>
                <Badge variant="outline" className="bg-green-50 text-green-700">
                  Active: {riskPolicies.filter(p => p.approvalStatus === 'approved').length}
                </Badge>
              </div>
            </div>
            <Dialog open={isCreateRiskPolicyOpen} onOpenChange={setIsCreateRiskPolicyOpen}>
              <DialogTrigger asChild>
                <Button className="bg-blue-600 hover:bg-blue-700">
                  <Plus className="w-4 h-4 mr-2" />
                  Create Risk Policy
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-md">
                <DialogHeader>
                  <DialogTitle>Create New Risk Policy</DialogTitle>
                  <DialogDescription>
                    Create a new risk policy in draft mode. You can add rules and configure it before submitting for review.
                  </DialogDescription>
                </DialogHeader>
                <div className="space-y-4 py-4">
                  <div>
                    <Label htmlFor="risk-policy-name">Risk Policy Name</Label>
                    <Input 
                      id="risk-policy-name" 
                      placeholder="Enter risk policy name..."
                      value={newRiskPolicy.name}
                      onChange={(e) => setNewRiskPolicy(prev => ({ ...prev, name: e.target.value }))}
                      className="mt-1"
                    />
                  </div>
                  <div>
                    <Label htmlFor="risk-policy-description">Description</Label>
                    <Textarea 
                      id="risk-policy-description" 
                      placeholder="Describe what this risk policy does..."
                      value={newRiskPolicy.description}
                      onChange={(e) => setNewRiskPolicy(prev => ({ ...prev, description: e.target.value }))}
                      className="mt-1"
                      rows={3}
                    />
                  </div>
                  <div>
                    <Label htmlFor="risk-policy-priority">Priority Level</Label>
                    <select 
                      id="risk-policy-priority"
                      className="w-full p-2 border rounded-lg mt-1"
                      value={newRiskPolicy.priority}
                      onChange={(e) => setNewRiskPolicy(prev => ({ ...prev, priority: e.target.value as 'High' | 'Medium' | 'Low' }))}
                    >
                      <option value="High">High Priority</option>
                      <option value="Medium">Medium Priority</option>
                      <option value="Low">Low Priority</option>
                    </select>
                  </div>
                  <div className="bg-blue-50 rounded-lg p-3 text-sm text-blue-800">
                    <div className="flex items-center gap-2 mb-1">
                      <Edit className="w-4 h-4" />
                      <span className="font-medium">Draft Mode</span>
                    </div>
                    <p>Your new risk policy will be created in draft mode. You can add rules and test it before submitting for review.</p>
                  </div>
                </div>
                <DialogFooter>
                  <Button variant="outline" onClick={() => setIsCreateRiskPolicyOpen(false)}>
                    Cancel
                  </Button>
                  <Button 
                    onClick={handleCreateRiskPolicy}
                    disabled={!newRiskPolicy.name || !newRiskPolicy.description}
                    className="bg-blue-600 hover:bg-blue-700"
                  >
                    <Plus className="w-4 h-4 mr-2" />
                    Create Draft
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </div>

          {/* Approval Workflow Overview */}
          <Card className="bg-gradient-to-r from-blue-50 to-indigo-50 border-blue-200">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-blue-800">
                <GitBranch className="w-5 h-5" />
                Risk Policy Approval Workflow
              </CardTitle>
              <CardDescription className="text-blue-600">
                Simple three-stage approval process: Draft → Review → Deploy
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-3 gap-6">
                <div className="text-center">
                  <div className="w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-3">
                    <Edit className="w-6 h-6 text-gray-600" />
                  </div>
                  <h4 className="font-semibold text-gray-800">1. Draft</h4>
                  <p className="text-sm text-gray-600 mb-2">Author creates and edits risk policy</p>
                  <Badge variant="outline" className="bg-gray-50 text-gray-700">
                    {riskPolicies.filter(p => p.approvalStatus === 'draft').length} policies
                  </Badge>
                </div>
                
                <div className="text-center">
                  <div className="w-12 h-12 bg-orange-100 rounded-full flex items-center justify-center mx-auto mb-3">
                    <Eye className="w-6 h-6 text-orange-600" />
                  </div>
                  <h4 className="font-semibold text-gray-800">2. Review</h4>
                  <p className="text-sm text-gray-600 mb-2">Reviewer approves or rejects</p>
                  <Badge variant="outline" className="bg-orange-50 text-orange-700">
                    {riskPolicies.filter(p => p.approvalStatus === 'pending_review' || p.approvalStatus === 'under_review').length} policies
                  </Badge>
                </div>
                
                <div className="text-center">
                  <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-3">
                    <ArrowRight className="w-6 h-6 text-green-600" />
                  </div>
                  <h4 className="font-semibold text-gray-800">3. Deploy</h4>
                  <p className="text-sm text-gray-600 mb-2">Deployer activates risk policy</p>
                  <Badge variant="outline" className="bg-green-50 text-green-700">
                    {riskPolicies.filter(p => p.approvalStatus === 'approved').length} active
                  </Badge>
                </div>
              </div>
            </CardContent>
          </Card>

          <div className="grid gap-4">
            {riskPolicies.map((riskPolicy) => {
              const getApprovalBadge = (status: string) => {
                switch (status) {
                  case 'draft':
                    return <Badge variant="outline" className="bg-gray-50 text-gray-700 border-gray-200">Draft</Badge>;
                  case 'pending_review':
                    return <Badge variant="outline" className="bg-orange-50 text-orange-700 border-orange-200">Pending Review</Badge>;
                  case 'under_review':
                    return <Badge variant="outline" className="bg-yellow-50 text-yellow-700 border-yellow-200">Under Review</Badge>;
                  case 'approved':
                    return <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200">Approved</Badge>;
                  default:
                    return null;
                }
              };

              const getWorkflowActions = (approvalStatus: string, riskPolicy: any) => {
                switch (approvalStatus) {
                  case 'draft':
                    return (
                      <Button size="sm" className="bg-orange-600 hover:bg-orange-700">
                        <Share2 className="w-4 h-4 mr-2" />
                        Submit for Review
                      </Button>
                    );
                  case 'pending_review':
                  case 'under_review':
                    return (
                      <div className="flex gap-2">
                        <Button size="sm" variant="outline" className="border-green-600 text-green-700 hover:bg-green-50">
                          <CheckCircle className="w-4 h-4 mr-2" />
                          Approve
                        </Button>
                        <Button size="sm" variant="outline" className="border-red-600 text-red-700 hover:bg-red-50">
                          <X className="w-4 h-4 mr-2" />
                          Reject
                        </Button>
                      </div>
                    );
                  case 'approved':
                    return (
                      <Button size="sm" className="bg-blue-600 hover:bg-blue-700">
                        <ArrowRight className="w-4 h-4 mr-2" />
                        Deploy
                      </Button>
                    );
                  default:
                    return null;
                }
              };

              return (
                <Card key={riskPolicy.id} className="hover:shadow-md transition-shadow">
                  <CardContent className="p-6">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                          <h3 className="font-semibold text-lg">{riskPolicy.name}</h3>
                          <Badge 
                            variant="outline" 
                            className={`
                              ${riskPolicy.status === 'Active' ? 'bg-green-50 text-green-700 border-green-200' : ''}
                              ${riskPolicy.status === 'Testing' ? 'bg-yellow-50 text-yellow-700 border-yellow-200' : ''}
                              ${riskPolicy.status === 'Draft' ? 'bg-gray-50 text-gray-700 border-gray-200' : ''}
                            `}
                          >
                            {riskPolicy.status}
                          </Badge>
                          {getApprovalBadge(riskPolicy.approvalStatus)}
                          <Badge 
                            variant="outline"
                            className={`
                              ${riskPolicy.priority === 'High' ? 'bg-red-50 text-red-700 border-red-200' : ''}
                              ${riskPolicy.priority === 'Medium' ? 'bg-orange-50 text-orange-700 border-orange-200' : ''}
                            `}
                          >
                            {riskPolicy.priority} Priority
                          </Badge>
                          <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-200">
                            v{riskPolicy.version}
                          </Badge>
                        </div>
                        <p className="text-gray-600 mb-3">{riskPolicy.description}</p>
                        
                        {/* Workflow Status */}
                        <div className="bg-gray-50 rounded-lg p-3 mb-3">
                          <div className="flex items-center justify-between text-sm">
                            <div className="flex items-center gap-4">
                              <span className="text-gray-600">Author: <span className="font-medium">{riskPolicy.author}</span></span>
                              {riskPolicy.reviewer && (
                                <span className="text-gray-600">Reviewer: <span className="font-medium">{riskPolicy.reviewer}</span></span>
                              )}
                              {riskPolicy.deployer && (
                                <span className="text-gray-600">Deployer: <span className="font-medium">{riskPolicy.deployer}</span></span>
                              )}
                            </div>
                            <div className="flex items-center gap-3">
                              <span className="text-gray-500">{riskPolicy.rules} rules</span>
                              <span className="text-gray-500">Updated {riskPolicy.lastUpdated}</span>
                            </div>
                          </div>
                        </div>
                      </div>
                      
                      <div className="flex flex-col items-end gap-3 ml-6">
                        {/* Workflow Action Buttons */}
                        {getWorkflowActions(riskPolicy.approvalStatus, riskPolicy)}
                        
                        {/* Regular Action Buttons */}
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
                                <History className="w-4 h-4 mr-2" />
                                View History
                              </DropdownMenuItem>
                              <DropdownMenuItem>
                                <Trash2 className="w-4 h-4 mr-2" />
                                Delete
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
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
              <DialogContent className="max-w-6xl max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                  <DialogTitle>Create New Rule</DialogTitle>
                  <DialogDescription>
                    Build a new fraud detection rule for your strategy
                  </DialogDescription>
                </DialogHeader>

                <div className="space-y-6 py-4">
                  {/* Basic Information Section */}
                  <div className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-lg p-4 border border-blue-200">
                    <h3 className="font-medium text-blue-900 mb-4 flex items-center gap-2">
                      <Settings className="w-4 h-4" />
                      Rule Configuration
                    </h3>
                    
                    {/* First Row - Main Info */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                      <div>
                        <Label htmlFor="rule-name" className="text-sm font-medium">Rule Name *</Label>
                        <Input 
                          id="rule-name" 
                          placeholder="Enter descriptive rule name" 
                          className="bg-white border-blue-200 focus:border-blue-400" 
                        />
                      </div>
                      <div>
                        <Label htmlFor="rule-type" className="text-sm font-medium">Rule Type *</Label>
                        <select id="rule-type" className="w-full p-2 border border-blue-200 bg-white focus:border-blue-400 rounded-md">
                          <option value="fraud">Fraud Detection</option>
                          <option value="velocity">Velocity Check</option>
                          <option value="compliance">Compliance</option>
                          <option value="risk">Risk Assessment</option>
                        </select>
                      </div>
                      <div>
                        <Label htmlFor="rule-owner" className="text-sm font-medium">Owner *</Label>
                        <select id="rule-owner" className="w-full p-2 border border-blue-200 bg-white focus:border-blue-400 rounded-md">
                          <option value="">Select Owner</option>
                          <option value="risk-ops-cards">Risk Ops – Cards</option>
                          <option value="identity-team">Identity Team</option>
                          <option value="emea-risk">EMEA Risk Team</option>
                          <option value="risk-ops-wallets">Risk Ops – Wallets</option>
                        </select>
                      </div>
                    </div>

                    {/* Second Row - Policy & Settings */}
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-4">
                      <div>
                        <Label htmlFor="rule-policy" className="text-sm font-medium">Policy *</Label>
                        <select id="rule-policy" className="w-full p-2 border border-blue-200 bg-white focus:border-blue-400 rounded-md">
                          <option value="">Select Policy</option>
                          <option value="high-value">High-Value Transactions</option>
                          <option value="new-customer">New Customer Protection</option>
                          <option value="velocity">Velocity Monitoring</option>
                        </select>
                      </div>
                      <div>
                        <Label htmlFor="rule-precedence" className="text-sm font-medium">Precedence</Label>
                        <Input 
                          id="rule-precedence" 
                          type="number" 
                          placeholder="1-100" 
                          defaultValue="50"
                          className="bg-white border-blue-200 focus:border-blue-400" 
                        />
                      </div>
                      <div>
                        <Label htmlFor="rule-activation-date" className="text-sm font-medium">Activation Date *</Label>
                        <Input 
                          id="rule-activation-date" 
                          type="date"
                          defaultValue={new Date().toISOString().split('T')[0]}
                          className="bg-white border-blue-200 focus:border-blue-400"
                        />
                      </div>
                      <div>
                        <Label htmlFor="rule-expiration-date" className="text-sm font-medium">Expiration Date</Label>
                        <Input 
                          id="rule-expiration-date" 
                          type="date"
                          min={new Date().toISOString().split('T')[0]}
                          className="bg-white border-blue-200 focus:border-blue-400"
                        />
                      </div>
                    </div>

                    {/* Third Row - Description & Tags */}
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                      <div className="md:col-span-3">
                        <Label htmlFor="rule-description" className="text-sm font-medium">Description</Label>
                        <Input 
                          id="rule-description" 
                          placeholder="Describe the rule purpose and business context" 
                          className="bg-white border-blue-200 focus:border-blue-400"
                        />
                      </div>
                      <div>
                        <Label htmlFor="rule-tags" className="text-sm font-medium">Tags</Label>
                        <Input 
                          id="rule-tags" 
                          placeholder="high-risk, velocity, cards" 
                          className="bg-white border-blue-200 focus:border-blue-400"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Rule Logic Builder Section */}
                  <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    {/* Rule Builder - Left Column (2/3 width) */}
                    <div className="lg:col-span-2 space-y-4">
                      <div className="bg-white rounded-lg border border-gray-200 p-4">
                        <h3 className="font-medium text-gray-900 mb-4 flex items-center gap-2">
                          <Code className="w-4 h-4" />
                          Rule Logic Builder
                        </h3>

                        {/* Rule Builder Mode Selector */}
                        <div className="mb-4">
                          <Label className="text-sm font-medium mb-2 block">Builder Mode</Label>
                          <div className="flex gap-2">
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
                            <div className="bg-gray-50 rounded-lg p-4">
                              <div className="flex items-center gap-3 mb-3">
                                <select className="flex-1 p-2 border border-gray-300 rounded">
                                  <option>Select Field</option>
                                  <option>Amount</option>
                                  <option>Device Score</option>
                                  <option>Country</option>
                                </select>
                                <select className="p-2 border border-gray-300 rounded">
                                  <option>&gt;</option>
                                  <option>&lt;</option>
                                  <option>=</option>
                                </select>
                                <Input placeholder="Value" className="flex-1" />
                                <Button size="sm" variant="ghost">
                                  <X className="w-4 h-4" />
                                </Button>
                              </div>
                              <Button size="sm" variant="outline" className="w-full">
                                <Plus className="w-4 h-4 mr-2" />
                                Add Condition
                              </Button>
                            </div>
                          </div>
                        )}

                        {/* Code Builder Mode */}
                        {ruleBuilderMode === 'radar' && (
                          <div className="space-y-4">
                            <Textarea 
                              placeholder="Enter rule code... e.g., ::block if amount > 500"
                              className="min-h-[120px] font-mono"
                            />
                          </div>
                        )}

                        {/* Visual Builder Mode */}
                        {ruleBuilderMode === 'visual' && (
                          <div className="space-y-4">
                            <div className="bg-gray-50 rounded-lg p-4">
                              <p className="text-sm text-gray-600 text-center">Visual workflow builder coming soon</p>
                            </div>
                          </div>
                        )}

                        {/* Generated Logic Preview */}
                        <div className="border-t pt-4 mt-4">
                          <Label className="text-sm font-medium mb-2 block">Logic Preview</Label>
                          <div className="bg-gray-100 rounded p-3 font-mono text-sm">
                            if amount &gt; 500 then decline
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Templates & Impact - Right Column (1/3 width) */}
                    <div className="space-y-4">
                      <div className="bg-gradient-to-br from-orange-50 to-amber-50 rounded-lg p-4 border border-orange-200">
                        <h3 className="font-medium text-orange-900 mb-3 flex items-center gap-2">
                          <Brain className="w-4 h-4" />
                          Quick Templates
                        </h3>
                        <select className="w-full p-2 border border-orange-200 rounded bg-white">
                          <option>Custom Rule</option>
                          <option>High Amount Transaction</option>
                          <option>New Customer Risk</option>
                          <option>Velocity Check</option>
                        </select>
                      </div>

                      <div className="bg-gradient-to-br from-green-50 to-emerald-50 rounded-lg p-4 border border-green-200">
                        <h3 className="font-medium text-green-900 mb-3">Estimated Impact</h3>
                        <div className="grid grid-cols-2 gap-3 text-sm">
                          <div>
                            <div className="text-xs text-green-700">Volume/Day</div>
                            <div className="font-bold text-green-900">~25K</div>
                          </div>
                          <div>
                            <div className="text-xs text-green-700">Process Time</div>
                            <div className="font-bold text-green-900">~3ms</div>
                          </div>
                          <div>
                            <div className="text-xs text-yellow-700">False Positive</div>
                            <div className="font-bold text-yellow-800">2.5%</div>
                          </div>
                          <div>
                            <div className="text-xs text-emerald-700">Risk Reduction</div>
                            <div className="font-bold text-emerald-900">18%</div>
                          </div>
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
                      <Save className="w-4 h-4 mr-2" />
                      Create Rule
                    </Button>
                  </div>
                </div>
              </DialogContent>
            </Dialog>
          </div>

          <div>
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
                  <div className="flex justify-between items-start mb-4">
                    <div className="flex-1">
                      <h3 className="text-lg font-semibold text-gray-900 mb-1">{rule.name}</h3>
                      <p className="text-gray-600 text-sm mb-2">{rule.description}</p>
                      <div className="flex items-center gap-4 text-xs text-gray-500">
                        <span className="bg-blue-100 text-blue-800 px-2 py-1 rounded-full">{rule.action}</span>
                        <span>Owner: {rule.author}</span>
                        <span>Priority: {rule.priority}</span>
                        <span className={`px-2 py-1 rounded-full ${rule.status === 'Active' ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-600'}`}>
                          {rule.status}
                        </span>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Button size="sm" variant="outline">
                        <Edit className="w-4 h-4" />
                      </Button>
                      <Button size="sm" variant="outline">
                        <Copy className="w-4 h-4" />
                      </Button>
                      <Button size="sm" variant="outline" className="text-red-600 border-red-200 hover:bg-red-50">
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                  <div className="text-sm font-mono bg-gray-100 p-3 rounded">
                    {rule.conditions}
                  </div>
                </CardContent>
              </Card>
            ))}
            </div>
          </div>
        </TabsContent>

        <TabsContent value="visualization" className="space-y-6">
          <div className="space-y-6">
            {/* Header and Controls */}
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-2xl font-bold text-gray-900">Strategy Visualization</h2>
                <p className="text-gray-600 mt-1">Interactive hierarchy with performance analytics</p>
              </div>
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-2">
                  <Search className="w-4 h-4 text-gray-400" />
                  <Input
                    placeholder="Search strategies, policies, rules..."
                    className="w-64"
                  />
                </div>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="outline">
                      <Eye className="w-4 h-4 mr-2" />
                      Hierarchy View
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent>
                    <DropdownMenuItem>
                      <TreePine className="w-4 h-4 mr-2" />
                      Hierarchy View
                    </DropdownMenuItem>
                    <DropdownMenuItem>
                      <Network className="w-4 h-4 mr-2" />
                      Network View
                    </DropdownMenuItem>
                    <DropdownMenuItem>
                      <BarChart3 className="w-4 h-4 mr-2" />
                      Performance View
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            </div>

            {/* Summary Stats */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <Card>
                <CardContent className="pt-6">
                  <div className="text-center">
                    <div className="text-3xl font-bold text-blue-600">3</div>
                    <div className="text-sm text-gray-600">Active Strategies</div>
                  </div>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="pt-6">
                  <div className="text-center">
                    <div className="text-3xl font-bold text-green-600">8</div>
                    <div className="text-sm text-gray-600">Risk Policies</div>
                  </div>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="pt-6">
                  <div className="text-center">
                    <div className="text-3xl font-bold text-purple-600">126</div>
                    <div className="text-sm text-gray-600">Total Rules</div>
                  </div>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="pt-6">
                  <div className="text-center">
                    <div className="text-3xl font-bold text-orange-600">94.0%</div>
                    <div className="text-sm text-gray-600">Avg Fraud Catch</div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Main Visualization */}
            <StrategyHierarchyTree />
          </div>
        </TabsContent>

        <TabsContent value="versions" className="space-y-6">
          {/* New bottom section with example cards */}
          <div className="space-y-8">
            <div className="grid gap-6">
              {/* Strategy Testing & Validation */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <TestTube className="w-5 h-5 text-blue-600" />
                    Strategy Testing & Validation
                  </CardTitle>
                  <CardDescription>
                    Test your strategy against historical data and validate performance
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                    <Button variant="outline" className="bg-purple-50 border-purple-300 text-purple-800 hover:bg-purple-100">
                      <Play className="w-4 h-4 mr-2" />
                      Run Backtest
                    </Button>
                    <Button variant="outline" className="bg-blue-50 border-blue-300 text-blue-800 hover:bg-blue-100">
                      <BarChart3 className="w-4 h-4 mr-2" />
                      Performance Analytics
                    </Button>
                    <Button variant="outline" className="bg-yellow-50 border-yellow-300 text-yellow-800 hover:bg-yellow-100">
                      <AlertTriangle className="w-4 h-4 mr-2" />
                      Impact Simulation
                    </Button>
                    <Button variant="outline" className="bg-green-50 border-green-300 text-green-800 hover:bg-green-100">
                      <CheckCircle className="w-4 h-4 mr-2" />
                      Validate Rules
                    </Button>
                  </div>
                  
                  <div className="mt-6 p-4 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-lg border border-blue-200">
                    <h4 className="font-medium mb-2 flex items-center gap-2">
                      <TrendingUp className="w-4 h-4 text-blue-600" />
                      Latest Test Results
                    </h4>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                      <div className="bg-white p-3 rounded border">
                        <div className="text-gray-600 text-xs">Fraud Detection Rate</div>
                        <div className="font-bold text-green-700">94.2% ↑</div>
                      </div>
                      <div className="bg-white p-3 rounded border">
                        <div className="text-gray-600 text-xs">False Positive Rate</div>
                        <div className="font-bold text-orange-700">2.8% ↓</div>
                      </div>
                      <div className="bg-white p-3 rounded border">
                        <div className="text-gray-600 text-xs">Processing Speed</div>
                        <div className="font-bold text-blue-700">1.2ms avg</div>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Strategy Version Control */}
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
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
