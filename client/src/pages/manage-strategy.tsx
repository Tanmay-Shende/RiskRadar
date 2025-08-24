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
  Download
} from 'lucide-react';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import { ContextualHelpTooltip } from '@/components/ui/tooltip-with-ai';
import WorkflowCanvas from '@/components/workflow/WorkflowCanvas';
import hierarchyImage from "@assets/generated_images/Detailed_hierarchy_with_examples_d6477c62.png";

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
                                  <div className="flex-shrink-0 flex items-center gap-1">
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
                                    {index === 1 && (
                                      <ContextualHelpTooltip context="rule-conditions" trigger="hover" size="sm" />
                                    )}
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

                    {/* Scalable Playbooks Tabbed Layout */}
                    <div className="space-y-6">
                      {/* Playbook Navigation Tabs */}
                      <div className="border-b border-gray-200">
                        <div className="flex flex-wrap gap-2 overflow-x-auto pb-3">
                          {riskPolicies.map((riskPolicy, index) => {
                            const performance = calculateRiskPolicyPerformance(riskPolicy.name);
                            const indicator = getPerformanceIndicator(performance.score);
                            const isSelected = selectedRiskPolicy === riskPolicy.name;
                            
                            return (
                              <button
                                key={riskPolicy.id}
                                onClick={() => {
                                  setSelectedRiskPolicy(isSelected ? null : riskPolicy.name);
                                  setShowRiskPolicyDetails(!isSelected);
                                }}
                                className={`flex items-center gap-3 px-4 py-3 rounded-lg border transition-all duration-200 min-w-[200px] ${
                                  isSelected 
                                    ? 'border-blue-300 bg-blue-50 shadow-sm' 
                                    : 'border-gray-200 bg-white hover:bg-gray-50 hover:border-gray-300'
                                }`}
                              >
                                <div className="flex items-center gap-2">
                                  <span className="text-sm">{indicator.icon}</span>
                                  <div className="text-left">
                                    <div className="font-medium text-sm">{riskPolicy.name}</div>
                                    <div className="text-xs text-gray-500">{riskPolicy.rules} rules • {performance.score.toFixed(1)}%</div>
                                  </div>
                                </div>
                                <div className="flex items-center gap-2 ml-auto">
                                  <Badge variant="outline" className={`text-xs ${
                                    riskPolicy.status === 'Active' ? 'bg-green-50 text-green-700 border-green-200' : 
                                    'bg-yellow-50 text-yellow-700 border-yellow-200'
                                  }`}>
                                    {riskPolicy.status}
                                  </Badge>
                                  {isSelected ? (
                                    <ChevronDown className="w-4 h-4 text-blue-600" />
                                  ) : (
                                    <ChevronRight className="w-4 h-4 text-gray-400" />
                                  )}
                                </div>
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      {/* Selected Risk Policy Details */}
                      {selectedRiskPolicy && (
                        <div className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-xl p-6 border border-blue-200 animate-in slide-in-from-top-2 duration-300">
                          {(() => {
                            const selectedRiskPolicyData = riskPolicies.find(rp => rp.name === selectedRiskPolicy);
                            const performance = calculateRiskPolicyPerformance(selectedRiskPolicy);
                            const indicator = getPerformanceIndicator(performance.score);
                            
                            if (!selectedRiskPolicyData) return null;
                            
                            return (
                              <>
                                {/* Playbook Header */}
                                <div className="flex items-center justify-between mb-6">
                                  <div className="flex items-center gap-3">
                                    <div className={`p-3 rounded-lg bg-gradient-to-r ${
                                      indicator.color === 'text-green-600' ? 'from-green-500 to-teal-500' :
                                      indicator.color === 'text-yellow-600' ? 'from-yellow-500 to-orange-500' :
                                      'from-red-500 to-pink-500'
                                    } text-white`}>
                                      <Workflow className="w-6 h-6" />
                                    </div>
                                    <div>
                                      <h3 className="text-xl font-bold text-gray-900">{selectedRiskPolicyData.name}</h3>
                                      <p className="text-gray-600">{selectedRiskPolicyData.description}</p>
                                    </div>
                                  </div>
                                  
                                  <div className="flex items-center gap-4">
                                    <div className="text-center">
                                      <div className={`text-2xl font-bold ${indicator.color}`}>
                                        {indicator.icon} {performance.score.toFixed(1)}%
                                      </div>
                                      <div className="text-xs text-gray-500">Performance Score</div>
                                    </div>
                                    <Button 
                                      variant="outline" 
                                      size="sm"
                                      onClick={() => {
                                        setSelectedRiskPolicy(null);
                                        setShowRiskPolicyDetails(false);
                                      }}
                                    >
                                      <X className="w-4 h-4" />
                                    </Button>
                                  </div>
                                </div>

                                {/* Performance Metrics */}
                                <div className="grid grid-cols-4 gap-4 mb-6">
                                  <div className="bg-white rounded-lg p-4 text-center border border-blue-200">
                                    <div className="text-lg font-bold text-blue-700">{selectedRiskPolicyData.rules}</div>
                                    <div className="text-xs text-blue-600">Total Rules</div>
                                  </div>
                                  <div className="bg-white rounded-lg p-4 text-center border border-green-200">
                                    <div className="text-lg font-bold text-green-700">{performance.totalTriggered}</div>
                                    <div className="text-xs text-green-600">Triggers</div>
                                  </div>
                                  <div className="bg-white rounded-lg p-4 text-center border border-orange-200">
                                    <div className="text-lg font-bold text-orange-700">{performance.accuracy.toFixed(1)}%</div>
                                    <div className="text-xs text-orange-600">Accuracy</div>
                                  </div>
                                  <div className="bg-white rounded-lg p-4 text-center border border-purple-200">
                                    <div className="text-lg font-bold text-purple-700">v{selectedRiskPolicyData.version}</div>
                                    <div className="text-xs text-purple-600">Version</div>
                                  </div>
                                </div>

                                {/* Rules Grid */}
                                <div className="bg-white rounded-lg p-4 border border-blue-200">
                                  <div className="flex items-center justify-between mb-4">
                                    <h4 className="font-semibold text-gray-900">Rules in {selectedRiskPolicy}</h4>
                                    <div className="flex gap-2">
                                      <Button size="sm" variant="outline">
                                        <Plus className="w-4 h-4 mr-1" />
                                        Add Rule
                                      </Button>
                                      <Button size="sm" variant="outline">
                                        <Download className="w-4 h-4 mr-1" />
                                        Export
                                      </Button>
                                    </div>
                                  </div>
                                  
                                  <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                                    {rules
                                      .filter(rule => rule.riskPolicy === selectedRiskPolicy)
                                      .map((rule) => {
                                        const ruleAccuracy = rule.performance.triggered > 0 
                                          ? ((rule.performance.triggered - rule.performance.falsePositive) / rule.performance.triggered * 100)
                                          : 0;
                                        const ruleIndicator = getPerformanceIndicator(ruleAccuracy);
                                        
                                        return (
                                          <div key={rule.id} className="border rounded-lg p-4 bg-gray-50 hover:bg-gray-100 transition-colors cursor-pointer">
                                            <div className="flex items-start justify-between mb-2">
                                              <div className="flex items-center gap-2">
                                                <Target className="w-4 h-4 text-gray-600" />
                                                <span className="font-medium text-sm">{rule.name}</span>
                                                <span className="text-xs">{ruleIndicator.icon}</span>
                                              </div>
                                              <Badge 
                                                variant="outline" 
                                                className={`text-xs ${
                                                  rule.action === 'Block' ? 'bg-red-50 text-red-700 border-red-200' :
                                                  rule.action === 'Review' ? 'bg-yellow-50 text-yellow-700 border-yellow-200' :
                                                  'bg-green-50 text-green-700 border-green-200'
                                                }`}
                                              >
                                                {rule.action}
                                              </Badge>
                                            </div>
                                            
                                            <p className="text-xs text-gray-600 mb-3">{rule.description}</p>
                                            
                                            <div className="grid grid-cols-2 gap-2 text-xs">
                                              <div>
                                                <div className="text-gray-500">Triggered</div>
                                                <div className="font-medium">{rule.performance.triggered}</div>
                                              </div>
                                              <div>
                                                <div className="text-gray-500">Accuracy</div>
                                                <div className={`font-medium ${ruleIndicator.color}`}>
                                                  {ruleAccuracy.toFixed(1)}%
                                                </div>
                                              </div>
                                              <div>
                                                <div className="text-gray-500">False Positives</div>
                                                <div className="font-medium">{rule.performance.falsePositive}</div>
                                              </div>
                                              <div>
                                                <div className="text-gray-500">Priority</div>
                                                <div className="font-medium">P{rule.priority}</div>
                                              </div>
                                            </div>
                                          </div>
                                        );
                                      })}
                                  </div>
                                </div>
                              </>
                            );
                          })()}
                        </div>
                      )}

                      {/* Guidance for No Selection */}
                      {!selectedRiskPolicy && (
                        <div className="text-center py-12 text-gray-500">
                          <Workflow className="w-12 h-12 mx-auto mb-4 text-gray-300" />
                          <p className="text-lg font-medium mb-2">Select a Risk Policy to View Details</p>
                          <p className="text-sm">Click on any risk policy tab above to see its rules and performance metrics</p>
                        </div>
                      )}
                    </div>

                    {/* Enhanced Strategy Performance Summary */}
                    <div className="flex justify-center mt-12">
                      <div className="bg-gradient-to-r from-gray-700 to-gray-900 text-white rounded-xl p-6 shadow-2xl min-w-[600px]">
                        <h4 className="font-bold text-lg mb-4 flex items-center justify-center gap-2">
                          <BarChart3 className="w-6 h-6" />
                          Overall Strategy Performance Dashboard
                        </h4>
                        
                        {/* Performance Metrics Grid */}
                        <div className="grid grid-cols-4 gap-6 mb-4">
                          <div className="text-center">
                            <div className="text-green-400 font-bold text-2xl">{currentStrategy.performance.accuracy}%</div>
                            <div className="text-gray-300 text-sm">Overall Accuracy</div>
                            <div className="text-xs text-green-300 mt-1">🟢 Excellent</div>
                          </div>
                          <div className="text-center">
                            <div className="text-orange-400 font-bold text-2xl">{currentStrategy.performance.falsePositiveRate}%</div>
                            <div className="text-gray-300 text-sm">False Positive Rate</div>
                            <div className="text-xs text-green-300 mt-1">🟢 Low</div>
                          </div>
                          <div className="text-center">
                            <div className="text-blue-400 font-bold text-2xl">{currentStrategy.performance.avgProcessingTime}</div>
                            <div className="text-gray-300 text-sm">Avg Processing</div>
                            <div className="text-xs text-blue-300 mt-1">⚡ Fast</div>
                          </div>
                          <div className="text-center">
                            <div className="text-purple-400 font-bold text-2xl">
                              {riskPolicies.reduce((sum, rp) => sum + calculateRiskPolicyPerformance(rp.name).totalTriggered, 0)}
                            </div>
                            <div className="text-gray-300 text-sm">Total Triggers</div>
                            <div className="text-xs text-purple-300 mt-1">📊 Active</div>
                          </div>
                        </div>

                        {/* Playbook Performance Breakdown */}
                        <div className="border-t border-gray-600 pt-4">
                          <h5 className="text-sm font-semibold mb-3 text-gray-200">Risk Policy Performance Breakdown</h5>
                          <div className="grid grid-cols-3 gap-3">
                            {riskPolicies.map((riskPolicy, index) => {
                              const perf = calculateRiskPolicyPerformance(riskPolicy.name);
                              const indicator = getPerformanceIndicator(perf.score);
                              return (
                                <div key={riskPolicy.id} className="bg-gray-800 rounded-lg p-3 text-center">
                                  <div className="text-xs text-gray-300 mb-1">{riskPolicy.name}</div>
                                  <div className={`text-sm font-bold ${indicator.color}`}>
                                    {indicator.icon} {perf.score.toFixed(1)}%
                                  </div>
                                  <div className="text-xs text-gray-400">
                                    {perf.totalTriggered} triggers, {perf.accuracy.toFixed(1)}% acc
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        </div>

                        {/* Action Items */}
                        <div className="border-t border-gray-600 pt-4 mt-4">
                          <h5 className="text-sm font-semibold mb-2 text-gray-200">Recommended Actions</h5>
                          <div className="space-y-1 text-xs">
                            {riskPolicies.map(riskPolicy => {
                              const perf = calculateRiskPolicyPerformance(riskPolicy.name);
                              if (perf.score < 60) {
                                return (
                                  <div key={riskPolicy.id} className="flex items-center gap-2 text-orange-300">
                                    <span>⚠️</span>
                                    <span>Review {riskPolicy.name} rules - performance below target</span>
                                  </div>
                                );
                              }
                              return null;
                            }).filter(Boolean)}
                            
                            {riskPolicies.every(rp => calculateRiskPolicyPerformance(rp.name).score >= 60) && (
                              <div className="flex items-center gap-2 text-green-300">
                                <span>✅</span>
                                <span>All playbooks performing well - consider expanding coverage</span>
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Interactive Strategy Visualization with Controls */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Network className="w-5 h-5 text-blue-600" />
                  Interactive Strategy Visualization
                  <ContextualHelpTooltip context="playbook-performance" trigger="hover" size="sm" />
                </CardTitle>
                <CardDescription>
                  Click on risk policies to expand and view all rules. Use controls to customize your view.
                </CardDescription>
              </CardHeader>
              <CardContent>
                {/* Visualization Controls */}
                <div className="flex items-center justify-between mb-6">
                  <div className="flex gap-2">
                    <Button 
                      variant="outline" 
                      size="sm"
                      onClick={() => {
                        if (expandAllRiskPolicies) {
                          setExpandAllRiskPolicies(false);
                          setSelectedRiskPolicy(null);
                        } else {
                          setExpandAllRiskPolicies(true);
                          setSelectedRiskPolicy('all');
                        }
                      }}
                    >
                      <Expand className="w-3 h-3 mr-1" />
                      {expandAllRiskPolicies ? 'Collapse All' : 'Expand All'}
                    </Button>
                    <Button 
                      variant="outline" 
                      size="sm"
                      onClick={() => setFocusMode(!focusMode)}
                    >
                      <Target className="w-3 h-3 mr-1" />
                      {focusMode ? 'Exit Focus' : 'Focus Mode'}
                    </Button>
                    <Button 
                      variant="outline" 
                      size="sm"
                      onClick={() => {
                        setSelectedRiskPolicy(null);
                        setShowRiskPolicyDetails(false);
                        setExpandAllRiskPolicies(false);
                        setFocusMode(false);
                      }}
                    >
                      <ArrowRight className="w-3 h-3 mr-1 rotate-180" />
                      Reset View
                    </Button>
                  </div>
                  
                  {selectedRiskPolicy && selectedRiskPolicy !== 'all' && (
                    <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-300">
                      <Eye className="w-3 h-3 mr-1" />
                      Viewing: {selectedRiskPolicy}
                    </Badge>
                  )}
                </div>

                {/* Scalable Risk Policy Overview - Adapts to any number of policies */}
                <div className="space-y-4 mb-6">
                  {/* Search and Filter Bar */}
                  <div className="flex items-center gap-4 mb-4">
                    <div className="flex-1 relative">
                      <Search className="w-4 h-4 absolute left-3 top-3 text-gray-400" />
                      <Input
                        placeholder="Search risk policies..."
                        className="pl-10"
                        value={ruleSearchTerm}
                        onChange={(e) => setRuleSearchTerm(e.target.value)}
                      />
                    </div>
                    <Button variant="outline" size="sm">
                      <Filter className="w-4 h-4 mr-1" />
                      Filter
                    </Button>
                    <Button variant="outline" size="sm">
                      Sort by Performance
                    </Button>
                  </div>

                  {/* Compact List View for Many Risk Policies */}
                  <div className="space-y-2">
                    {riskPolicies
                      .filter(riskPolicy => 
                        ruleSearchTerm === '' || 
                        riskPolicy.name.toLowerCase().includes(ruleSearchTerm.toLowerCase()) ||
                        riskPolicy.description.toLowerCase().includes(ruleSearchTerm.toLowerCase())
                      )
                      .map((riskPolicy) => {
                        const perf = calculateRiskPolicyPerformance(riskPolicy.name);
                        const indicator = getPerformanceIndicator(perf.score);
                        const isExpanded = expandAllRiskPolicies || selectedRiskPolicy === riskPolicy.name;
                        const isFocused = focusMode && selectedRiskPolicy === riskPolicy.name;
                        
                        return (
                          <div 
                            key={riskPolicy.id} 
                            className={`border rounded-lg transition-all duration-200 ${
                              isExpanded 
                                ? 'bg-blue-50 border-blue-300 shadow-sm' 
                                : 'bg-white border-gray-200 hover:bg-gray-50 hover:border-gray-300'
                            } ${isFocused ? 'ring-2 ring-blue-400' : ''}`}
                          >
                            {/* Compact Risk Policy Header */}
                            <div 
                              className="p-4 cursor-pointer"
                              onClick={() => {
                                if (expandAllRiskPolicies) {
                                  setExpandAllRiskPolicies(false);
                                  setSelectedRiskPolicy(riskPolicy.name);
                                } else {
                                  setSelectedRiskPolicy(selectedRiskPolicy === riskPolicy.name ? null : riskPolicy.name);
                                }
                                setShowRiskPolicyDetails(selectedRiskPolicy !== riskPolicy.name);
                              }}
                            >
                              <div className="flex items-center justify-between">
                                <div className="flex items-center gap-3">
                                  <div className="flex items-center gap-2">
                                    {isExpanded ? (
                                      <ChevronDown className="w-4 h-4 text-blue-600" />
                                    ) : (
                                      <ChevronRight className="w-4 h-4 text-gray-400" />
                                    )}
                                    <span className="text-sm">{indicator.icon}</span>
                                    <span className="font-medium text-base">{riskPolicy.name}</span>
                                  </div>
                                  <Badge variant="outline" className={`text-xs ${
                                    riskPolicy.status === 'Active' ? 'bg-green-50 text-green-700 border-green-200' : 
                                    riskPolicy.status === 'Testing' ? 'bg-yellow-50 text-yellow-700 border-yellow-200' :
                                    'bg-gray-50 text-gray-700 border-gray-200'
                                  }`}>
                                    {riskPolicy.status}
                                  </Badge>
                                </div>
                                
                                <div className="flex items-center gap-4 text-sm">
                                  <div className="text-center">
                                    <div className={`font-bold ${indicator.color}`}>
                                      {perf.score.toFixed(1)}%
                                    </div>
                                    <div className="text-xs text-gray-500">Score</div>
                                  </div>
                                  <div className="text-center">
                                    <div className="font-medium text-gray-800">{riskPolicy.rules}</div>
                                    <div className="text-xs text-gray-500">Rules</div>
                                  </div>
                                  <div className="text-center">
                                    <div className="font-medium text-gray-800">{perf.totalTriggered}</div>
                                    <div className="text-xs text-gray-500">Triggers</div>
                                  </div>
                                  <div className="text-center">
                                    <div className="font-medium text-gray-800">{perf.accuracy.toFixed(1)}%</div>
                                    <div className="text-xs text-gray-500">Accuracy</div>
                                  </div>
                                </div>
                              </div>
                              
                              <div className="text-sm text-gray-600 mt-1">{riskPolicy.description}</div>
                            </div>

                            {/* Expandable Rules Section */}
                            {isExpanded && (
                              <div className="border-t border-gray-200 bg-gray-50">
                                <div className="p-4">
                                  <div className="flex items-center justify-between mb-3">
                                    <h4 className="font-medium text-gray-800">Rules in {riskPolicy.name} ({riskPolicy.rules})</h4>
                                    <div className="flex gap-2">
                                      <Button size="sm" variant="outline" className="text-xs">
                                        Add Rule
                                      </Button>
                                      <Button size="sm" variant="outline" className="text-xs">
                                        Export
                                      </Button>
                                    </div>
                                  </div>
                                  
                                  {/* Rules Grid for Better Space Utilization */}
                                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
                                    {rules
                                      .filter(rule => rule.riskPolicy === riskPolicy.name)
                                      .map((rule) => (
                                        <div key={rule.id} className="bg-white rounded-lg p-3 border border-gray-200 hover:border-gray-300 transition-colors">
                                          <div className="flex items-start justify-between mb-2">
                                            <div className="flex-1">
                                              <div className="font-medium text-sm text-gray-900">{rule.name}</div>
                                              <div className="text-xs text-gray-600 mt-1">{rule.description}</div>
                                            </div>
                                            <div className="flex items-center gap-2 ml-3">
                                              <Badge 
                                                variant="outline" 
                                                className={`text-xs ${
                                                  rule.action === 'Block' ? 'bg-red-50 text-red-700 border-red-200' :
                                                  rule.action === 'Review' ? 'bg-yellow-50 text-yellow-700 border-yellow-200' :
                                                  'bg-green-50 text-green-700 border-green-200'
                                                }`}
                                              >
                                                {rule.action}
                                              </Badge>
                                            </div>
                                          </div>
                                          
                                          <div className="flex items-center justify-between text-xs text-gray-500">
                                            <div>v{rule.version} • Priority {rule.priority}</div>
                                            <div className="flex items-center gap-3">
                                              <span>Triggers: {rule.performance.triggered}</span>
                                              <span>FP: {rule.performance.falsePositive}</span>
                                            </div>
                                          </div>
                                        </div>
                                      ))}
                                  </div>
                                </div>
                              </div>
                            )}
                          </div>
                        );
                      })}
                  </div>

                  {/* Summary Stats for All Playbooks */}
                  <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-lg p-4 border border-blue-200 mt-6">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <BarChart3 className="w-5 h-5 text-blue-600" />
                        <span className="font-medium text-blue-800">Strategy Overview</span>
                      </div>
                      <div className="text-xs text-blue-600">
                        {riskPolicies.filter(rp => ruleSearchTerm === '' || rp.name.toLowerCase().includes(ruleSearchTerm.toLowerCase())).length} of {riskPolicies.length} risk policies shown
                      </div>
                    </div>
                    
                    <div className="grid grid-cols-4 gap-4 mt-4">
                      <div className="text-center">
                        <div className="text-lg font-bold text-blue-700">
                          {riskPolicies.reduce((sum, rp) => sum + rp.rules, 0)}
                        </div>
                        <div className="text-xs text-blue-600">Total Rules</div>
                      </div>
                      <div className="text-center">
                        <div className="text-lg font-bold text-green-700">
                          {riskPolicies.filter(rp => rp.status === 'Active').length}
                        </div>
                        <div className="text-xs text-green-600">Active Risk Policies</div>
                      </div>
                      <div className="text-center">
                        <div className="text-lg font-bold text-orange-700">
                          {(riskPolicies.reduce((sum, rp) => sum + calculateRiskPolicyPerformance(rp.name).score, 0) / riskPolicies.length).toFixed(1)}%
                        </div>
                        <div className="text-xs text-orange-600">Avg Performance</div>
                      </div>
                      <div className="text-center">
                        <div className="text-lg font-bold text-purple-700">
                          {riskPolicies.reduce((sum, rp) => sum + calculateRiskPolicyPerformance(rp.name).totalTriggered, 0)}
                        </div>
                        <div className="text-xs text-purple-600">Total Triggers</div>
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* AI Smart Suggestions Panel */}
            <Card className="border border-blue-200 bg-gradient-to-br from-blue-50 to-indigo-50">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-blue-800">
                  <Brain className="w-5 h-5" />
                  AI Smart Suggestions
                  <ContextualHelpTooltip context="ai-assistance" trigger="hover" size="sm" />
                </CardTitle>
                <CardDescription className="text-blue-600">
                  Intelligent recommendations based on your strategy performance and emerging fraud patterns
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {/* Performance-Based Suggestions */}
                <div className="bg-white rounded-lg p-4 border border-blue-200">
                  <div className="flex items-center gap-2 mb-3">
                    <Zap className="w-4 h-4 text-orange-500" />
                    <span className="font-medium text-gray-800">Performance Optimization</span>
                    <Badge variant="outline" className="bg-orange-50 text-orange-700 border-orange-200 text-xs">
                      High Impact
                    </Badge>
                  </div>
                  <div className="space-y-2 text-sm">
                    <div className="flex items-start gap-2">
                      <div className="w-2 h-2 bg-orange-400 rounded-full mt-2"></div>
                      <div>
                        <span className="font-medium">Velocity Monitoring:</span> Consider lowering thresholds from 5 to 3 transactions per hour based on recent fraud patterns
                      </div>
                    </div>
                    <div className="flex items-start gap-2">
                      <div className="w-2 h-2 bg-orange-400 rounded-full mt-2"></div>
                      <div>
                        <span className="font-medium">Device Scoring:</span> Update algorithm to v3.2 for 15% accuracy improvement
                      </div>
                    </div>
                  </div>
                </div>

                {/* Auto-Generated Rules */}
                <div className="bg-white rounded-lg p-4 border border-purple-200">
                  <div className="flex items-center gap-2 mb-3">
                    <Brain className="w-4 h-4 text-purple-500" />
                    <span className="font-medium text-gray-800">Auto-Generated Rule Proposals</span>
                    <Badge variant="outline" className="bg-purple-50 text-purple-700 border-purple-200 text-xs">
                      Ready to Review
                    </Badge>
                  </div>
                  <div className="space-y-3">
                    <div className="border rounded-lg p-3 bg-gray-50">
                      <div className="font-medium text-sm mb-1">High-Risk Mobile Transactions</div>
                      <div className="font-mono text-xs text-gray-600 mb-2">
                        device_type = "mobile" AND amount &gt; $200 AND account_age &lt; 7 days
                      </div>
                      <div className="flex items-center justify-between">
                        <div className="text-xs text-gray-600">Confidence: 92% • Impact: Medium</div>
                        <div className="flex gap-1">
                          <Button size="sm" variant="outline" className="text-xs px-2 py-1 h-auto">
                            Review
                          </Button>
                          <Button size="sm" className="bg-purple-600 hover:bg-purple-700 text-xs px-2 py-1 h-auto">
                            Add Rule
                          </Button>
                        </div>
                      </div>
                    </div>
                    
                    <div className="border rounded-lg p-3 bg-gray-50">
                      <div className="font-medium text-sm mb-1">Suspicious Email Patterns</div>
                      <div className="font-mono text-xs text-gray-600 mb-2">
                        email_domain IN ["tempmail.com", "guerrillamail.com"] AND amount &gt; $50
                      </div>
                      <div className="flex items-center justify-between">
                        <div className="text-xs text-gray-600">Confidence: 88% • Impact: High</div>
                        <div className="flex gap-1">
                          <Button size="sm" variant="outline" className="text-xs px-2 py-1 h-auto">
                            Review
                          </Button>
                          <Button size="sm" className="bg-purple-600 hover:bg-purple-700 text-xs px-2 py-1 h-auto">
                            Add Rule
                          </Button>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* AI Insights Summary */}
                <div className="bg-gradient-to-r from-blue-100 to-indigo-100 rounded-lg p-4 border border-blue-300">
                  <div className="flex items-center gap-2 mb-2">
                    <BarChart3 className="w-4 h-4 text-blue-600" />
                    <span className="font-medium text-blue-800">AI Analysis Summary</span>
                  </div>
                  <div className="grid grid-cols-3 gap-4 text-center">
                    <div>
                      <div className="text-lg font-bold text-blue-700">7</div>
                      <div className="text-xs text-blue-600">Active Insights</div>
                    </div>
                    <div>
                      <div className="text-lg font-bold text-green-700">2</div>
                      <div className="text-xs text-green-600">Ready Rules</div>
                    </div>
                    <div>
                      <div className="text-lg font-bold text-orange-700">3</div>
                      <div className="text-xs text-orange-600">Optimizations</div>
                    </div>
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

            {/* Risk Policy Version Tracking */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <GitBranch className="w-5 h-5 text-purple-600" />
                  Risk Policy Versions
                </CardTitle>
                <CardDescription>
                  Recent version changes across all risk policies
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {riskPolicies.map((riskPolicy) => (
                    <div key={riskPolicy.id} className="border rounded-lg p-3 bg-gradient-to-r from-purple-50 to-pink-50">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <h4 className="font-medium">{riskPolicy.name}</h4>
                          <Badge variant="outline" className="bg-purple-100 text-purple-800 border-purple-300">
                            v{riskPolicy.version}
                          </Badge>
                          <span className="text-xs text-gray-500">by {riskPolicy.author}</span>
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
                      <p className="text-xs text-gray-600 mt-2 bg-white rounded p-2 border border-purple-200">
                        Latest: Active version {riskPolicy.version}
                      </p>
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
                      
                      <div className="bg-white rounded p-2 border border-orange-200">
                        <div className="text-xs text-gray-600 mb-1">Current Version:</div>
                        <div className="text-xs text-gray-700">v{rule.version} - {rule.status}</div>
                      </div>
                      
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