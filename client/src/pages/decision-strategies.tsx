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
  Zap,
  AlertTriangle,
  ArrowRight,
  BarChart3,
  Copy,
  Book,
  MoreHorizontal,
  Edit,
  Clock,
  Send,
  Trash,
  Search,
  Filter,
  Save,
  Workflow,
  Calendar,
  ChevronRight,
  ChevronDown,
  Parentheses,
  Calculator,
  History,
  List,
  Lock,
  X,
  Trash2
} from 'lucide-react';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Progress } from '@/components/ui/progress';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Link } from 'wouter';

export default function DecisionStrategies() {
  const [activeMode, setActiveMode] = useState<'onboarding' | 'import' | 'templates' | 'manual' | 'ai'>('onboarding');
  const [importStep, setImportStep] = useState<'vendor' | 'upload' | 'mapping' | 'validation' | 'review'>('vendor');
  const [selectedVendor, setSelectedVendor] = useState<string>('');
  const [importProgress, setImportProgress] = useState(0);
  const [isCreatePolicyOpen, setIsCreatePolicyOpen] = useState(false);
  const [newPolicyTags, setNewPolicyTags] = useState<string[]>([]);
  const [tagInput, setTagInput] = useState('');
  const [selectedPolicyFilter, setSelectedPolicyFilter] = useState<string>('All Policies');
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
    const textarea = document.getElementById('code-input') as HTMLTextAreaElement;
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

      {/* Quick Navigation */}
      <Card className="bg-gradient-to-r from-blue-50 to-purple-50 border-blue-200">
        <CardContent className="pt-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Brain className="w-8 h-8 text-blue-600" />
              <div>
                <h3 className="font-semibold text-gray-900">Decision as a Service Sub-Modules</h3>
                <p className="text-sm text-gray-600">Navigate between strategy tools</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <Link href="/strategy-viewer">
                <Button variant="outline" size="sm">
                  <Eye className="w-4 h-4 mr-2" />
                  View Strategies
                </Button>
              </Link>
              <Link href="/decision-analytics">
                <Button variant="outline" size="sm">
                  <BarChart3 className="w-4 h-4 mr-2" />
                  Analytics
                </Button>
              </Link>
              <Link href="/decision-service">
                <Button variant="outline" size="sm">
                  <ArrowRight className="w-4 h-4 mr-2" />
                  Overview
                </Button>
              </Link>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Strategy Creation Methods */}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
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
            activeMode === 'import' ? 'ring-2 ring-blue-500 bg-blue-50' : 'hover:bg-gray-50'
          }`}
          onClick={() => setActiveMode('import')}
        >
          <CardContent className="pt-6 text-center">
            <div className="w-12 h-12 bg-indigo-100 rounded-lg flex items-center justify-center mx-auto mb-3">
              <Upload className="w-6 h-6 text-indigo-600" />
            </div>
            <h3 className="font-semibold mb-2">Strategy Import</h3>
            <p className="text-sm text-gray-600">Import from existing fraud vendors</p>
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
            <p className="text-sm text-gray-600">Build custom policies and detection rules</p>
          </CardContent>
        </Card>
      </div>

      {/* Content Area */}
      <div className="space-y-6">
        {/* Strategy Import */}
        {activeMode === 'import' && (
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Upload className="w-5 h-5 text-indigo-600" />
                  Import Fraud Strategy from Existing Vendor
                </CardTitle>
                <CardDescription>
                  Seamlessly migrate your fraud prevention strategies from major vendors with automated mapping and validation
                </CardDescription>
              </CardHeader>
              <CardContent>
                {/* Progress Indicator */}
                <div className="mb-6">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-medium">Import Progress</span>
                    <span className="text-sm text-gray-500">Step {
                      importStep === 'vendor' ? '1' :
                      importStep === 'upload' ? '2' :
                      importStep === 'mapping' ? '3' :
                      importStep === 'validation' ? '4' : '5'
                    } of 5</span>
                  </div>
                  <Progress value={
                    importStep === 'vendor' ? 20 :
                    importStep === 'upload' ? 40 :
                    importStep === 'mapping' ? 60 :
                    importStep === 'validation' ? 80 : 100
                  } className="h-2" />
                </div>

                {/* Step 1: Vendor Selection */}
                {importStep === 'vendor' && (
                  <div className="space-y-6">
                    <h3 className="text-lg font-semibold">Select Source Vendor</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                      {[
                        { id: 'cybersource', name: 'CyberSource', logo: '🏢', supported: ['Rules', 'Profiles', 'Lists', 'Velocity'] },
                        { id: 'signifyd', name: 'Signifyd', logo: '🛡️', supported: ['ML Models', 'Rules', 'Profiles', 'Guarantees'] },
                        { id: 'riskified', name: 'Riskified', logo: '⚡', supported: ['AI Models', 'Rules', 'Blacklists', 'Chargeback'] },
                        { id: 'forter', name: 'Forter', logo: '🔒', supported: ['Identity Rules', 'Behavioral', 'Device', 'Network'] },
                        { id: 'kount', name: 'Kount (Equifax)', logo: '📊', supported: ['Velocity', 'Device ID', 'Rules', 'Personas'] },
                        { id: 'sift', name: 'Sift', logo: '🎯', supported: ['Workflows', 'ML Models', 'Rules', 'Content'] },
                        { id: 'featurespace', name: 'Featurespace ARIC', logo: '🧠', supported: ['Adaptive Models', 'Rules', 'Profiles'] },
                        { id: 'fico', name: 'FICO Falcon', logo: '🦅', supported: ['Neural Networks', 'Rules', 'Strategies'] },
                        { id: 'custom', name: 'Custom/Other', logo: '⚙️', supported: ['CSV Export', 'JSON', 'XML', 'API'] }
                      ].map((vendor) => (
                        <Card 
                          key={vendor.id}
                          className={`cursor-pointer transition-all hover:shadow-md ${
                            selectedVendor === vendor.id ? 'ring-2 ring-indigo-500 bg-indigo-50' : ''
                          }`}
                          onClick={() => setSelectedVendor(vendor.id)}
                        >
                          <CardHeader className="pb-2">
                            <div className="flex items-center gap-2">
                              <span className="text-2xl">{vendor.logo}</span>
                              <CardTitle className="text-base">{vendor.name}</CardTitle>
                            </div>
                          </CardHeader>
                          <CardContent>
                            <div className="space-y-2">
                              <p className="text-xs text-gray-600 font-medium">Supported Components:</p>
                              <div className="flex flex-wrap gap-1">
                                {vendor.supported.map((item) => (
                                  <Badge key={item} variant="outline" className="text-xs">
                                    {item}
                                  </Badge>
                                ))}
                              </div>
                            </div>
                          </CardContent>
                        </Card>
                      ))}
                    </div>
                    
                    {selectedVendor && (
                      <div className="flex justify-end">
                        <Button onClick={() => setImportStep('upload')}>
                          Continue to Upload
                        </Button>
                      </div>
                    )}
                  </div>
                )}

                {/* Step 2: File Upload */}
                {importStep === 'upload' && (
                  <div className="space-y-6">
                    <div className="flex items-center justify-between">
                      <h3 className="text-lg font-semibold">Upload Strategy Files</h3>
                      <Button variant="outline" onClick={() => setImportStep('vendor')}>
                        Back
                      </Button>
                    </div>
                    
                    <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center">
                      <Upload className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                      <h3 className="text-lg font-medium mb-2">Drop your strategy files here</h3>
                      <p className="text-gray-600 mb-4">
                        Upload rule configurations, velocity checks, profiles, and fraud lists from {selectedVendor}
                      </p>
                      <Button variant="outline">
                        Browse Files
                      </Button>
                    </div>
                    
                    <div className="bg-blue-50 rounded-lg p-4">
                      <h4 className="font-medium text-blue-900 mb-2">Supported File Types</h4>
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-2 text-sm text-blue-800">
                        <div>• CSV exports</div>
                        <div>• JSON configurations</div>
                        <div>• XML rule files</div>
                        <div>• Strategy backups</div>
                      </div>
                    </div>
                    
                    <div className="flex justify-end">
                      <Button onClick={() => setImportStep('mapping')}>
                        Process Files
                      </Button>
                    </div>
                  </div>
                )}

                {/* Step 3: Field Mapping */}
                {importStep === 'mapping' && (
                  <div className="space-y-6">
                    <div className="flex items-center justify-between">
                      <h3 className="text-lg font-semibold">Map Strategy Components</h3>
                      <Button variant="outline" onClick={() => setImportStep('upload')}>
                        Back
                      </Button>
                    </div>
                    
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                      <Card>
                        <CardHeader>
                          <CardTitle className="text-base">Source Strategy Components</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-3">
                          <div className="flex items-center justify-between p-2 bg-gray-50 rounded">
                            <span className="text-sm">Velocity Rules (12)</span>
                            <Badge variant="outline">Detected</Badge>
                          </div>
                          <div className="flex items-center justify-between p-2 bg-gray-50 rounded">
                            <span className="text-sm">Risk Profiles (8)</span>
                            <Badge variant="outline">Detected</Badge>
                          </div>
                          <div className="flex items-center justify-between p-2 bg-gray-50 rounded">
                            <span className="text-sm">Blacklists (3)</span>
                            <Badge variant="outline">Detected</Badge>
                          </div>
                          <div className="flex items-center justify-between p-2 bg-gray-50 rounded">
                            <span className="text-sm">Whitelists (2)</span>
                            <Badge variant="outline">Detected</Badge>
                          </div>
                        </CardContent>
                      </Card>
                      
                      <Card>
                        <CardHeader>
                          <CardTitle className="text-base">Target Acceptance Risk Fields</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-3">
                          <div className="flex items-center justify-between p-2 bg-green-50 rounded">
                            <span className="text-sm">Transaction Cohorts</span>
                            <Badge className="bg-green-100 text-green-800">Mapped</Badge>
                          </div>
                          <div className="flex items-center justify-between p-2 bg-green-50 rounded">
                            <span className="text-sm">Detection Rules</span>
                            <Badge className="bg-green-100 text-green-800">Mapped</Badge>
                          </div>
                          <div className="flex items-center justify-between p-2 bg-green-50 rounded">
                            <span className="text-sm">Negative Lists</span>
                            <Badge className="bg-green-100 text-green-800">Mapped</Badge>
                          </div>
                          <div className="flex items-center justify-between p-2 bg-green-50 rounded">
                            <span className="text-sm">Positive Lists</span>
                            <Badge className="bg-green-100 text-green-800">Mapped</Badge>
                          </div>
                        </CardContent>
                      </Card>
                    </div>
                    
                    <Card>
                      <CardHeader>
                        <CardTitle className="text-base">Field Mapping Configuration</CardTitle>
                      </CardHeader>
                      <CardContent>
                        <div className="space-y-4">
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                              <Label>Source Field: transaction_amount</Label>
                              <select className="w-full p-2 border border-gray-300 rounded-md mt-1">
                                <option>amount</option>
                                <option>transaction_value</option>
                                <option>payment_amount</option>
                              </select>
                            </div>
                            <div>
                              <Label>Source Field: user_email</Label>
                              <select className="w-full p-2 border border-gray-300 rounded-md mt-1">
                                <option>email</option>
                                <option>customer_email</option>
                                <option>user_identifier</option>
                              </select>
                            </div>
                          </div>
                          
                          <div className="bg-yellow-50 rounded-lg p-4">
                            <h4 className="font-medium text-yellow-900 mb-2">Mapping Suggestions</h4>
                            <p className="text-sm text-yellow-800">
                              Auto-mapping detected 87% field compatibility. Review suggested mappings before proceeding.
                            </p>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                    
                    <div className="flex justify-end">
                      <Button onClick={() => setImportStep('validation')}>
                        Validate Mapping
                      </Button>
                    </div>
                  </div>
                )}

                {/* Step 4: Validation */}
                {importStep === 'validation' && (
                  <div className="space-y-6">
                    <div className="flex items-center justify-between">
                      <h3 className="text-lg font-semibold">Validation & Conflict Resolution</h3>
                      <Button variant="outline" onClick={() => setImportStep('mapping')}>
                        Back
                      </Button>
                    </div>
                    
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                      <Card>
                        <CardHeader>
                          <CardTitle className="text-base flex items-center gap-2">
                            <CheckCircle className="w-5 h-5 text-green-600" />
                            Validation Passed
                          </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-2">
                          <div className="flex items-center justify-between text-sm">
                            <span>Data Integrity</span>
                            <Badge className="bg-green-100 text-green-800">✓ Valid</Badge>
                          </div>
                          <div className="flex items-center justify-between text-sm">
                            <span>Field Compatibility</span>
                            <Badge className="bg-green-100 text-green-800">✓ Compatible</Badge>
                          </div>
                          <div className="flex items-center justify-between text-sm">
                            <span>Business Logic</span>
                            <Badge className="bg-green-100 text-green-800">✓ Valid</Badge>
                          </div>
                        </CardContent>
                      </Card>
                      
                      <Card>
                        <CardHeader>
                          <CardTitle className="text-base flex items-center gap-2">
                            <AlertTriangle className="w-5 h-5 text-yellow-600" />
                            Conflicts Detected
                          </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-2">
                          <div className="flex items-center justify-between text-sm">
                            <span>Duplicate Rules</span>
                            <Badge className="bg-yellow-100 text-yellow-800">2 Found</Badge>
                          </div>
                          <div className="flex items-center justify-between text-sm">
                            <span>Threshold Mismatches</span>
                            <Badge className="bg-yellow-100 text-yellow-800">1 Found</Badge>
                          </div>
                          <Button size="sm" variant="outline" className="w-full mt-2">
                            Resolve Conflicts
                          </Button>
                        </CardContent>
                      </Card>
                    </div>
                    
                    <Card>
                      <CardHeader>
                        <CardTitle className="text-base">Import Summary</CardTitle>
                      </CardHeader>
                      <CardContent>
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
                          <div className="bg-blue-50 rounded-lg p-3">
                            <div className="text-2xl font-bold text-blue-600">12</div>
                            <div className="text-sm text-blue-800">Rules to Import</div>
                          </div>
                          <div className="bg-green-50 rounded-lg p-3">
                            <div className="text-2xl font-bold text-green-600">8</div>
                            <div className="text-sm text-green-800">Profiles to Import</div>
                          </div>
                          <div className="bg-purple-50 rounded-lg p-3">
                            <div className="text-2xl font-bold text-purple-600">5</div>
                            <div className="text-sm text-purple-800">Lists to Import</div>
                          </div>
                          <div className="bg-orange-50 rounded-lg p-3">
                            <div className="text-2xl font-bold text-orange-600">94%</div>
                            <div className="text-sm text-orange-800">Compatibility</div>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                    
                    <div className="flex justify-end">
                      <Button onClick={() => setImportStep('review')}>
                        Proceed to Review
                      </Button>
                    </div>
                  </div>
                )}

                {/* Step 5: Review & Finalize */}
                {importStep === 'review' && (
                  <div className="space-y-6">
                    <div className="flex items-center justify-between">
                      <h3 className="text-lg font-semibold">Review & Adjust Imported Strategy</h3>
                      <Button variant="outline" onClick={() => setImportStep('validation')}>
                        Back
                      </Button>
                    </div>
                    
                    <div className="bg-green-50 rounded-lg p-4 border border-green-200">
                      <div className="flex items-center gap-2 mb-2">
                        <CheckCircle className="w-5 h-5 text-green-600" />
                        <h4 className="font-medium text-green-900">Import Successfully Processed</h4>
                      </div>
                      <p className="text-sm text-green-800">
                        Your fraud strategy has been successfully imported and mapped to Acceptance Risk format. 
                        Review the configurations below and make any necessary adjustments.
                      </p>
                    </div>
                    
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                      <Card>
                        <CardHeader>
                          <CardTitle className="text-base">Imported Rules Preview</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-2">
                          <div className="p-2 bg-gray-50 rounded text-sm">
                            <div className="font-medium">Velocity Check - High Frequency</div>
                            <div className="text-gray-600">transactions_per_hour &gt; 5 AND account_age &lt; 30_days</div>
                          </div>
                          <div className="p-2 bg-gray-50 rounded text-sm">
                            <div className="font-medium">Geographic Risk - High Risk Countries</div>
                            <div className="text-gray-600">country IN high_risk_list AND amount &gt; 500</div>
                          </div>
                          <Button size="sm" variant="outline" className="w-full">
                            View All Rules (10 more)
                          </Button>
                        </CardContent>
                      </Card>
                      
                      <Card>
                        <CardHeader>
                          <CardTitle className="text-base">Performance Optimization</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-3">
                          <div className="space-y-2">
                            <Label>Strategy Performance Target</Label>
                            <select className="w-full p-2 border border-gray-300 rounded-md">
                              <option>Balanced (Default)</option>
                              <option>High Precision</option>
                              <option>High Recall</option>
                              <option>Low False Positives</option>
                            </select>
                          </div>
                          
                          <div className="space-y-2">
                            <Label>Monitoring Frequency</Label>
                            <select className="w-full p-2 border border-gray-300 rounded-md">
                              <option>Real-time</option>
                              <option>Hourly</option>
                              <option>Daily</option>
                            </select>
                          </div>
                        </CardContent>
                      </Card>
                    </div>
                    
                    <div className="flex gap-3">
                      <Button variant="outline" className="flex-1">
                        <Download className="w-4 h-4 mr-2" />
                        Export Configuration
                      </Button>
                      <Button variant="outline" className="flex-1">
                        <Eye className="w-4 h-4 mr-2" />
                        Test Strategy
                      </Button>
                      <Button className="flex-1">
                        <Zap className="w-4 h-4 mr-2" />
                        Deploy Strategy
                      </Button>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        )}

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
            {/* Guidance Section */}
            <Card className="bg-blue-50 border-blue-200">
              <CardContent className="pt-6">
                <div className="flex items-start gap-4">
                  <div className="w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center flex-shrink-0">
                    <Shield className="w-4 h-4 text-white" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-blue-900 mb-2">Manual Strategy Creation Guide</h3>
                    <p className="text-blue-800 text-sm mb-3">
                      Build your fraud prevention strategy in three steps. Follow the hierarchy: <strong>Strategy → Policies → Rules</strong>
                    </p>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                      <div className="flex items-center gap-2">
                        <div className="w-6 h-6 bg-blue-600 rounded-full flex items-center justify-center text-white text-xs font-bold">1</div>
                        <span className="text-blue-700"><strong>Strategy:</strong> Define high-level objectives and risk appetite</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <div className="w-6 h-6 bg-blue-600 rounded-full flex items-center justify-center text-white text-xs font-bold">2</div>
                        <span className="text-blue-700"><strong>Policies:</strong> Create targeted approaches for specific scenarios</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <div className="w-6 h-6 bg-blue-600 rounded-full flex items-center justify-center text-white text-xs font-bold">3</div>
                        <span className="text-blue-700"><strong>Rules:</strong> Implement detection logic within policies</span>
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Main Tabs */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Code className="w-5 h-5 text-purple-600" />
                  Manual Strategy Creation
                </CardTitle>
                <CardDescription>
                  Build your fraud prevention strategy step by step
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
                  <TabsList className="grid w-full grid-cols-3">
                    <TabsTrigger value="strategy" className="flex items-center gap-2">
                      <Shield className="w-4 h-4" />
                      Strategy
                    </TabsTrigger>
                    <TabsTrigger value="policies" className="flex items-center gap-2">
                      <Book className="w-4 h-4" />
                      Policies
                    </TabsTrigger>
                    <TabsTrigger value="rules" className="flex items-center gap-2">
                      <Layers className="w-4 h-4" />
                      Rules
                    </TabsTrigger>
                  </TabsList>
                  
                  {/* Strategy Tab */}
                  <TabsContent value="strategy" className="space-y-6 mt-6">
                    <div className="bg-gray-50 rounded-lg p-4 mb-4">
                      <div className="flex items-center gap-2 mb-2">
                        <Shield className="w-4 h-4 text-blue-600" />
                        <h4 className="font-medium text-gray-900">Strategy Configuration</h4>
                      </div>
                      <p className="text-sm text-gray-600">
                        Define your overall fraud prevention strategy with clear objectives, risk appetite, and success metrics. 
                        This forms the foundation for all your policies and rules.
                      </p>
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="space-y-4">
                        <div>
                          <Label htmlFor="strategy-name">Strategy Name *</Label>
                          <Input 
                            id="strategy-name" 
                            placeholder="e.g., Fraud Strategy 2025" 
                            defaultValue="Fraud Strategy 2025"
                          />
                          <p className="text-xs text-gray-500 mt-1">A descriptive name for your strategy</p>
                        </div>
                        <div>
                          <Label htmlFor="strategy-code">Strategy Code *</Label>
                          <div className="flex gap-2">
                            <Input 
                              id="strategy-code" 
                              placeholder="e.g., FS-2025" 
                              defaultValue="FS-2025"
                              className="flex-1"
                            />
                            <Button variant="outline" size="sm">
                              <Copy className="w-3 h-3" />
                            </Button>
                          </div>
                          <p className="text-xs text-gray-500 mt-1">Unique identifier for your strategy</p>
                        </div>
                        <div>
                          <Label htmlFor="owner">Strategy Owner *</Label>
                          <Input 
                            id="owner" 
                            placeholder="e.g., Risk Ops Team" 
                            defaultValue="Senior Fraud Strategist"
                          />
                          <p className="text-xs text-gray-500 mt-1">Person or team responsible for this strategy</p>
                        </div>
                        <div>
                          <Label htmlFor="review-cadence">Review Cadence</Label>
                          <select className="w-full p-2 border border-gray-300 rounded-md" defaultValue="Quarterly">
                            <option>Monthly</option>
                            <option>Quarterly</option>
                            <option>Semi-Annual</option>
                            <option>Annual</option>
                          </select>
                          <p className="text-xs text-gray-500 mt-1">How often to review and update this strategy</p>
                        </div>
                      </div>
                      <div className="space-y-4">
                        <div>
                          <Label htmlFor="objectives">Strategic Objectives *</Label>
                          <Textarea 
                            id="objectives" 
                            placeholder="Define your fraud prevention goals..."
                            className="h-20"
                            defaultValue="Reduce fraud losses to < 8 bps while maintaining > 95% approval rate"
                          />
                          <p className="text-xs text-gray-500 mt-1">Clear, measurable goals for fraud prevention</p>
                        </div>
                        <div>
                          <Label htmlFor="risk-appetite">Risk Appetite *</Label>
                          <select className="w-full p-2 border border-gray-300 rounded-md" defaultValue="Balanced">
                            <option>Conservative</option>
                            <option>Balanced</option>
                            <option>Aggressive</option>
                          </select>
                          <p className="text-xs text-gray-500 mt-1">Organization's tolerance for fraud risk vs. customer friction</p>
                        </div>
                        <div>
                          <Label htmlFor="kpis">Key Performance Indicators</Label>
                          <Textarea 
                            id="kpis" 
                            placeholder="e.g., Fraud rate < 0.08%, False positive rate < 2%, Customer satisfaction > 4.5/5"
                            className="h-20"
                          />
                          <p className="text-xs text-gray-500 mt-1">Specific metrics to track strategy effectiveness</p>
                        </div>
                      </div>
                    </div>
                    
                    <div className="flex justify-end pt-4 border-t">
                      <Button>
                        Save Strategy Configuration
                      </Button>
                    </div>
                  </TabsContent>

                  {/* Policies Tab */}
                  <TabsContent value="policies" className="space-y-6 mt-6">
                    <div className="bg-gray-50 rounded-lg p-4 mb-4">
                      <div className="flex items-center gap-2 mb-2">
                        <Book className="w-4 h-4 text-purple-600" />
                        <h4 className="font-medium text-gray-900">Policy Management</h4>
                      </div>
                      <p className="text-sm text-gray-600">
                        Create targeted policies for specific fraud scenarios. Each policy contains multiple rules and targets 
                        specific domains (Channel, Product, Region, etc.) with defined objectives and KPI targets.
                      </p>
                    </div>
                    
                    {/* Search and Filters */}
                    <div className="flex flex-col sm:flex-row gap-4 mb-6">
                      <div className="flex-1">
                        <div className="relative">
                          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                          <Input 
                            placeholder="Search policies by name, domain, scenario, or tags..."
                            className="pl-10"
                          />
                        </div>
                      </div>
                      <div className="flex gap-2">
                        <select className="p-2 border border-gray-300 rounded-md text-sm min-w-[120px]">
                          <option>All Domains</option>
                          <option>Channel</option>
                          <option>Customer</option>
                          <option>Product</option>
                          <option>Market</option>
                        </select>
                        <select className="p-2 border border-gray-300 rounded-md text-sm min-w-[120px]">
                          <option>All Statuses</option>
                          <option>Active</option>
                          <option>Draft</option>
                          <option>Archived</option>
                          <option>Review</option>
                        </select>
                      </div>
                    </div>

                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Badge variant="outline">3 Active</Badge>
                        <Badge variant="secondary">1 Draft</Badge>
                        <span className="text-sm text-gray-600">4 total policies</span>
                      </div>
                      <Dialog open={isCreatePolicyOpen} onOpenChange={setIsCreatePolicyOpen}>
                        <DialogTrigger asChild>
                          <Button>
                            <Plus className="w-4 h-4 mr-2" />
                            Create New Policy
                          </Button>
                        </DialogTrigger>
                        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
                          <DialogHeader>
                            <DialogTitle>Create New Policy</DialogTitle>
                            <DialogDescription>
                              Define a new policy for specific fraud scenarios with targeted rules and objectives.
                            </DialogDescription>
                          </DialogHeader>
                          
                          <div className="grid gap-6 py-4">
                            <div className="grid grid-cols-2 gap-4">
                              <div>
                                <Label htmlFor="policy-name">Policy Name *</Label>
                                <Input 
                                  id="policy-name" 
                                  placeholder="e.g., High-Risk MCC Controls"
                                />
                              </div>
                              <div>
                                <Label htmlFor="policy-code">Policy Code *</Label>
                                <Input 
                                  id="policy-code" 
                                  placeholder="e.g., RP-HRC-001"
                                />
                              </div>
                            </div>
                            
                            <div>
                              <Label htmlFor="policy-description">Description</Label>
                              <Textarea 
                                id="policy-description" 
                                placeholder="Describe the purpose and scope of this policy..."
                                className="h-20"
                              />
                            </div>
                            
                            <div className="grid grid-cols-2 gap-4">
                              <div>
                                <Label htmlFor="domain">Domain *</Label>
                                <select id="domain" className="w-full p-2 border border-gray-300 rounded-md">
                                  <option value="">Select Domain</option>
                                  <option>Channel</option>
                                  <option>Customer</option>
                                  <option>Product</option>
                                  <option>Market</option>
                                  <option>Network</option>
                                </select>
                              </div>
                              <div>
                                <Label htmlFor="channel">Channel</Label>
                                <select id="channel" className="w-full p-2 border border-gray-300 rounded-md">
                                  <option value="">Select Channel</option>
                                  <option>Card</option>
                                  <option>Wallet</option>
                                  <option>Bank Transfer</option>
                                  <option>Mobile</option>
                                  <option>Web</option>
                                </select>
                              </div>
                            </div>
                            
                            <div className="grid grid-cols-2 gap-4">
                              <div>
                                <Label htmlFor="scenario">Scenario</Label>
                                <select id="scenario" className="w-full p-2 border border-gray-300 rounded-md">
                                  <option value="">Select Scenario</option>
                                  <option>CNP</option>
                                  <option>P2P</option>
                                  <option>AuthN Step-Up</option>
                                  <option>Account Takeover</option>
                                  <option>Velocity</option>
                                  <option>Device Risk</option>
                                </select>
                              </div>
                              <div>
                                <Label htmlFor="region">Region</Label>
                                <select id="region" className="w-full p-2 border border-gray-300 rounded-md">
                                  <option value="">Select Region</option>
                                  <option>Global</option>
                                  <option>NA</option>
                                  <option>EMEA</option>
                                  <option>APAC</option>
                                  <option>LATAM</option>
                                </select>
                              </div>
                            </div>
                            
                            <div>
                              <Label htmlFor="objective">Objective</Label>
                              <select id="objective" className="w-full p-2 border border-gray-300 rounded-md">
                                <option value="">Select Objective</option>
                                <option>Loss Prevention</option>
                                <option>Customer Experience</option>
                                <option>Compliance</option>
                                <option>Operational Efficiency</option>
                                <option>Risk Mitigation</option>
                              </select>
                            </div>

                            {/* Activation & Expiration Dates */}
                            <div className="grid grid-cols-2 gap-4">
                              <div>
                                <Label htmlFor="activation-date">Activation Date *</Label>
                                <Input 
                                  id="activation-date" 
                                  type="date"
                                  defaultValue={new Date().toISOString().split('T')[0]}
                                />
                                <p className="text-xs text-gray-500 mt-1">When this policy becomes active</p>
                              </div>
                              <div>
                                <Label htmlFor="expiration-date">Expiration Date</Label>
                                <Input 
                                  id="expiration-date" 
                                  type="date"
                                  min={new Date().toISOString().split('T')[0]}
                                />
                                <p className="text-xs text-gray-500 mt-1">When this policy expires (optional)</p>
                              </div>
                            </div>
                            
                            {/* Transaction Fields Configuration */}
                            <div>
                              <Label className="text-sm font-medium">Transaction Fields & Attributes</Label>
                              <p className="text-xs text-gray-500 mb-3">
                                Select the transaction fields this policy will analyze. This provides granular control for rule creation.
                              </p>
                              
                              <div className="space-y-4">
                                {/* Core Transaction Fields */}
                                <div>
                                  <Label className="text-xs font-medium text-gray-700 mb-2 block">CORE TRANSACTION DATA</Label>
                                  <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                                    {[
                                      'Transaction Amount', 'Currency Code', 'Transaction ID', 'Merchant ID', 
                                      'MCC (Merchant Category)', 'Transaction Type', 'Authorization Code', 'Response Code'
                                    ].map((field) => (
                                      <label key={field} className="flex items-center space-x-2 text-xs">
                                        <input type="checkbox" className="rounded" defaultChecked={['Transaction Amount', 'Currency Code', 'MCC (Merchant Category)'].includes(field)} />
                                        <span>{field}</span>
                                      </label>
                                    ))}
                                  </div>
                                </div>

                                {/* Customer & Account Fields */}
                                <div>
                                  <Label className="text-xs font-medium text-gray-700 mb-2 block">CUSTOMER & ACCOUNT DATA</Label>
                                  <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                                    {[
                                      'Customer ID', 'Account Number', 'Card Number (Masked)', 'Account Age', 
                                      'Customer Risk Score', 'Account Status', 'Customer Segment', 'KYC Status'
                                    ].map((field) => (
                                      <label key={field} className="flex items-center space-x-2 text-xs">
                                        <input type="checkbox" className="rounded" defaultChecked={['Customer ID', 'Customer Risk Score'].includes(field)} />
                                        <span>{field}</span>
                                      </label>
                                    ))}
                                  </div>
                                </div>

                                {/* Device & Channel Fields */}
                                <div>
                                  <Label className="text-xs font-medium text-gray-700 mb-2 block">DEVICE & CHANNEL DATA</Label>
                                  <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                                    {[
                                      'IP Address', 'Device ID', 'Device Type', 'Browser', 
                                      'Operating System', 'Mobile App Version', 'Device Risk Score', 'Session ID'
                                    ].map((field) => (
                                      <label key={field} className="flex items-center space-x-2 text-xs">
                                        <input type="checkbox" className="rounded" defaultChecked={['IP Address', 'Device Risk Score'].includes(field)} />
                                        <span>{field}</span>
                                      </label>
                                    ))}
                                  </div>
                                </div>

                                {/* Location & Geographic Fields */}
                                <div>
                                  <Label className="text-xs font-medium text-gray-700 mb-2 block">LOCATION & GEOGRAPHIC DATA</Label>
                                  <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                                    {[
                                      'Country Code', 'City', 'State/Province', 'Postal Code', 
                                      'Latitude/Longitude', 'Time Zone', 'IP Geolocation', 'Merchant Location'
                                    ].map((field) => (
                                      <label key={field} className="flex items-center space-x-2 text-xs">
                                        <input type="checkbox" className="rounded" defaultChecked={['Country Code', 'IP Geolocation'].includes(field)} />
                                        <span>{field}</span>
                                      </label>
                                    ))}
                                  </div>
                                </div>

                                {/* Velocity & Behavioral Fields */}
                                <div>
                                  <Label className="text-xs font-medium text-gray-700 mb-2 block">VELOCITY & BEHAVIORAL DATA</Label>
                                  <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                                    {[
                                      'Transaction Count (1hr)', 'Transaction Count (24hr)', 'Amount Velocity (1hr)', 'Amount Velocity (24hr)', 
                                      'Unique Merchants (24hr)', 'Failed Attempts', 'Time Since Last Transaction', 'Average Transaction Amount'
                                    ].map((field) => (
                                      <label key={field} className="flex items-center space-x-2 text-xs">
                                        <input type="checkbox" className="rounded" defaultChecked={['Transaction Count (24hr)', 'Amount Velocity (24hr)'].includes(field)} />
                                        <span>{field}</span>
                                      </label>
                                    ))}
                                  </div>
                                </div>

                                {/* Authentication & Security Fields */}
                                <div>
                                  <Label className="text-xs font-medium text-gray-700 mb-2 block">AUTHENTICATION & SECURITY DATA</Label>
                                  <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                                    {[
                                      '3DS Status', 'CVV Result', 'AVS Result', 'Authentication Method', 
                                      'Step-Up Challenge Result', 'Biometric Score', 'Token Type', 'Encryption Status'
                                    ].map((field) => (
                                      <label key={field} className="flex items-center space-x-2 text-xs">
                                        <input type="checkbox" className="rounded" defaultChecked={['3DS Status', 'CVV Result'].includes(field)} />
                                        <span>{field}</span>
                                      </label>
                                    ))}
                                  </div>
                                </div>

                                {/* Network & Processing Fields */}
                                <div>
                                  <Label className="text-xs font-medium text-gray-700 mb-2 block">NETWORK & PROCESSING DATA</Label>
                                  <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                                    {[
                                      'Network (Card Scheme)', 'BIN Range', 'Issuer Country', 'Acquirer ID', 
                                      'Processing Time', 'Network Response', 'Interchange Category', 'Card Product Type'
                                    ].map((field) => (
                                      <label key={field} className="flex items-center space-x-2 text-xs">
                                        <input type="checkbox" className="rounded" defaultChecked={['Network (Card Scheme)', 'BIN Range'].includes(field)} />
                                        <span>{field}</span>
                                      </label>
                                    ))}
                                  </div>
                                </div>
                              </div>
                            </div>

                            <div>
                              <Label htmlFor="tags">Tags</Label>
                              <div className="space-y-2">
                                <div className="flex gap-2">
                                  <Input 
                                    id="tag-input"
                                    placeholder="Add tags (press Enter to add)"
                                    value={tagInput}
                                    onChange={(e) => setTagInput(e.target.value)}
                                    onKeyDown={(e) => {
                                      if (e.key === 'Enter' && tagInput.trim()) {
                                        e.preventDefault();
                                        if (!newPolicyTags.includes(tagInput.trim())) {
                                          setNewPolicyTags([...newPolicyTags, tagInput.trim()]);
                                        }
                                        setTagInput('');
                                      }
                                    }}
                                  />
                                  <Button 
                                    type="button" 
                                    variant="outline"
                                    onClick={() => {
                                      if (tagInput.trim() && !newPolicyTags.includes(tagInput.trim())) {
                                        setNewPolicyTags([...newPolicyTags, tagInput.trim()]);
                                        setTagInput('');
                                      }
                                    }}
                                  >
                                    Add
                                  </Button>
                                </div>
                                {newPolicyTags.length > 0 && (
                                  <div className="flex gap-1 flex-wrap">
                                    {newPolicyTags.map((tag, index) => (
                                      <Badge 
                                        key={index} 
                                        variant="secondary" 
                                        className="text-xs cursor-pointer"
                                        onClick={() => {
                                          setNewPolicyTags(newPolicyTags.filter((_, i) => i !== index));
                                        }}
                                      >
                                        {tag} ×
                                      </Badge>
                                    ))}
                                  </div>
                                )}
                                <p className="text-xs text-gray-500">
                                  Add tags to help categorize and search for this policy (e.g., high-risk, velocity-controls, regional)
                                </p>
                              </div>
                            </div>
                          </div>
                          
                          <DialogFooter>
                            <Button variant="outline" onClick={() => setIsCreatePolicyOpen(false)}>
                              Cancel
                            </Button>
                            <Button onClick={() => {
                              // Handle policy creation
                              setIsCreatePolicyOpen(false);
                              setNewPolicyTags([]);
                              setTagInput('');
                            }}>
                              Create Policy
                            </Button>
                          </DialogFooter>
                        </DialogContent>
                      </Dialog>
                    </div>
                    
                    <div className="space-y-2">
                      {/* Playbook 1 */}
                      <Card className="border-l-4 border-l-blue-500">
                        <CardContent className="pt-3 pb-3">
                          <div className="flex items-start justify-between mb-2">
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center gap-2 mb-1">
                                <h4 className="font-medium text-sm">CNP High-Risk MCCs | NA | Loss &lt; 8 bps</h4>
                                <Badge className="bg-green-100 text-green-800 text-xs">Active</Badge>
                                <Badge variant="outline" className="text-xs">v1.0</Badge>
                              </div>
                              <p className="text-xs text-gray-600 mb-2">Card not present transactions for high-risk merchant categories</p>
                              
                              {/* Inline metadata */}
                              <div className="flex items-center gap-3 text-xs text-gray-500 mb-2">
                                <span><strong>Domain:</strong> Channel</span>
                                <span><strong>Channel:</strong> Card</span>
                                <span><strong>Scenario:</strong> CNP</span>
                                <span><strong>Region:</strong> NA</span>
                              </div>
                              
                              {/* Tags inline */}
                              <div className="flex gap-1 flex-wrap mb-2">
                                <Badge variant="secondary" className="text-xs px-1 py-0">high-risk</Badge>
                                <Badge variant="secondary" className="text-xs px-1 py-0">e-commerce</Badge>
                                <Badge variant="secondary" className="text-xs px-1 py-0">mcc-filtering</Badge>
                                <Badge variant="secondary" className="text-xs px-1 py-0">loss-prevention</Badge>
                              </div>
                            </div>
                            
                            <DropdownMenu>
                              <DropdownMenuTrigger asChild>
                                <Button variant="ghost" size="sm" className="h-6 w-6 p-0">
                                  <MoreHorizontal className="w-3 h-3" />
                                </Button>
                              </DropdownMenuTrigger>
                              <DropdownMenuContent>
                                <DropdownMenuItem>
                                  <Edit className="w-3 h-3 mr-2" />
                                  Edit Details
                                </DropdownMenuItem>
                                <DropdownMenuItem>
                                  <Eye className="w-3 h-3 mr-2" />
                                  View Rules
                                </DropdownMenuItem>
                                <DropdownMenuItem>
                                  <Clock className="w-3 h-3 mr-2" />
                                  History
                                </DropdownMenuItem>
                              </DropdownMenuContent>
                            </DropdownMenu>
                          </div>
                          
                          {/* Footer with actions */}
                          <div className="flex items-center justify-between text-xs text-gray-500 pt-2 border-t">
                            <span className="truncate">FS-Channel-Card-CNP-NA-Loss-v1.0-2025Q3</span>
                            <div className="flex items-center gap-2 flex-shrink-0">
                              <Button 
                                variant="outline" 
                                size="sm" 
                                className="text-xs h-5 px-2"
                                onClick={() => {
                                  setActiveTab('rules');
                                  setSelectedPolicyFilter('CNP High-Risk MCCs');
                                }}
                              >
                                <Eye className="w-3 h-3 mr-1" />
                                3 Rules
                              </Button>
                              <span className="text-gray-400">•</span>
                              <span className="text-xs">Risk Ops</span>
                            </div>
                          </div>
                        </CardContent>
                      </Card>

                      {/* Playbook 2 */}
                      <Card className="border-l-4 border-l-orange-500">
                        <CardContent className="pt-3 pb-3">
                          <div className="flex items-start justify-between mb-2">
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center gap-2 mb-1">
                                <h4 className="font-medium text-sm">Account Takeover Protection | Global</h4>
                                <Badge className="bg-green-100 text-green-800 text-xs">Active</Badge>
                                <Badge variant="outline" className="text-xs">v2.1</Badge>
                              </div>
                              <p className="text-xs text-gray-600 mb-2">Multi-layered ATO prevention with behavioral analysis</p>
                              
                              {/* Inline metadata */}
                              <div className="flex items-center gap-3 text-xs text-gray-500 mb-2">
                                <span><strong>Domain:</strong> Customer</span>
                                <span><strong>Channel:</strong> Wallet</span>
                                <span><strong>Scenario:</strong> AuthN Step-Up</span>
                                <span><strong>Region:</strong> Global</span>
                              </div>
                              
                              {/* Tags inline */}
                              <div className="flex gap-1 flex-wrap mb-2">
                                <Badge variant="secondary" className="text-xs px-1 py-0">account-takeover</Badge>
                                <Badge variant="secondary" className="text-xs px-1 py-0">behavioral-analytics</Badge>
                                <Badge variant="secondary" className="text-xs px-1 py-0">step-up-auth</Badge>
                                <Badge variant="secondary" className="text-xs px-1 py-0">customer-experience</Badge>
                              </div>
                            </div>
                            
                            <DropdownMenu>
                              <DropdownMenuTrigger asChild>
                                <Button variant="ghost" size="sm" className="h-6 w-6 p-0">
                                  <MoreHorizontal className="w-3 h-3" />
                                </Button>
                              </DropdownMenuTrigger>
                              <DropdownMenuContent>
                                <DropdownMenuItem>
                                  <Edit className="w-3 h-3 mr-2" />
                                  Edit Details
                                </DropdownMenuItem>
                                <DropdownMenuItem>
                                  <Eye className="w-3 h-3 mr-2" />
                                  View Rules
                                </DropdownMenuItem>
                                <DropdownMenuItem>
                                  <Clock className="w-3 h-3 mr-2" />
                                  History
                                </DropdownMenuItem>
                              </DropdownMenuContent>
                            </DropdownMenu>
                          </div>
                          
                          {/* Footer with actions */}
                          <div className="flex items-center justify-between text-xs text-gray-500 pt-2 border-t">
                            <span className="truncate">FS-Customer-Wallet-AuthN-Global-CX-v2.1-2025Q3</span>
                            <div className="flex items-center gap-2 flex-shrink-0">
                              <Button 
                                variant="outline" 
                                size="sm" 
                                className="text-xs h-5 px-2"
                                onClick={() => {
                                  setActiveTab('rules');
                                  setSelectedPolicyFilter('Account Takeover Protection');
                                }}
                              >
                                <Eye className="w-3 h-3 mr-1" />
                                5 Rules
                              </Button>
                              <span className="text-gray-400">•</span>
                              <span className="text-xs">Identity Team</span>
                            </div>
                          </div>
                        </CardContent>
                      </Card>

                      {/* Draft Playbook */}
                      <Card className="border-l-4 border-l-gray-300 opacity-75">
                        <CardContent className="pt-3 pb-3">
                          <div className="flex items-start justify-between mb-2">
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center gap-2 mb-1">
                                <h4 className="font-medium text-sm">P2P Velocity Controls | EMEA</h4>
                                <Badge variant="secondary" className="text-xs">Draft</Badge>
                                <Badge variant="outline" className="text-xs">v1.0</Badge>
                              </div>
                              <p className="text-xs text-gray-600 mb-2">Peer-to-peer transaction monitoring for European markets</p>
                              
                              {/* Inline metadata */}
                              <div className="flex items-center gap-3 text-xs text-gray-500 mb-2">
                                <span><strong>Domain:</strong> Channel</span>
                                <span><strong>Channel:</strong> Wallet</span>
                                <span><strong>Scenario:</strong> P2P</span>
                                <span><strong>Region:</strong> EMEA</span>
                              </div>
                              
                              {/* Tags inline */}
                              <div className="flex gap-1 flex-wrap mb-2">
                                <Badge variant="secondary" className="text-xs px-1 py-0">velocity-controls</Badge>
                                <Badge variant="secondary" className="text-xs px-1 py-0">p2p-monitoring</Badge>
                                <Badge variant="secondary" className="text-xs px-1 py-0">regional-rules</Badge>
                                <Badge variant="secondary" className="text-xs px-1 py-0">draft</Badge>
                              </div>
                            </div>
                            
                            <DropdownMenu>
                              <DropdownMenuTrigger asChild>
                                <Button variant="ghost" size="sm" className="h-6 w-6 p-0">
                                  <MoreHorizontal className="w-3 h-3" />
                                </Button>
                              </DropdownMenuTrigger>
                              <DropdownMenuContent>
                                <DropdownMenuItem>
                                  <Edit className="w-3 h-3 mr-2" />
                                  Continue Editing
                                </DropdownMenuItem>
                                <DropdownMenuItem>
                                  <Send className="w-3 h-3 mr-2" />
                                  Submit for Review
                                </DropdownMenuItem>
                                <DropdownMenuItem className="text-red-600">
                                  <Trash className="w-3 h-3 mr-2" />
                                  Delete Draft
                                </DropdownMenuItem>
                              </DropdownMenuContent>
                            </DropdownMenu>
                          </div>
                          
                          {/* Footer with actions */}
                          <div className="flex items-center justify-between text-xs text-gray-500 pt-2 border-t">
                            <span className="truncate">FS-Channel-Wallet-P2P-EMEA-Loss-v1.0-2025Q4</span>
                            <div className="flex items-center gap-2 flex-shrink-0">
                              <Button 
                                variant="outline" 
                                size="sm" 
                                className="text-xs h-5 px-2"
                                onClick={() => {
                                  setActiveTab('rules');
                                  setSelectedPolicyFilter('P2P Velocity Controls');
                                }}
                              >
                                <Eye className="w-3 h-3 mr-1" />
                                2 Rules
                              </Button>
                              <span className="text-gray-400">•</span>
                              <span className="text-xs">EMEA Risk Team</span>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    </div>
                  </TabsContent>

                  {/* Rules Tab */}
                  <TabsContent value="rules" className="space-y-6 mt-6">
                    <div className="bg-gray-50 rounded-lg p-4 mb-4">
                      <div className="flex items-center gap-2 mb-2">
                        <Layers className="w-4 h-4 text-green-600" />
                        <h4 className="font-medium text-gray-900">Rule Management</h4>
                      </div>
                      <p className="text-sm text-gray-600">
                        View and manage all rules across your policies. Rules define the specific logic for fraud detection 
                        and can be reused across multiple policies for consistency.
                      </p>
                    </div>
                    
                    <div className="flex items-center justify-between mb-4">
                      <div className="flex items-center gap-4">
                        <select 
                          className="p-2 border border-gray-300 rounded-md text-sm"
                          value={selectedPolicyFilter}
                          onChange={(e) => setSelectedPolicyFilter(e.target.value)}
                        >
                          <option>All Policies</option>
                          <option>CNP High-Risk MCCs</option>
                          <option>Account Takeover Protection</option>
                          <option>P2P Velocity Controls</option>
                        </select>
                        <select className="p-2 border border-gray-300 rounded-md text-sm">
                          <option>All Types</option>
                          <option>Deterministic</option>
                          <option>ML Threshold</option>
                          <option>Step-Up</option>
                          <option>Case Routing</option>
                        </select>
                      </div>
                      <Button onClick={() => setIsCreateRuleOpen(true)}>
                        <Plus className="w-4 h-4 mr-2" />
                        Create New Rule
                      </Button>
                    </div>

                    {/* Search Bar */}
                    <div className="mb-4">
                      <div className="relative">
                        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                        <Input
                          placeholder="Search rules by name, logic, inputs, or owner..."
                          value={ruleSearchTerm}
                          onChange={(e) => setRuleSearchTerm(e.target.value)}
                          className="pl-10"
                        />
                      </div>
                    </div>
                    
                    {/* Filtered notice */}
                    {(selectedPolicyFilter !== 'All Policies' || ruleSearchTerm) && (
                      <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 mb-4">
                        <div className="flex items-center gap-2">
                          <Filter className="w-4 h-4 text-blue-600" />
                          <span className="text-sm font-medium text-blue-900">
                            {selectedPolicyFilter !== 'All Policies' && !ruleSearchTerm && `Showing rules for: ${selectedPolicyFilter}`}
                            {selectedPolicyFilter !== 'All Policies' && ruleSearchTerm && `Filtering ${selectedPolicyFilter} rules by: "${ruleSearchTerm}"`}
                            {selectedPolicyFilter === 'All Policies' && ruleSearchTerm && `Searching all rules for: "${ruleSearchTerm}"`}
                          </span>
                        </div>
                      </div>
                    )}

                    {/* Rules Table */}
                    <div className="border border-gray-200 rounded-lg overflow-hidden">
                      <div className="overflow-x-auto">
                        <table className="w-full">
                          <thead className="bg-gray-50 border-b border-gray-200">
                            <tr>
                              <th className="text-left p-3 text-xs font-medium text-gray-500 uppercase">ID</th>
                              <th className="text-left p-3 text-xs font-medium text-gray-500 uppercase">Name & Description</th>
                              <th className="text-left p-3 text-xs font-medium text-gray-500 uppercase">Logic</th>
                              <th className="text-left p-3 text-xs font-medium text-gray-500 uppercase">Tags</th>
                              <th className="text-left p-3 text-xs font-medium text-gray-500 uppercase">Status</th>
                              <th className="text-left p-3 text-xs font-medium text-gray-500 uppercase">Policy</th>
                              <th className="text-left p-3 text-xs font-medium text-gray-500 uppercase">Owner</th>
                              <th className="text-left p-3 text-xs font-medium text-gray-500 uppercase">Actions</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-gray-200">
                            {/* All Rules Combined and Filtered */}
                            {[
                              // CNP High-Risk MCCs Rules
                              ...(selectedPolicyFilter === 'All Policies' || selectedPolicyFilter === 'CNP High-Risk MCCs' ? [
                                {
                                  id: 'DR-012',
                                  fullId: 'CTRL-Card-CNP-DeviceRisk-012',
                                  name: 'Device Risk Score Check',
                                  description: 'High-risk device detection for card-not-present transactions',
                                  logic: 'if device_score ≥ 85 decline',
                                  type: 'Deterministic',
                                  status: 'Active',
                                  policy: 'CNP High-Risk MCCs',
                                  owner: 'Risk Ops – Cards',
                                  version: 'v1.2',
                                  killswitch: 'ON',
                                  tags: ['device-risk', 'cnp', 'deterministic']
                                },
                                {
                                  id: '3DS-027',
                                  fullId: 'CTRL-Card-CNP-3DS-StepUp-027',
                                  name: '3DS Step-Up Challenge',
                                  description: 'Risk-based 3D Secure authentication',
                                  logic: 'if risk_score 60–84 → 3DS',
                                  type: 'Step-Up',
                                  status: 'Active',
                                  policy: 'CNP High-Risk MCCs',
                                  owner: 'Risk Ops – Cards',
                                  version: 'v2.0',
                                  killswitch: 'A/B Testing',
                                  tags: ['3ds', 'step-up', 'authentication']
                                },
                                {
                                  id: 'MCC-041',
                                  fullId: 'CTRL-Card-CNP-MCC-Threshold-041',
                                  name: 'High-Risk MCC Filter',
                                  description: 'Transaction blocking for elevated risk merchant categories',
                                  logic: 'if mcc in [5993, 7995, 4816] decline',
                                  type: 'Deterministic',
                                  status: 'Active',
                                  policy: 'CNP High-Risk MCCs',
                                  owner: 'Risk Ops – Cards',
                                  version: 'v1.0',
                                  killswitch: 'ON',
                                  tags: ['mcc', 'merchant', 'high-risk']
                                }
                              ] : []),
                              // Account Takeover Protection Rules
                              ...(selectedPolicyFilter === 'All Policies' || selectedPolicyFilter === 'Account Takeover Protection' ? [
                                {
                                  id: 'ATO-089',
                                  fullId: 'CTRL-Customer-ATO-Behavioral-089',
                                  name: 'Behavioral Anomaly Detection',
                                  description: 'ML-based user behavior analysis for account takeover signals',
                                  logic: 'if ato_ml_score ≥ 0.75 → stepup',
                                  type: 'ML Threshold',
                                  status: 'Active',
                                  policy: 'Account Takeover Protection',
                                  owner: 'Identity Team',
                                  version: 'v2.1',
                                  killswitch: 'A/B Testing',
                                  tags: ['behavioral', 'ml-score', 'ato']
                                },
                                {
                                  id: 'LV-124',
                                  fullId: 'CTRL-Customer-ATO-Login-Velocity-124',
                                  name: 'Login Velocity Monitor',
                                  description: 'Detect rapid login attempts across multiple accounts',
                                  logic: 'if login_attempts_5min > 15 → block',
                                  type: 'Deterministic',
                                  status: 'Active',
                                  policy: 'Account Takeover Protection',
                                  owner: 'Identity Team',
                                  version: 'v1.3',
                                  killswitch: 'ON',
                                  tags: ['velocity', 'login', 'blocking']
                                },
                                {
                                  id: 'ND-067',
                                  fullId: 'CTRL-Customer-ATO-Device-New-067',
                                  name: 'New Device Detection',
                                  description: 'Flag transactions from unrecognized devices',
                                  logic: 'if device_seen_before = false → challenge',
                                  type: 'Step-Up',
                                  status: 'Active',
                                  policy: 'Account Takeover Protection',
                                  owner: 'Identity Team',
                                  version: 'v2.0',
                                  killswitch: 'ON',
                                  tags: ['device', 'new-device', 'challenge']
                                },
                                {
                                  id: 'LJ-203',
                                  fullId: 'CTRL-Customer-ATO-Location-Jump-203',
                                  name: 'Impossible Location Jump',
                                  description: 'Detect geographically impossible login sequences',
                                  logic: 'if location_jump_impossible = true → decline',
                                  type: 'Deterministic',
                                  status: 'Active',
                                  policy: 'Account Takeover Protection',
                                  owner: 'Identity Team',
                                  version: 'v1.1',
                                  killswitch: 'ON',
                                  tags: ['location', 'geographic', 'impossible']
                                },
                                {
                                  id: 'CS-178',
                                  fullId: 'CTRL-Customer-ATO-Credential-Stuff-178',
                                  name: 'Credential Stuffing Detection',
                                  description: 'Identify patterns of credential stuffing attacks',
                                  logic: 'if failed_logins_pattern_match > 0.8 → block',
                                  type: 'ML Threshold',
                                  status: 'Active',
                                  policy: 'Account Takeover Protection',
                                  owner: 'Identity Team',
                                  version: 'v1.4',
                                  killswitch: 'A/B Testing',
                                  tags: ['credential-stuffing', 'pattern-match', 'blocking']
                                }
                              ] : []),
                              // P2P Velocity Controls Rules
                              ...(selectedPolicyFilter === 'All Policies' || selectedPolicyFilter === 'P2P Velocity Controls' ? [
                                {
                                  id: 'P2P-156',
                                  fullId: 'CTRL-Wallet-P2P-Velocity-156',
                                  name: 'P2P Transaction Velocity',
                                  description: 'Peer-to-peer transaction frequency monitoring',
                                  logic: 'if p2p_count_24h > 10 decline',
                                  type: 'Deterministic',
                                  status: 'Draft',
                                  policy: 'P2P Velocity Controls',
                                  owner: 'EMEA Risk Team',
                                  version: 'v1.0',
                                  killswitch: 'Draft Mode',
                                  tags: ['p2p', 'velocity', 'frequency']
                                },
                                {
                                  id: 'P2P-287',
                                  fullId: 'CTRL-Wallet-P2P-Amount-287',
                                  name: 'P2P Amount Limits',
                                  description: 'Daily and weekly P2P transaction amount controls',
                                  logic: 'if p2p_amount_24h > 5000 → stepup',
                                  type: 'Step-Up',
                                  status: 'Draft',
                                  policy: 'P2P Velocity Controls',
                                  owner: 'EMEA Risk Team',
                                  version: 'v1.0',
                                  killswitch: 'Draft Mode',
                                  tags: ['p2p', 'amount-limits', 'daily-limits']
                                }
                              ] : [])
                            ].filter(rule => 
                              !ruleSearchTerm || 
                              rule.name.toLowerCase().includes(ruleSearchTerm.toLowerCase()) ||
                              rule.description.toLowerCase().includes(ruleSearchTerm.toLowerCase()) ||
                              rule.logic.toLowerCase().includes(ruleSearchTerm.toLowerCase()) ||
                              rule.owner.toLowerCase().includes(ruleSearchTerm.toLowerCase()) ||
                              rule.id.toLowerCase().includes(ruleSearchTerm.toLowerCase()) ||
                              rule.tags?.some(tag => tag.toLowerCase().includes(ruleSearchTerm.toLowerCase()))
                            ).map((rule) => (
                              <tr key={rule.fullId} className="hover:bg-gray-50">
                                <td className="p-3">
                                  <span className="text-sm font-mono text-blue-600">{rule.id}</span>
                                </td>
                                <td className="p-3">
                                  <div>
                                    <div className="font-medium text-sm">{rule.name}</div>
                                    <div className="text-xs text-gray-600">{rule.description}</div>
                                  </div>
                                </td>
                                <td className="p-3">
                                  <div className="font-mono text-xs text-gray-700 max-w-xs">
                                    {rule.logic}
                                  </div>
                                </td>
                                <td className="p-3">
                                  <div className="flex gap-1 flex-wrap">
                                    {rule.tags?.map((tag) => (
                                      <Badge key={tag} variant="secondary" className="text-xs">{tag}</Badge>
                                    ))}
                                  </div>
                                </td>
                                <td className="p-3">
                                  <Badge className={`text-xs ${rule.status === 'Active' ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-700'}`}>
                                    {rule.status}
                                  </Badge>
                                </td>
                                <td className="p-3 text-sm">{rule.policy}</td>
                                <td className="p-3 text-sm">{rule.owner}</td>
                                <td className="p-3">
                                  <div className="flex items-center gap-1">
                                    <Button 
                                      variant="ghost" 
                                      size="sm" 
                                      className="h-6 w-6 p-0"
                                      onClick={() => setEditingRule(rule.fullId)}
                                    >
                                      <Edit className="w-3 h-3" />
                                    </Button>
                                    <DropdownMenu>
                                      <DropdownMenuTrigger asChild>
                                        <Button variant="ghost" size="sm" className="h-6 w-6 p-0">
                                          <MoreHorizontal className="w-3 h-3" />
                                        </Button>
                                      </DropdownMenuTrigger>
                                      <DropdownMenuContent>
                                        <DropdownMenuItem>
                                          <Eye className="w-3 h-3 mr-2" />
                                          View Details
                                        </DropdownMenuItem>
                                        <DropdownMenuItem>
                                          <Clock className="w-3 h-3 mr-2" />
                                          Version History
                                        </DropdownMenuItem>
                                        <DropdownMenuItem>
                                          <Copy className="w-3 h-3 mr-2" />
                                          Duplicate Rule
                                        </DropdownMenuItem>
                                      </DropdownMenuContent>
                                    </DropdownMenu>
                                  </div>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>

                    {/* Edit Rule Modal */}
                    {editingRule && (
                      <Dialog open={!!editingRule} onOpenChange={() => setEditingRule(null)}>
                        <DialogContent className="max-w-7xl max-h-[90vh] overflow-y-auto">
                          <DialogHeader>
                            <DialogTitle>Edit Rule - Device Risk Score Check</DialogTitle>
                            <DialogDescription>
                              Modify the rule configuration and logic with AI assistance.
                            </DialogDescription>
                          </DialogHeader>
                          
                          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                            {/* Rule Configuration - Left Column */}
                            <div className="lg:col-span-2 space-y-6">
                              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div className="space-y-4">
                                  <div>
                                    <Label htmlFor="rule-name">Rule Name</Label>
                                    <Input id="rule-name" placeholder="Enter rule name" defaultValue="Device Risk Score Check" />
                                  </div>
                                  <div>
                                    <Label htmlFor="rule-description">Description</Label>
                                    <Textarea id="rule-description" placeholder="Describe the rule purpose" defaultValue="High-risk device detection for card-not-present transactions" />
                                  </div>
                                  <div className="grid grid-cols-2 gap-4">
                                    <div>
                                      <Label htmlFor="rule-activation-date">Activation Date *</Label>
                                      <Input 
                                        id="rule-activation-date" 
                                        type="date"
                                        defaultValue={new Date().toISOString().split('T')[0]}
                                      />
                                    </div>
                                    <div>
                                      <Label htmlFor="rule-expiration-date">Expiration Date</Label>
                                      <Input 
                                        id="rule-expiration-date" 
                                        type="date"
                                        min={new Date().toISOString().split('T')[0]}
                                      />
                                    </div>
                                  </div>
                                  <div>
                                    <Label>Rule Logic Builder</Label>
                                    <div className="border rounded-lg p-4 space-y-4">
                                      {/* Builder Mode Tabs */}
                                      <div className="flex gap-2 mb-4">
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

                                      {/* Classic Builder Mode */}
                                      {ruleBuilderMode === 'classic' && (
                                        <div className="space-y-3">
                                          {ruleConditions.map((condition, index) => (
                                            <div key={index} className="grid grid-cols-12 gap-2 items-center bg-gray-50 p-3 rounded">
                                              {index > 0 && (
                                                <div className="col-span-1">
                                                  <select className="w-full text-xs border rounded p-1">
                                                    <option value="AND">AND</option>
                                                    <option value="OR">OR</option>
                                                  </select>
                                                </div>
                                              )}
                                              <div className={`${index > 0 ? 'col-span-3' : 'col-span-4'}`}>
                                                <select className="w-full text-xs border rounded p-1">
                                                  <option>Select Field</option>
                                                  <optgroup label="Transaction Fields">
                                                    <option value="amount">Transaction Amount</option>
                                                    <option value="currency">Currency</option>
                                                    <option value="merchant_category">Merchant Category</option>
                                                    <option value="payment_method">Payment Method</option>
                                                  </optgroup>
                                                  <optgroup label="Customer Fields">
                                                    <option value="customer_risk_score">Customer Risk Score</option>
                                                    <option value="account_age_days">Account Age (Days)</option>
                                                    <option value="previous_orders">Previous Orders</option>
                                                    <option value="avg_order_value">Avg Order Value</option>
                                                  </optgroup>
                                                  <optgroup label="Device & Location">
                                                    <option value="device_score">Device Risk Score</option>
                                                    <option value="ip_country">IP Country</option>
                                                    <option value="shipping_country">Shipping Country</option>
                                                    <option value="billing_country">Billing Country</option>
                                                  </optgroup>
                                                  <optgroup label="Velocity Fields">
                                                    <option value="txn_count_1h">Transactions Last Hour</option>
                                                    <option value="txn_count_24h">Transactions Last 24h</option>
                                                    <option value="amount_sum_24h">Amount Sum 24h</option>
                                                  </optgroup>
                                                  <optgroup label="Custom Fields">
                                                    <option value="custom_field_1">Custom Field 1</option>
                                                    <option value="custom_field_2">Custom Field 2 (Encrypted)</option>
                                                  </optgroup>
                                                </select>
                                              </div>
                                              <div className="col-span-2">
                                                <select className="w-full text-xs border rounded p-1">
                                                  <option value="equals">Equals</option>
                                                  <option value="not_equals">Not Equals</option>
                                                  <option value="greater_than">Greater Than</option>
                                                  <option value="less_than">Less Than</option>
                                                  <option value="greater_equal">Greater Equal</option>
                                                  <option value="less_equal">Less Equal</option>
                                                  <option value="contains">Contains</option>
                                                  <option value="not_contains">Not Contains</option>
                                                  <option value="in_list">In List</option>
                                                  <option value="not_in_list">Not In List</option>
                                                  <option value="regex_match">Regex Match</option>
                                                  <option value="is_null">Is Null</option>
                                                  <option value="is_not_null">Is Not Null</option>
                                                </select>
                                              </div>
                                              <div className="col-span-3">
                                                <Input placeholder="Value" className="text-xs" />
                                              </div>
                                              <div className="col-span-1">
                                                <select className="w-full text-xs border rounded p-1">
                                                  <option value="string">String</option>
                                                  <option value="number">Number</option>
                                                  <option value="boolean">Boolean</option>
                                                  <option value="date">Date</option>
                                                  <option value="list">List</option>
                                                </select>
                                              </div>
                                              <div className="col-span-1">
                                                <Button 
                                                  size="sm" 
                                                  variant="ghost" 
                                                  className="h-6 w-6 p-0"
                                                  onClick={() => {
                                                    const newConditions = [...ruleConditions];
                                                    newConditions.splice(index, 1);
                                                    setRuleConditions(newConditions);
                                                  }}
                                                >
                                                  <X className="w-3 h-3" />
                                                </Button>
                                              </div>
                                            </div>
                                          ))}
                                          
                                          <div className="flex gap-2">
                                            <Button
                                              size="sm"
                                              variant="outline"
                                              onClick={() => setRuleConditions([...ruleConditions, { field: '', operator: '', value: '', dataType: 'string', connector: 'AND' }])}
                                            >
                                              <Plus className="w-3 h-3 mr-1" />
                                              Add Condition
                                            </Button>
                                            <Button size="sm" variant="outline">
                                              <Parentheses className="w-3 h-3 mr-1" />
                                              Add Group
                                            </Button>
                                            <Button size="sm" variant="outline">
                                              <List className="w-3 h-3 mr-1" />
                                              Use Custom List
                                            </Button>
                                            <Button size="sm" variant="outline">
                                              <History className="w-3 h-3 mr-1" />
                                              Historic Analysis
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
                                                id="code-input"
                                                value={codeInput}
                                                onChange={handleCodeInput}
                                                onBlur={() => setTimeout(() => setShowSuggestions(false), 200)}
                                                placeholder="Start typing... e.g. ::block if amount"
                                                className="font-mono text-sm bg-white border-indigo-200 focus:border-indigo-400 min-h-[120px] pr-4"
                                                style={{
                                                  background: `linear-gradient(90deg, rgba(99, 102, 241, 0.05) 0%, rgba(139, 92, 246, 0.05) 50%, rgba(59, 130, 246, 0.05) 100%)`
                                                }}
                                              />
                                              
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
                                                <div className="bg-white border rounded px-2 py-1 text-xs">Device Score ≥ 85</div>
                                                <ChevronRight className="w-3 h-3" />
                                                <div className="bg-red-100 px-3 py-1 rounded text-xs font-medium">DECLINE</div>
                                              </div>
                                              <div className="flex items-center gap-2">
                                                <div className="bg-orange-100 px-3 py-1 rounded text-xs font-medium">AND</div>
                                                <ChevronRight className="w-3 h-3" />
                                                <div className="bg-white border rounded px-2 py-1 text-xs">Amount &gt; $500</div>
                                              </div>
                                            </div>
                                            <div className="mt-3 flex gap-2">
                                              <Button size="sm" variant="outline">
                                                <Plus className="w-3 h-3 mr-1" />
                                                Add Condition
                                              </Button>
                                              <Button size="sm" variant="outline">
                                                <Workflow className="w-3 h-3 mr-1" />
                                                Add Action
                                              </Button>
                                            </div>
                                          </div>
                                        </div>
                                      )}

                                      {/* Generated Logic Preview */}
                                      <div className="border-t pt-3">
                                        <Label className="text-xs text-gray-500">Generated Logic Preview</Label>
                                        <div className="bg-gray-100 rounded p-2 font-mono text-xs mt-1">
                                          if device_score ≥ 85 and amount &gt; 500 then decline
                                        </div>
                                      </div>
                                    </div>
                                  </div>
                                  <div className="grid grid-cols-2 gap-4">
                                    <div>
                                      <Label htmlFor="rule-type">Type</Label>
                                      <select id="rule-type" className="w-full p-2 border border-gray-300 rounded-md">
                                        <option>Deterministic</option>
                                        <option>ML Threshold</option>
                                        <option>Step-Up</option>
                                        <option>Case Routing</option>
                                      </select>
                                    </div>
                                    <div>
                                      <Label htmlFor="rule-status">Status</Label>
                                      <select id="rule-status" className="w-full p-2 border border-gray-300 rounded-md">
                                        <option>Active</option>
                                        <option>Draft</option>
                                        <option>Disabled</option>
                                        <option>Testing</option>
                                      </select>
                                    </div>
                                  </div>
                                </div>
                                <div className="space-y-4">
                                  <div>
                                    <Label htmlFor="rule-tags">Tags</Label>
                                    <Input id="rule-tags" placeholder="Enter tags separated by commas" defaultValue="device-risk, cnp, deterministic" />
                                    <p className="text-xs text-gray-500 mt-1">Separate multiple tags with commas</p>
                                  </div>
                                  <div>
                                    <Label htmlFor="rule-owner">Owner</Label>
                                    <select id="rule-owner" className="w-full p-2 border border-gray-300 rounded-md">
                                      <option>Risk Ops – Cards</option>
                                      <option>Identity Team</option>
                                      <option>EMEA Risk Team</option>
                                      <option>Risk Ops – Wallets</option>
                                      <option>Fraud Analytics</option>
                                    </select>
                                  </div>
                                  <div>
                                    <Label htmlFor="rule-playbook">Playbook</Label>
                                    <select id="rule-playbook" className="w-full p-2 border border-gray-300 rounded-md">
                                      <option>CNP High-Risk MCCs</option>
                                      <option>Account Takeover Protection</option>
                                      <option>P2P Velocity Controls</option>
                                      <option>Device Risk Management</option>
                                      <option>Geographic Risk Controls</option>
                                    </select>
                                  </div>
                                  
                                  {/* Rule Execution & Metadata */}
                                  <Card className="mt-4">
                                    <CardHeader className="pb-3">
                                      <CardTitle className="text-sm">Rule Execution & Metadata</CardTitle>
                                    </CardHeader>
                                    <CardContent className="space-y-4">
                                      <div className="grid grid-cols-2 gap-4">
                                        <div>
                                          <Label htmlFor="rule-precedence">Execution Precedence</Label>
                                          <Input 
                                            id="rule-precedence" 
                                            type="number" 
                                            placeholder="1-100 (1=highest)" 
                                            defaultValue="50"
                                            className="text-sm"
                                          />
                                          <p className="text-xs text-gray-500 mt-1">Lower numbers execute first</p>
                                        </div>
                                        <div>
                                          <Label htmlFor="rule-category">Business Category</Label>
                                          <select id="rule-category" className="w-full p-2 border border-gray-300 rounded-md text-sm">
                                            <option>Fraud Prevention</option>
                                            <option>Business Rules</option>
                                            <option>Compliance</option>
                                            <option>Customer Experience</option>
                                            <option>Risk Management</option>
                                          </select>
                                        </div>
                                      </div>
                                      
                                      <div className="grid grid-cols-2 gap-4">
                                        <div>
                                          <Label htmlFor="rule-start-date">Implementation Date</Label>
                                          <Input 
                                            id="rule-start-date" 
                                            type="datetime-local" 
                                            className="text-sm"
                                          />
                                          <p className="text-xs text-gray-500 mt-1">When rule becomes active</p>
                                        </div>
                                        <div>
                                          <Label htmlFor="rule-end-date">Expiration Date (Optional)</Label>
                                          <Input 
                                            id="rule-end-date" 
                                            type="datetime-local" 
                                            className="text-sm"
                                          />
                                          <p className="text-xs text-gray-500 mt-1">Auto-disable after date</p>
                                        </div>
                                      </div>

                                      <div>
                                        <Label className="flex items-center gap-2">
                                          <Lock className="w-3 h-3" />
                                          Encrypted Fields
                                        </Label>
                                        <div className="grid grid-cols-2 gap-2 mt-2 text-xs">
                                          <label className="flex items-center gap-2">
                                            <input type="checkbox" className="rounded" />
                                            <span>Customer Email</span>
                                          </label>
                                          <label className="flex items-center gap-2">
                                            <input type="checkbox" className="rounded" />
                                            <span>Phone Number</span>
                                          </label>
                                          <label className="flex items-center gap-2">
                                            <input type="checkbox" className="rounded" />
                                            <span>Custom Field 2</span>
                                          </label>
                                          <label className="flex items-center gap-2">
                                            <input type="checkbox" className="rounded" />
                                            <span>Device ID</span>
                                          </label>
                                        </div>
                                      </div>

                                      <div>
                                        <Label>Rule Nesting & Combinations</Label>
                                        <div className="bg-gray-50 rounded p-3 mt-2">
                                          <div className="text-xs font-medium mb-2">Combine with other rules:</div>
                                          <div className="space-y-2">
                                            <label className="flex items-center gap-2 text-xs">
                                              <input type="checkbox" className="rounded" />
                                              <span>High Risk Order Rule (AND)</span>
                                            </label>
                                            <label className="flex items-center gap-2 text-xs">
                                              <input type="checkbox" className="rounded" />
                                              <span>Shipping Overnight Rule (AND)</span>
                                            </label>
                                            <label className="flex items-center gap-2 text-xs">
                                              <input type="checkbox" className="rounded" />
                                              <span>Customer Not Favorite List (AND)</span>
                                            </label>
                                          </div>
                                          <Button size="sm" variant="outline" className="mt-2 h-6 text-xs">
                                            <Plus className="w-3 h-3 mr-1" />
                                            Add Rule Reference
                                          </Button>
                                        </div>
                                      </div>
                                    </CardContent>
                                  </Card>
                                </div>
                              </div>

                              {/* Performance Metrics */}
                              <Card>
                                <CardHeader className="pb-3">
                                  <CardTitle className="text-base flex items-center gap-2">
                                    <BarChart3 className="w-4 h-4" />
                                    Performance Insights (Last 30 Days)
                                  </CardTitle>
                                </CardHeader>
                                <CardContent>
                                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                                    <div className="text-center p-3 bg-blue-50 rounded-lg">
                                      <div className="text-2xl font-bold text-blue-600">847K</div>
                                      <div className="text-xs text-blue-600">Total Evaluations</div>
                                    </div>
                                    <div className="text-center p-3 bg-red-50 rounded-lg">
                                      <div className="text-2xl font-bold text-red-600">12.3K</div>
                                      <div className="text-xs text-red-600">Declined Transactions</div>
                                    </div>
                                    <div className="text-center p-3 bg-green-50 rounded-lg">
                                      <div className="text-2xl font-bold text-green-600">98.7%</div>
                                      <div className="text-xs text-green-600">Accuracy Rate</div>
                                    </div>
                                    <div className="text-center p-3 bg-yellow-50 rounded-lg">
                                      <div className="text-2xl font-bold text-yellow-600">1.8ms</div>
                                      <div className="text-xs text-yellow-600">Avg Response Time</div>
                                    </div>
                                  </div>
                                  <div className="mt-4 space-y-2">
                                    <div className="flex justify-between text-sm">
                                      <span>False Positive Rate</span>
                                      <span className="font-medium">2.1%</span>
                                    </div>
                                    <Progress value={2.1} className="h-2" />
                                    <div className="flex justify-between text-sm">
                                      <span>False Negative Rate</span>
                                      <span className="font-medium">1.2%</span>
                                    </div>
                                    <Progress value={1.2} className="h-2" />
                                  </div>
                                </CardContent>
                              </Card>
                            </div>

                            {/* AI Assistant Panel - Right Column */}
                            <div className="space-y-4">
                              <Card className="border-orange-200 bg-gradient-to-b from-orange-50 to-orange-25">
                                <CardHeader className="pb-3">
                                  <CardTitle className="text-base flex items-center gap-2 text-orange-800">
                                    <Brain className="w-4 h-4" />
                                    AI Rule Assistant
                                  </CardTitle>
                                </CardHeader>
                                <CardContent className="space-y-4">
                                  <div className="space-y-3">
                                    <div className="bg-white rounded-lg p-3 border border-orange-200">
                                      <div className="flex items-start gap-2">
                                        <div className="w-2 h-2 rounded-full bg-orange-500 mt-2 flex-shrink-0"></div>
                                        <div>
                                          <div className="font-medium text-sm text-orange-900">Optimization Suggestion</div>
                                          <p className="text-xs text-orange-700 mt-1">
                                            Consider lowering threshold to 80 to reduce false negatives by ~0.4% while maintaining accuracy.
                                          </p>
                                        </div>
                                      </div>
                                    </div>
                                    
                                    <div className="bg-white rounded-lg p-3 border border-orange-200">
                                      <div className="flex items-start gap-2">
                                        <div className="w-2 h-2 rounded-full bg-blue-500 mt-2 flex-shrink-0"></div>
                                        <div>
                                          <div className="font-medium text-sm text-blue-900">Pattern Insight</div>
                                          <p className="text-xs text-blue-700 mt-1">
                                            94% of declined transactions show concurrent velocity spikes. Consider adding velocity checks.
                                          </p>
                                        </div>
                                      </div>
                                    </div>

                                    <div className="bg-white rounded-lg p-3 border border-orange-200">
                                      <div className="flex items-start gap-2">
                                        <div className="w-2 h-2 rounded-full bg-green-500 mt-2 flex-shrink-0"></div>
                                        <div>
                                          <div className="font-medium text-sm text-green-900">Best Practice</div>
                                          <p className="text-xs text-green-700 mt-1">
                                            Rule performs 15% better when combined with geo-location checks in similar implementations.
                                          </p>
                                        </div>
                                      </div>
                                    </div>
                                  </div>

                                  <div className="space-y-2">
                                    <Button size="sm" variant="outline" className="w-full justify-start text-xs h-8">
                                      <Zap className="w-3 h-3 mr-2" />
                                      Generate Logic Variations
                                    </Button>
                                    <Button size="sm" variant="outline" className="w-full justify-start text-xs h-8">
                                      <Target className="w-3 h-3 mr-2" />
                                      Optimize Thresholds
                                    </Button>
                                    <Button size="sm" variant="outline" className="w-full justify-start text-xs h-8">
                                      <BarChart3 className="w-3 h-3 mr-2" />
                                      Performance Forecast
                                    </Button>
                                  </div>
                                </CardContent>
                              </Card>

                              {/* Quick Rule Metrics */}
                              <Card>
                                <CardHeader className="pb-3">
                                  <CardTitle className="text-base">Quick Metrics</CardTitle>
                                </CardHeader>
                                <CardContent className="space-y-3">
                                  <div className="grid grid-cols-2 gap-3 text-sm">
                                    <div>
                                      <Label className="text-xs text-gray-500">Rule Impact</Label>
                                      <div className="font-medium text-green-600">High Positive</div>
                                    </div>
                                    <div>
                                      <Label className="text-xs text-gray-500">Risk Reduction</Label>
                                      <div className="font-medium">23.4%</div>
                                    </div>
                                    <div>
                                      <Label className="text-xs text-gray-500">Processing Load</Label>
                                      <div className="font-medium text-yellow-600">Medium</div>
                                    </div>
                                    <div>
                                      <Label className="text-xs text-gray-500">Maintenance</Label>
                                      <div className="font-medium text-green-600">Low</div>
                                    </div>
                                  </div>
                                  
                                  <div className="pt-2 border-t">
                                    <div className="text-xs text-gray-500 mb-2">Related Rules Impact</div>
                                    <div className="space-y-1 text-xs">
                                      <div className="flex justify-between">
                                        <span>3DS Step-Up (3DS-027)</span>
                                        <span className="text-green-600">+2.1%</span>
                                      </div>
                                      <div className="flex justify-between">
                                        <span>MCC Filter (MCC-041)</span>
                                        <span className="text-green-600">+1.8%</span>
                                      </div>
                                    </div>
                                  </div>
                                </CardContent>
                              </Card>
                            </div>
                          </div>

                          <div className="flex justify-between pt-6 border-t">
                            <div className="flex items-center gap-2">
                              <Button variant="outline" onClick={() => setEditingRule(null)}>
                                Cancel
                              </Button>
                              <Button variant="outline" size="sm">
                                <Eye className="w-4 h-4 mr-2" />
                                Preview Changes
                              </Button>
                            </div>
                            <div className="flex gap-2">
                              <Button variant="outline">
                                <Clock className="w-4 h-4 mr-2" />
                                Save as Draft
                              </Button>
                              <Button>
                                <Save className="w-4 h-4 mr-2" />
                                Save & Deploy
                              </Button>
                            </div>
                          </div>
                        </DialogContent>
                      </Dialog>
                    )}

                    {/* Create New Rule Modal */}
                    {isCreateRuleOpen && (
                      <Dialog open={isCreateRuleOpen} onOpenChange={setIsCreateRuleOpen}>
                        <DialogContent className="max-w-[95vw] max-h-[90vh] overflow-y-auto">
                          <DialogHeader>
                            <DialogTitle>Create New Rule</DialogTitle>
                            <DialogDescription>
                              Build a new fraud detection rule using advanced logic builders.
                            </DialogDescription>
                          </DialogHeader>
                          
                          <div className="space-y-6">
                            {/* Basic Info & Assignment - Top Row */}
                            <div className="grid grid-cols-1 md:grid-cols-6 gap-4">
                              <div className="md:col-span-2">
                                <Label htmlFor="new-rule-name">Rule Name</Label>
                                <Input id="new-rule-name" placeholder="Enter descriptive rule name" className="font-medium" />
                              </div>
                              <div>
                                <Label htmlFor="new-rule-type">Rule Type</Label>
                                <select id="new-rule-type" className="w-full p-2 border border-gray-300 rounded-md bg-gradient-to-r from-blue-50 to-white">
                                  <option>Deterministic</option>
                                  <option>ML Threshold</option>
                                  <option>Step-Up</option>
                                  <option>Case Routing</option>
                                </select>
                              </div>
                              <div>
                                <Label htmlFor="new-rule-owner">Owner</Label>
                                <select id="new-rule-owner" className="w-full p-2 border border-gray-300 rounded-md">
                                  <option>Risk Ops – Cards</option>
                                  <option>Identity Team</option>
                                  <option>EMEA Risk Team</option>
                                  <option>Risk Ops – Wallets</option>
                                </select>
                              </div>
                              <div>
                                <Label htmlFor="new-rule-policy">Policy</Label>
                                <select id="new-rule-policy" className="w-full p-2 border border-gray-300 rounded-md">
                                  <option>CNP High-Risk MCCs</option>
                                  <option>Account Takeover Protection</option>
                                  <option>P2P Velocity Controls</option>
                                  <option>Create New Policy...</option>
                                </select>
                              </div>
                              <div>
                                <Label htmlFor="new-rule-precedence">Precedence</Label>
                                <Input 
                                  id="new-rule-precedence" 
                                  type="number" 
                                  placeholder="1-100" 
                                  defaultValue="50"
                                  className="text-center font-medium"
                                />
                              </div>
                            </div>
                            
                            {/* Second Row - Description and Tags */}
                            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                              <div className="md:col-span-3">
                                <Label htmlFor="new-rule-description">Description</Label>
                                <Input id="new-rule-description" placeholder="Describe the rule purpose and business context" />
                              </div>
                              <div>
                                <Label htmlFor="new-rule-tags">Tags</Label>
                                <Input id="new-rule-tags" placeholder="high-risk, velocity, cards" />
                              </div>
                            </div>

                            {/* Third Row - Activation & Expiration Dates */}
                            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                              <div>
                                <Label htmlFor="new-rule-activation-date">Activation Date *</Label>
                                <Input 
                                  id="new-rule-activation-date" 
                                  type="date"
                                  defaultValue={new Date().toISOString().split('T')[0]}
                                />
                                <p className="text-xs text-gray-500 mt-1">When this rule becomes active</p>
                              </div>
                              <div>
                                <Label htmlFor="new-rule-expiration-date">Expiration Date</Label>
                                <Input 
                                  id="new-rule-expiration-date" 
                                  type="date"
                                  min={new Date().toISOString().split('T')[0]}
                                />
                                <p className="text-xs text-gray-500 mt-1">When this rule expires (optional)</p>
                              </div>
                              <div className="md:col-span-2">
                                {/* Empty space for alignment */}
                              </div>
                            </div>

                            <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
                              {/* Rule Logic Builder - Left Column */}
                              <div className="lg:col-span-3 space-y-6">
                                <div className="space-y-4">
                                  <div>
                                    <Label>Rule Logic Builder</Label>
                                    <div className="border rounded-lg p-4 space-y-4">
                                      {/* Builder Mode Tabs */}
                                      <div className="flex gap-2 mb-4">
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

                                      {/* Classic Builder Mode */}
                                      {ruleBuilderMode === 'classic' && (
                                        <div className="space-y-4">
                                          {ruleConditions.map((condition, index) => (
                                            <div key={index} className="relative">
                                              {/* Connector Label */}
                                              {index > 0 && (
                                                <div className="flex justify-center mb-2">
                                                  <select className="bg-blue-50 border-0 text-blue-800 font-medium px-3 py-1 rounded-full text-xs focus:ring-2 focus:ring-blue-200">
                                                    <option value="AND">AND</option>
                                                    <option value="OR">OR</option>
                                                  </select>
                                                </div>
                                              )}
                                              
                                              {/* Condition Card */}
                                              <div className="bg-gradient-to-r from-gray-50 to-white border border-gray-200 rounded-xl p-4 shadow-sm hover:shadow-md transition-shadow">
                                                <div className="flex items-center gap-4">
                                                  {/* Field Selection */}
                                                  <div className="flex-1 min-w-0">
                                                    <label className="block text-xs font-medium text-gray-600 mb-1">Field</label>
                                                    <select 
                                                      className="w-full text-sm border-0 bg-transparent focus:ring-2 focus:ring-blue-200 rounded-lg p-2 text-gray-800"
                                                      value={condition.field}
                                                      onChange={(e) => {
                                                        const newConditions = [...ruleConditions];
                                                        newConditions[index].field = e.target.value;
                                                        setRuleConditions(newConditions);
                                                      }}
                                                    >
                                                      <option value="">Select Field</option>
                                                      <optgroup label="Transaction Fields">
                                                        <option value="amount">Transaction Amount</option>
                                                        <option value="currency">Currency</option>
                                                        <option value="merchant_category">Merchant Category</option>
                                                        <option value="shipping_cost">Shipping Cost</option>
                                                      </optgroup>
                                                      <optgroup label="Customer Fields">
                                                        <option value="customer_risk_score">Customer Risk Score</option>
                                                        <option value="account_age_days">Account Age (Days)</option>
                                                        <option value="avg_order_value">Historic Avg Order Value</option>
                                                        <option value="previous_max_amount">Previous Max Amount</option>
                                                      </optgroup>
                                                      <optgroup label="Device & Location">
                                                        <option value="device_score">Device Risk Score</option>
                                                        <option value="ip_country">IP Country</option>
                                                        <option value="billing_shipping_mismatch">Billing/Shipping Mismatch</option>
                                                      </optgroup>
                                                      <optgroup label="Velocity Fields">
                                                        <option value="txn_count_1h">Transactions Last Hour</option>
                                                        <option value="amount_sum_24h">Amount Sum 24h</option>
                                                        <option value="unique_cards_24h">Unique Cards 24h</option>
                                                      </optgroup>
                                                      <optgroup label="Custom Lists">
                                                        <option value="whitelist_customers">Customer Whitelist</option>
                                                        <option value="blacklist_ips">IP Blacklist</option>
                                                        <option value="high_risk_countries">High Risk Countries</option>
                                                      </optgroup>
                                                    </select>
                                                  </div>

                                                  {/* Operator Selection */}
                                                  <div className="w-32">
                                                    <label className="block text-xs font-medium text-gray-600 mb-1">Operator</label>
                                                    <select 
                                                      className="w-full text-sm border-0 bg-transparent focus:ring-2 focus:ring-blue-200 rounded-lg p-2 text-gray-800"
                                                      value={condition.operator}
                                                      onChange={(e) => {
                                                        const newConditions = [...ruleConditions];
                                                        newConditions[index].operator = e.target.value;
                                                        setRuleConditions(newConditions);
                                                      }}
                                                    >
                                                      <option value="equals">=</option>
                                                      <option value="greater_than">&gt;</option>
                                                      <option value="less_than">&lt;</option>
                                                      <option value="greater_equal">≥</option>
                                                      <option value="in_list">in</option>
                                                      <option value="regex_match">matches</option>
                                                    </select>
                                                  </div>

                                                  {/* Value Input */}
                                                  <div className="flex-1 min-w-0">
                                                    <label className="block text-xs font-medium text-gray-600 mb-1">Value</label>
                                                    {(() => {
                                                      const getFieldType = (field: string) => {
                                                        const numberFields = ['amount', 'device_score', 'customer_risk_score', 'account_age_days', 'avg_order_value', 'previous_max_amount', 'txn_count_1h', 'amount_sum_24h', 'unique_cards_24h', 'shipping_cost'];
                                                        const listFields = ['ip_country', 'currency', 'merchant_category'];
                                                        const booleanFields = ['billing_shipping_mismatch'];
                                                        
                                                        if (numberFields.includes(field)) return 'number';
                                                        if (listFields.includes(field)) return 'select';
                                                        if (booleanFields.includes(field)) return 'boolean';
                                                        return 'text';
                                                      };

                                                      const fieldType = getFieldType(condition.field);
                                                      
                                                      if (fieldType === 'number') {
                                                        return (
                                                          <Input 
                                                            type="number"
                                                            placeholder="Enter amount" 
                                                            className="border-0 bg-transparent focus:ring-2 focus:ring-blue-200 text-sm"
                                                            value={condition.value}
                                                            onChange={(e) => {
                                                              const newConditions = [...ruleConditions];
                                                              newConditions[index].value = e.target.value;
                                                              setRuleConditions(newConditions);
                                                            }}
                                                          />
                                                        );
                                                      } else if (fieldType === 'select' && condition.field === 'ip_country') {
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
                                                            <option value="CN">China</option>
                                                            <option value="RU">Russia</option>
                                                            <option value="NG">Nigeria</option>
                                                            <option value="IN">India</option>
                                                          </select>
                                                        );
                                                      } else if (fieldType === 'select' && condition.field === 'currency') {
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
                                                            <option value="">Select Currency</option>
                                                            <option value="USD">USD</option>
                                                            <option value="EUR">EUR</option>
                                                            <option value="GBP">GBP</option>
                                                            <option value="CAD">CAD</option>
                                                            <option value="CNY">CNY</option>
                                                          </select>
                                                        );
                                                      } else if (fieldType === 'select' && condition.field === 'merchant_category') {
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
                                              Historic Compare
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
                                                id="code-input-2"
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
                    )}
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