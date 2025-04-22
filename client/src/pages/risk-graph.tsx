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
    
    // Enhanced visualization with HTML and CSS
    const container = containerRef.current;
    container.innerHTML = '';
    container.style.position = 'relative';
    
    // Create a legend
    const legend = document.createElement('div');
    legend.className = 'graph-legend';
    legend.style.position = 'absolute';
    legend.style.top = '10px';
    legend.style.right = '10px';
    legend.style.background = 'rgba(255, 255, 255, 0.9)';
    legend.style.padding = '10px';
    legend.style.borderRadius = '5px';
    legend.style.border = '1px solid #ddd';
    legend.style.boxShadow = '0 2px 4px rgba(0,0,0,0.1)';
    legend.style.zIndex = '100';
    legend.style.fontSize = '12px';
    legend.style.maxWidth = '200px';
    
    legend.innerHTML = `
      <h4 style="margin: 0 0 8px 0; font-size: 14px; font-weight: bold;">Node Types</h4>
      <div style="display: flex; align-items: center; margin-bottom: 5px;">
        <div style="width: 12px; height: 12px; border-radius: 50%; background-color: #2196F3; margin-right: 6px;"></div>
        <span>Customer</span>
      </div>
      <div style="display: flex; align-items: center; margin-bottom: 5px;">
        <div style="width: 12px; height: 12px; border-radius: 50%; background-color: #4CAF50; margin-right: 6px;"></div>
        <span>Account</span>
      </div>
      <div style="display: flex; align-items: center; margin-bottom: 5px;">
        <div style="width: 12px; height: 12px; border-radius: 50%; background-color: #FF5722; margin-right: 6px;"></div>
        <span>Transaction</span>
      </div>
      <div style="display: flex; align-items: center; margin-bottom: 5px;">
        <div style="width: 12px; height: 12px; border-radius: 50%; background-color: #9C27B0; margin-right: 6px;"></div>
        <span>Device/IP</span>
      </div>
      <div style="display: flex; align-items: center; margin-bottom: 5px;">
        <div style="width: 12px; height: 12px; border-radius: 50%; background-color: #FF9800; margin-right: 6px;"></div>
        <span>Contact (Email/Phone)</span>
      </div>
      <h4 style="margin: 10px 0 8px 0; font-size: 14px; font-weight: bold;">Risk Level</h4>
      <div style="display: flex; align-items: center; margin-bottom: 5px;">
        <div style="display: inline-block; width: 14px; height: 14px; line-height: 14px; text-align: center; margin-right: 6px;">🔴</div>
        <span>High Risk (70-100)</span>
      </div>
      <div style="display: flex; align-items: center; margin-bottom: 5px;">
        <div style="display: inline-block; width: 14px; height: 14px; line-height: 14px; text-align: center; margin-right: 6px;">🟠</div>
        <span>Medium Risk (40-69)</span>
      </div>
      <div style="display: flex; align-items: center;">
        <div style="display: inline-block; width: 14px; height: 14px; line-height: 14px; text-align: center; margin-right: 6px;">🟢</div>
        <span>Low Risk (0-39)</span>
      </div>
    `;
    container.appendChild(legend);
    
    // Create connection lines container
    const linesLayer = document.createElement('div');
    linesLayer.className = 'graph-lines-layer';
    linesLayer.style.position = 'absolute';
    linesLayer.style.top = '0';
    linesLayer.style.left = '0';
    linesLayer.style.width = '100%';
    linesLayer.style.height = '100%';
    linesLayer.style.zIndex = '5';
    container.appendChild(linesLayer);
    
    // Create SVG for links
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('width', '100%');
    svg.setAttribute('height', '100%');
    svg.style.position = 'absolute';
    svg.style.top = '0';
    svg.style.left = '0';
    svg.style.zIndex = '5';
    linesLayer.appendChild(svg);
    
    // Get node positions in a grid layout (for better visualization)
    const nodePositions: { [key: string]: { x: number, y: number } } = {};
    const nodeElements: { [key: string]: HTMLElement } = {};
    
    const centerX = container.clientWidth / 2;
    const centerY = container.clientHeight / 2;
    const radius = Math.min(centerX, centerY) * 0.8;
    
    // Assign positions based on node type for a more organized layout
    graphData.nodes.forEach((node: any, i: number) => {
      const angle = (i / graphData.nodes.length) * 2 * Math.PI;
      
      // Position based on type
      let nodeRadius = radius;
      if (node.type === 'customer') {
        nodeRadius = 0; // Center
      } else if (node.type === 'account') {
        nodeRadius = radius * 0.4;
      } else if (node.type === 'transaction') {
        nodeRadius = radius * 0.7;
      } else if (node.type === 'device' || node.type === 'ip') {
        nodeRadius = radius * 0.9;
      } else {
        nodeRadius = radius;
      }
      
      // Add some randomness to avoid overlaps
      const randomAngle = angle + (Math.random() * 0.4 - 0.2);
      
      nodePositions[node.id] = {
        x: centerX + nodeRadius * Math.cos(randomAngle),
        y: centerY + nodeRadius * Math.sin(randomAngle)
      };
    });
    
    // Create connections (links) first so they're behind nodes
    graphData.links.forEach((link: any) => {
      const sourcePos = nodePositions[link.source];
      const targetPos = nodePositions[link.target];
      
      if (sourcePos && targetPos) {
        // Create SVG line
        const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
        
        // Calculate curve control point
        const midX = (sourcePos.x + targetPos.x) / 2;
        const midY = (sourcePos.y + targetPos.y) / 2;
        const dx = targetPos.x - sourcePos.x;
        const dy = targetPos.y - sourcePos.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        
        // Add curvature to avoid straight lines
        const curvature = 0.2;
        const curveX = midX + curvature * dist * (dy / dist);
        const curveY = midY - curvature * dist * (dx / dist);
        
        // Create quadratic curve path
        path.setAttribute('d', `M${sourcePos.x},${sourcePos.y} Q${curveX},${curveY} ${targetPos.x},${targetPos.y}`);
        
        // Style based on risk
        const linkRisk = link.risk || 0;
        let strokeColor;
        let strokeWidth;
        
        if (linkRisk >= 70) {
          strokeColor = '#e53935'; // High risk - red
          strokeWidth = 3;
        } else if (linkRisk >= 40) {
          strokeColor = '#fb8c00'; // Medium risk - orange
          strokeWidth = 2;
        } else {
          strokeColor = '#78909c'; // Low risk - grey blue
          strokeWidth = 1.5;
        }
        
        path.setAttribute('stroke', strokeColor);
        path.setAttribute('stroke-width', strokeWidth.toString());
        path.setAttribute('fill', 'none');
        path.setAttribute('stroke-opacity', '0.8');
        
        // Add arrow marker
        if (linkDirectionalArrowLength > 0) {
          path.setAttribute('marker-end', 'url(#arrow)');
        }
        
        // Create relationship label
        const textElem = document.createElementNS('http://www.w3.org/2000/svg', 'text');
        textElem.setAttribute('x', curveX.toString());
        textElem.setAttribute('y', curveY.toString());
        textElem.setAttribute('text-anchor', 'middle');
        textElem.setAttribute('font-size', '10px');
        textElem.setAttribute('fill', '#333');
        textElem.setAttribute('dy', '-5');
        textElem.textContent = link.type || 'related';
        
        // Add bg rect for better readability
        const textBg = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
        textBg.setAttribute('x', (curveX - 30).toString());
        textBg.setAttribute('y', (curveY - 15).toString());
        textBg.setAttribute('width', '60');
        textBg.setAttribute('height', '16');
        textBg.setAttribute('fill', 'white');
        textBg.setAttribute('fill-opacity', '0.8');
        textBg.setAttribute('rx', '3');
        
        svg.appendChild(path);
        svg.appendChild(textBg);
        svg.appendChild(textElem);
      }
    });
    
    // Create arrow marker for directed links
    const defs = document.createElementNS('http://www.w3.org/2000/svg', 'defs');
    const marker = document.createElementNS('http://www.w3.org/2000/svg', 'marker');
    marker.setAttribute('id', 'arrow');
    marker.setAttribute('viewBox', '0 0 10 10');
    marker.setAttribute('refX', '5');
    marker.setAttribute('refY', '5');
    marker.setAttribute('markerWidth', '6');
    marker.setAttribute('markerHeight', '6');
    marker.setAttribute('orient', 'auto');
    
    const arrow = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    arrow.setAttribute('d', 'M 0 0 L 10 5 L 0 10 z');
    arrow.setAttribute('fill', '#666');
    
    marker.appendChild(arrow);
    defs.appendChild(marker);
    svg.appendChild(defs);
    
    // Create nodes with enhanced visualization
    graphData.nodes.forEach((node: any) => {
      const nodeElem = document.createElement('div');
      nodeElem.className = 'graph-node';
      nodeElem.style.position = 'absolute';
      
      // Scale node size based on type and risk
      let sizeMultiplier = 1;
      if (node.type === 'customer') sizeMultiplier = 1.8;
      else if (node.type === 'account') sizeMultiplier = 1.5;
      else if (node.type === 'transaction') sizeMultiplier = 1.2;
      
      const nodeSize = nodeRelSize * (node.size || 1) * sizeMultiplier;
      nodeElem.style.width = `${nodeSize}px`;
      nodeElem.style.height = `${nodeSize}px`;
      
      // Position at calculated coordinates
      const pos = nodePositions[node.id];
      nodeElem.style.left = `${pos.x}px`;
      nodeElem.style.top = `${pos.y}px`;
      
      // Style based on type and risk
      nodeElem.style.borderRadius = '50%';
      
      // Color based on node type for better visual distinction
      let bgColor;
      if (node.type === 'customer') bgColor = '#2196F3'; // Blue
      else if (node.type === 'account') bgColor = '#4CAF50'; // Green
      else if (node.type === 'transaction') bgColor = '#FF5722'; // Deep Orange
      else if (node.type === 'device' || node.type === 'ip') bgColor = '#9C27B0'; // Purple
      else if (node.type === 'email' || node.type === 'phone') bgColor = '#FF9800'; // Orange
      else bgColor = '#607D8B'; // Blue Grey
      
      nodeElem.style.backgroundColor = node.color || bgColor;
      
      // Add risk indicator
      if (node.risk >= 70) {
        nodeElem.style.boxShadow = '0 0 0 3px #e53935, 0 0 8px rgba(0,0,0,0.3)';
      } else if (node.risk >= 40) {
        nodeElem.style.boxShadow = '0 0 0 2px #fb8c00, 0 0 6px rgba(0,0,0,0.3)';
      } else {
        nodeElem.style.boxShadow = '0 0 5px rgba(0,0,0,0.3)';
      }
      
      nodeElem.style.transform = 'translate(-50%, -50%)';
      nodeElem.style.cursor = 'pointer';
      nodeElem.style.zIndex = '10';
      nodeElem.title = nodeLabel(node) || node.label;
      
      // Create label below node
      const labelElem = document.createElement('div');
      labelElem.style.position = 'absolute';
      labelElem.style.left = '50%';
      labelElem.style.top = '100%';
      labelElem.style.transform = 'translateX(-50%)';
      labelElem.style.marginTop = '5px';
      labelElem.style.fontSize = '11px';
      labelElem.style.fontWeight = 'bold';
      labelElem.style.textAlign = 'center';
      labelElem.style.maxWidth = '80px';
      labelElem.style.overflow = 'hidden';
      labelElem.style.textOverflow = 'ellipsis';
      labelElem.style.whiteSpace = 'nowrap';
      labelElem.style.backgroundColor = 'rgba(255, 255, 255, 0.8)';
      labelElem.style.padding = '2px 4px';
      labelElem.style.borderRadius = '3px';
      labelElem.style.boxShadow = '0 1px 2px rgba(0,0,0,0.1)';
      labelElem.innerText = node.label;
      nodeElem.appendChild(labelElem);
      
      // Add type/risk indicator inside node
      const indicatorElem = document.createElement('div');
      indicatorElem.style.position = 'absolute';
      indicatorElem.style.left = '50%';
      indicatorElem.style.top = '50%';
      indicatorElem.style.transform = 'translate(-50%, -50%)';
      indicatorElem.style.fontSize = '10px';
      indicatorElem.style.fontWeight = 'bold';
      indicatorElem.style.color = 'white';
      
      // Shows risk score for larger nodes
      if (nodeSize >= 18) {
        indicatorElem.innerText = node.risk.toString();
      }
      nodeElem.appendChild(indicatorElem);
      
      // Create tooltip with detailed info
      const tooltip = document.createElement('div');
      tooltip.className = 'node-tooltip';
      tooltip.style.position = 'absolute';
      tooltip.style.display = 'none';
      tooltip.style.top = '0';
      tooltip.style.left = '0';
      tooltip.style.backgroundColor = 'white';
      tooltip.style.color = '#333';
      tooltip.style.padding = '8px 12px';
      tooltip.style.borderRadius = '4px';
      tooltip.style.boxShadow = '0 2px 10px rgba(0,0,0,0.2)';
      tooltip.style.zIndex = '100';
      tooltip.style.minWidth = '180px';
      tooltip.style.maxWidth = '250px';
      tooltip.style.fontSize = '12px';
      tooltip.style.pointerEvents = 'none';
      
      // Tooltip HTML content
      let tooltipContent = `
        <div style="font-weight: bold; margin-bottom: 5px; font-size: 13px;">${node.label}</div>
        <div style="margin-bottom: 5px;"><span style="color: #666;">Type:</span> ${node.type}</div>
        <div style="margin-bottom: 5px;"><span style="color: #666;">Risk Score:</span> <span style="color: ${node.risk >= 70 ? '#e53935' : (node.risk >= 40 ? '#fb8c00' : '#4caf50')}">${node.risk}/100</span></div>
      `;
      
      // Add entity-specific details
      if (node.data) {
        if (node.type === 'transaction') {
          tooltipContent += `
            <div style="margin-bottom: 5px;"><span style="color: #666;">Amount:</span> ${node.data.amount || 'N/A'}</div>
            <div style="margin-bottom: 5px;"><span style="color: #666;">Date:</span> ${node.data.date || 'N/A'}</div>
            <div style="margin-bottom: 5px;"><span style="color: #666;">Status:</span> ${node.data.status || 'N/A'}</div>
          `;
        } else if (node.type === 'account') {
          tooltipContent += `
            <div style="margin-bottom: 5px;"><span style="color: #666;">Type:</span> ${node.data.type || 'N/A'}</div>
            <div style="margin-bottom: 5px;"><span style="color: #666;">Balance:</span> ${node.data.balance || 'N/A'}</div>
            <div style="margin-bottom: 5px;"><span style="color: #666;">Opened:</span> ${node.data.openedAt || 'N/A'}</div>
          `;
        } else if (node.type === 'device') {
          tooltipContent += `
            <div style="margin-bottom: 5px;"><span style="color: #666;">OS:</span> ${node.data.os || 'N/A'}</div>
            <div style="margin-bottom: 5px;"><span style="color: #666;">First Seen:</span> ${node.data.firstSeen || 'N/A'}</div>
            <div style="margin-bottom: 5px;"><span style="color: #666;">Last Seen:</span> ${node.data.lastSeen || 'N/A'}</div>
          `;
        } else if (node.type === 'ip') {
          tooltipContent += `
            <div style="margin-bottom: 5px;"><span style="color: #666;">Location:</span> ${node.data.location || 'N/A'}</div>
            <div style="margin-bottom: 5px;"><span style="color: #666;">First Seen:</span> ${node.data.firstSeen || 'N/A'}</div>
          `;
        }
        
        // Add flags if present
        if (node.data.flags && node.data.flags.length > 0) {
          tooltipContent += `<div style="margin-top: 8px; color: #e53935; font-weight: bold; font-size: 11px;">Flags: ${node.data.flags.join(', ')}</div>`;
        }
      }
      
      tooltip.innerHTML = tooltipContent;
      document.body.appendChild(tooltip);
      
      // Show tooltip on hover
      nodeElem.addEventListener('mouseenter', (e) => {
        const rect = nodeElem.getBoundingClientRect();
        tooltip.style.display = 'block';
        tooltip.style.left = `${rect.right + 10}px`;
        tooltip.style.top = `${rect.top}px`;
      });
      
      nodeElem.addEventListener('mouseleave', () => {
        tooltip.style.display = 'none';
      });
      
      // Handle click
      nodeElem.addEventListener('click', () => onNodeClick(node));
      
      container.appendChild(nodeElem);
      nodeElements[node.id] = nodeElem;
    });
    
    // Add instructions text
    const instructions = document.createElement('div');
    instructions.style.position = 'absolute';
    instructions.style.bottom = '15px';
    instructions.style.left = '15px';
    instructions.style.fontSize = '13px';
    instructions.style.color = '#555';
    instructions.style.backgroundColor = 'rgba(255, 255, 255, 0.8)';
    instructions.style.padding = '8px 12px';
    instructions.style.borderRadius = '4px';
    instructions.style.boxShadow = '0 1px 3px rgba(0,0,0,0.1)';
    instructions.innerHTML = 'Hover over nodes for details. Click to view entity information.';
    container.appendChild(instructions);
    
    return () => {
      // Clean up
      container.innerHTML = '';
      // Remove tooltips
      const tooltips = document.querySelectorAll('.node-tooltip');
      tooltips.forEach(tip => tip.remove());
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