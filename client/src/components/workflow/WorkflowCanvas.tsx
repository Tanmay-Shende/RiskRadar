import React, { useState, useRef, useCallback } from 'react';
import { 
  Lock, Users, Network, Target, Brain, CheckCircle, X, Play, Pause, 
  RotateCcw, Settings, Plus, Download, Copy, Eye, AlertTriangle,
  Clock, Zap, GitBranch, Database, Shield, CreditCard
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

interface WorkflowNode {
  id: string;
  type: 'start' | 'auth' | 'identity' | 'api' | 'decision' | 'rules' | 'action' | 'end' | 'playbook';
  x: number;
  y: number;
  title: string;
  subtitle?: string;
  color: string;
  icon: React.ReactNode;
  config?: any;
}

interface Connection {
  id: string;
  from: string;
  to: string;
  condition?: string;
}

const WorkflowCanvas: React.FC = () => {
  const [nodes, setNodes] = useState<WorkflowNode[]>([
    {
      id: 'start-1',
      type: 'start',
      x: 50,
      y: 100,
      title: 'START',
      color: 'bg-green-500',
      icon: <Play className="w-4 h-4" />
    }
  ]);
  
  const [connections, setConnections] = useState<Connection[]>([]);
  const [draggedItem, setDraggedItem] = useState<any>(null);
  const [selectedNode, setSelectedNode] = useState<string | null>(null);
  const [connectingFrom, setConnectingFrom] = useState<string | null>(null);
  const [draggedNode, setDraggedNode] = useState<string | null>(null);
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });
  const canvasRef = useRef<HTMLDivElement>(null);

  const workflowComponents = [
    {
      type: 'auth',
      title: 'Authentication',
      subtitle: 'User verification',
      color: 'bg-blue-600',
      icon: <Lock className="w-4 h-4" />,
      category: 'security'
    },
    {
      type: 'identity',
      title: 'Identity Check',
      subtitle: 'KYC verification',
      color: 'bg-purple-600',
      icon: <Users className="w-4 h-4" />,
      category: 'verification'
    },
    {
      type: 'api',
      title: 'API Call',
      subtitle: 'External service',
      color: 'bg-orange-600',
      icon: <Network className="w-4 h-4" />,
      category: 'integration'
    },
    {
      type: 'decision',
      title: 'Decision Point',
      subtitle: 'Risk assessment',
      color: 'bg-yellow-500',
      icon: <Target className="w-4 h-4" />,
      category: 'logic'
    },
    {
      type: 'rules',
      title: 'Rules Engine',
      subtitle: 'Execute playbooks',
      color: 'bg-red-600',
      icon: <Brain className="w-4 h-4" />,
      category: 'processing'
    },
    {
      type: 'action',
      title: 'Action',
      subtitle: 'Approve/Decline',
      color: 'bg-green-600',
      icon: <CheckCircle className="w-4 h-4" />,
      category: 'output'
    }
  ];

  const advancedComponents = [
    {
      type: 'parallel',
      title: 'Parallel',
      subtitle: 'Concurrent execution',
      color: 'bg-indigo-600',
      icon: <GitBranch className="w-4 h-4" />
    },
    {
      type: 'delay',
      title: 'Delay',
      subtitle: 'Wait condition',
      color: 'bg-gray-600',
      icon: <Clock className="w-4 h-4" />
    },
    {
      type: 'database',
      title: 'Database',
      subtitle: 'Data lookup',
      color: 'bg-teal-600',
      icon: <Database className="w-4 h-4" />
    },
    {
      type: 'fraud-check',
      title: 'Fraud Check',
      subtitle: 'ML analysis',
      color: 'bg-pink-600',
      icon: <Shield className="w-4 h-4" />
    }
  ];

  const thirdPartyComponents = [
    {
      type: 'stripe-payment',
      title: 'Stripe Payment',
      subtitle: 'Payment processing',
      color: 'bg-purple-700',
      icon: <CreditCard className="w-4 h-4" />
    },
    {
      type: 'aws-fraud-detector',
      title: 'AWS Fraud Detector',
      subtitle: 'Machine learning',
      color: 'bg-orange-700',
      icon: <Shield className="w-4 h-4" />
    },
    {
      type: 'twilio-verify',
      title: 'Twilio Verify',
      subtitle: 'SMS/Voice verification',
      color: 'bg-red-700',
      icon: <AlertTriangle className="w-4 h-4" />
    },
    {
      type: 'jumio-kyc',
      title: 'Jumio KYC',
      subtitle: 'Identity verification',
      color: 'bg-blue-700',
      icon: <Users className="w-4 h-4" />
    },
    {
      type: 'plaid-banking',
      title: 'Plaid Banking',
      subtitle: 'Bank account verification',
      color: 'bg-green-700',
      icon: <Database className="w-4 h-4" />
    },
    {
      type: 'experian-credit',
      title: 'Experian Credit',
      subtitle: 'Credit score check',
      color: 'bg-yellow-700',
      icon: <Target className="w-4 h-4" />
    }
  ];

  // Mock playbooks data
  const availablePlaybooks = [
    { id: 'pb-1', name: 'Account Takeover Detection', rules: 12, accuracy: 94 },
    { id: 'pb-2', name: 'Synthetic Identity Prevention', rules: 8, accuracy: 89 },
    { id: 'pb-3', name: 'Velocity Fraud Detection', rules: 15, accuracy: 92 },
    { id: 'pb-4', name: 'Device Fingerprint Analysis', rules: 6, accuracy: 96 },
    { id: 'pb-5', name: 'Cross-Border Transaction Monitor', rules: 10, accuracy: 87 },
    { id: 'pb-6', name: 'High-Risk Merchant Detection', rules: 9, accuracy: 91 }
  ];

  const handleDragStart = (e: React.DragEvent, component: any) => {
    setDraggedItem(component);
    e.dataTransfer.effectAllowed = 'copy';
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'copy';
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    if (!draggedItem || !canvasRef.current) return;

    const rect = canvasRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left - 80;
    const y = e.clientY - rect.top - 40;

    const newNode: WorkflowNode = {
      id: `${draggedItem.type}-${Date.now()}`,
      type: draggedItem.type,
      x: Math.max(0, x),
      y: Math.max(0, y),
      title: draggedItem.title,
      subtitle: draggedItem.subtitle,
      color: draggedItem.color,
      icon: draggedItem.icon,
      config: draggedItem.config || {}
    };

    setNodes(prev => [...prev, newNode]);
    setDraggedItem(null);
  };

  const handleNodeMouseDown = (e: React.MouseEvent, nodeId: string) => {
    if (!canvasRef.current) return;
    
    const rect = canvasRef.current.getBoundingClientRect();
    const node = nodes.find(n => n.id === nodeId);
    if (!node) return;

    setDraggedNode(nodeId);
    setDragOffset({
      x: e.clientX - rect.left - node.x,
      y: e.clientY - rect.top - node.y
    });
  };

  const handleMouseMove = useCallback((e: MouseEvent) => {
    if (!draggedNode || !canvasRef.current) return;

    const rect = canvasRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left - dragOffset.x;
    const y = e.clientY - rect.top - dragOffset.y;

    setNodes(prev => prev.map(node => 
      node.id === draggedNode 
        ? { ...node, x: Math.max(0, Math.min(x, rect.width - 160)), y: Math.max(0, Math.min(y, rect.height - 80)) }
        : node
    ));
  }, [draggedNode, dragOffset]);

  const handleMouseUp = useCallback(() => {
    setDraggedNode(null);
  }, []);

  React.useEffect(() => {
    if (draggedNode) {
      document.addEventListener('mousemove', handleMouseMove);
      document.addEventListener('mouseup', handleMouseUp);
      return () => {
        document.removeEventListener('mousemove', handleMouseMove);
        document.removeEventListener('mouseup', handleMouseUp);
      };
    }
  }, [draggedNode, handleMouseMove, handleMouseUp]);

  const handleNodeClick = (nodeId: string) => {
    if (connectingFrom) {
      if (connectingFrom !== nodeId) {
        const newConnection: Connection = {
          id: `${connectingFrom}-${nodeId}`,
          from: connectingFrom,
          to: nodeId
        };
        setConnections(prev => [...prev, newConnection]);
      }
      setConnectingFrom(null);
    } else {
      setSelectedNode(nodeId);
    }
  };

  const handleConnectStart = (nodeId: string) => {
    setConnectingFrom(nodeId);
  };

  const deleteNode = (nodeId: string) => {
    setNodes(prev => prev.filter(node => node.id !== nodeId));
    setConnections(prev => prev.filter(conn => conn.from !== nodeId && conn.to !== nodeId));
    setSelectedNode(null);
  };

  const getConnectionPath = (from: WorkflowNode, to: WorkflowNode) => {
    const fromX = from.x + 80;
    const fromY = from.y + 40;
    const toX = to.x + 80;
    const toY = to.y + 40;
    
    return `M ${fromX} ${fromY} L ${toX} ${toY}`;
  };

  const selectedNodeData = nodes.find(node => node.id === selectedNode);

  return (
    <div className="space-y-6">
      {/* Workflow Controls */}
      <div className="flex items-center justify-between">
        <div className="flex gap-2">
          <Button className="bg-blue-600 hover:bg-blue-700">
            <Plus className="w-4 h-4 mr-2" />
            New Workflow
          </Button>
          <Button variant="outline">
            <Download className="w-4 h-4 mr-2" />
            Import Template
          </Button>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm">
            <Eye className="w-4 h-4 mr-1" />
            Preview
          </Button>
          <Button variant="outline" size="sm">
            <RotateCcw className="w-4 h-4 mr-1" />
            Clear Canvas
          </Button>
          <Button variant="outline" size="sm">
            <Settings className="w-4 h-4 mr-1" />
            Settings
          </Button>
        </div>
      </div>

      {/* Main Workflow Area */}
      <div className="grid grid-cols-4 gap-6 h-[700px]">
        {/* Component Palette */}
        <div className="col-span-1 space-y-4 overflow-y-auto max-h-[700px]">
          {/* Basic Components */}
          <Card>
            <CardHeader>
              <CardTitle className="text-sm">Components</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="space-y-2">
                <h5 className="text-xs font-semibold text-gray-700">Basic</h5>
                <div className="space-y-2">
                  {workflowComponents.map(component => (
                    <div
                      key={component.type}
                      className="bg-gray-50 border border-gray-200 rounded p-2 cursor-grab hover:bg-gray-100 transition-colors"
                      draggable
                      onDragStart={(e) => handleDragStart(e, component)}
                    >
                      <div className="flex items-center gap-2">
                        <div className={`${component.color} p-1 rounded text-white`}>
                          {component.icon}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="text-xs font-medium truncate">{component.title}</div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <h5 className="text-xs font-semibold text-gray-700">Advanced</h5>
                <div className="space-y-2">
                  {advancedComponents.map(component => (
                    <div
                      key={component.type}
                      className="bg-gray-50 border border-gray-200 rounded p-2 cursor-grab hover:bg-gray-100 transition-colors"
                      draggable
                      onDragStart={(e) => handleDragStart(e, component)}
                    >
                      <div className="flex items-center gap-2">
                        <div className={`${component.color} p-1 rounded text-white`}>
                          {component.icon}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="text-xs font-medium truncate">{component.title}</div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <h5 className="text-xs font-semibold text-gray-700">Third Party</h5>
                <div className="space-y-2">
                  {thirdPartyComponents.map(component => (
                    <div
                      key={component.type}
                      className="bg-gradient-to-r from-gray-50 to-gray-100 border border-gray-300 rounded p-2 cursor-grab hover:from-gray-100 hover:to-gray-200 transition-colors"
                      draggable
                      onDragStart={(e) => handleDragStart(e, component)}
                    >
                      <div className="flex items-center gap-2">
                        <div className={`${component.color} p-1 rounded text-white`}>
                          {component.icon}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="text-xs font-medium truncate">{component.title}</div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Playbooks Palette */}
          <Card>
            <CardHeader>
              <CardTitle className="text-sm">Playbooks</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              {availablePlaybooks.map(playbook => (
                <div
                  key={playbook.id}
                  className="bg-gradient-to-r from-purple-50 to-blue-50 border border-purple-200 rounded p-2 cursor-grab hover:from-purple-100 hover:to-blue-100 transition-colors"
                  draggable
                  onDragStart={(e) => handleDragStart(e, {
                    type: 'playbook',
                    title: playbook.name,
                    subtitle: `${playbook.rules} rules • ${playbook.accuracy}% accuracy`,
                    color: 'bg-purple-600',
                    icon: <Brain className="w-4 h-4" />,
                    config: playbook
                  })}
                >
                  <div className="space-y-1">
                    <div className="text-xs font-medium text-purple-900 truncate">{playbook.name}</div>
                    <div className="flex items-center justify-between text-xs text-purple-700">
                      <span>{playbook.rules} rules</span>
                      <span>{playbook.accuracy}%</span>
                    </div>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>

        {/* Workflow Canvas */}
        <div className="col-span-3">
          <div 
            ref={canvasRef}
            className="border-2 border-dashed border-gray-300 rounded-lg bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 h-full relative overflow-auto"
            onDragOver={handleDragOver}
            onDrop={handleDrop}
            style={{ width: '100%', height: '700px' }}
          >
            {/* Grid Background - Extended for scrolling */}
            <div className="absolute inset-0 opacity-30" style={{ width: '2000px', height: '1500px' }}>
              <div 
                className="w-full h-full" 
                style={{
                  backgroundImage: `
                    linear-gradient(to right, #e5e7eb 1px, transparent 1px),
                    linear-gradient(to bottom, #e5e7eb 1px, transparent 1px)
                  `,
                  backgroundSize: '20px 20px'
                }}
              />
            </div>

            {/* Connection Lines - Extended for scrolling area */}
            <svg className="absolute pointer-events-none" style={{ width: '2000px', height: '1500px', zIndex: 10 }}>
              {connections.map(conn => {
                const fromNode = nodes.find(n => n.id === conn.from);
                const toNode = nodes.find(n => n.id === conn.to);
                if (!fromNode || !toNode) return null;
                
                return (
                  <path
                    key={conn.id}
                    d={getConnectionPath(fromNode, toNode)}
                    stroke="#6366f1"
                    strokeWidth="3"
                    markerEnd="url(#arrowhead)"
                    fill="none"
                  />
                );
              })}
              <defs>
                <marker id="arrowhead" markerWidth="10" markerHeight="7" refX="10" refY="3.5" orient="auto">
                  <polygon points="0 0, 10 3.5, 0 7" fill="#6366f1" />
                </marker>
              </defs>
            </svg>

            {/* Workflow Nodes */}
            {nodes.map(node => (
              <div
                key={node.id}
                className={`absolute cursor-move select-none z-20 ${
                  selectedNode === node.id ? 'ring-4 ring-blue-400' : ''
                } ${
                  connectingFrom === node.id ? 'ring-4 ring-green-400' : ''
                }`}
                style={{ left: node.x, top: node.y }}
                onMouseDown={(e) => handleNodeMouseDown(e, node.id)}
                onClick={() => handleNodeClick(node.id)}
              >
                <div className={`${node.color} text-white rounded-lg p-4 shadow-lg border-2 border-white min-w-[160px] hover:shadow-xl transition-shadow`}>
                  <div className="flex items-center gap-2 mb-2">
                    {node.icon}
                    <span className="font-semibold text-sm">{node.title}</span>
                  </div>
                  {node.subtitle && (
                    <div className="text-xs opacity-90">{node.subtitle}</div>
                  )}
                  
                  {/* Node Actions */}
                  <div className="flex items-center gap-1 mt-2">
                    <Button
                      size="sm"
                      variant="ghost"
                      className="h-6 w-6 p-0 text-white hover:bg-white/20"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleConnectStart(node.id);
                      }}
                    >
                      <Plus className="w-3 h-3" />
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      className="h-6 w-6 p-0 text-white hover:bg-white/20"
                      onClick={(e) => {
                        e.stopPropagation();
                        deleteNode(node.id);
                      }}
                    >
                      <X className="w-3 h-3" />
                    </Button>
                  </div>
                </div>
              </div>
            ))}

            {/* Connection Mode Indicator */}
            {connectingFrom && (
              <div className="absolute top-4 left-4 bg-green-100 border border-green-300 text-green-800 px-3 py-1 rounded-lg text-sm z-30">
                Click another node to connect
              </div>
            )}
          </div>
        </div>

        {/* Properties Panel */}
        <div className="col-span-1 space-y-4 overflow-y-auto">
          {/* Node Properties */}
          {selectedNodeData && (
            <Card>
              <CardHeader>
                <CardTitle className="text-sm">Node Properties</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div>
                  <Label className="text-xs">Node Name</Label>
                  <Input defaultValue={selectedNodeData.title} className="text-xs" />
                </div>
                <div>
                  <Label className="text-xs">Description</Label>
                  <Input defaultValue={selectedNodeData.subtitle || ''} className="text-xs" />
                </div>
                <div>
                  <Label className="text-xs">Timeout (seconds)</Label>
                  <Input defaultValue="30" className="text-xs" />
                </div>
                <div>
                  <Label className="text-xs">Retry Count</Label>
                  <Input defaultValue="3" className="text-xs" />
                </div>
                <div className="flex gap-2">
                  <Button size="sm" variant="outline" className="text-xs">
                    <Settings className="w-3 h-3 mr-1" />
                    Configure
                  </Button>
                  <Button size="sm" variant="outline" className="text-xs">
                    <Eye className="w-3 h-3 mr-1" />
                    Test
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}


        </div>
      </div>
    </div>
  );
};

export default WorkflowCanvas;