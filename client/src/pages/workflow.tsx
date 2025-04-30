import React, { useState, useRef, useEffect, useCallback } from 'react';
import { 
  Plus, 
  Play, 
  Save, 
  Trash, 
  Download, 
  Upload, 
  FileUp,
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
  Sparkles,
  Workflow as WorkflowIcon,
  Braces,
  Loader2,
  ChevronDown,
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
import { 
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { useToast } from '@/hooks/use-toast';
import { apiRequest } from '@/lib/queryClient';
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
    id: 'authentication-model',
    type: 'model',
    label: 'Authentication Model',
    category: 'model',
    description: 'Advanced authentication model for analyzing identity verification and authentication patterns',
    inputs: ['transaction_history', 'current_transaction', 'authentication_data'],
    outputs: ['auth_risk_score', 'identity_signals'],
    x: 0,
    y: 0
  },
  {
    id: 'enumeration-model',
    type: 'model',
    label: 'Enumeration Model',
    category: 'model',
    description: 'Detects credential stuffing and enumeration attacks',
    inputs: ['login_attempts', 'ip_data'],
    outputs: ['enumeration_score', 'attack_signals'],
    x: 0,
    y: 0
  },
  {
    id: 'network-token-model',
    type: 'model',
    label: 'Network Token Model',
    category: 'model',
    description: 'Analyzes payment network tokenization data for fraud detection',
    inputs: ['payment_data', 'token_metadata'],
    outputs: ['token_risk_score', 'token_validity'],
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
    id: 'notification',
    type: 'action',
    label: 'Notification Action',
    category: 'action',
    description: 'Sends notifications based on risk signals',
    inputs: ['notification_data'],
    outputs: [],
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
  },
  {
    id: 'threatmatrix-api',
    type: 'service',
    label: '3rd Party ThreatMetrix API',
    category: 'service',
    description: 'Connects to external threat intelligence database for validating transaction patterns',
    inputs: ['transaction_data', 'ip_address', 'device_id'],
    outputs: ['threat_score', 'risk_indicators'],
    x: 0,
    y: 0
  },
  {
    id: 'callsign-api',
    type: 'service',
    label: 'CallSign API',
    category: 'service',
    description: 'Identity verification service for phone number validation and call verification',
    inputs: ['phone_number', 'customer_id'],
    outputs: ['verification_result', 'call_data'],
    x: 0,
    y: 0
  },
  {
    id: 'identity-api',
    type: 'service',
    label: 'Identity API',
    category: 'service',
    description: 'Advanced identity verification service for document and biometric validation',
    inputs: ['customer_data', 'document_ids'],
    outputs: ['identity_score', 'verification_details'],
    x: 0,
    y: 0
  },
  {
    id: 'data-collector',
    type: 'data',
    label: 'Data Collection Node',
    category: 'data',
    description: 'Collects and prepares data for processing',
    inputs: [],
    outputs: ['collected_data'],
    x: 0,
    y: 0
  },
  {
    id: 'request-data',
    type: 'data',
    label: 'Request',
    category: 'data',
    description: 'Incoming request data containing transaction information',
    inputs: [],
    outputs: ['request_payload', 'headers', 'authentication'],
    x: 0,
    y: 0
  },
  {
    id: 'response-data',
    type: 'data',
    label: 'Response',
    category: 'data',
    description: 'Outgoing response with risk assessment results',
    inputs: ['status', 'risk_decision', 'reason_codes'],
    outputs: [],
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
  },
  {
    id: '3',
    name: 'Authentication Challenge Flow',
    description: 'Adaptive authentication with risk-based challenge steps',
    nodes: [],
    connections: [],
    createdAt: '2023-11-01',
    updatedAt: '2023-11-10',
    status: 'draft',
    version: 2
  }
];

// Category colors for different node types
const categoryColors = {
  model: 'bg-blue-500 text-white',
  service: 'bg-purple-500 text-white',
  condition: 'bg-amber-500 text-white',
  action: 'bg-red-700 text-white', // Changed from green to maroon/dark red
  data: 'bg-slate-500 text-white'
};

