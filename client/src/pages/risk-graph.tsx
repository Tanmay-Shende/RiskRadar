import React, { useState, useRef, useCallback, useEffect } from 'react';
import * as THREE from 'three';

// Create a custom ForceGraph2D component instead of using react-force-graph
// This avoids the AFRAME dependency issues
const CustomForceGraph: React.FC<any> = ({ 
  graphData, 
  nodeLabel, 
  nodeColor, 
  nodeRelSize = 6,
  linkColor,
  linkWidth,
  linkDirectionalArrowLength = 3.5,
  onNodeClick,
  onLinkClick
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  
  useEffect(() => {
    if (!containerRef.current || !graphData) return;
    
    // Basic visualization with HTML and CSS
    const container = containerRef.current;
    container.innerHTML = '';
    container.style.position = 'relative';
    
    // Create nodes and links
    graphData.nodes.forEach((node: any) => {
      const nodeElem = document.createElement('div');
      nodeElem.className = 'graph-node';
      nodeElem.style.position = 'absolute';
      nodeElem.style.width = `${nodeRelSize * (node.size || 1)}px`;
      nodeElem.style.height = `${nodeRelSize * (node.size || 1)}px`;
      nodeElem.style.borderRadius = '50%';
      nodeElem.style.backgroundColor = node.color || nodeColor(node) || '#1565C0';
      nodeElem.style.left = `${Math.random() * 80 + 10}%`;
      nodeElem.style.top = `${Math.random() * 80 + 10}%`;
      nodeElem.style.transform = 'translate(-50%, -50%)';
      nodeElem.style.cursor = 'pointer';
      nodeElem.style.zIndex = '10';
      nodeElem.title = nodeLabel(node);
      
      nodeElem.addEventListener('click', () => onNodeClick(node));
      container.appendChild(nodeElem);
    });
    
    // In a real implementation, we would need force simulation
    // This is just a basic visualization without the physics
    
    return () => {
      // Clean up
      container.innerHTML = '';
    };
  }, [graphData, nodeLabel, nodeColor, nodeRelSize, onNodeClick]);
  
  return (
    <div 
      ref={containerRef} 
      style={{ width: '100%', height: '100%', position: 'relative', overflow: 'hidden' }}
    />
  );
};

// Export a simplified version to avoid AFRAME issues
const ForceGraph2D = CustomForceGraph;
import DatePicker from 'react-datepicker';
import 'react-datepicker/dist/react-datepicker.css';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Slider } from '@/components/ui/slider';
import { Separator } from '@/components/ui/separator';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Switch } from '@/components/ui/switch';
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { 
  Eye, 
  EyeOff, 
  Search, 
  Filter, 
  Calendar, 
  Save, 
  Download, 
  RefreshCw,
  User, 
  CreditCard, 
  Smartphone, 
  Mail, 
  Phone, 
  MapPin, 
  Globe, 
  AlertTriangle,
  Database,
  Clock,
  Zap,
  FileText,
  Plus,
  Trash2,
  ChevronRight,
  ChevronDown,
  Share2
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

// Define the types for our graph data
interface GraphNode {
  id: string;
  type: 'customer' | 'account' | 'transaction' | 'device' | 'ip' | 'email' | 'phone' | 'address' | 'payment';
  label: string;
  risk: number;
  data: any;
  x?: number;
  y?: number;
  color?: string;
  size?: number;
}

interface GraphLink {
  source: string;
  target: string;
  type: string;
  risk: number;
  data: any;
  color?: string;
  width?: number;
}

interface GraphData {
  nodes: GraphNode[];
  links: GraphLink[];
}

// Mock service to fetch customer risk graph data
const fetchCustomerRiskGraphData = async (customerId: string, filters: any = {}) => {
  // In a real app, this would be an API call to your backend
  // For now, we'll generate mock data
  
  // Create a central customer node
  const customer: GraphNode = {
    id: `customer-${customerId}`,
    type: 'customer',
    label: `Customer ${customerId}`,
    risk: 65,
    data: {
      id: customerId,
      name: 'John Smith',
      email: 'john.smith@example.com',
      createdAt: '2022-08-15',
      accountStatus: 'active',
      riskScore: 65,
      flags: ['unusual_activity', 'multiple_devices'],
    }
  };
  
  // Add some connected accounts
  const accounts: GraphNode[] = [
    {
      id: `account-1`,
      type: 'account',
      label: 'Account #12345',
      risk: 75,
      data: {
        id: '12345',
        type: 'checking',
        balance: '$2,450.00',
        openedAt: '2022-08-15',
        status: 'active',
        riskScore: 75,
      }
    },
    {
      id: `account-2`,
      type: 'account',
      label: 'Account #67890',
      risk: 45,
      data: {
        id: '67890',
        type: 'savings',
        balance: '$15,200.00',
        openedAt: '2022-09-23',
        status: 'active',
        riskScore: 45,
      }
    }
  ];
  
  // Add transactions
  const transactions: GraphNode[] = [
    {
      id: `transaction-1`,
      type: 'transaction',
      label: 'TX8429731',
      risk: 80,
      data: {
        id: 'TX8429731',
        amount: '$1,200.00',
        type: 'withdrawal',
        date: '2023-11-28',
        status: 'completed',
        riskScore: 80,
        flags: ['unusual_amount', 'high_risk_location']
      }
    },
    {
      id: `transaction-2`,
      type: 'transaction',
      label: 'TX8429735',
      risk: 85,
      data: {
        id: 'TX8429735',
        amount: '$950.00',
        type: 'withdrawal',
        date: '2023-11-28',
        status: 'completed',
        riskScore: 85,
        flags: ['unusual_amount', 'high_risk_location', 'velocity']
      }
    },
    {
      id: `transaction-3`,
      type: 'transaction',
      label: 'TX8429022',
      risk: 30,
      data: {
        id: 'TX8429022',
        amount: '$250.00',
        type: 'deposit',
        date: '2023-11-25',
        status: 'completed',
        riskScore: 30
      }
    }
  ];
  
  // Add devices
  const devices: GraphNode[] = [
    {
      id: `device-1`,
      type: 'device',
      label: 'iPhone 13',
      risk: 20,
      data: {
        id: 'D123456',
        type: 'iPhone 13',
        os: 'iOS 16.5',
        firstSeen: '2022-08-15',
        lastSeen: '2023-11-28',
        riskScore: 20
      }
    },
    {
      id: `device-2`,
      type: 'device',
      label: 'Windows PC',
      risk: 60,
      data: {
        id: 'D789012',
        type: 'Windows PC',
        os: 'Windows 11',
        firstSeen: '2023-10-12',
        lastSeen: '2023-11-28',
        riskScore: 60,
        flags: ['new_device', 'browser_anomaly']
      }
    }
  ];
  
  // Add IPs
  const ips: GraphNode[] = [
    {
      id: `ip-1`,
      type: 'ip',
      label: '192.168.1.1',
      risk: 25,
      data: {
        address: '192.168.1.1',
        location: 'New York, US',
        firstSeen: '2022-08-15',
        lastSeen: '2023-11-28',
        riskScore: 25
      }
    },
    {
      id: `ip-2`,
      type: 'ip',
      label: '203.0.113.1',
      risk: 90,
      data: {
        address: '203.0.113.1',
        location: 'Lagos, Nigeria',
        firstSeen: '2023-11-28',
        lastSeen: '2023-11-28',
        riskScore: 90,
        flags: ['high_risk_location', 'known_proxy', 'suspicious_activity']
      }
    }
  ];
  
  // Add emails
  const emails: GraphNode[] = [
    {
      id: `email-1`,
      type: 'email',
      label: 'john.smith@example.com',
      risk: 40,
      data: {
        address: 'john.smith@example.com',
        verified: true,
        firstSeen: '2022-08-15',
        riskScore: 40
      }
    },
    {
      id: `email-2`,
      type: 'email',
      label: 'j.smith.personal@example.com',
      risk: 50,
      data: {
        address: 'j.smith.personal@example.com',
        verified: false,
        firstSeen: '2023-10-05',
        riskScore: 50,
        flags: ['unverified', 'similar_to_primary']
      }
    }
  ];
  
  // Add phones
  const phones: GraphNode[] = [
    {
      id: `phone-1`,
      type: 'phone',
      label: '+1 (555) 123-4567',
      risk: 30,
      data: {
        number: '+1 (555) 123-4567',
        verified: true,
        firstSeen: '2022-08-15',
        riskScore: 30
      }
    }
  ];
  
  // Add addresses
  const addresses: GraphNode[] = [
    {
      id: `address-1`,
      type: 'address',
      label: '123 Main St, New York',
      risk: 20,
      data: {
        street: '123 Main St',
        city: 'New York',
        state: 'NY',
        zip: '10001',
        country: 'US',
        verified: true,
        firstSeen: '2022-08-15',
        riskScore: 20
      }
    }
  ];
  
  // Add payment methods
  const payments: GraphNode[] = [
    {
      id: `payment-1`,
      type: 'payment',
      label: 'Visa ****1234',
      risk: 30,
      data: {
        type: 'credit_card',
        brand: 'Visa',
        last4: '1234',
        expiryMonth: 12,
        expiryYear: 2025,
        firstSeen: '2022-08-15',
        riskScore: 30
      }
    },
    {
      id: `payment-2`,
      type: 'payment',
      label: 'PayPal',
      risk: 70,
      data: {
        type: 'paypal',
        email: 'john.smith@example.com',
        firstSeen: '2023-11-01',
        riskScore: 70,
        flags: ['recent_addition', 'linked_to_suspicious_accounts']
      }
    }
  ];
  
  // Combine all nodes
  const allNodes = [
    customer, 
    ...accounts, 
    ...transactions, 
    ...devices, 
    ...ips, 
    ...emails, 
    ...phones, 
    ...addresses, 
    ...payments
  ];
  
  // Create links between nodes
  const links: GraphLink[] = [
    // Customer to accounts
    {
      source: customer.id,
      target: accounts[0].id,
      type: 'owns',
      risk: 0,
      data: {
        relationshipType: 'primary',
        since: '2022-08-15'
      }
    },
    {
      source: customer.id,
      target: accounts[1].id,
      type: 'owns',
      risk: 0,
      data: {
        relationshipType: 'secondary',
        since: '2022-09-23'
      }
    },
    
    // Account to transactions
    {
      source: accounts[0].id,
      target: transactions[0].id,
      type: 'executed',
      risk: 80,
      data: {
        date: '2023-11-28'
      }
    },
    {
      source: accounts[0].id,
      target: transactions[1].id,
      type: 'executed',
      risk: 85,
      data: {
        date: '2023-11-28'
      }
    },
    {
      source: accounts[1].id,
      target: transactions[2].id,
      type: 'executed',
      risk: 30,
      data: {
        date: '2023-11-25'
      }
    },
    
    // Customer to devices
    {
      source: customer.id,
      target: devices[0].id,
      type: 'uses',
      risk: 20,
      data: {
        frequency: 'primary',
        lastUsed: '2023-11-28'
      }
    },
    {
      source: customer.id,
      target: devices[1].id,
      type: 'uses',
      risk: 60,
      data: {
        frequency: 'occasional',
        lastUsed: '2023-11-28'
      }
    },
    
    // Devices to IPs
    {
      source: devices[0].id,
      target: ips[0].id,
      type: 'connected_from',
      risk: 25,
      data: {
        frequency: 'regular',
        lastConnected: '2023-11-15'
      }
    },
    {
      source: devices[1].id,
      target: ips[1].id,
      type: 'connected_from',
      risk: 90,
      data: {
        frequency: 'once',
        lastConnected: '2023-11-28'
      }
    },
    
    // Transactions to IPs
    {
      source: transactions[0].id,
      target: ips[1].id,
      type: 'originated_from',
      risk: 90,
      data: {
        date: '2023-11-28'
      }
    },
    {
      source: transactions[1].id,
      target: ips[1].id,
      type: 'originated_from',
      risk: 90,
      data: {
        date: '2023-11-28'
      }
    },
    
    // Customer to emails
    {
      source: customer.id,
      target: emails[0].id,
      type: 'has',
      risk: 40,
      data: {
        isPrimary: true,
        since: '2022-08-15'
      }
    },
    {
      source: customer.id,
      target: emails[1].id,
      type: 'has',
      risk: 50,
      data: {
        isPrimary: false,
        since: '2023-10-05'
      }
    },
    
    // Customer to phone
    {
      source: customer.id,
      target: phones[0].id,
      type: 'has',
      risk: 30,
      data: {
        isPrimary: true,
        since: '2022-08-15'
      }
    },
    
    // Customer to address
    {
      source: customer.id,
      target: addresses[0].id,
      type: 'resides_at',
      risk: 20,
      data: {
        isPrimary: true,
        since: '2022-08-15'
      }
    },
    
    // Customer to payment methods
    {
      source: customer.id,
      target: payments[0].id,
      type: 'uses',
      risk: 30,
      data: {
        isPrimary: true,
        since: '2022-08-15'
      }
    },
    {
      source: customer.id,
      target: payments[1].id,
      type: 'uses',
      risk: 70,
      data: {
        isPrimary: false,
        since: '2023-11-01'
      }
    },
    
    // Email to payment method (PayPal)
    {
      source: emails[0].id,
      target: payments[1].id,
      type: 'linked_to',
      risk: 60,
      data: {
        since: '2023-11-01'
      }
    },

    // Create links to show shared identifiers with other customers (risky connections)
    {
      source: emails[1].id,
      target: 'customer-suspicious-1',
      type: 'linked_to',
      risk: 85,
      data: {
        relationshipType: 'shared_identifier',
        alertReason: 'Email used by known fraudster'
      }
    },
    {
      source: ips[1].id,
      target: 'customer-suspicious-2',
      type: 'linked_to',
      risk: 90,
      data: {
        relationshipType: 'shared_identifier',
        alertReason: 'IP associated with multiple fraud attempts'
      }
    }
  ];
  
  // Add suspicious customers to demonstrate shared identifiers
  allNodes.push({
    id: 'customer-suspicious-1',
    type: 'customer',
    label: 'Suspicious Customer 1',
    risk: 95,
    data: {
      id: 'susp-1',
      name: 'Unknown',
      email: 'j.smith.personal@example.com', // shared email
      status: 'blocked',
      riskScore: 95,
      flags: ['fraud_confirmed', 'account_takeover']
    }
  });
  
  allNodes.push({
    id: 'customer-suspicious-2',
    type: 'customer',
    label: 'Suspicious Customer 2',
    risk: 90,
    data: {
      id: 'susp-2',
      name: 'Jane Doe',
      status: 'blocked',
      riskScore: 90,
      flags: ['multiple_fraud_attempts', 'synthetic_identity']
    }
  });
  
  // For the risk graph, assign visual properties based on risk scores
  const nodes = allNodes.map(node => {
    // Define color based on risk
    let color = '#3b82f6'; // default blue
    if (node.risk >= 80) color = '#ef4444'; // high risk red
    else if (node.risk >= 50) color = '#f97316'; // medium risk orange
    else if (node.risk >= 30) color = '#eab308'; // low-medium risk yellow
    
    // Size based on type and importance
    let size = 5;
    if (node.type === 'customer') size = 12;
    else if (['account', 'transaction'].includes(node.type)) size = 8;
    else if (['device', 'ip', 'email', 'phone', 'address', 'payment'].includes(node.type)) size = 6;
    
    return {
      ...node,
      color,
      size
    };
  });
  
  // Enhance links with visual properties
  const enhancedLinks = links.map(link => {
    // Define color and width based on risk
    let color = '#94a3b8'; // default gray
    let width = 1;
    
    if (link.risk >= 80) {
      color = '#ef4444'; // high risk red
      width = 3;
    } else if (link.risk >= 50) {
      color = '#f97316'; // medium risk orange
      width = 2;
    } else if (link.risk >= 30) {
      color = '#eab308'; // low-medium risk yellow
      width = 1.5;
    }
    
    return {
      ...link,
      color,
      width
    };
  });
  
  // Return the complete graph data
  return { nodes, links: enhancedLinks };
};

// Helper function to get node icon based on type
const getNodeIcon = (type: string) => {
  switch (type) {
    case 'customer':
      return <User className="h-4 w-4" />;
    case 'account':
      return <Database className="h-4 w-4" />;
    case 'transaction':
      return <CreditCard className="h-4 w-4" />;
    case 'device':
      return <Smartphone className="h-4 w-4" />;
    case 'ip':
      return <Globe className="h-4 w-4" />;
    case 'email':
      return <Mail className="h-4 w-4" />;
    case 'phone':
      return <Phone className="h-4 w-4" />;
    case 'address':
      return <MapPin className="h-4 w-4" />;
    case 'payment':
      return <CreditCard className="h-4 w-4" />;
    default:
      return <div className="h-4 w-4 rounded-full bg-primary"></div>;
  }
};

// Helper function to get badge color based on risk score
const getRiskBadgeColor = (risk: number) => {
  if (risk >= 80) return 'bg-red-100 text-red-800 border-red-200 border';
  if (risk >= 50) return 'bg-orange-100 text-orange-800 border-orange-200 border';
  if (risk >= 30) return 'bg-yellow-100 text-yellow-800 border-yellow-200 border';
  return 'bg-green-100 text-green-800 border-green-200 border';
};

// Helper function to format date
const formatDate = (dateString: string) => {
  return new Date(dateString).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric'
  });
};

