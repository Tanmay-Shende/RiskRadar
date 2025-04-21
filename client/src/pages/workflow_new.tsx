import React, { useState, useRef, useEffect, useCallback } from 'react';
import { 
  Plus, 
  Play, 
  Save, 
  Trash, 
  Download, 
  Upload, 
  Search, 
  Zap, 
  Mic, 
  MicOff,
  MessageSquare,
  Settings,
  Info,
  HelpCircle,
  AlertCircle,
  ArrowRight,
  Workflow as WorkflowIcon,
  Braces,
  ChevronLeft,
  ChevronRight
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { BadgeExtended } from '@/components/ui/badge-extended';
import { Separator } from '@/components/ui/separator';
import { Switch } from '@/components/ui/switch';
import { useToast } from '@/hooks/use-toast';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";

// Types for workflow items
interface WorkflowNode {
  id: string;
  type: string;
  label: string;
  x: number;
  y: number;
  category: 'model' | 'service' | 'condition' | 'action' | 'data';
  inputs?: string[];
  outputs?: string[];
  configuration?: any;
  description?: string;
  color?: string;
  size?: number;
}

interface WorkflowConnection {
  id: string;
  source: string;
  target: string;
  label?: string;
  type?: 'solid' | 'dashed';
}

interface Workflow {
  id: string;
  name: string;
  description: string;
  nodes: WorkflowNode[];
  connections: WorkflowConnection[];
  createdAt: string;
  updatedAt: string;
  status: 'draft' | 'active' | 'testing';
  version: number;
}

// Sample workflow template data
const nodeTemplates: WorkflowNode[] = [
  {
    id: 'account-model',
    type: 'model',
    label: 'Account Model',
    category: 'model',
    description: 'Account fraud detection system for monitoring and analyzing account-level risk patterns',
    inputs: ['transaction_data', 'account_history'],
    outputs: ['risk_score', 'reason_codes'],
    x: 0,
    y: 0
  },
  {
    id: 'authentication-risk',
    type: 'model',
    label: 'Authorization Model',
    category: 'model',
    description: 'Evaluates permissions and access control for transactions based on user roles and behavioral signals',
    inputs: ['authentication_data', 'device_data'],
    outputs: ['auth_risk_score', 'anomaly_signals'],
    x: 0,
    y: 0
  },
  {
    id: 'decision-node',
    type: 'condition',
    label: 'Decision Node',
    category: 'condition',
    description: 'Routes workflow based on conditional logic',
    inputs: ['input_data'],
    outputs: ['true_path', 'false_path'],
    x: 0,
    y: 0
  },
  {
    id: 'data-enrichment',
    type: 'service',
    label: 'Data Enrichment Service',
    category: 'service',
    description: 'Enriches transaction data with additional context',
    inputs: ['raw_data'],
    outputs: ['enriched_data'],
    x: 0,
    y: 0
  },
  {
    id: 'transaction-block',
    type: 'action',
    label: 'Block Transaction',
    category: 'action',
    description: 'Immediately blocks the transaction',
    inputs: ['transaction_id', 'reason'],
    outputs: ['block_result'],
    x: 0,
    y: 0
  }
];

// Sample saved workflows
const sampleWorkflows: Workflow[] = [
  {
    id: '1',
    name: 'Account Opening Risk Assessment',
    description: 'Evaluates new account applications for potential fraud signals',
    nodes: [],
    connections: [],
    createdAt: '2023-11-15',
    updatedAt: '2023-11-20',
    status: 'active',
    version: 1
  },
  {
    id: '2',
    name: 'Transaction Monitoring Pipeline',
    description: 'End-to-end transaction monitoring with multiple risk models',
    nodes: [],
    connections: [],
    createdAt: '2023-10-05',
    updatedAt: '2023-11-28',
    status: 'active',
    version: 3
  }
];

// Category colors for different node types
const categoryColors = {
  model: 'bg-blue-500 text-white',
  service: 'bg-purple-500 text-white',
  condition: 'bg-amber-500 text-white',
  action: 'bg-red-700 text-white',
  data: 'bg-slate-500 text-white'
};

// Speech recognition mock
const useSpeechRecognition = () => {
  const [transcript, setTranscript] = useState('');
  const [isListening, setIsListening] = useState(false);
  
  const startListening = () => {
    setIsListening(true);
    // Simulate receiving speech
    setTimeout(() => {
      setTranscript('Create a workflow for transaction monitoring using the Authentication Model and Account Model');
      setIsListening(false);
    }, 3000);
  };
  
  const stopListening = () => {
    setIsListening(false);
  };
  
  return { transcript, isListening, startListening, stopListening };
};

// Main Workflow component
export default function WorkflowPage() {
  const [activeTab, setActiveTab] = useState('editor');
  const [currentWorkflow, setCurrentWorkflow] = useState<Workflow | null>(null);
  const [workflowList, setWorkflowList] = useState(sampleWorkflows);
  const [nodes, setNodes] = useState<WorkflowNode[]>([]);
  const [connections, setConnections] = useState<WorkflowConnection[]>([]);
  const [isDragging, setIsDragging] = useState(false);
  const [selectedNode, setSelectedNode] = useState<WorkflowNode | null>(null);
  const [showConnectionModal, setShowConnectionModal] = useState(false);
  const [connectionSource, setConnectionSource] = useState<string | null>(null);
  const [connectionTarget, setConnectionTarget] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [showHelp, setShowHelp] = useState(false);
  const [showDescriptions, setShowDescriptions] = useState(false);
  const [isRightPanelCollapsed, setIsRightPanelCollapsed] = useState(false);
  const canvasRef = useRef<HTMLDivElement>(null);
  const { toast } = useToast();
  const { transcript, isListening, startListening, stopListening } = useSpeechRecognition();
  
  // Filter node templates based on search
  const filteredTemplates = nodeTemplates.filter(template => 
    template.label.toLowerCase().includes(searchQuery.toLowerCase()) ||
    template.description?.toLowerCase().includes(searchQuery.toLowerCase())
  );
  
  // Handle creating a new workflow
  const handleCreateWorkflow = () => {
    const newWorkflow: Workflow = {
      id: Math.random().toString(36).substring(2, 9),
      name: 'New Workflow',
      description: 'My workflow description',
      nodes: [],
      connections: [],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      status: 'draft',
      version: 1
    };
    
    setWorkflowList([...workflowList, newWorkflow]);
    setCurrentWorkflow(newWorkflow);
    setNodes([]);
    setConnections([]);
    setActiveTab('editor');
    
    toast({
      title: 'Workflow Created',
      description: 'New workflow has been created successfully',
    });
  };
  
  // Handle loading a workflow
  const handleLoadWorkflow = (workflow: Workflow) => {
    setCurrentWorkflow(workflow);
    setNodes([]);
    setConnections([]);
    setActiveTab('editor');
  };
  
  // Handle drag start for a node template
  const handleDragStart = (e: React.DragEvent, template: any) => {
    e.dataTransfer.setData('nodeTemplate', JSON.stringify(template));
    setIsDragging(true);
  };
  
  // Handle drag end
  const handleDragEnd = () => {
    setIsDragging(false);
  };
  
  // Handle drop on the canvas
  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const templateData = e.dataTransfer.getData('nodeTemplate');
    
    if (templateData && canvasRef.current) {
      const template = JSON.parse(templateData);
      const canvasRect = canvasRef.current.getBoundingClientRect();
      
      // Calculate position relative to the canvas
      const x = e.clientX - canvasRect.left;
      const y = e.clientY - canvasRect.top;
      
      // Create a new node instance from the template
      const newNode: WorkflowNode = {
        ...template,
        id: `${template.id}-${Date.now()}`,
        x,
        y
      };
      
      setNodes([...nodes, newNode]);
      
      toast({
        title: 'Node Added',
        description: `Added ${template.label} to workflow`,
      });
    }
    
    setIsDragging(false);
  };
  
  // Handle node dragging within the canvas
  const [draggedNodeId, setDraggedNodeId] = useState<string | null>(null);
  const [dragStartPos, setDragStartPos] = useState({ x: 0, y: 0 });
  const [nodeStartPos, setNodeStartPos] = useState({ x: 0, y: 0 });
  
  // A simpler approach to dragging that doesn't rely on event listeners
  const handleNodeDragStart = (e: React.MouseEvent, node: WorkflowNode) => {
    e.preventDefault();
    e.stopPropagation();
    
    const initialX = e.clientX;
    const initialY = e.clientY;
    const initialNodeX = node.x;
    const initialNodeY = node.y;
    
    const handleMouseMove = (moveEvent: MouseEvent) => {
      const dx = moveEvent.clientX - initialX;
      const dy = moveEvent.clientY - initialY;
      
      // Update node position directly
      setNodes(prevNodes => 
        prevNodes.map(n => 
          n.id === node.id 
            ? { ...n, x: Math.max(0, initialNodeX + dx), y: Math.max(0, initialNodeY + dy) } 
            : n
        )
      );
    };
    
    const handleMouseUp = () => {
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
      document.body.style.cursor = '';
      
      // Save changes to workflow if needed
      if (currentWorkflow) {
        setCurrentWorkflow({
          ...currentWorkflow,
          updatedAt: new Date().toISOString()
        });
      }
    };
    
    // Set cursor and add listeners
    document.body.style.cursor = 'grabbing';
    document.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseup', handleMouseUp);
  };
  
  // Handle drag over to allow drop
  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };
  
  // Handle node selection
  const handleNodeClick = (node: WorkflowNode) => {
    setSelectedNode(node);
  };
  
  // Handle saving the workflow
  const handleSaveWorkflow = () => {
    if (currentWorkflow) {
      const updatedWorkflow = {
        ...currentWorkflow,
        nodes,
        connections,
        updatedAt: new Date().toISOString()
      };
      
      // Update the workflow list
      const updatedList = workflowList.map(wf => 
        wf.id === updatedWorkflow.id ? updatedWorkflow : wf
      );
      
      setWorkflowList(updatedList);
      setCurrentWorkflow(updatedWorkflow);
      
      toast({
        title: 'Workflow Saved',
        description: 'Your workflow has been saved successfully',
      });
    }
  };
  
  // Handle deleting a node
  const handleDeleteNode = (nodeId: string) => {
    setNodes(nodes.filter(node => node.id !== nodeId));
    setConnections(connections.filter(conn => 
      conn.source !== nodeId && conn.target !== nodeId
    ));
    
    if (selectedNode?.id === nodeId) {
      setSelectedNode(null);
    }
    
    toast({
      title: 'Node Deleted',
      description: 'Node has been removed from the workflow',
    });
  };

  return (
    <div className="flex flex-col h-full">
      <div className="border-b bg-card">
        <div className="flex items-center justify-between px-6 py-3">
          <div className="flex items-center">
            <WorkflowIcon className="h-6 w-6 mr-2 text-primary" />
            <h1 className="text-2xl font-semibold">Risk Orchestration Workflow</h1>
          </div>
          
          <div className="flex items-center space-x-3">
            {currentWorkflow && (
              <div className="flex items-center">
                <BadgeExtended variant={currentWorkflow.status === 'active' ? 'success' : 'outline'} className="mr-2">
                  {currentWorkflow.status.charAt(0).toUpperCase() + currentWorkflow.status.slice(1)}
                </BadgeExtended>
                <span className="text-sm text-muted-foreground">v{currentWorkflow.version}</span>
              </div>
            )}
            <Button 
              variant="outline" 
              size="sm"
              onClick={() => setShowHelp(true)}
            >
              <HelpCircle className="h-4 w-4 mr-2" />
              Help
            </Button>
          </div>
        </div>
      </div>
      
      <Tabs 
        className="flex-1 flex flex-col"
        value={activeTab}
        onValueChange={setActiveTab}
      >
        <div className="border-b px-6">
          <TabsList>
            <TabsTrigger value="editor">Workflow Editor</TabsTrigger>
            <TabsTrigger value="list">My Workflows</TabsTrigger>
            <TabsTrigger value="templates">Templates</TabsTrigger>
            <TabsTrigger value="testing">Testing</TabsTrigger>
          </TabsList>
        </div>
        
        <TabsContent value="editor" className="flex-1 flex overflow-hidden">
          {currentWorkflow ? (
            <div className="flex flex-1 overflow-hidden">
              {/* Left Panel - Components */}
              <div className="w-64 border-r overflow-y-auto p-4 bg-muted/10">
                <div className="mb-4">
                  <div className="bg-gradient-to-r from-blue-50 to-violet-50 dark:from-blue-950/50 dark:to-violet-950/50 p-3 rounded-lg border border-blue-100 dark:border-blue-900 mb-3">
                    <h3 className="font-medium text-sm text-blue-800 dark:text-blue-300 flex items-center mb-2">
                      <Zap className="h-4 w-4 mr-1.5 text-blue-500" />
                      AI Workflow Builder
                    </h3>
                    <p className="text-xs text-blue-700 dark:text-blue-400 mb-3">
                      Import your data or describe your needs, and our AI will auto-configure the perfect workflow for you.
                    </p>
                    <div className="relative">
                      <Input
                        placeholder="e.g., 'Create fraud monitoring workflow'"
                        className="pr-24 border-blue-200 dark:border-blue-800"
                        value={transcript || ""}
                        readOnly={isListening}
                      />
                      <div className="absolute inset-y-0 right-0 flex items-center">
                        <Button 
                          variant="ghost" 
                          size="icon"
                          className="h-8 w-8 mr-1 text-blue-600"
                          onClick={isListening ? stopListening : startListening}
                          title={isListening ? "Stop voice input" : "Use voice input"}
                        >
                          {isListening ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
                        </Button>
                        <Button 
                          className="h-8 mr-1"
                          size="sm"
                          disabled={!transcript}
                          onClick={() => {
                            // Process the command
                            toast({
                              title: 'Processing...',
                              description: 'Creating workflow based on your instructions',
                            });
                          }}
                        >
                          Build
                        </Button>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center justify-between mb-2">
                    <h3 className="font-medium">Components</h3>
                    <div className="flex items-center">
                      <Switch 
                        id="show-descriptions"
                        checked={showDescriptions}
                        onCheckedChange={setShowDescriptions}
                        className="mr-2"
                      />
                      <Label htmlFor="show-descriptions" className="text-xs cursor-pointer select-none">
                        Descriptions
                      </Label>
                    </div>
                  </div>
                  <div className="relative mb-3">
                    <Search className="h-4 w-4 absolute left-2.5 top-2.5 text-muted-foreground" />
                    <Input
                      placeholder="Search components"
                      className="pl-8"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                    />
                  </div>
                </div>
                
                <div className="space-y-4">
                  {/* Group components by category */}
                  {Object.keys(categoryColors).map(category => {
                    const categoryTemplates = filteredTemplates.filter(t => t.category === category);
                    
                    if (categoryTemplates.length === 0) return null;
                    
                    return (
                      <div key={category}>
                        <h4 className="text-sm font-medium text-muted-foreground mb-2">
                          {category.charAt(0).toUpperCase() + category.slice(1)}s
                        </h4>
                        <div className="space-y-2">
                          {categoryTemplates.map(template => (
                            <div 
                              key={template.id}
                              className="flex flex-col border rounded-md overflow-hidden cursor-grab hover:border-primary transition-colors"
                              draggable
                              onDragStart={(e) => handleDragStart(e, template)}
                              onDragEnd={handleDragEnd}
                            >
                              <div className={`text-sm font-medium p-2 ${categoryColors[template.category]}`}>
                                {template.label}
                              </div>
                              {showDescriptions && (
                                <div className="text-xs p-2 text-muted-foreground">
                                  {template.description}
                                </div>
                              )}
                            </div>
                          ))}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
              
              {/* Center Panel - Canvas */}
              <div 
                className="flex-1 overflow-auto bg-muted/5 relative" 
                ref={canvasRef}
                onDragOver={handleDragOver}
                onDrop={handleDrop}
              >
                {nodes.length === 0 && (
                  <div className="absolute inset-0 flex items-center justify-center text-muted-foreground">
                    <div className="text-center max-w-md p-6">
                      <div className="mx-auto bg-muted/30 h-12 w-12 rounded-full flex items-center justify-center mb-3">
                        <Braces className="h-6 w-6 text-muted-foreground" />
                      </div>
                      <h3 className="font-medium text-lg mb-2">Start Building Your Workflow</h3>
                      <p className="text-sm mb-4">Drag components from the left panel to build your workflow.</p>
                    </div>
                  </div>
                )}
                
                {/* Render Nodes */}
                {nodes.map(node => (
                  <div 
                    key={node.id}
                    className={`absolute border rounded-md shadow-sm transition-shadow overflow-hidden ${selectedNode?.id === node.id ? 'ring-2 ring-primary' : 'hover:shadow-md'}`}
                    style={{ 
                      left: `${node.x}px`, 
                      top: `${node.y}px`,
                      width: '180px' 
                    }}
                    onMouseDown={(e) => handleNodeDragStart(e, node)}
                    onClick={() => handleNodeClick(node)}
                  >
                    <div className={`p-2 ${categoryColors[node.category]}`}>
                      <div className="flex justify-between items-center">
                        <div className="font-medium text-sm truncate">{node.label}</div>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-5 w-5 -mr-1 text-white"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleDeleteNode(node.id);
                          }}
                        >
                          <Trash className="h-3 w-3" />
                        </Button>
                      </div>
                    </div>
                    <div className="bg-card p-2">
                      <div className="text-xs text-muted-foreground mb-1 truncate">
                        {node.description?.substring(0, 50)}
                        {node.description && node.description.length > 50 ? '...' : ''}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
              
              {/* Right Panel - Properties */}
              <div className={`border-l transition-all duration-300 ${isRightPanelCollapsed ? "w-10" : "w-80"}`}>
                {isRightPanelCollapsed ? (
                  /* Collapsed State */
                  <div className="h-full flex flex-col items-center py-4 bg-muted/10">
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => setIsRightPanelCollapsed(false)}
                      className="mb-4"
                      title="Expand panel"
                    >
                      <ChevronLeft className="h-5 w-5" />
                    </Button>
                    <div className="flex-1 flex flex-col items-center justify-center">
                      <div className="rotate-90 whitespace-nowrap text-muted-foreground text-sm font-medium">
                        Properties
                      </div>
                    </div>
                  </div>
                ) : (
                  /* Expanded State */
                  <div className="h-full overflow-y-auto">
                    <div className="p-4 relative">
                      <div className="absolute right-3 top-4 z-10">
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => setIsRightPanelCollapsed(true)}
                          className="h-8 w-8"
                          title="Collapse panel"
                        >
                          <ChevronRight className="h-5 w-5" />
                        </Button>
                      </div>
                      <div className="space-y-4 mt-6">
                        <div>
                          <h3 className="font-medium text-lg mb-2">Workflow Details</h3>
                          <div className="space-y-3">
                            <div>
                              <Label htmlFor="workflow-name">Name</Label>
                              <Input 
                                id="workflow-name" 
                                value={currentWorkflow.name}
                                onChange={(e) => setCurrentWorkflow({...currentWorkflow, name: e.target.value})}
                              />
                            </div>
                            <div>
                              <Label htmlFor="workflow-desc">Description</Label>
                              <Textarea 
                                id="workflow-desc" 
                                className="resize-none h-20"
                                value={currentWorkflow.description}
                                onChange={(e) => setCurrentWorkflow({...currentWorkflow, description: e.target.value})}
                              />
                            </div>
                            <div>
                              <Label htmlFor="workflow-status">Status</Label>
                              <Select 
                                value={currentWorkflow.status}
                                onValueChange={(value: 'draft' | 'active' | 'testing') => 
                                  setCurrentWorkflow({...currentWorkflow, status: value})
                                }
                              >
                                <SelectTrigger>
                                  <SelectValue placeholder="Select status" />
                                </SelectTrigger>
                                <SelectContent>
                                  <SelectItem value="draft">Draft</SelectItem>
                                  <SelectItem value="testing">Testing</SelectItem>
                                  <SelectItem value="active">Active</SelectItem>
                                </SelectContent>
                              </Select>
                            </div>
                          </div>
                        </div>
                        
                        <Separator />
                        
                        {selectedNode && (
                          <div>
                            <h3 className="font-medium text-lg mb-2">Node Properties</h3>
                            <div className="space-y-3">
                              <div>
                                <Label htmlFor="node-name">Name</Label>
                                <Input 
                                  id="node-name" 
                                  value={selectedNode.label}
                                  onChange={(e) => {
                                    const updatedNode = { ...selectedNode, label: e.target.value };
                                    setSelectedNode(updatedNode);
                                    setNodes(nodes.map(n => n.id === selectedNode.id ? updatedNode : n));
                                  }}
                                />
                              </div>
                              <div>
                                <Label htmlFor="node-desc">Description</Label>
                                <Textarea 
                                  id="node-desc" 
                                  className="resize-none h-20"
                                  value={selectedNode.description || ''}
                                  onChange={(e) => {
                                    const updatedNode = { ...selectedNode, description: e.target.value };
                                    setSelectedNode(updatedNode);
                                    setNodes(nodes.map(n => n.id === selectedNode.id ? updatedNode : n));
                                  }}
                                />
                              </div>
                            </div>
                          </div>
                        )}
                        
                        <Separator />
                        
                        <div className="flex flex-col space-y-2">
                          <Button onClick={handleSaveWorkflow}>
                            <Save className="h-4 w-4 mr-2" />
                            Save Workflow
                          </Button>
                          <Button variant="secondary">
                            <Play className="h-4 w-4 mr-2" />
                            Test Workflow
                          </Button>
                          <Button variant="outline">
                            <Download className="h-4 w-4 mr-2" />
                            Export
                          </Button>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div className="flex-1 flex items-center justify-center">
              <Card className="w-96">
                <CardHeader>
                  <CardTitle>Create Workflow</CardTitle>
                  <CardDescription>
                    Build a new risk orchestration workflow or select an existing one
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <Button 
                    className="w-full" 
                    onClick={handleCreateWorkflow}
                  >
                    <Plus className="h-4 w-4 mr-2" />
                    Create New Workflow
                  </Button>
                  <div className="text-center text-sm text-muted-foreground">or</div>
                  <Button 
                    variant="outline" 
                    className="w-full"
                    onClick={() => setActiveTab('list')}
                  >
                    Select Existing Workflow
                  </Button>
                </CardContent>
              </Card>
            </div>
          )}
        </TabsContent>
        
        <TabsContent value="list" className="flex-1 p-6 overflow-auto">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {/* List of workflows */}
            <Card className="bg-primary/5 border-dashed cursor-pointer hover:border-primary/50 transition-colors" onClick={handleCreateWorkflow}>
              <CardContent className="flex flex-col items-center justify-center h-[220px]">
                <div className="rounded-full bg-primary/10 p-3">
                  <Plus className="h-6 w-6 text-primary" />
                </div>
                <h3 className="font-medium mt-4">Create New Workflow</h3>
                <p className="text-sm text-muted-foreground mt-2 text-center">
                  Start from scratch with a new workflow
                </p>
              </CardContent>
            </Card>
            
            {workflowList.map(workflow => (
              <Card 
                key={workflow.id} 
                className="cursor-pointer hover:border-primary/50 transition-colors"
                onClick={() => handleLoadWorkflow(workflow)}
              >
                <CardHeader className="pb-2">
                  <div className="flex justify-between items-start">
                    <CardTitle>{workflow.name}</CardTitle>
                    <BadgeExtended variant={workflow.status === 'active' ? 'success' : 'outline'}>
                      {workflow.status.charAt(0).toUpperCase() + workflow.status.slice(1)}
                    </BadgeExtended>
                  </div>
                  <CardDescription className="line-clamp-2">
                    {workflow.description}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="mt-2 space-y-2">
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Created</span>
                      <span>{new Date(workflow.createdAt).toLocaleDateString()}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Last updated</span>
                      <span>{new Date(workflow.updatedAt).toLocaleDateString()}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Version</span>
                      <span>v{workflow.version}</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>
        
        <TabsContent value="templates" className="flex-1 p-6 overflow-auto">
          <div className="text-center p-12 text-muted-foreground">
            <h2 className="text-xl font-medium mb-2">Workflow Templates</h2>
            <p>Coming soon - Predefined templates for common risk management workflows</p>
          </div>
        </TabsContent>
        
        <TabsContent value="testing" className="flex-1 p-6 overflow-auto">
          {currentWorkflow ? (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2 space-y-6">
                <Card>
                  <CardHeader>
                    <CardTitle>Workflow Testing</CardTitle>
                    <CardDescription>Test your workflow with sample data</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      <div>
                        <Label htmlFor="test-data">Input Data (JSON)</Label>
                        <Textarea 
                          id="test-data" 
                          className="font-mono text-sm h-48"
                          defaultValue={`{
  "user_id": "user_12345",
  "transaction_id": "tx_78901",
  "amount": 1250.00,
  "currency": "USD",
  "payment_method": "credit_card",
  "card_last4": "4242",
  "ip_address": "203.0.113.45",
  "device_id": "dev_abcdef",
  "timestamp": "${new Date().toISOString()}"
}`}
                        />
                      </div>
                      <Button>
                        <Play className="h-4 w-4 mr-2" />
                        Run Test
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>
          ) : (
            <div className="flex-1 flex items-center justify-center">
              <Card className="w-96">
                <CardHeader>
                  <CardTitle>No Workflow Selected</CardTitle>
                  <CardDescription>
                    Please select or create a workflow first
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <Button 
                    className="w-full" 
                    onClick={() => setActiveTab('editor')}
                  >
                    Go to Workflow Editor
                  </Button>
                </CardContent>
              </Card>
            </div>
          )}
        </TabsContent>
      </Tabs>
      
      {/* Help Dialog */}
      <Dialog open={showHelp} onOpenChange={setShowHelp}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Workflow Editor Help</DialogTitle>
            <DialogDescription>
              Learn how to use the Risk Orchestration Workflow editor
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <h3 className="font-medium mb-1">Basic Workflow Creation</h3>
              <p className="text-sm text-muted-foreground">
                Drag components from the left panel onto the canvas to build your workflow. Click on 
                nodes to select them and edit their properties in the right panel.
              </p>
            </div>
            <div>
              <h3 className="font-medium mb-1">AI Workflow Builder</h3>
              <p className="text-sm text-muted-foreground">
                Use the AI Workflow Builder to automatically generate workflows based on your requirements.
                Type your request or use voice input, then click "Build".
              </p>
            </div>
            <div>
              <h3 className="font-medium mb-1">Component Types</h3>
              <div className="grid grid-cols-2 gap-2 mt-2">
                <div className="flex items-center p-1.5 rounded bg-blue-500/10">
                  <div className="w-3 h-3 rounded-full bg-blue-500 mr-2"></div>
                  <span className="text-xs font-medium">Models</span>
                </div>
                <div className="flex items-center p-1.5 rounded bg-purple-500/10">
                  <div className="w-3 h-3 rounded-full bg-purple-500 mr-2"></div>
                  <span className="text-xs font-medium">Services</span>
                </div>
                <div className="flex items-center p-1.5 rounded bg-amber-500/10">
                  <div className="w-3 h-3 rounded-full bg-amber-500 mr-2"></div>
                  <span className="text-xs font-medium">Conditions</span>
                </div>
                <div className="flex items-center p-1.5 rounded bg-red-700/10">
                  <div className="w-3 h-3 rounded-full bg-red-700 mr-2"></div>
                  <span className="text-xs font-medium">Actions</span>
                </div>
                <div className="flex items-center p-1.5 rounded bg-slate-500/10">
                  <div className="w-3 h-3 rounded-full bg-slate-500 mr-2"></div>
                  <span className="text-xs font-medium">Data</span>
                </div>
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowHelp(false)}>
              Close
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}