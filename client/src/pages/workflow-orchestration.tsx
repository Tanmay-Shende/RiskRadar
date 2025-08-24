import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { 
  Workflow, Plus, Eye, Settings, Download, FileText, Lock, Network, Brain, 
  Users, BarChart3, Shield, CheckCircle, ChevronUp, ChevronDown
} from 'lucide-react';
import { ContextualHelpTooltip } from '@/components/ui/tooltip-with-ai';
import WorkflowCanvas from '@/components/workflow/WorkflowCanvas';

export default function WorkflowOrchestration() {
  const [aiAssistantExpanded, setAiAssistantExpanded] = useState(false);

  return (
    <div className="p-6 space-y-6">
      {/* Page Header */}
      <div className="border-b border-gray-200 pb-4">
        <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-3">
          <Workflow className="w-7 h-7 text-blue-600" />
          Workflow Orchestration
        </h1>
        <p className="text-gray-600 mt-1">
          Design and manage complex transaction screening workflows with advanced orchestration logic
        </p>
      </div>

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
                          <Eye className="w-4 h-4 mr-2" />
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
                    <div className="text-sm text-gray-600 mb-3">Execute all active playbook rules in sequence</div>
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
    </div>
  );
}