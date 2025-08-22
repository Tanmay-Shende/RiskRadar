import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';

interface RuleNode {
  id: string;
  type: 'condition' | 'operator' | 'action' | 'start' | 'end';
  label: string;
  icon?: string;
  value?: string;
  operator?: string;
  connections: string[];
}

interface RuleGraphProps {
  rule?: {
    id: number;
    ruleId: string;
    name: string;
    description: string;
    category: string;
    conditions: any;
  };
}

export default function RuleGraphVisualizer({ rule }: RuleGraphProps) {
  const [selectedNode, setSelectedNode] = useState<string | null>(null);

  // Convert rule conditions to graph nodes
  const createGraphNodes = (rule: any): RuleNode[] => {
    if (!rule) {
      return [
        { id: 'start', type: 'start', label: 'Start', connections: ['condition-1'] },
        { id: 'condition-1', type: 'condition', label: 'Transaction Amount', icon: '💰', value: '> $1000', connections: ['action-1'] },
        { id: 'action-1', type: 'action', label: 'Flag for Review', icon: '🔍', connections: ['end'] },
        { id: 'end', type: 'end', label: 'End', connections: [] }
      ];
    }

    // Create example complex rule graph
    return [
      { id: 'start', type: 'start', label: 'Transaction Start', connections: ['condition-1'] },
      { id: 'condition-1', type: 'condition', label: 'Amount Check', icon: '💰', value: '> $5000', connections: ['operator-1'] },
      { id: 'operator-1', type: 'operator', label: 'AND', icon: '∧', connections: ['condition-2'] },
      { id: 'condition-2', type: 'condition', label: 'Location Risk', icon: '🌍', value: 'High Risk Country', connections: ['operator-2'] },
      { id: 'operator-2', type: 'operator', label: 'OR', icon: '∨', connections: ['condition-3', 'condition-4'] },
      { id: 'condition-3', type: 'condition', label: 'New Device', icon: '📱', value: 'First Time Used', connections: ['action-1'] },
      { id: 'condition-4', type: 'condition', label: 'Velocity Check', icon: '🕒', value: '>5 transactions/hour', connections: ['action-2'] },
      { id: 'action-1', type: 'action', label: 'Block Transaction', icon: '🚫', connections: ['end'] },
      { id: 'action-2', type: 'action', label: 'Add Risk Score', icon: '📊', value: '+50 points', connections: ['action-3'] },
      { id: 'action-3', type: 'action', label: 'Send Alert', icon: '🚨', connections: ['end'] },
      { id: 'end', type: 'end', label: 'Decision Complete', connections: [] }
    ];
  };

  const nodes = createGraphNodes(rule);

  // Get node style based on type
  const getNodeStyle = (node: RuleNode, isSelected: boolean = false) => {
    const baseClasses = `relative p-4 rounded-lg border-2 cursor-pointer transition-all min-w-[140px] ${
      isSelected ? 'ring-2 ring-blue-500' : ''
    }`;

    switch (node.type) {
      case 'start':
        return `${baseClasses} bg-green-50 border-green-300 text-green-800 hover:bg-green-100`;
      case 'condition':
        return `${baseClasses} bg-blue-50 border-blue-300 text-blue-800 hover:bg-blue-100`;
      case 'operator':
        return `${baseClasses} bg-purple-50 border-purple-300 text-purple-800 hover:bg-purple-100`;
      case 'action':
        return `${baseClasses} bg-orange-50 border-orange-300 text-orange-800 hover:bg-orange-100`;
      case 'end':
        return `${baseClasses} bg-gray-50 border-gray-300 text-gray-800 hover:bg-gray-100`;
      default:
        return `${baseClasses} bg-white border-gray-300 text-gray-800 hover:bg-gray-50`;
    }
  };

  // Get arrow connector
  const ArrowConnector = ({ direction = 'down' }: { direction?: 'down' | 'right' | 'diagonal' }) => {
    const getArrowClasses = () => {
      switch (direction) {
        case 'right':
          return 'w-8 h-0.5 bg-gray-400 relative before:absolute before:right-0 before:top-[-2px] before:w-0 before:h-0 before:border-l-[6px] before:border-l-gray-400 before:border-t-[3px] before:border-b-[3px] before:border-t-transparent before:border-b-transparent';
        case 'diagonal':
          return 'w-8 h-8 relative before:absolute before:top-2 before:left-2 before:w-4 before:h-0.5 before:bg-gray-400 before:rotate-45 before:origin-left after:absolute after:top-0 after:right-0 after:w-0 after:h-0 after:border-l-[6px] after:border-l-gray-400 after:border-t-[3px] after:border-b-[3px] after:border-t-transparent after:border-b-transparent after:rotate-45';
        default:
          return 'h-8 w-0.5 bg-gray-400 relative after:absolute after:bottom-0 after:left-[-2px] after:w-0 after:h-0 after:border-t-[6px] after:border-t-gray-400 after:border-l-[3px] after:border-r-[3px] after:border-l-transparent after:border-r-transparent';
      }
    };

    return <div className={getArrowClasses()} />;
  };

  // Sample rule templates
  const ruleTemplates = [
    {
      name: "High Value Transaction",
      description: "Flags transactions over threshold in high-risk locations",
      complexity: "Medium",
      nodes: 6
    },
    {
      name: "Account Takeover Detection", 
      description: "Complex velocity and device fingerprinting checks",
      complexity: "High",
      nodes: 12
    },
    {
      name: "New User Protection",
      description: "Enhanced monitoring for new account transactions",
      complexity: "Low",
      nodes: 4
    }
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5 text-purple-600">
              <circle cx="12" cy="12" r="3"/>
              <path d="M12 1v6m0 6v6"/>
              <path d="m21 12-6-6-6 6-6-6"/>
            </svg>
            Rule Flow Visualization
          </h3>
          <p className="text-sm text-gray-600">Interactive flowchart showing rule logic and decision paths</p>
        </div>
        <div className="flex items-center gap-2">
          <Badge variant="outline" className="bg-white border-purple-300 text-purple-700">
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-3 h-3 mr-1">
              <path d="M9 12l2 2 4-4"/>
              <path d="M21 12c-1 0-3-1-3-3s2-3 3-3 3 1 3 3-2 3-3 3"/>
              <path d="M3 12c1 0 3-1 3-3s-2-3-3-3-3 1-3 3 2 3 3 3"/>
            </svg>
            Interactive
          </Badge>
        </div>
      </div>

      <div className="grid grid-cols-12 gap-6">
        {/* Rule Graph Canvas */}
        <div className="col-span-8 bg-white rounded-lg border border-gray-200 p-6">
          <div className="mb-4 flex items-center justify-between">
            <h4 className="font-medium text-gray-900">
              {rule ? rule.name : "Sample Complex Rule"}
            </h4>
            <div className="flex gap-2">
              <Button variant="outline" size="sm">
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4 mr-1">
                  <path d="M21 12h-8"/>
                  <path d="M12 12v8"/>
                  <path d="M16 8h-8"/>
                  <path d="M8 16V8"/>
                </svg>
                Expand
              </Button>
              <Button variant="outline" size="sm">
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4 mr-1">
                  <path d="M3 17v3a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-3"/>
                  <path d="M8 12l4 4 4-4"/>
                  <path d="M12 2v14"/>
                </svg>
                Export
              </Button>
            </div>
          </div>

          {/* Graph Visualization */}
          <div className="relative overflow-x-auto pb-4" style={{ minHeight: '600px' }}>
            <div className="flex flex-col items-center space-y-4 min-w-max px-8">
              
              {/* Start Node */}
              <div 
                className={getNodeStyle(nodes.find(n => n.id === 'start')!, selectedNode === 'start')}
                onClick={() => setSelectedNode('start')}
              >
                <div className="text-center">
                  <div className="text-lg mb-1">🚀</div>
                  <div className="text-sm font-medium">Transaction Start</div>
                </div>
              </div>

              <ArrowConnector />

              {/* First Condition */}
              <div 
                className={getNodeStyle(nodes.find(n => n.id === 'condition-1')!, selectedNode === 'condition-1')}
                onClick={() => setSelectedNode('condition-1')}
              >
                <div className="text-center">
                  <div className="text-lg mb-1">💰</div>
                  <div className="text-xs font-medium">Amount Check</div>
                  <div className="text-xs text-gray-600 mt-1">&gt; $5000</div>
                </div>
              </div>

              <ArrowConnector />

              {/* AND Operator */}
              <div 
                className={getNodeStyle(nodes.find(n => n.id === 'operator-1')!, selectedNode === 'operator-1')}
                onClick={() => setSelectedNode('operator-1')}
              >
                <div className="text-center">
                  <div className="text-lg mb-1 font-bold">∧</div>
                  <div className="text-xs font-medium">AND</div>
                </div>
              </div>

              <ArrowConnector />

              {/* Location Check */}
              <div 
                className={getNodeStyle(nodes.find(n => n.id === 'condition-2')!, selectedNode === 'condition-2')}
                onClick={() => setSelectedNode('condition-2')}
              >
                <div className="text-center">
                  <div className="text-lg mb-1">🌍</div>
                  <div className="text-xs font-medium">Location Risk</div>
                  <div className="text-xs text-gray-600 mt-1">High Risk Country</div>
                </div>
              </div>

              <ArrowConnector />

              {/* OR Operator */}
              <div 
                className={getNodeStyle(nodes.find(n => n.id === 'operator-2')!, selectedNode === 'operator-2')}
                onClick={() => setSelectedNode('operator-2')}
              >
                <div className="text-center">
                  <div className="text-lg mb-1 font-bold">∨</div>
                  <div className="text-xs font-medium">OR</div>
                </div>
              </div>

              {/* Branching Paths */}
              <div className="flex items-start justify-center space-x-16 mt-8">
                {/* Left Branch - New Device */}
                <div className="flex flex-col items-center space-y-4">
                  <div 
                    className={getNodeStyle(nodes.find(n => n.id === 'condition-3')!, selectedNode === 'condition-3')}
                    onClick={() => setSelectedNode('condition-3')}
                  >
                    <div className="text-center">
                      <div className="text-lg mb-1">📱</div>
                      <div className="text-xs font-medium">New Device</div>
                      <div className="text-xs text-gray-600 mt-1">First Time Used</div>
                    </div>
                  </div>
                  
                  <ArrowConnector />
                  
                  <div 
                    className={getNodeStyle(nodes.find(n => n.id === 'action-1')!, selectedNode === 'action-1')}
                    onClick={() => setSelectedNode('action-1')}
                  >
                    <div className="text-center">
                      <div className="text-lg mb-1">🚫</div>
                      <div className="text-xs font-medium">Block Transaction</div>
                    </div>
                  </div>
                </div>

                {/* Right Branch - Velocity Check */}
                <div className="flex flex-col items-center space-y-4">
                  <div 
                    className={getNodeStyle(nodes.find(n => n.id === 'condition-4')!, selectedNode === 'condition-4')}
                    onClick={() => setSelectedNode('condition-4')}
                  >
                    <div className="text-center">
                      <div className="text-lg mb-1">🕒</div>
                      <div className="text-xs font-medium">Velocity Check</div>
                      <div className="text-xs text-gray-600 mt-1">&gt;5 trans/hour</div>
                    </div>
                  </div>
                  
                  <ArrowConnector />
                  
                  <div 
                    className={getNodeStyle(nodes.find(n => n.id === 'action-2')!, selectedNode === 'action-2')}
                    onClick={() => setSelectedNode('action-2')}
                  >
                    <div className="text-center">
                      <div className="text-lg mb-1">📊</div>
                      <div className="text-xs font-medium">Add Risk Score</div>
                      <div className="text-xs text-gray-600 mt-1">+50 points</div>
                    </div>
                  </div>
                  
                  <ArrowConnector />
                  
                  <div 
                    className={getNodeStyle(nodes.find(n => n.id === 'action-3')!, selectedNode === 'action-3')}
                    onClick={() => setSelectedNode('action-3')}
                  >
                    <div className="text-center">
                      <div className="text-lg mb-1">🚨</div>
                      <div className="text-xs font-medium">Send Alert</div>
                    </div>
                  </div>
                </div>
              </div>

              {/* End Node */}
              <div className="mt-8">
                <div 
                  className={getNodeStyle(nodes.find(n => n.id === 'end')!, selectedNode === 'end')}
                  onClick={() => setSelectedNode('end')}
                >
                  <div className="text-center">
                    <div className="text-lg mb-1">✅</div>
                    <div className="text-sm font-medium">Decision Complete</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Rule Details Panel */}
        <div className="col-span-4 space-y-4">
          {/* Selected Node Details */}
          <div className="bg-white rounded-lg border border-gray-200 p-4">
            <h4 className="font-medium text-gray-900 mb-3">Node Details</h4>
            
            {selectedNode ? (
              <div className="space-y-3">
                {(() => {
                  const node = nodes.find(n => n.id === selectedNode);
                  return node ? (
                    <>
                      <div className="flex items-center gap-2">
                        {node.icon && <span className="text-lg">{node.icon}</span>}
                        <span className="font-medium text-sm">{node.label}</span>
                      </div>
                      
                      <div className="text-xs text-gray-600">
                        <div className="mb-2">
                          <span className="font-medium">Type:</span> {node.type}
                        </div>
                        {node.value && (
                          <div className="mb-2">
                            <span className="font-medium">Condition:</span> {node.value}
                          </div>
                        )}
                        <div>
                          <span className="font-medium">Connections:</span> {node.connections.length}
                        </div>
                      </div>
                      
                      <div className="pt-2 border-t border-gray-100">
                        <div className="text-xs text-gray-500 mb-2">Actions:</div>
                        <div className="flex gap-1">
                          <Button variant="outline" size="sm" className="text-xs px-2 py-1 h-auto">
                            Edit
                          </Button>
                          <Button variant="outline" size="sm" className="text-xs px-2 py-1 h-auto">
                            Test
                          </Button>
                        </div>
                      </div>
                    </>
                  ) : null;
                })()}
              </div>
            ) : (
              <div className="text-sm text-gray-500 text-center py-8">
                Click on a node to view details
              </div>
            )}
          </div>

          {/* Rule Statistics */}
          <div className="bg-white rounded-lg border border-gray-200 p-4">
            <h4 className="font-medium text-gray-900 mb-3">Rule Statistics</h4>
            
            <div className="space-y-3 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-600">Total Nodes:</span>
                <span className="font-medium">{nodes.length}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Conditions:</span>
                <span className="font-medium">{nodes.filter(n => n.type === 'condition').length}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Actions:</span>
                <span className="font-medium">{nodes.filter(n => n.type === 'action').length}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Decision Paths:</span>
                <span className="font-medium">3</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Complexity:</span>
                <Badge variant="outline" className="h-5 text-xs">
                  {nodes.length > 10 ? 'High' : nodes.length > 5 ? 'Medium' : 'Low'}
                </Badge>
              </div>
            </div>
          </div>

          {/* Rule Templates */}
          <div className="bg-white rounded-lg border border-gray-200 p-4">
            <h4 className="font-medium text-gray-900 mb-3">Template Library</h4>
            
            <div className="space-y-2">
              {ruleTemplates.map((template, index) => (
                <div key={index} className="p-3 border border-gray-200 rounded-lg hover:bg-gray-50 cursor-pointer transition-colors">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-sm font-medium">{template.name}</span>
                    <Badge variant="outline" className="text-xs h-5">
                      {template.complexity}
                    </Badge>
                  </div>
                  <div className="text-xs text-gray-600 mb-2">
                    {template.description}
                  </div>
                  <div className="text-xs text-gray-500">
                    {template.nodes} nodes
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}