// Note component for adding and displaying notes
interface Note {
  id: string;
  text: string;
  timestamp: string;
  author: string;
}

const NodeNote = ({ note, onDelete }: { note: Note, onDelete: (id: string) => void }) => (
  <div className="bg-muted p-3 rounded-md mb-2">
    <div className="flex justify-between items-start">
      <div className="text-sm">{note.text}</div>
      <Button variant="ghost" size="sm" onClick={() => onDelete(note.id)}>
        <Trash2 className="h-3 w-3" />
      </Button>
    </div>
    <div className="text-xs text-muted-foreground mt-1">
      {note.author} - {formatDate(note.timestamp)}
    </div>
  </div>
);

export default function RiskGraph() {
  const [customerId, setCustomerId] = useState('12345');
  const [searchQuery, setSearchQuery] = useState('');
  const [graphData, setGraphData] = useState<GraphData | null>(null);
  const [loading, setLoading] = useState(false);
  const [selectedNode, setSelectedNode] = useState<GraphNode | null>(null);
  const [selectedLink, setSelectedLink] = useState<GraphLink | null>(null);
  const [showFilters, setShowFilters] = useState(false);
  const [filters, setFilters] = useState({
    minRisk: 0,
    maxRisk: 100,
    entityTypes: {
      customer: true,
      account: true,
      transaction: true,
      device: true,
      ip: true,
      email: true,
      phone: true,
      address: true,
      payment: true
    },
    dateRange: {
      startDate: new Date(new Date().setDate(new Date().getDate() - 90)),
      endDate: new Date()
    },
    highlightRisky: true
  });
  
  const [notes, setNotes] = useState<Record<string, Note[]>>({});
  const [newNote, setNewNote] = useState('');
  const [graphHistory, setGraphHistory] = useState<{ timestamp: string, data: GraphData }[]>([]);
  const [selectedTimestamp, setSelectedTimestamp] = useState<string | null>(null);
  
  const graphRef = useRef<any>(null);
  const { toast } = useToast();
  
  // Fetch graph data on customerId change
  useEffect(() => {
    const loadData = async () => {
      if (!customerId) return;
      
      setLoading(true);
      try {
        const data = await fetchCustomerRiskGraphData(customerId, filters);
        setGraphData(data);
        // Save graph snapshot in history
        const timestamp = new Date().toISOString();
        setGraphHistory(prev => [...prev, { timestamp, data }]);
        setSelectedTimestamp(timestamp);
      } catch (error) {
        console.error("Error loading graph data:", error);
        toast({
          title: "Error",
          description: "Failed to load customer risk graph data",
          variant: "destructive"
        });
      } finally {
        setLoading(false);
      }
    };
    
    loadData();
  }, [customerId]);
  
  // Handle search and filtering
  const handleSearch = useCallback(() => {
    if (!graphData) return;
    
    const filteredNodes = graphData.nodes.filter(node => {
      // Filter by search query
      const matchesSearch = !searchQuery || 
        node.label.toLowerCase().includes(searchQuery.toLowerCase()) ||
        node.id.toLowerCase().includes(searchQuery.toLowerCase());
      
      // Filter by entity type
      const matchesType = filters.entityTypes[node.type as keyof typeof filters.entityTypes];
      
      // Filter by risk score
      const matchesRisk = node.risk >= filters.minRisk && node.risk <= filters.maxRisk;
      
      return matchesSearch && matchesType && matchesRisk;
    });
    
    // Get IDs of filtered nodes to filter links
    const nodeIds = new Set(filteredNodes.map(n => n.id));
    
    const filteredLinks = graphData.links.filter(link => 
      nodeIds.has(link.source as string) && nodeIds.has(link.target as string)
    );
    
    return { nodes: filteredNodes, links: filteredLinks };
  }, [graphData, searchQuery, filters]);
  
  // Apply filters when they change
  useEffect(() => {
    if (!graphData) return;
    
    const filteredData = handleSearch();
    if (filteredData) {
      // Preserve the original data but update the visualization
      if (graphRef.current) {
        graphRef.current.graphData(filteredData);
      }
    }
  }, [searchQuery, filters, handleSearch]);
  
  // Handle node selection
  const handleNodeClick = (node: GraphNode) => {
    setSelectedNode(node);
    setSelectedLink(null);
    
    // If we have a 3D graph, we could also focus on the node
    if (graphRef.current) {
      const distance = 40;
      const distRatio = 1 + distance/Math.hypot(node.x || 0, node.y || 0);
      
      if (graphRef.current.cameraPosition) {
        graphRef.current.cameraPosition(
          { x: (node.x || 0) * distRatio, y: (node.y || 0) * distRatio, z: distance },
          node,
          2000
        );
      }
    }
  };
  
  // Handle link selection
  const handleLinkClick = (link: GraphLink) => {
    setSelectedLink(link);
    setSelectedNode(null);
  };
  
  // Add note to a node
  const addNote = () => {
    if (!selectedNode || !newNote.trim()) return;
    
    const noteId = `note-${Date.now()}`;
    const note: Note = {
      id: noteId,
      text: newNote.trim(),
      timestamp: new Date().toISOString(),
      author: 'Risk Analyst' // In a real app, this would be the current user
    };
    
    setNotes(prev => ({
      ...prev,
      [selectedNode.id]: [...(prev[selectedNode.id] || []), note]
    }));
    
    setNewNote('');
    
    toast({
      title: "Note Added",
      description: "Your note has been added to the selected entity"
    });
  };
  
  // Delete note
  const deleteNote = (nodeId: string, noteId: string) => {
    setNotes(prev => ({
      ...prev,
      [nodeId]: (prev[nodeId] || []).filter(note => note.id !== noteId)
    }));
    
    toast({
      title: "Note Deleted",
      description: "Note has been removed"
    });
  };
  
  // Handle graph export
  const exportGraph = () => {
    if (!graphData) return;
    
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(graphData));
    const downloadAnchorNode = document.createElement('a');
    downloadAnchorNode.setAttribute("href", dataStr);
    downloadAnchorNode.setAttribute("download", `customer-${customerId}-risk-graph-${new Date().toISOString()}.json`);
    document.body.appendChild(downloadAnchorNode);
    downloadAnchorNode.click();
    downloadAnchorNode.remove();
    
    toast({
      title: "Graph Exported",
      description: "Risk graph data has been exported as JSON"
    });
  };
  
  // Load historical snapshot
  const loadHistoricalSnapshot = (timestamp: string) => {
    const snapshot = graphHistory.find(h => h.timestamp === timestamp);
    if (snapshot) {
      if (graphRef.current) {
        graphRef.current.graphData(snapshot.data);
      }
      setSelectedTimestamp(timestamp);
    }
  };
  
  return (
    <div className="space-y-4">
      {/* Page header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-gray-900">Customer 360° Risk Graph</h1>
          <p className="text-gray-500 mt-1">
            Explore connections and risk factors for customer accounts
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" onClick={exportGraph} disabled={!graphData}>
            <Download className="mr-2 h-4 w-4" />
            Export Data
          </Button>
        </div>
      </div>
      
      {/* Search and filter bar */}
      <Card>
        <CardContent className="p-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="col-span-1">
              <Label htmlFor="customer-id">Customer ID</Label>
              <div className="flex items-center gap-2 mt-1">
                <Input
                  id="customer-id"
                  placeholder="Enter customer ID"
                  value={customerId}
                  onChange={e => setCustomerId(e.target.value)}
                />
                <Button onClick={() => setShowFilters(!showFilters)}>
                  <Filter className="h-4 w-4" />
                </Button>
              </div>
            </div>
            
            <div className="col-span-2">
              <Label htmlFor="search-query">Search Graph</Label>
              <div className="flex items-center gap-2 mt-1">
                <div className="relative flex-1">
                  <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-gray-500" />
                  <Input
                    id="search-query"
                    className="pl-9"
                    placeholder="Search by ID, email, device, etc."
                    value={searchQuery}
                    onChange={e => setSearchQuery(e.target.value)}
                  />
                </div>
                
                <Select value={selectedTimestamp || ''} onValueChange={loadHistoricalSnapshot}>
                  <SelectTrigger className="w-52">
                    <Clock className="mr-2 h-4 w-4" />
                    <SelectValue placeholder="Graph History" />
                  </SelectTrigger>
                  <SelectContent>
                    {graphHistory.map(item => (
                      <SelectItem key={item.timestamp} value={item.timestamp}>
                        {new Date(item.timestamp).toLocaleString()}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>
          
          {/* Filters Panel */}
          {showFilters && (
            <div className="mt-4 border-t pt-4">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div>
                  <Label>Risk Score Range</Label>
                  <div className="flex items-center gap-4 mt-2">
                    <span className="text-sm">{filters.minRisk}</span>
                    <div className="flex-1">
                      <Slider
                        defaultValue={[filters.minRisk, filters.maxRisk]}
                        min={0}
                        max={100}
                        step={1}
                        onValueChange={(values) => {
                          setFilters(prev => ({
                            ...prev,
                            minRisk: values[0],
                            maxRisk: values[1]
                          }));
                        }}
                      />
                    </div>
                    <span className="text-sm">{filters.maxRisk}</span>
                  </div>
                </div>
                
                <div>
                  <Label>Date Range</Label>
                  <div className="grid grid-cols-2 gap-2 mt-2">
                    <div>
                      <Label className="text-xs">From</Label>
                      <DatePicker
                        selected={filters.dateRange.startDate}
                        onChange={(date) => {
                          if (date) {
                            setFilters(prev => ({
                              ...prev,
                              dateRange: {
                                ...prev.dateRange,
                                startDate: date
                              }
                            }));
                          }
                        }}
                        className="w-full border border-input bg-background px-3 py-1 text-sm"
                      />
                    </div>
                    <div>
                      <Label className="text-xs">To</Label>
                      <DatePicker
                        selected={filters.dateRange.endDate}
                        onChange={(date) => {
                          if (date) {
                            setFilters(prev => ({
                              ...prev,
                              dateRange: {
                                ...prev.dateRange,
                                endDate: date
                              }
                            }));
                          }
                        }}
                        className="w-full border border-input bg-background px-3 py-1 text-sm"
                      />
                    </div>
                  </div>
                </div>
                
                <div>
                  <Label>Entity Types</Label>
                  <div className="grid grid-cols-3 gap-2 mt-2">
                    {Object.entries(filters.entityTypes).map(([type, checked]) => (
                      <div key={type} className="flex items-center gap-2">
                        <Switch
                          checked={checked}
                          onCheckedChange={(checked) => {
                            setFilters(prev => ({
                              ...prev,
                              entityTypes: {
                                ...prev.entityTypes,
                                [type]: checked
                              }
                            }));
                          }}
                        />
                        <span className="text-sm capitalize">{type}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
              
              <div className="flex items-center gap-2 mt-4">
                <Switch
                  checked={filters.highlightRisky}
                  onCheckedChange={(checked) => {
                    setFilters(prev => ({
                      ...prev,
                      highlightRisky: checked
                    }));
                  }}
                />
                <Label>Highlight high-risk connections</Label>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
      
      {/* Main Content - Graph and Details Panel */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 h-[650px]">
        {/* Graph Panel */}
        <Card className="lg:col-span-2 h-full">
          <CardContent className="p-4 h-full">
            {loading ? (
              <div className="flex items-center justify-center h-full">
                <div className="text-center">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
                  <p className="mt-2">Loading graph data...</p>
                </div>
              </div>
            ) : graphData ? (
              <div className="h-full bg-muted/30 rounded-lg">
                <ForceGraph2D
                  ref={graphRef}
                  graphData={graphData}
                  nodeLabel={node => `${node.label} (Risk: ${(node as GraphNode).risk})`}
                  nodeColor={node => (node as GraphNode).color || '#3b82f6'}
                  nodeVal={node => (node as GraphNode).size || 5}
                  linkColor={link => (link as GraphLink).color || '#94a3b8'}
                  linkWidth={link => (link as GraphLink).width || 1}
                  linkDirectionalArrowLength={3}
                  linkDirectionalArrowRelPos={0.8}
                  linkLabel={link => `${(link as GraphLink).type} (Risk: ${(link as GraphLink).risk})`}
                  onNodeClick={handleNodeClick}
                  onLinkClick={handleLinkClick}
                  // Custom node rendering
                  nodeCanvasObject={(node, ctx, globalScale) => {
                    const label = (node as GraphNode).label;
                    const size = ((node as GraphNode).size || 5) * (1 + 1/globalScale);
                    const fontSize = 12/globalScale;
                    const risk = (node as GraphNode).risk;
                    
                    // Draw node circle
                    ctx.beginPath();
                    ctx.arc(node.x || 0, node.y || 0, size, 0, 2 * Math.PI);
                    ctx.fillStyle = (node as GraphNode).color || '#3b82f6';
                    ctx.fill();
                    
                    // For high-risk nodes, add an alert outline
                    if (risk >= 80) {
                      ctx.beginPath();
                      ctx.arc(node.x || 0, node.y || 0, size + 2/globalScale, 0, 2 * Math.PI);
                      ctx.strokeStyle = '#ef4444';
                      ctx.lineWidth = 2/globalScale;
                      ctx.stroke();
                    }
                    
                    // Draw node label
                    ctx.font = `${fontSize}px Sans-Serif`;
                    ctx.textAlign = 'center';
                    ctx.textBaseline = 'middle';
                    ctx.fillStyle = 'black';
                    ctx.fillText(label, node.x || 0, (node.y || 0) + size + fontSize);
                    
                    // Add text outline for better visibility
                    ctx.strokeStyle = 'white';
                    ctx.lineWidth = 2/globalScale;
                    ctx.strokeText(label, node.x || 0, (node.y || 0) + size + fontSize);
                  }}
                />
                
                {/* Legend */}
                <div className="absolute bottom-6 left-6 bg-white p-3 rounded-md shadow-md text-xs">
                  <div className="font-medium mb-1">Legend</div>
                  <div className="grid grid-cols-2 gap-x-4 gap-y-1">
                    <div className="flex items-center gap-1">
                      <div className="h-3 w-3 rounded-full bg-red-500"></div>
                      <span>High Risk (80-100)</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <div className="h-3 w-3 rounded-full bg-orange-500"></div>
                      <span>Medium Risk (50-79)</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <div className="h-3 w-3 rounded-full bg-yellow-500"></div>
                      <span>Low-Medium Risk (30-49)</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <div className="h-3 w-3 rounded-full bg-blue-500"></div>
                      <span>Low Risk (0-29)</span>
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <div className="flex items-center justify-center h-full">
                <div className="text-center">
                  <AlertTriangle className="h-10 w-10 text-muted-foreground mx-auto" />
                  <p className="mt-2">No graph data available</p>
                  <p className="text-sm text-muted-foreground">Enter a customer ID and click Load</p>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
        
        {/* Details Panel */}
        <Card className="h-full overflow-auto">
          <CardHeader className="p-4 pb-0">
            <CardTitle>
              {selectedNode ? 'Entity Details' : selectedLink ? 'Relationship Details' : 'Details'}
            </CardTitle>
            <CardDescription>
              {selectedNode ? `Viewing details for ${selectedNode.label}` : 
               selectedLink ? `Viewing connection details` : 
               'Select a node or link to view details'}
            </CardDescription>
          </CardHeader>
          <CardContent className="p-4">
            {selectedNode ? (
              <div className="space-y-4">
                <div className="flex items-center gap-3">
                  <div className="h-10 w-10 rounded-full flex items-center justify-center" style={{ backgroundColor: `${selectedNode.color}20` }}>
                    {getNodeIcon(selectedNode.type)}
                  </div>
                  <div>
                    <div className="font-medium">{selectedNode.label}</div>
                    <div className="text-sm text-muted-foreground capitalize">{selectedNode.type}</div>
                  </div>
                  <div className="ml-auto">
                    <Badge className={getRiskBadgeColor(selectedNode.risk)}>
                      Risk: {selectedNode.risk}
                    </Badge>
                  </div>
                </div>
                
                <Separator />
                
                <Tabs defaultValue="details">
                  <TabsList className="grid w-full grid-cols-3">
                    <TabsTrigger value="details">Details</TabsTrigger>
                    <TabsTrigger value="notes">Notes</TabsTrigger>
                    <TabsTrigger value="related">Related</TabsTrigger>
                  </TabsList>
                  
                  <TabsContent value="details" className="space-y-4 mt-4">
                    <div>
                      <h3 className="text-sm font-medium">Attributes</h3>
                      <div className="mt-2 space-y-2">
                        {Object.entries(selectedNode.data).map(([key, value]) => {
                          // Handle special cases
                          if (key === 'flags' && Array.isArray(value)) {
                            return (
                              <div key={key} className="grid grid-cols-3 text-sm py-1">
                                <span className="font-medium capitalize">{key.replace(/_/g, ' ')}</span>
                                <div className="col-span-2">
                                  {(value as string[]).map(flag => (
                                    <Badge key={flag} variant="outline" className="mr-1 mb-1">
                                      {flag.replace(/_/g, ' ')}
                                    </Badge>
                                  ))}
                                </div>
                              </div>
                            );
                          }
                          
                          // Skip nested objects or arrays
                          if (typeof value === 'object') return null;
                          
                          return (
                            <div key={key} className="grid grid-cols-3 text-sm py-1 border-b border-gray-100">
                              <span className="font-medium capitalize">{key.replace(/_/g, ' ')}</span>
                              <span className="col-span-2">
                                {key.toLowerCase().includes('date') || key.toLowerCase().includes('at') ? 
                                  formatDate(value as string) : value as string}
                              </span>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                    
                    {/* Risk indicators section */}
                    {selectedNode.risk >= 50 && (
                      <div className="bg-orange-50 p-3 rounded-md border border-orange-200">
                        <div className="flex items-center gap-2">
                          <AlertTriangle className="h-4 w-4 text-orange-500" />
                          <h3 className="text-sm font-medium text-orange-800">Risk Indicators</h3>
                        </div>
                        <ul className="mt-2 space-y-1 pl-6 text-sm text-orange-700 list-disc">
                          {selectedNode.data.flags ? 
                            (selectedNode.data.flags as string[]).map(flag => (
                              <li key={flag}>
                                {flag.replace(/_/g, ' ').replace(/^\w/, c => c.toUpperCase())}
                              </li>
                            )) : 
                            <li>High risk score: {selectedNode.risk}</li>
                          }
                        </ul>
                      </div>
                    )}
                  </TabsContent>
                  
                  <TabsContent value="notes" className="space-y-4 mt-4">
                    <div>
                      <h3 className="text-sm font-medium">Analyst Notes</h3>
                      <div className="mt-2">
                        {notes[selectedNode.id]?.length ? (
                          <div className="space-y-2">
                            {notes[selectedNode.id].map(note => (
                              <NodeNote 
                                key={note.id} 
                                note={note} 
                                onDelete={(id) => deleteNote(selectedNode.id, id)} 
                              />
                            ))}
                          </div>
                        ) : (
                          <p className="text-sm text-muted-foreground">No notes yet</p>
                        )}
                      </div>
                    </div>
                    
                    <div>
                      <h3 className="text-sm font-medium">Add Note</h3>
                      <Textarea 
                        className="mt-2"
                        placeholder="Add your analysis or notes about this entity..."
                        value={newNote}
                        onChange={e => setNewNote(e.target.value)}
                      />
                      <Button 
                        className="mt-2" 
                        size="sm"
                        onClick={addNote}
                        disabled={!newNote.trim()}
                      >
                        <Plus className="h-4 w-4 mr-1" /> Add Note
                      </Button>
                    </div>
                  </TabsContent>
                  
                  <TabsContent value="related" className="space-y-4 mt-4">
                    <div>
                      <h3 className="text-sm font-medium">Related Entities</h3>
                      <div className="mt-2">
                        {graphData?.links
                          .filter(link => 
                            link.source === selectedNode.id || 
                            link.target === selectedNode.id
                          )
                          .map((link, idx) => {
                            const isSource = link.source === selectedNode.id;
                            const relatedNodeId = isSource ? link.target : link.source;
                            const relatedNode = graphData.nodes.find(n => n.id === relatedNodeId);
                            
                            if (!relatedNode) return null;
                            
                            return (
                              <div 
                                key={idx} 
                                className="flex items-center gap-2 p-2 hover:bg-muted/50 rounded-md cursor-pointer"
                                onClick={() => handleNodeClick(relatedNode as GraphNode)}
                              >
                                <div className="h-6 w-6 rounded-full flex items-center justify-center" 
                                    style={{ backgroundColor: `${(relatedNode as GraphNode).color}20` }}>
                                  {getNodeIcon((relatedNode as GraphNode).type)}
                                </div>
                                <div className="flex-1 min-w-0">
                                  <div className="font-medium truncate">{(relatedNode as GraphNode).label}</div>
                                  <div className="text-xs text-muted-foreground flex items-center gap-1">
                                    {isSource ? (
                                      <>
                                        <ChevronRight className="h-3 w-3" />
                                        <span>{link.type}</span>
                                      </>
                                    ) : (
                                      <>
                                        <ChevronDown className="h-3 w-3" />
                                        <span>{link.type} by</span>
                                      </>
                                    )}
                                  </div>
                                </div>
                                <Badge className={getRiskBadgeColor((relatedNode as GraphNode).risk)}>
                                  {(relatedNode as GraphNode).risk}
                                </Badge>
                              </div>
                            );
                          })}
                      </div>
                    </div>
                  </TabsContent>
                </Tabs>
              </div>
            ) : selectedLink ? (
              <div className="space-y-4">
                <div className="flex items-center gap-3">
                  <div className="h-10 w-10 rounded-full flex items-center justify-center bg-gray-100">
                    <Share2 className="h-5 w-5 text-gray-600" />
                  </div>
                  <div>
                    <div className="font-medium capitalize">{selectedLink.type.replace(/_/g, ' ')}</div>
                    <div className="text-sm text-muted-foreground">Relationship</div>
                  </div>
                  <div className="ml-auto">
                    <Badge className={getRiskBadgeColor(selectedLink.risk)}>
                      Risk: {selectedLink.risk}
                    </Badge>
                  </div>
                </div>
                
                <Separator />
                
                <div>
                  <h3 className="text-sm font-medium">Connection Details</h3>
                  <div className="mt-2 space-y-2">
                    <div className="flex items-center justify-between p-2 bg-muted/50 rounded-md">
                      <div className="text-sm font-medium">From</div>
                      <div>
                        {typeof selectedLink.source === 'string' ? selectedLink.source : (
                          (selectedLink.source as any).label || selectedLink.source
                        )}
                      </div>
                    </div>
                    <div className="flex items-center justify-between p-2 bg-muted/50 rounded-md">
                      <div className="text-sm font-medium">To</div>
                      <div>
                        {typeof selectedLink.target === 'string' ? selectedLink.target : (
                          (selectedLink.target as any).label || selectedLink.target
                        )}
                      </div>
                    </div>
                    
                    {Object.entries(selectedLink.data).map(([key, value]) => {
                      // Skip nested objects or arrays
                      if (typeof value === 'object') return null;
                      
                      return (
                        <div key={key} className="grid grid-cols-2 text-sm py-1 border-b border-gray-100">
                          <span className="font-medium capitalize">{key.replace(/_/g, ' ')}</span>
                          <span>
                            {key.toLowerCase().includes('date') || key.toLowerCase().includes('at') || key.toLowerCase().includes('since') ? 
                              formatDate(value as string) : value as string}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>
                
                {/* Risk indicators section */}
                {selectedLink.risk >= 70 && (
                  <div className="bg-red-50 p-3 rounded-md border border-red-200">
                    <div className="flex items-center gap-2">
                      <AlertTriangle className="h-4 w-4 text-red-500" />
                      <h3 className="text-sm font-medium text-red-800">High Risk Connection</h3>
                    </div>
                    <p className="mt-1 text-sm text-red-700">
                      {selectedLink.data.alertReason || 
                        "This connection has been flagged as high risk based on our risk assessment algorithms."}
                    </p>
                  </div>
                )}
              </div>
            ) : (
              <div className="flex items-center justify-center h-[500px]">
                <div className="text-center">
                  <Search className="h-10 w-10 text-muted-foreground mx-auto" />
                  <p className="mt-2">Select a node or link on the graph</p>
                  <p className="text-sm text-muted-foreground">Entity details will appear here</p>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}