// Speech recognition mock (in a real implementation, this would use the Web Speech API)
const useSpeechRecognition = () => {
  const [transcript, setTranscript] = useState('');
  const [isListening, setIsListening] = useState(false);
  
  const startListening = () => {
    setIsListening(true);
    // Simulate receiving speech
    setTimeout(() => {
      setTranscript('Create a workflow for transaction monitoring using the Authentication Model and Account Model. Add a decision node to route high-risk transactions to the Block Transaction action.');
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
  const [draggedNode, setDraggedNode] = useState<WorkflowNode | null>(null);
  const [selectedNode, setSelectedNode] = useState<WorkflowNode | null>(null);
  const [showConnectionModal, setShowConnectionModal] = useState(false);
  const [connectionSource, setConnectionSource] = useState<string | null>(null);
  const [connectionTarget, setConnectionTarget] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [showHelp, setShowHelp] = useState(false);
  const [showDescriptions, setShowDescriptions] = useState(false);
  const [isAIWorkflowExpanded, setIsAIWorkflowExpanded] = useState(false);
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
  
  // Load workflows from the backend
  const [isLoadingWorkflows, setIsLoadingWorkflows] = useState<boolean>(false);
  
  // Fetch workflows from the API
  const loadWorkflows = useCallback(async () => {
    setIsLoadingWorkflows(true);
    try {
      const response = await apiRequest('GET', '/api/workflows');
      const data = await response.json();
      if (Array.isArray(data) && data.length > 0) {
        setWorkflowList(data);
      }
    } catch (error) {
      console.error('Failed to load workflows:', error);
      toast({
        title: 'Error',
        description: 'Failed to load workflows from the server',
        variant: 'destructive',
      });
    } finally {
      setIsLoadingWorkflows(false);
    }
  }, [toast]);
  
  // Load workflows on initial component mount
  useEffect(() => {
    loadWorkflows();
  }, [loadWorkflows]);
  
  // Handle loading a workflow by ID
  const handleLoadWorkflowById = async (id: string | number) => {
    try {
      const response = await apiRequest('GET', `/api/workflows/${id}`);
      if (!response.ok) {
        throw new Error(`Failed to load workflow: ${response.statusText}`);
      }
      
      const workflow = await response.json();
      setCurrentWorkflow(workflow);
      setNodes(workflow.nodes || []);
      setConnections(workflow.connections || []);
      setActiveTab('editor');
      
      toast({
        title: 'Workflow Loaded',
        description: `Successfully loaded "${workflow.name}"`,
      });
    } catch (error) {
      console.error('Error loading workflow:', error);
      toast({
        title: 'Error',
        description: 'Failed to load the workflow',
        variant: 'destructive',
      });
    }
  };
  
  // Handle loading a workflow (from the sample list)
  const handleLoadWorkflow = (workflow: Workflow) => {
    // If workflow has an id in numeric format, use the API to load it
    if (!isNaN(Number(workflow.id))) {
      handleLoadWorkflowById(workflow.id);
    } else {
      // For sample workflows, just load directly
      setCurrentWorkflow(workflow);
      setNodes(workflow.nodes || []);
      setConnections(workflow.connections || []);
      setActiveTab('editor');
    }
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
  
  // Handle deleting a connection
  const handleDeleteConnection = (connectionId: string) => {
    setConnections(connections.filter(conn => conn.id !== connectionId));
    toast({
      title: 'Connection Deleted',
      description: 'Connection has been removed',
    });
  };
  
  // Handle deleting all connections for a node
  const handleDeleteNodeConnections = (nodeId: string) => {
    // Filter out any connections where this node is either source or target
    setConnections(connections.filter(conn => 
      conn.source !== nodeId && conn.target !== nodeId
    ));
  };
  
  // Handle node selection and connections
  const handleNodeClick = (node: WorkflowNode) => {
    // If we're in the process of creating a connection
    if (connectionSource) {
      // Don't connect a node to itself
      if (connectionSource !== node.id) {
        // Create the connection
        const newConnection: WorkflowConnection = {
          id: `conn-${Date.now()}`,
          source: connectionSource,
          target: node.id,
          label: 'Connection',
          type: 'solid' // Updated to solid type
        };
        
        setConnections([...connections, newConnection]);
        setConnectionSource(null); // Reset for next connection
        
        toast({
          title: 'Connection Created',
          description: 'Connection established between components',
        });
      } else {
        // Clicking the source node again cancels the connection
        setConnectionSource(null);
        toast({
          title: 'Connection Cancelled',
          description: 'Connection creation has been cancelled',
        });
      }
    } else {
      // Just select the node
      setSelectedNode(node);
    }
  };
  
  // Connection label state
  const [connectionLabel, setConnectionLabel] = useState('Connection');
  
  // Handle creating a connection
  const handleCreateConnection = () => {
    if (connectionSource && connectionTarget) {
      const newConnection: WorkflowConnection = {
        id: `conn-${Date.now()}`,
        source: connectionSource,
        target: connectionTarget,
        label: connectionLabel || 'Connection',
        type: 'dashed'
      };
      
      setConnections([...connections, newConnection]);
      setShowConnectionModal(false);
      setConnectionSource(null);
      setConnectionTarget(null);
      setConnectionLabel('Connection'); // Reset for next time
      
      // Highlight the connection with animation
      toast({
        title: 'Connection Created',
        description: 'Connection established between components',
      });
    }
  };
  
  // Handle saving the workflow
  const [isSaving, setIsSaving] = useState(false);
  
  const handleSaveWorkflow = async () => {
    if (!currentWorkflow) return;
    
    setIsSaving(true);
    
    try {
      const updatedWorkflow = {
        ...currentWorkflow,
        nodes,
        connections,
        updatedAt: new Date().toISOString()
      };
      
      // Determine if this is a new workflow (without a numeric ID) or an existing one
      const isNewWorkflow = isNaN(Number(currentWorkflow.id));
      const apiMethod = isNewWorkflow ? 'POST' : 'PATCH';
      const apiUrl = isNewWorkflow 
        ? '/api/workflows' 
        : `/api/workflows/${currentWorkflow.id}`;
      
      // Prepare the payload (omitting the 'id' for new workflows)
      const payload = isNewWorkflow 
        ? {
            name: updatedWorkflow.name,
            description: updatedWorkflow.description,
            status: updatedWorkflow.status,
            nodes: updatedWorkflow.nodes,
            connections: updatedWorkflow.connections,
            version: updatedWorkflow.version
          }
        : updatedWorkflow;
      
      const response = await apiRequest(apiMethod, apiUrl, payload);
      
      if (!response.ok) {
        throw new Error(`Failed to save workflow: ${response.statusText}`);
      }
      
      const savedWorkflow = await response.json();
      
      // Update state with the saved workflow
      setCurrentWorkflow(savedWorkflow);
      
      // Update the workflow list
      if (isNewWorkflow) {
        setWorkflowList([...workflowList, savedWorkflow]);
      } else {
        setWorkflowList(workflowList.map(wf => 
          wf.id === savedWorkflow.id ? savedWorkflow : wf
        ));
      }
      
      toast({
        title: 'Workflow Saved',
        description: 'Your workflow has been saved successfully',
      });
      
      // Refresh the list of workflows
      loadWorkflows();
      
    } catch (error) {
      console.error('Error saving workflow:', error);
      toast({
        title: 'Save Failed',
        description: 'There was an error saving your workflow. Please try again.',
        variant: 'destructive',
      });
    } finally {
      setIsSaving(false);
    }
  };
  
  // Handle deleting a node
  const handleDeleteNode = (nodeId: string) => {
    setNodes(nodes.filter(node => node.id !== nodeId));
    // Also remove any connections involving this node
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
  
  // Process NLP transcript to create workflow
  useEffect(() => {
    if (transcript && !isListening) {
      // Simple NLP processing for demo
      toast({
        title: 'Processing Voice Command',
        description: 'Creating workflow based on your instructions...',
      });
      
      // Parse the transcript and create a workflow (simplified for demo)
      setTimeout(() => {
        // Create some nodes based on the transcript
        if (transcript.toLowerCase().includes('authentication model')) {
          const template = nodeTemplates.find(t => t.id === 'authentication-model');
          if (template) {
            const newNode: WorkflowNode = {
              ...template,
              id: `${template.id}-${Date.now()}`,
              x: 200,
              y: 150
            };
            setNodes(prevNodes => [...prevNodes, newNode]);
          }
        }
        
        if (transcript.toLowerCase().includes('account model')) {
          const template = nodeTemplates.find(t => t.id === 'account-model');
          if (template) {
            const newNode: WorkflowNode = {
              ...template,
              id: `${template.id}-${Date.now()}`,
              x: 200,
              y: 300
            };
            setNodes(prevNodes => [...prevNodes, newNode]);
          }
        }
        
        if (transcript.toLowerCase().includes('decision node')) {
          const template = nodeTemplates.find(t => t.id === 'decision-node');
          if (template) {
            const newNode: WorkflowNode = {
              ...template,
              id: `${template.id}-${Date.now()}`,
              x: 500,
              y: 225
            };
            setNodes(prevNodes => [...prevNodes, newNode]);
          }
        }
        
        if (transcript.toLowerCase().includes('block transaction')) {
          const template = nodeTemplates.find(t => t.id === 'transaction-block');
          if (template) {
            const newNode: WorkflowNode = {
              ...template,
              id: `${template.id}-${Date.now()}`,
              x: 800,
              y: 225
            };
            setNodes(prevNodes => [...prevNodes, newNode]);
          }
        }
        
        toast({
          title: 'Workflow Created',
          description: 'Workflow created based on voice instructions',
        });
      }, 1500);
    }
  }, [transcript, isListening]);
  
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
              <HelpCircle className="h-4 w-4 mr-1" />
              Help
            </Button>
          </div>
        </div>
      </div>
      
      <Tabs 
        defaultValue="editor" 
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
            <>
              {/* Left Panel - Components */}
              <div className="w-64 border-r overflow-y-auto p-4 bg-muted/10">
                <div className="mb-4">
                  <div className="bg-gradient-to-r from-blue-50 to-violet-50 dark:from-blue-950/50 dark:to-violet-950/50 py-2 px-3 rounded-lg border border-blue-100 dark:border-blue-900 mb-3">
                    <Collapsible
                      open={isAIWorkflowExpanded}
                      onOpenChange={setIsAIWorkflowExpanded}
                      className="w-full"
                    >
                      <CollapsibleTrigger asChild>
                        <div className="flex items-center justify-between cursor-pointer">
                          <div className="flex items-center">
                            <Zap className="h-4 w-4 mr-1.5 text-blue-500" />
                            <h3 className="text-sm font-medium text-blue-800 dark:text-blue-300">
                              AI Workflow Builder
                            </h3>
                          </div>
                          <Button 
                            variant="ghost" 
                            size="sm" 
                            className="p-0 h-6 w-6 text-blue-600 hover:text-blue-800 hover:bg-blue-50/60"
                          >
                            {isAIWorkflowExpanded ? 
                              <ChevronDown className="h-3 w-3" /> : 
                              <ChevronRight className="h-3 w-3" />
                            }
                          </Button>
                        </div>
                      </CollapsibleTrigger>
                      
                      <CollapsibleContent>
                        <Tabs defaultValue="describe" className="w-full mt-2">
                          <TabsList className="grid grid-cols-2 mb-3">
                            <TabsTrigger value="describe">Describe</TabsTrigger>
                            <TabsTrigger value="import">Import Data</TabsTrigger>
                          </TabsList>
                          
                          <TabsContent value="describe" className="space-y-3">
                            <p className="text-xs text-blue-700 dark:text-blue-400">
                              Describe your workflow needs and our AI will auto-configure it for you.
                            </p>
                            
                            <div className="relative">
                              <Textarea
                                placeholder="e.g., 'Create a fraud monitoring workflow for high-risk ecommerce transactions that checks IP location, compares to customer history, and flags suspicious activity for review.'"
                                className="min-h-[100px] resize-none border-blue-200 dark:border-blue-800 pr-10"
                                defaultValue={transcript || ""}
                                disabled={isListening}
                              />
                              <Button 
                                variant="ghost" 
                                size="icon"
                                className="absolute right-2 bottom-2 h-8 w-8 text-blue-600 hover:bg-blue-50"
                                onClick={isListening ? stopListening : startListening}
                                title={isListening ? "Stop voice input" : "Use voice input"}
                              >
                                {isListening ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
                              </Button>
                            </div>
                            
                            <div className="flex items-center justify-end">
                              
                              <Button 
                                variant="default" 
                                size="sm"
                                className="bg-blue-600 hover:bg-blue-700"
                                onClick={() => {
                              if (transcript) {
                                toast({
                                  title: "AI Workflow Builder",
                                  description: "Generating workflow based on your requirements...",
                                  duration: 3000
                                });
                                
                                // We're using the existing speech processing logic here
                                setTimeout(() => {
                                  // Create some nodes based on the transcript (using existing logic)
                                  const processTranscript = () => {
                                    if (transcript.toLowerCase().includes('authentication') || transcript.toLowerCase().includes('auth')) {
                                      const template = nodeTemplates.find(t => t.id === 'authentication-model');
                                      if (template) {
                                        const newNode: WorkflowNode = {
                                          ...template,
                                          id: `${template.id}-${Date.now()}`,
                                          x: 200,
                                          y: 150
                                        };
                                        setNodes(prevNodes => [...prevNodes, newNode]);
                                      }
                                    }
                                    
                                    if (transcript.toLowerCase().includes('account') || transcript.toLowerCase().includes('user')) {
                                      const template = nodeTemplates.find(t => t.id === 'account-model');
                                      if (template) {
                                        const newNode: WorkflowNode = {
                                          ...template,
                                          id: `${template.id}-${Date.now()}`,
                                          x: 200,
                                          y: 300
                                        };
                                        setNodes(prevNodes => [...prevNodes, newNode]);
                                      }
                                    }
                                    
                                    if (transcript.toLowerCase().includes('decide') || transcript.toLowerCase().includes('decision')) {
                                      const template = nodeTemplates.find(t => t.id === 'decision-node');
                                      if (template) {
                                        const newNode: WorkflowNode = {
                                          ...template,
                                          id: `${template.id}-${Date.now()}`,
                                          x: 500,
                                          y: 225
                                        };
                                        setNodes(prevNodes => [...prevNodes, newNode]);
                                      }
                                    }
                                    
                                    if (transcript.toLowerCase().includes('block') || transcript.toLowerCase().includes('fraud') || transcript.toLowerCase().includes('decline')) {
                                      const template = nodeTemplates.find(t => t.id === 'transaction-block');
                                      if (template) {
                                        const newNode: WorkflowNode = {
                                          ...template,
                                          id: `${template.id}-${Date.now()}`,
                                          x: 800,
                                          y: 225
                                        };
                                        setNodes(prevNodes => [...prevNodes, newNode]);
                                      }
                                    }
                                    
                                    if (transcript.toLowerCase().includes('enrich') || transcript.toLowerCase().includes('data')) {
                                      const template = nodeTemplates.find(t => t.id === 'data-enrichment');
                                      if (template) {
                                        const newNode: WorkflowNode = {
                                          ...template,
                                          id: `${template.id}-${Date.now()}`,
                                          x: 50,
                                          y: 225
                                        };
                                        setNodes(prevNodes => [...prevNodes, newNode]);
                                      }
                                    }
                                  };
                                  
                                  processTranscript();
                                  
                                  toast({
                                    title: 'Workflow Created',
                                    description: 'AI-generated workflow has been created based on your requirements',
                                  });
                                }, 1500);
                              }
                            }}
                          >
                            <Sparkles className="h-4 w-4 mr-2" />
                            Generate Workflow
                          </Button>
                        </div>
                      </TabsContent>
                      
                      <TabsContent value="import" className="space-y-3">
                        
                        <div className="border-2 border-dashed border-blue-200 dark:border-blue-800 rounded-lg p-4 text-center">
                          <div className="flex flex-col items-center justify-center space-y-1">
                            <FileUp className="h-6 w-6 text-blue-500 mb-1" />
                            <p className="text-sm font-medium">Drag and drop your data file or</p>
                            <Button variant="outline" size="sm">
                              Browse Files
                            </Button>
                          </div>
                        </div>
                        
                        <div className="flex justify-center mt-4">
                          <Button 
                            variant="default" 
                            size="sm"
                            className="bg-blue-600 hover:bg-blue-700 px-6"
                            onClick={() => {
                              toast({
                                title: "Data Import",
                                description: "Please select a file to import first",
                                variant: "destructive"
                              });
                            }}
                          >
                            <Sparkles className="h-4 w-4 mr-2" />
                            Generate Workflow
                          </Button>
                        </div>
                      </TabsContent>
                    </Tabs>
                    </CollapsibleContent>
                    </Collapsible>
                  </div>
                </div>
                
                <Separator className="my-4" />
                
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <h3 className="font-medium">Components</h3>
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-muted-foreground">Description</span>
                      <Switch 
                        checked={showDescriptions} 
                        onCheckedChange={setShowDescriptions}
                      />
                    </div>
                  </div>
                  
                  <div className="relative mb-3">
                    <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                    <Input 
                      id="search-nodes" 
                      placeholder="Find components..." 
                      className="pl-8"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                    />
                  </div>
                  <div className="space-y-4">
                    {/* Group components by category */}
                    {['model', 'condition', 'action', 'service', 'data'].map(category => {
                      // Filter templates by the current category
                      const categoryTemplates = filteredTemplates.filter(
                        template => template.category === category
                      );
                      
                      // Skip if there are no components in this category
                      if (categoryTemplates.length === 0) return null;
                      
                      return (
                        <div key={category} className="space-y-2">
                          <div className="flex items-center">
                            <div className={`w-2 h-2 rounded-full mr-2 ${categoryColors[category as keyof typeof categoryColors].split(' ')[0]}`}></div>
                            <h4 className="text-xs font-semibold uppercase text-muted-foreground">
                              {category.charAt(0).toUpperCase() + category.slice(1)}s
                            </h4>
                          </div>
                          
                          {categoryTemplates.map((template) => (
                            <div 
                              key={template.id}
                              draggable
                              onDragStart={(e) => handleDragStart(e, template)}
                              onDragEnd={handleDragEnd}
                              className={`
                                p-3 rounded-md border cursor-grab 
                                hover:border-red-500 hover:border-2 hover:bg-red-50 hover:shadow-md transition-colors
                                ${categoryColors[template.category as keyof typeof categoryColors]}
                                hover:text-black
                                ${showDescriptions ? '' : 'py-2'}
                              `}
                              title={showDescriptions ? "" : template.description} /* Show as tooltip when descriptions are hidden */
                            >
                              <div className="font-medium text-sm">{template.label}</div>
                              {showDescriptions && (
                                <div className="text-xs mt-1 opacity-90">{template.description}</div>
                              )}
                            </div>
                          ))}
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
              
              {/* Center - Canvas */}
              <div className="flex-1 relative overflow-auto bg-[#fafafa] dark:bg-muted/20" id="workflow-canvas">
                <div
                  ref={canvasRef}
                  className={`absolute inset-0 min-w-full min-h-full ${connectionSource ? 'connection-mode' : ''}`}
                  onDrop={handleDrop}
                  onDragOver={handleDragOver}
                  style={{ 
                    background: 'url("data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' width=\'20\' height=\'20\' viewBox=\'0 0 20 20\'%3E%3Cg fill=\'%23ddd\' fill-opacity=\'0.4\'%3E%3Ccircle cx=\'1\' cy=\'1\' r=\'1\'/%3E%3C/g%3E%3C/svg%3E")',
                    position: 'relative'
                  }}
                >
                  {/* 
                    Simple direct line connections - we'll set this as a low z-index to ensure
                    it renders behind the nodes.
                  */}
                  <svg className="absolute inset-0 pointer-events-none overflow-visible" 
                       style={{ 
                         pointerEvents: 'none',
                         zIndex: 5,
                         width: '100%',
                         height: '100%'
                       }}>
                    {connections.map(connection => {
                      const sourceNode = nodes.find(n => n.id === connection.source);
                      const targetNode = nodes.find(n => n.id === connection.target);
                      
                      if (!sourceNode || !targetNode) return null;
                      
                      // Fixed node dimensions
                      const nodeWidth = 288; // 72rem = 288px
                      const nodeHeight = 200; // Height based on content
                      
                      // Point coordinates for the four connection ports on each node
                      const sourcePoints = {
                        top: { x: sourceNode.x + nodeWidth/2, y: sourceNode.y },
                        right: { x: sourceNode.x + nodeWidth, y: sourceNode.y + nodeHeight/2 },
                        bottom: { x: sourceNode.x + nodeWidth/2, y: sourceNode.y + nodeHeight },
                        left: { x: sourceNode.x, y: sourceNode.y + nodeHeight/2 }
                      };
                      
                      const targetPoints = {
                        top: { x: targetNode.x + nodeWidth/2, y: targetNode.y },
                        right: { x: targetNode.x + nodeWidth, y: targetNode.y + nodeHeight/2 },
                        bottom: { x: targetNode.x + nodeWidth/2, y: targetNode.y + nodeHeight },
                        left: { x: targetNode.x, y: targetNode.y + nodeHeight/2 }
                      };
                      
                      // Find best connection points by calculating distance between all possible pairs
                      const connections = [
                        { source: 'top', target: 'top' },
                        { source: 'top', target: 'right' },
                        { source: 'top', target: 'bottom' },
                        { source: 'top', target: 'left' },
                        { source: 'right', target: 'top' },
                        { source: 'right', target: 'right' },
                        { source: 'right', target: 'bottom' },
                        { source: 'right', target: 'left' },
                        { source: 'bottom', target: 'top' },
                        { source: 'bottom', target: 'right' },
                        { source: 'bottom', target: 'bottom' },
                        { source: 'bottom', target: 'left' },
                        { source: 'left', target: 'top' },
                        { source: 'left', target: 'right' },
                        { source: 'left', target: 'bottom' },
                        { source: 'left', target: 'left' }
                      ];
                      
                      // For each possible connection, calculate which has the shortest direct path
                      const distanceMap = connections.map(conn => {
                        const sourcePoint = sourcePoints[conn.source as keyof typeof sourcePoints];
                        const targetPoint = targetPoints[conn.target as keyof typeof targetPoints];
                        const distance = Math.hypot(
                          targetPoint.x - sourcePoint.x,
                          targetPoint.y - sourcePoint.y
                        );
                        return {
                          ...conn,
                          sourcePoint,
                          targetPoint,
                          distance
                        };
                      });
                      
                      // Sort by distance to find the shortest path
                      distanceMap.sort((a, b) => a.distance - b.distance);
                      
                      // Get the best connection (shortest path between node edges)
                      const bestConnection = distanceMap[0];
                      
                      // Use the connection points
                      const sourceX = bestConnection.sourcePoint.x;
                      const sourceY = bestConnection.sourcePoint.y;
                      const targetX = bestConnection.targetPoint.x;
                      const targetY = bestConnection.targetPoint.y;
                      
                      // Calculate control points for a nice curve
                      const distance = bestConnection.distance;
                      const controlDistance = Math.min(120, distance * 0.4);
                      
                      // Set control points based on which edges we're connecting
                      let controlPoint1X, controlPoint1Y, controlPoint2X, controlPoint2Y;
                      
                      // Source control point
                      switch (bestConnection.source) {
                        case 'top':
                          controlPoint1X = sourceX;
                          controlPoint1Y = sourceY - controlDistance;
                          break;
                        case 'right':
                          controlPoint1X = sourceX + controlDistance;
                          controlPoint1Y = sourceY;
                          break;
                        case 'bottom':
                          controlPoint1X = sourceX;
                          controlPoint1Y = sourceY + controlDistance;
                          break;
                        case 'left':
                          controlPoint1X = sourceX - controlDistance;
                          controlPoint1Y = sourceY;
                          break;
                      }
                      
                      // Target control point
                      switch (bestConnection.target) {
                        case 'top':
                          controlPoint2X = targetX;
                          controlPoint2Y = targetY - controlDistance;
                          break;
                        case 'right':
                          controlPoint2X = targetX + controlDistance;
                          controlPoint2Y = targetY;
                          break;
                        case 'bottom':
                          controlPoint2X = targetX;
                          controlPoint2Y = targetY + controlDistance;
                          break;
                        case 'left':
                          controlPoint2X = targetX - controlDistance;
                          controlPoint2Y = targetY;
                          break;
                      }
                      
                      // Path for curved line using cubic bezier for natural flow
                      const pathData = `
                        M ${sourceX} ${sourceY}
                        C ${controlPoint1X} ${controlPoint1Y}, ${controlPoint2X} ${controlPoint2Y}, ${targetX} ${targetY}
                      `;
                      
                      // Calculate the angle for the arrow at target point based on the curve's tangent
                      // Add nullish coalescing for TypeScript safety
                      const tangentX = targetX - (controlPoint2X ?? targetX);
                      const tangentY = targetY - (controlPoint2Y ?? targetY);
                      const arrowAngle = Math.atan2(tangentY, tangentX) * 180 / Math.PI;
                      
                      return (
                        <g key={connection.id}>
                          {/* Black shadow for the curved path - thinner now */}
                          <path
                            d={pathData}
                            stroke="black"
                            strokeWidth="6"
                            fill="none"
                            strokeLinecap="round"
                          />
                          {/* Solid blue line - no dashes */}
                          <path
                            d={pathData}
                            stroke="rgb(37, 99, 235)"
                            strokeWidth="4"
                            fill="none"
                            strokeLinecap="round"
                            className="connection-line"
                          />
                          {/* Enlarged arrow with bright color for better visibility */}
                          <polygon 
                            points={`${targetX},${targetY} ${targetX-18},${targetY-10} ${targetX-12},${targetY} ${targetX-18},${targetY+10}`}
                            fill="#FF5500" 
                            transform={`rotate(${arrowAngle}, ${targetX}, ${targetY})`}
                            filter="drop-shadow(0 0 3px rgba(0,0,0,0.7))"
                            className="connection-arrow"
                          />
                          
                          {/* Label for the connection with delete button */}
                          <g style={{ pointerEvents: 'all' }}>
                            {/* Calculate optimal position along the cubic bezier curve with null safety */}
                            <rect 
                              x={((controlPoint1X ?? sourceX) + (controlPoint2X ?? targetX)) / 2 - ((connection.label || 'Connection').length * 3.5) - 10}
                              y={((controlPoint1Y ?? sourceY) + (controlPoint2Y ?? targetY)) / 2 - 15}
                              width={(connection.label || 'Connection').length * 7 + 20}
                              height="20"
                              rx="4"
                              fill="white"
                              stroke="#1e40af"
                              strokeWidth="1"
                              filter="drop-shadow(0px 1px 2px rgba(0,0,0,0.15))"
                            />
                            <text
                              x={((controlPoint1X ?? sourceX) + (controlPoint2X ?? targetX)) / 2}
                              y={((controlPoint1Y ?? sourceY) + (controlPoint2Y ?? targetY)) / 2}
                              textAnchor="middle"
                              dominantBaseline="middle"
                              fill="#1e40af"
                              fontSize="11"
                              fontWeight="600"
                            >
                              {connection.label || 'Connection'}
                            </text>
                            
                            {/* Delete button */}
                            <g 
                              transform={`translate(${((controlPoint1X ?? sourceX) + (controlPoint2X ?? targetX)) / 2 + ((connection.label || 'Connection').length * 3.5) - 5}, ${((controlPoint1Y ?? sourceY) + (controlPoint2Y ?? targetY)) / 2 - 0.5})`}
                              onClick={(e) => {
                                e.stopPropagation();
                                handleDeleteConnection(connection.id);
                              }}
                              style={{ cursor: 'pointer' }}
                              className="connection-delete-btn"
                            >
                              <circle r="7" fill="#ff5500" />
                              <text 
                                x="0" 
                                y="0" 
                                textAnchor="middle" 
                                dominantBaseline="middle" 
                                fill="white"
                                fontSize="10"
                                fontWeight="bold"
                              >×</text>
                            </g>
                          </g>
                        </g>
                      );
                    })}
                    
                    {/* Arrow marker definition */}
                    <defs>
                      <marker
                        id="arrow"
                        viewBox="0 0 10 10"
                        refX="5"
                        refY="5"
                        markerWidth="8"
                        markerHeight="8"
                        orient="auto"
                      >
                        <path d="M 0 0 L 10 5 L 0 10 z" fill="#2563eb" />
                      </marker>
                    </defs>
                  </svg>
                  
                  {/* Render nodes */}
                  {nodes.map(node => (
                    <div
                      key={node.id}
                      className={`
                        absolute w-72 rounded-md workflow-node border 
                        ${selectedNode?.id === node.id ? 'ring-2 ring-primary ring-offset-2' : ''}
                        ${connectionSource === node.id ? 'ring-2 ring-blue-500 ring-offset-2 connection-source' : ''}
                        ${connectionSource && connectionSource !== node.id ? 'border-blue-300 border-2 border-dashed connection-target' : 'cursor-pointer'}
                        bg-white dark:bg-card z-20
                      `}
                      style={{ left: `${node.x}px`, top: `${node.y}px` }}
                      onClick={() => handleNodeClick(node)}
                      onMouseDown={(e) => handleNodeDragStart(e, node)}
                    >
                      <div className={`px-4 py-2 rounded-t-md font-medium transition-colors ${categoryColors[node.category as keyof typeof categoryColors]} relative`}>
                        {/* Top connection point */}
                        <div className="absolute w-3 h-3 rounded-full bg-blue-500 border-2 border-white left-1/2 -top-1.5 transform -translate-x-1/2 z-30 connection-point" />
                        {node.label}
                      </div>
                      <div className="p-4 relative">
                        {/* Left connection point */}
                        <div className="absolute w-3 h-3 rounded-full bg-blue-500 border-2 border-white -left-1.5 top-1/2 transform -translate-y-1/2 z-30 connection-point" />
                        
                        {/* Right connection point */}
                        <div className="absolute w-3 h-3 rounded-full bg-blue-500 border-2 border-white -right-1.5 top-1/2 transform -translate-y-1/2 z-30 connection-point" />
                        
                        {/* Bottom connection point */}
                        <div className="absolute w-3 h-3 rounded-full bg-blue-500 border-2 border-white left-1/2 -bottom-1.5 transform -translate-x-1/2 z-30 connection-point" />
                        
                        <div className="text-sm text-muted-foreground mb-2">
                          {node.description}
                        </div>
                        
                        {/* Input/Output ports */}
                        {node.inputs && node.inputs.length > 0 && (
                          <div className="mt-2">
                            <div className="text-xs font-medium mb-1">Inputs:</div>
                            <div className="flex flex-wrap gap-1">
                              {node.inputs.map(input => (
                                <Badge variant="outline" key={input} className="text-xs">
                                  {input}
                                </Badge>
                              ))}
                            </div>
                          </div>
                        )}
                        
                        {node.outputs && node.outputs.length > 0 && (
                          <div className="mt-2">
                            <div className="text-xs font-medium mb-1">Outputs:</div>
                            <div className="flex flex-wrap gap-1">
                              {node.outputs.map(output => (
                                <Badge variant="outline" key={output} className="text-xs">
                                  {output}
                                </Badge>
                              ))}
                            </div>
                          </div>
                        )}
                        
                        <div className="flex justify-between mt-3">
                          <Button 
                            variant={connectionSource === node.id ? "outline" : "ghost"}
                            size="sm"
                            onClick={() => {
                              // If this node is already the source, cancel connection mode
                              if (connectionSource === node.id) {
                                setConnectionSource(null);
                              } else {
                                // Otherwise set it as the source for a new connection
                                setConnectionSource(node.id);
                                toast({
                                  title: "Creating Connection",
                                  description: "Now click on a target node to connect",
                                  duration: 3000
                                });
                              }
                            }}
                          >
                            {connectionSource === node.id ? "Cancel Connection" : "Connect From"}
                          </Button>
                          <Button 
                            variant="ghost" 
                            size="sm" 
                            onClick={() => handleDeleteNode(node.id)}
                          >
                            <Trash className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    </div>
                  ))}
                  
                  {isDragging && (
                    <div className="absolute inset-0 bg-primary/5 flex items-center justify-center pointer-events-none">
                      <div className="bg-background/80 backdrop-blur p-4 rounded-md shadow-lg">
                        <p className="text-lg font-medium">Drop to Add Component</p>
                      </div>
                    </div>
                  )}
                  
                  {/* Connection mode indicator */}
                  {connectionSource && (
                    <div className="absolute inset-0 bg-blue-500/5 flex items-center justify-center pointer-events-none">
                      <div className="bg-background/80 backdrop-blur p-4 rounded-md shadow-lg text-center">
                        <div className="text-blue-600 font-medium mb-2">Connection Mode</div>
                        <p className="text-sm text-muted-foreground">Click on a target node to create a connection</p>
                      </div>
                    </div>
                  )}
                </div>
              </div>
              
              {/* Right Panel - Properties */}
              <div className="w-80 border-l overflow-y-auto p-4">
                <div className="space-y-4">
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
                        
                        {/* Specific configuration for different node types */}
                        {selectedNode.category === 'model' && (
                          <div>
                            <Label>Model Configuration</Label>
                            <div className="bg-muted/30 p-3 rounded-md mt-1">
                              <div className="text-sm">Configure model parameters and thresholds</div>
                              <Button size="sm" variant="outline" className="mt-2">
                                <Settings className="h-4 w-4 mr-1" />
                                Configure Model
                              </Button>
                            </div>
                          </div>
                        )}
                        
                        {selectedNode.category === 'condition' && (
                          <div>
                            <Label>Decision Logic</Label>
                            <div className="bg-muted/30 p-3 rounded-md mt-1">
                              <div className="text-sm">Define the condition for this decision node</div>
                              <Select defaultValue="gt">
                                <SelectTrigger className="mt-2">
                                  <SelectValue placeholder="Select condition" />
                                </SelectTrigger>
                                <SelectContent>
                                  <SelectItem value="gt">Greater Than</SelectItem>
                                  <SelectItem value="lt">Less Than</SelectItem>
                                  <SelectItem value="eq">Equal To</SelectItem>
                                  <SelectItem value="in">Contains</SelectItem>
                                  <SelectItem value="custom">Custom Expression</SelectItem>
                                </SelectContent>
                              </Select>
                              <div className="flex items-center gap-2 mt-2">
                                <Input placeholder="Value or field" className="flex-1" defaultValue="risk_score" />
                                <Input placeholder="Threshold" className="w-20" defaultValue="80" />
                              </div>
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                  
                  <Separator />
                  
                  <div className="flex flex-col space-y-2">
                    <Button 
                      onClick={handleSaveWorkflow} 
                      disabled={isSaving}
                    >
                      {isSaving ? (
                        <>
                          <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                          Saving...
                        </>
                      ) : (
                        <>
                          <Save className="h-4 w-4 mr-2" />
                          Save Workflow
                        </>
                      )}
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
            </>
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
          {isLoadingWorkflows ? (
            <div className="flex flex-col items-center justify-center h-full p-10">
              <Loader2 className="h-10 w-10 text-primary animate-spin mb-4" />
              <p className="text-muted-foreground">Loading workflows...</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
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
                  <CardFooter className="flex justify-between pt-2">
                    <Button variant="outline" size="sm" onClick={(e) => {
                      e.stopPropagation();
                      // Clone workflow logic would go here
                    }}>
                      Duplicate
                    </Button>
                    <Button variant="ghost" size="sm" onClick={(e) => {
                      e.stopPropagation();
                      // Delete workflow logic would go here
                    }}>
                      <Trash className="h-4 w-4" />
                    </Button>
                  </CardFooter>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>
        
        <TabsContent value="templates" className="flex-1 p-6 overflow-auto">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <Card className="cursor-pointer hover:border-primary/50 transition-colors">
              <CardHeader>
                <CardTitle>Account Opening Verification</CardTitle>
                <CardDescription>
                  Comprehensive verification workflow for new account opening
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="flex flex-wrap gap-2 mt-1">
                  <Badge variant="secondary">KYC</Badge>
                  <Badge variant="secondary">Identity Verification</Badge>
                  <Badge variant="secondary">Risk Scoring</Badge>
                </div>
                <div className="mt-4 text-sm text-muted-foreground">
                  This template includes identity verification, KYC checks, and fraud detection models to assess risk during account opening.
                </div>
              </CardContent>
              <CardFooter className="pt-0">
                <Button className="w-full">
                  Use Template
                </Button>
              </CardFooter>
            </Card>
            
            <Card className="cursor-pointer hover:border-primary/50 transition-colors">
              <CardHeader>
                <CardTitle>Transaction Monitoring</CardTitle>
                <CardDescription>
                  Real-time transaction screening and risk analysis
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="flex flex-wrap gap-2 mt-1">
                  <Badge variant="secondary">Visa Protect</Badge>
                  <Badge variant="secondary">Transaction Risk</Badge>
                  <Badge variant="secondary">Velocity Checks</Badge>
                </div>
                <div className="mt-4 text-sm text-muted-foreground">
                  Monitor transactions with advanced models, behavioral analysis, and third-party verification services.
                </div>
              </CardContent>
              <CardFooter className="pt-0">
                <Button className="w-full">
                  Use Template
                </Button>
              </CardFooter>
            </Card>
            
            <Card className="cursor-pointer hover:border-primary/50 transition-colors">
              <CardHeader>
                <CardTitle>Authentication Challenge</CardTitle>
                <CardDescription>
                  Adaptive authentication based on risk signals
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="flex flex-wrap gap-2 mt-1">
                  <Badge variant="secondary">MFA</Badge>
                  <Badge variant="secondary">Adaptive Auth</Badge>
                  <Badge variant="secondary">Device Intelligence</Badge>
                </div>
                <div className="mt-4 text-sm text-muted-foreground">
                  Step-up authentication triggered by risk signals with customizable challenge flows.
                </div>
              </CardContent>
              <CardFooter className="pt-0">
                <Button className="w-full">
                  Use Template
                </Button>
              </CardFooter>
            </Card>
            
            {/* Additional templates would go here */}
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
                
                <Card>
                  <CardHeader>
                    <CardTitle>Execution Results</CardTitle>
                    <CardDescription>Workflow execution trace and outputs</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <Badge variant="outline" className="mr-2">Pending</Badge>
                          <span className="text-sm text-muted-foreground">Run test to see results</span>
                        </div>
                        <Button variant="ghost" size="sm">
                          <Download className="h-4 w-4 mr-1" />
                          Export Results
                        </Button>
                      </div>
                      
                      <div className="border rounded-md">
                        <div className="p-2 border-b bg-muted/30 flex justify-between">
                          <span className="font-medium">Results</span>
                          <span className="text-xs text-muted-foreground">
                            {new Date().toLocaleString()}
                          </span>
                        </div>
                        <div className="p-4 bg-muted/10 font-mono text-sm overflow-x-auto min-h-[200px]">
                          <div className="text-center text-muted-foreground pt-6">
                            No results yet. Run a test to see execution output.
                          </div>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>
              
              <div className="space-y-6">
                <Card>
                  <CardHeader>
                    <CardTitle>Test Cases</CardTitle>
                    <CardDescription>Manage your saved test cases</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      <Button variant="outline" className="w-full justify-start">
                        <Plus className="h-4 w-4 mr-2" />
                        Create New Test Case
                      </Button>
                      
                      <div className="border rounded-md p-3 hover:bg-muted/20 cursor-pointer">
                        <div className="font-medium">Basic Transaction</div>
                        <div className="text-sm text-muted-foreground">
                          Standard credit card transaction with low risk signals
                        </div>
                      </div>
                      
                      <div className="border rounded-md p-3 hover:bg-muted/20 cursor-pointer">
                        <div className="font-medium">High Risk Transaction</div>
                        <div className="text-sm text-muted-foreground">
                          Large amount with high-risk location and device
                        </div>
                      </div>
                      
                      <div className="border rounded-md p-3 hover:bg-muted/20 cursor-pointer">
                        <div className="font-medium">New Device Login</div>
                        <div className="text-sm text-muted-foreground">
                          Authentication from unrecognized device
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
                
                <Card>
                  <CardHeader>
                    <CardTitle>Monitoring</CardTitle>
                    <CardDescription>Test performance metrics</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      <div className="flex justify-between">
                        <span className="text-sm">Average Execution Time</span>
                        <span className="font-mono">120ms</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-sm">Model API Calls</span>
                        <span className="font-mono">3</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-sm">Success Rate</span>
                        <span className="font-mono">100%</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-sm">Error Rate</span>
                        <span className="font-mono">0%</span>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>
          ) : (
            <div className="flex items-center justify-center h-full">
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
      
      {/* Connection Modal */}
      <Dialog open={showConnectionModal} onOpenChange={setShowConnectionModal}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Create Connection</DialogTitle>
            <DialogDescription>
              Connect nodes to create a workflow path
            </DialogDescription>
          </DialogHeader>
          
          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label>Source Node</Label>
              <Select value={connectionSource || ''} onValueChange={setConnectionSource}>
                <SelectTrigger>
                  <SelectValue placeholder="Select source node" />
                </SelectTrigger>
                <SelectContent>
                  {nodes.map(node => (
                    <SelectItem key={`source-${node.id}`} value={node.id}>
                      {node.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            
            <div className="grid gap-2">
              <Label>Target Node</Label>
              <Select value={connectionTarget || ''} onValueChange={setConnectionTarget}>
                <SelectTrigger>
                  <SelectValue placeholder="Select target node" />
                </SelectTrigger>
                <SelectContent>
                  {nodes
                    .filter(node => node.id !== connectionSource)
                    .map(node => (
                      <SelectItem key={`target-${node.id}`} value={node.id}>
                        {node.label}
                      </SelectItem>
                    ))}
                </SelectContent>
              </Select>
            </div>
            
            <div className="grid gap-2">
              <Label>Label (Optional)</Label>
              <Input 
                placeholder="Connection label" 
                value={connectionLabel}
                onChange={(e) => setConnectionLabel(e.target.value)}
              />
            </div>
          </div>
          
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowConnectionModal(false)}>
              Cancel
            </Button>
            <Button onClick={handleCreateConnection}>
              Create Connection
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      
      {/* Help Dialog */}
      <Dialog open={showHelp} onOpenChange={setShowHelp}>
        <DialogContent className="max-w-3xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Workflow Orchestration Help</DialogTitle>
            <DialogDescription>
              Learn how to build powerful risk orchestration workflows
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-6 py-4">
            <div>
              <h3 className="text-lg font-medium">Getting Started</h3>
              <p className="text-sm text-muted-foreground mt-1">
                The Risk Orchestration Workflow engine allows you to build, test, and deploy risk assessment workflows using a visual, drag-and-drop interface.
              </p>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
                <div className="border rounded-md p-4">
                  <h4 className="font-medium flex items-center">
                    <Plus className="h-4 w-4 mr-2" />
                    Create a Workflow
                  </h4>
                  <p className="text-sm mt-2">
                    Start with a blank canvas or choose from predefined templates. Give your workflow a descriptive name and purpose.
                  </p>
                </div>
                
                <div className="border rounded-md p-4">
                  <h4 className="font-medium flex items-center">
                    <Braces className="h-4 w-4 mr-2" />
                    Add Components
                  </h4>
                  <p className="text-sm mt-2">
                    Drag components from the sidebar onto the canvas. Connect them to create processing flows.
                  </p>
                </div>
                
                <div className="border rounded-md p-4">
                  <h4 className="font-medium flex items-center">
                    <ArrowRight className="h-4 w-4 mr-2" />
                    Create Connections
                  </h4>
                  <p className="text-sm mt-2">
                    Click the "Connect" button on a node, then select a target node to create a workflow path.
                  </p>
                </div>
                
                <div className="border rounded-md p-4">
                  <h4 className="font-medium flex items-center">
                    <Settings className="h-4 w-4 mr-2" />
                    Configure Components
                  </h4>
                  <p className="text-sm mt-2">
                    Select any component to view and edit its properties in the right panel.
                  </p>
                </div>
              </div>
            </div>
            
            <Separator />
            
            <div>
              <h3 className="text-lg font-medium">Voice Commands</h3>
              <p className="text-sm text-muted-foreground mt-1">
                Use natural language to quickly build and edit workflows with voice commands.
              </p>
              
              <div className="border rounded-md p-4 mt-4">
                <h4 className="font-medium">Example Voice Commands</h4>
                <ul className="mt-2 space-y-2 list-disc list-inside text-sm">
                  <li>"Create a transaction monitoring workflow with Visa Protect and Authentication models"</li>
                  <li>"Add a decision node that routes to block transaction for high-risk scores"</li>
                  <li>"Connect the Authentication model to the Decision node"</li>
                  <li>"Set risk threshold to 85 for the decision node"</li>
                </ul>
              </div>
            </div>
            
            <Separator />
            
            <div>
              <h3 className="text-lg font-medium">Component Types</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-4">
                <div className="border rounded-md overflow-hidden">
                  <div className={`px-3 py-2 font-medium ${categoryColors.model}`}>
                    Risk Models
                  </div>
                  <div className="p-3 text-sm">
                    Pre-built risk assessment models that analyze specific fraud patterns and risk signals.
                  </div>
                </div>
                
                <div className="border rounded-md overflow-hidden">
                  <div className={`px-3 py-2 font-medium ${categoryColors.service}`}>
                    Services
                  </div>
                  <div className="p-3 text-sm">
                    External services and APIs that provide additional data or functionality.
                  </div>
                </div>
                
                <div className="border rounded-md overflow-hidden">
                  <div className={`px-3 py-2 font-medium ${categoryColors.condition}`}>
                    Conditions
                  </div>
                  <div className="p-3 text-sm">
                    Decision nodes that route workflow execution based on conditional logic.
                  </div>
                </div>
                
                <div className="border rounded-md overflow-hidden">
                  <div className={`px-3 py-2 font-medium ${categoryColors.action}`}>
                    Actions
                  </div>
                  <div className="p-3 text-sm">
                    Components that perform operations like notifications, blocks, or data updates.
                  </div>
                </div>
                
                <div className="border rounded-md overflow-hidden">
                  <div className={`px-3 py-2 font-medium ${categoryColors.data}`}>
                    Data
                  </div>
                  <div className="p-3 text-sm">
                    Components for data collection, transformation, and storage.
                  </div>
                </div>
              </div>
            </div>
            
            <Separator />
            
            <div>
              <h3 className="text-lg font-medium">Testing & Deployment</h3>
              <p className="text-sm text-muted-foreground mt-1">
                Test your workflows with sample data before deploying to production.
              </p>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
                <div className="border rounded-md p-4">
                  <h4 className="font-medium flex items-center">
                    <Play className="h-4 w-4 mr-2" />
                    Test Execution
                  </h4>
                  <p className="text-sm mt-2">
                    Use the testing tab to run your workflow with sample data and observe how it processes in real-time.
                  </p>
                </div>
                
                <div className="border rounded-md p-4">
                  <h4 className="font-medium flex items-center">
                    <Save className="h-4 w-4 mr-2" />
                    Save & Deploy
                  </h4>
                  <p className="text-sm mt-2">
                    When your workflow is ready, change its status to "Active" and save to deploy it.
                  </p>
                </div>
              </div>
            </div>
          </div>
          
          <DialogFooter>
            <Button onClick={() => setShowHelp(false)}>
              Close
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}