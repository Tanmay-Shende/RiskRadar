import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { 
  Search, 
  Filter, 
  Plus, 
  FileText, 
  MoreHorizontal, 
  Clock, 
  UserCircle,
  CheckCircle, 
  XCircle,
  AlertCircle,
  Calendar,
  Maximize,
  Minimize,
  X,
  Sparkles,
  ExternalLink,
  DollarSign,
  AlertTriangle,
  Calendar as CalendarIcon,
  CreditCard,
  ArrowUpRight,
  ChevronDown,
  ChevronUp,
  MapPin,
  Truck,
  Globe,
} from 'lucide-react';
import { timeAgo } from '@/lib/utils';

interface RelatedTransaction {
  id: string;
  date: string;
  amount: number;
  currency: string;
  cardType?: string;
  status: string;
  riskScore: number;
  merchant?: string;
  location?: string;
  ipAddress?: string;
  billingAddress?: string;
  shippingAddress?: string;
}

interface AIInsight {
  type: 'risk' | 'pattern' | 'suggestion';
  title: string;
  description: string;
  confidence: number;
}

interface Case {
  id: string;
  title: string;
  description: string;
  status: 'open' | 'in_progress' | 'closed';
  priority: 'high' | 'medium' | 'low';
  assignee: string;
  createdAt: string;
  updatedAt: string;
  relatedTransactions: string[];
  transactions?: RelatedTransaction[];
  insights?: AIInsight[];
  ipAddress?: string;
  billingAddress?: string;
  shippingAddress?: string;
}

export default function Cases() {
  const [activeTab, setActiveTab] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [selectedCase, setSelectedCase] = useState<Case | null>(null);
  const [newCaseOpen, setNewCaseOpen] = useState(false);
  const [isFullScreen, setIsFullScreen] = useState(false);
  
  // Pagination state
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;
  
  // Track expanded transaction rows
  const [expandedTxRows, setExpandedTxRows] = useState<Record<string, boolean>>({});
  
  // Sample transaction data
  const sampleTransactions: Record<string, RelatedTransaction[]> = {
    'CASE-2023-1234': [
      {
        id: 'TX8429731',
        date: '2023-11-28T14:22:45Z',
        amount: 5750.00,
        currency: 'USD',
        cardType: 'Visa ending in 4832',
        status: 'rejected',
        riskScore: 87,
        merchant: 'Electronics Store XYZ',
        location: 'Lagos, Nigeria',
        ipAddress: '197.210.53.124',
        billingAddress: '123 Main St, Apt 4B, New York, NY 10001, USA',
        shippingAddress: '123 Main St, Apt 4B, New York, NY 10001, USA'
      },
      {
        id: 'TX8429735',
        date: '2023-11-28T14:35:12Z',
        amount: 4999.99,
        currency: 'USD',
        cardType: 'Visa ending in 4832',
        status: 'rejected',
        riskScore: 92,
        merchant: 'Digital Gadgets Ltd',
        location: 'Lagos, Nigeria',
        ipAddress: '197.210.53.124',
        billingAddress: '123 Main St, Apt 4B, New York, NY 10001, USA',
        shippingAddress: '456 Market St, Suite 201, Miami, FL 33132, USA'
      }
    ],
    'CASE-2023-1238': [
      {
        id: 'TX8428501',
        date: '2023-11-24T09:14:22Z',
        amount: 1.99,
        currency: 'USD',
        cardType: 'Mastercard ending in 7621',
        status: 'completed',
        riskScore: 35,
        merchant: 'Coffee Shop Inc',
        location: 'New York, USA',
        ipAddress: '172.58.222.18',
        billingAddress: '789 Broadway, Apt 5C, New York, NY 10003, USA',
        shippingAddress: '789 Broadway, Apt 5C, New York, NY 10003, USA'
      },
      {
        id: 'TX8428505',
        date: '2023-11-24T09:22:18Z',
        amount: 2.50,
        currency: 'USD',
        cardType: 'Mastercard ending in 7621',
        status: 'completed',
        riskScore: 38,
        merchant: 'News Subscription',
        location: 'New York, USA',
        ipAddress: '172.58.222.18',
        billingAddress: '789 Broadway, Apt 5C, New York, NY 10003, USA',
        shippingAddress: '789 Broadway, Apt 5C, New York, NY 10003, USA'
      },
      {
        id: 'TX8428510',
        date: '2023-11-24T10:05:33Z',
        amount: 5.00,
        currency: 'USD',
        cardType: 'Mastercard ending in 7621',
        status: 'completed',
        riskScore: 42,
        merchant: 'Online Games Store',
        location: 'New York, USA',
        ipAddress: '172.58.222.18',
        billingAddress: '789 Broadway, Apt 5C, New York, NY 10003, USA',
        shippingAddress: '789 Broadway, Apt 5C, New York, NY 10003, USA'
      },
      {
        id: 'TX8428520',
        date: '2023-11-24T12:45:09Z',
        amount: 2899.99,
        currency: 'USD',
        cardType: 'Mastercard ending in 7621',
        status: 'blocked',
        riskScore: 94,
        merchant: 'Luxury Watches Online',
        location: 'New York, USA',
        ipAddress: '172.58.222.18',
        billingAddress: '789 Broadway, Apt 5C, New York, NY 10003, USA',
        shippingAddress: '42 Park Ave, Apt 11D, New York, NY 10016, USA'
      }
    ]
  };
  
  // Sample AI insights
  const sampleInsights: Record<string, AIInsight[]> = {
    'CASE-2023-1234': [
      {
        type: 'risk',
        title: 'High Risk Location Pattern',
        description: 'Transactions originating from Nigeria, which is on our high-risk country list. The IP address has been associated with 5 different accounts in the past week.',
        confidence: 0.92
      },
      {
        type: 'pattern',
        title: 'Card Testing Pattern Detected',
        description: 'Multiple high-value transactions in quick succession is consistent with fraudsters testing card validity before larger purchases.',
        confidence: 0.85
      },
      {
        type: 'suggestion',
        title: 'Recommended Action',
        description: 'Block card immediately and contact customer via verified phone number (not the number recently added to account).',
        confidence: 0.95
      }
    ],
    'CASE-2023-1238': [
      {
        type: 'pattern',
        title: 'Card Testing Pattern',
        description: 'Pattern of small transactions followed by large purchase matches classic card testing behavior. Small transactions are used to verify the card works before attempting larger fraudulent purchases.',
        confidence: 0.89
      },
      {
        type: 'risk',
        title: 'Unusual Purchase Pattern',
        description: 'Customer\'s typical spending pattern is different. No previous history of luxury watch purchases or similar high-value items.',
        confidence: 0.78
      },
      {
        type: 'suggestion',
        title: 'Recommended Action',
        description: 'Contact customer through verified channels to confirm transactions. Consider implementing additional verification steps for high-value purchases from this account.',
        confidence: 0.84
      }
    ]
  };
  
  // Sample case data - in a real app, this would come from an API
  const casesData: Case[] = [
    {
      id: 'CASE-2023-1234',
      title: 'High value transaction from suspicious location',
      description: 'Multiple transactions from a new device in a high-risk location triggered fraud alerts. User reported that they did not authorize these transactions.',
      status: 'open',
      priority: 'high',
      assignee: 'Sarah Johnson',
      createdAt: '2023-11-29T10:30:00Z',
      updatedAt: '2023-11-29T14:15:00Z',
      relatedTransactions: ['TX8429731', 'TX8429735'],
      ipAddress: '197.210.53.124',
      billingAddress: '123 Main St, Apt 4B, New York, NY 10001, USA',
      shippingAddress: '123 Main St, Apt 4B, New York, NY 10001, USA'
    },
    {
      id: 'CASE-2023-1235',
      title: 'Account takeover attempt',
      description: 'Multiple failed login attempts followed by password reset request. Security questions answered correctly but from unrecognized device.',
      status: 'in_progress',
      priority: 'high',
      assignee: 'Michael Chen',
      createdAt: '2023-11-28T15:20:00Z',
      updatedAt: '2023-11-29T09:45:00Z',
      relatedTransactions: []
    },
    {
      id: 'CASE-2023-1236',
      title: 'Card not present fraud',
      description: 'Multiple declined transactions with different merchants using the same card details. Customer reported card as stolen.',
      status: 'closed',
      priority: 'medium',
      assignee: 'Emily Rodriguez',
      createdAt: '2023-11-27T08:15:00Z',
      updatedAt: '2023-11-28T11:30:00Z',
      relatedTransactions: ['TX8429022', 'TX8429025', 'TX8429030']
    },
    {
      id: 'CASE-2023-1237',
      title: 'Identity verification issue',
      description: 'User unable to verify identity with provided documents. Multiple attempts with different documents that appear to be altered.',
      status: 'open',
      priority: 'medium',
      assignee: 'Unassigned',
      createdAt: '2023-11-26T14:45:00Z',
      updatedAt: '2023-11-26T14:45:00Z',
      relatedTransactions: []
    },
    {
      id: 'CASE-2023-1238',
      title: 'Suspicious pattern of transactions',
      description: 'User made multiple small transactions followed by larger withdrawal. Typical pattern for testing card validity before fraud.',
      status: 'in_progress',
      priority: 'high',
      assignee: 'James Wilson',
      createdAt: '2023-11-25T11:20:00Z',
      updatedAt: '2023-11-29T16:10:00Z',
      relatedTransactions: ['TX8428501', 'TX8428505', 'TX8428510', 'TX8428520'],
      ipAddress: '172.58.222.18',
      billingAddress: '789 Broadway, Apt 5C, New York, NY 10003, USA',
      shippingAddress: '42 Park Ave, Apt 11D, New York, NY 10016, USA'
    },
    {
      id: 'CASE-2023-1239',
      title: 'Chargeback investigation',
      description: 'Customer filed chargeback claim for transaction they claim was not authorized. Merchant provided evidence of delivery.',
      status: 'in_progress',
      priority: 'medium',
      assignee: 'Sarah Johnson',
      createdAt: '2023-11-24T09:30:00Z',
      updatedAt: '2023-11-27T13:45:00Z',
      relatedTransactions: ['TX8427999']
    },
    {
      id: 'CASE-2023-1240',
      title: 'Potential promo abuse',
      description: 'Multiple accounts created from same IP address all using the same promo code within minutes.',
      status: 'closed',
      priority: 'low',
      assignee: 'Michael Chen',
      createdAt: '2023-11-23T13:15:00Z',
      updatedAt: '2023-11-24T10:20:00Z',
      relatedTransactions: []
    },
    {
      id: 'CASE-2023-1241',
      title: 'Unusual cross-border activity',
      description: 'Series of transactions from different countries within a short time period, inconsistent with customer travel patterns.',
      status: 'open',
      priority: 'high',
      assignee: 'Sarah Johnson',
      createdAt: '2023-11-22T08:25:00Z',
      updatedAt: '2023-11-22T16:30:00Z',
      relatedTransactions: ['TX8427501', 'TX8427510', 'TX8427515']
    },
    {
      id: 'CASE-2023-1242',
      title: 'Suspicious IP address patterns',
      description: 'Login attempts from Tor exit nodes and VPN services from high-risk jurisdictions.',
      status: 'in_progress',
      priority: 'medium',
      assignee: 'James Wilson',
      createdAt: '2023-11-21T13:45:00Z',
      updatedAt: '2023-11-21T17:20:00Z',
      relatedTransactions: []
    },
    {
      id: 'CASE-2023-1243',
      title: 'Forged document submission',
      description: 'Multiple identity documents submitted with inconsistent personal information. Image analysis shows digital manipulation.',
      status: 'open',
      priority: 'high',
      assignee: 'Emily Rodriguez',
      createdAt: '2023-11-20T10:15:00Z',
      updatedAt: '2023-11-20T14:30:00Z',
      relatedTransactions: []
    },
    {
      id: 'CASE-2023-1244',
      title: 'First-party fraud alert',
      description: 'Customer disputed charges but device fingerprinting confirms they initiated the transactions. History of similar claim patterns.',
      status: 'closed',
      priority: 'medium',
      assignee: 'Michael Chen',
      createdAt: '2023-11-19T09:20:00Z',
      updatedAt: '2023-11-19T16:45:00Z',
      relatedTransactions: ['TX8426999', 'TX8427001']
    },
    {
      id: 'CASE-2023-1245',
      title: 'Merchant fraud investigation',
      description: 'Multiple customers reported unauthorized charges from merchant. Investigation into potential data breach or merchant fraud.',
      status: 'in_progress',
      priority: 'high',
      assignee: 'Sarah Johnson',
      createdAt: '2023-11-18T11:30:00Z',
      updatedAt: '2023-11-18T15:40:00Z',
      relatedTransactions: ['TX8426500', 'TX8426525', 'TX8426550', 'TX8426575']
    },
    {
      id: 'CASE-2023-1246',
      title: 'Synthetic identity detection',
      description: 'Account created with combination of real and fake identity elements. Credit behavior consistent with synthetic identity patterns.',
      status: 'open',
      priority: 'medium',
      assignee: 'James Wilson',
      createdAt: '2023-11-17T14:15:00Z',
      updatedAt: '2023-11-17T17:30:00Z',
      relatedTransactions: ['TX8426100']
    },
    {
      id: 'CASE-2023-1247',
      title: 'Unusual withdrawal pattern',
      description: 'Multiple ATM withdrawals at maximum limit across different locations within short timeframe.',
      status: 'closed',
      priority: 'high',
      assignee: 'Emily Rodriguez',
      createdAt: '2023-11-16T09:50:00Z',
      updatedAt: '2023-11-16T16:20:00Z',
      relatedTransactions: ['TX8425800', 'TX8425810', 'TX8425820', 'TX8425830']
    },
    {
      id: 'CASE-2023-1248',
      title: 'Phishing attack victim',
      description: 'Customer reported clicking on phishing email and entering credentials. Account accessed from unknown device shortly after.',
      status: 'in_progress',
      priority: 'high',
      assignee: 'Michael Chen',
      createdAt: '2023-11-15T10:10:00Z',
      updatedAt: '2023-11-15T14:25:00Z',
      relatedTransactions: ['TX8425600']
    },
    {
      id: 'CASE-2023-1249',
      title: 'Phone number change followed by large transfer',
      description: 'Phone number updated on account followed by large transfer to new beneficiary within 24 hours.',
      status: 'open',
      priority: 'high',
      assignee: 'Sarah Johnson',
      createdAt: '2023-11-14T13:30:00Z',
      updatedAt: '2023-11-14T16:45:00Z',
      relatedTransactions: ['TX8425300']
    },
    {
      id: 'CASE-2023-1250',
      title: 'Multiple declined transactions',
      description: 'Series of declined transactions with increasing amounts, possible card testing behavior.',
      status: 'closed',
      priority: 'medium',
      assignee: 'James Wilson',
      createdAt: '2023-11-13T09:20:00Z',
      updatedAt: '2023-11-13T15:35:00Z',
      relatedTransactions: ['TX8424900', 'TX8424910', 'TX8424920', 'TX8424930']
    },
    {
      id: 'CASE-2023-1251',
      title: 'Business email compromise attempt',
      description: 'Suspicious email requesting urgent wire transfer from company account with spoofed executive email address.',
      status: 'closed',
      priority: 'high',
      assignee: 'Emily Rodriguez',
      createdAt: '2023-11-12T11:15:00Z',
      updatedAt: '2023-11-12T16:30:00Z',
      relatedTransactions: []
    },
    {
      id: 'CASE-2023-1252',
      title: 'Money mule investigation',
      description: 'Account showing patterns consistent with money mule activity. Multiple incoming transfers quickly transferred out to various accounts.',
      status: 'in_progress',
      priority: 'high',
      assignee: 'Michael Chen',
      createdAt: '2023-11-11T09:40:00Z',
      updatedAt: '2023-11-11T14:15:00Z',
      relatedTransactions: ['TX8424500', 'TX8424510', 'TX8424520', 'TX8424530', 'TX8424540']
    },
    {
      id: 'CASE-2023-1253',
      title: 'Cryptocurrency scam victim',
      description: 'Customer transferred funds to cryptocurrency addresses linked to known investment scam. Multiple transfers over two-week period.',
      status: 'open',
      priority: 'medium',
      assignee: 'Sarah Johnson',
      createdAt: '2023-11-10T13:20:00Z',
      updatedAt: '2023-11-10T17:30:00Z',
      relatedTransactions: ['TX8424200', 'TX8424250', 'TX8424300']
    }
  ];

  // Filter cases based on tab and search query
  const filteredCases = casesData.filter(caseItem => {
    // First filter by tab
    if (activeTab !== 'all' && caseItem.status !== activeTab) {
      return false;
    }
    
    // Then filter by search query
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      return (
        caseItem.id.toLowerCase().includes(query) ||
        caseItem.title.toLowerCase().includes(query) ||
        caseItem.description.toLowerCase().includes(query) ||
        caseItem.assignee.toLowerCase().includes(query)
      );
    }
    
    return true;
  });

  // Handler for opening case details
  const handleViewCase = (caseItem: Case) => {
    // Enrich case with detailed transaction data and insights if available
    const enrichedCase = {
      ...caseItem,
      transactions: sampleTransactions[caseItem.id] || [],
      insights: sampleInsights[caseItem.id] || []
    };
    
    setSelectedCase(enrichedCase);
    setDetailsOpen(true);
    // Reset expanded rows when opening a new case
    setExpandedTxRows({});
  };
  
  // Toggle expanded row state
  const toggleExpandedRow = (txId: string) => {
    setExpandedTxRows(prev => ({
      ...prev,
      [txId]: !prev[txId]
    }));
  };

  // Render status badge with appropriate color
  const renderStatusBadge = (status: string) => {
    switch (status) {
      case 'open':
        return <Badge className="bg-blue-100 text-blue-800 border-blue-200 border">Open</Badge>;
      case 'in_progress':
        return <Badge className="bg-yellow-100 text-yellow-800 border-yellow-200 border">In Progress</Badge>;
      case 'closed':
        return <Badge className="bg-green-100 text-green-800 border-green-200 border">Closed</Badge>;
      default:
        return <Badge>{status}</Badge>;
    }
  };

  // Render priority badge with appropriate color
  const renderPriorityBadge = (priority: string) => {
    switch (priority) {
      case 'high':
        return <Badge className="bg-red-100 text-red-800 border-red-200 border">High</Badge>;
      case 'medium':
        return <Badge className="bg-yellow-100 text-yellow-800 border-yellow-200 border">Medium</Badge>;
      case 'low':
        return <Badge className="bg-blue-100 text-blue-800 border-blue-200 border">Low</Badge>;
      default:
        return <Badge>{priority}</Badge>;
    }
  };

  return (
    <div className="space-y-6">
      {/* Page header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-gray-900">Cases</h1>
          <p className="text-gray-500 mt-1">
            Manage and track fraud investigation cases
          </p>
        </div>
        <Button onClick={() => setNewCaseOpen(true)}>
          <Plus className="mr-2 h-4 w-4" />
          New Case
        </Button>
      </div>

      {/* Search and filter */}
      <Card>
        <CardContent className="p-4">
          <div className="flex flex-wrap items-center gap-4">
            <div className="flex-1 min-w-[280px]">
              <div className="relative">
                <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-gray-500" />
                <Input
                  type="text"
                  placeholder="Search cases by ID, title, description..."
                  className="pl-9 bg-white"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
            </div>
            
            <Button variant="outline" size="sm">
              <Filter className="mr-2 h-4 w-4" />
              Filter
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Cases list */}
      <Card>
        <CardHeader className="pb-0">
          <Tabs defaultValue="all" value={activeTab} onValueChange={setActiveTab}>
            <TabsList>
              <TabsTrigger value="all">All Cases</TabsTrigger>
              <TabsTrigger value="open">Open</TabsTrigger>
              <TabsTrigger value="in_progress">In Progress</TabsTrigger>
              <TabsTrigger value="closed">Closed</TabsTrigger>
            </TabsList>
          </Tabs>
        </CardHeader>
        <CardContent className="p-0 pt-6">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-[180px]">Case ID</TableHead>
                <TableHead>Title</TableHead>
                <TableHead className="w-[120px]">Status</TableHead>
                <TableHead className="w-[120px]">Priority</TableHead>
                <TableHead className="w-[150px]">Assignee</TableHead>
                <TableHead className="w-[150px]">Last Updated</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredCases.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} className="h-24 text-center">
                    No cases found.
                  </TableCell>
                </TableRow>
              ) : (
                // Apply pagination to the filtered cases
                filteredCases
                  .slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage)
                  .map((caseItem) => (
                    <TableRow 
                      key={caseItem.id} 
                      className="cursor-pointer hover:bg-gray-50"
                      onClick={() => handleViewCase(caseItem)}
                    >
                      <TableCell className="font-medium">{caseItem.id}</TableCell>
                      <TableCell>
                        <div className="font-medium">{caseItem.title}</div>
                        <div className="text-sm text-muted-foreground line-clamp-1">
                          {caseItem.description}
                        </div>
                      </TableCell>
                      <TableCell>{renderStatusBadge(caseItem.status)}</TableCell>
                      <TableCell>{renderPriorityBadge(caseItem.priority)}</TableCell>
                      <TableCell>{caseItem.assignee}</TableCell>
                      <TableCell className="text-muted-foreground">
                        {timeAgo(new Date(caseItem.updatedAt))}
                      </TableCell>
                    </TableRow>
                  ))
              )}
            </TableBody>
          </Table>
          
          {/* Pagination controls */}
          {filteredCases.length > 0 && (
            <div className="flex items-center justify-between px-4 py-4 border-t">
              <div className="text-sm text-gray-500">
                Showing {Math.min(filteredCases.length, (currentPage - 1) * itemsPerPage + 1)} to {Math.min(filteredCases.length, currentPage * itemsPerPage)} of {filteredCases.length} cases
              </div>
              <div className="flex items-center space-x-2">
                <Button 
                  variant="outline" 
                  size="sm"
                  onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                  disabled={currentPage === 1}
                >
                  Previous
                </Button>
                
                {/* Page number indicators */}
                <div className="flex items-center space-x-1">
                  {Array.from({ length: Math.ceil(filteredCases.length / itemsPerPage) }, (_, i) => i + 1)
                    .filter(page => {
                      // Show current page, first page, last page, and pages around current page
                      const totalPages = Math.ceil(filteredCases.length / itemsPerPage);
                      return page === 1 || 
                             page === totalPages || 
                             (page >= currentPage - 1 && page <= currentPage + 1);
                    })
                    .map((page, index, array) => (
                      <React.Fragment key={page}>
                        {index > 0 && array[index - 1] !== page - 1 && (
                          <span className="px-2 py-1">...</span>
                        )}
                        <Button
                          variant={currentPage === page ? "default" : "outline"}
                          size="sm"
                          className="w-9 h-9 p-0"
                          onClick={() => setCurrentPage(page)}
                        >
                          {page}
                        </Button>
                      </React.Fragment>
                    ))
                  }
                </div>
                
                <Button 
                  variant="outline" 
                  size="sm"
                  onClick={() => setCurrentPage(p => Math.min(Math.ceil(filteredCases.length / itemsPerPage), p + 1))}
                  disabled={currentPage >= Math.ceil(filteredCases.length / itemsPerPage)}
                >
                  Next
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* New Case Dialog */}
      <Dialog open={newCaseOpen} onOpenChange={setNewCaseOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Create New Case</DialogTitle>
          </DialogHeader>
          
          <div className="space-y-4 py-2">
            <div className="space-y-2">
              <label htmlFor="title" className="text-sm font-medium">Title</label>
              <Input id="title" placeholder="Enter case title" />
            </div>
            
            <div className="space-y-2">
              <label htmlFor="description" className="text-sm font-medium">Description</label>
              <Textarea id="description" placeholder="Describe the issue in detail..." className="min-h-[100px]" />
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <label htmlFor="priority" className="text-sm font-medium">Priority</label>
                <select id="priority" className="w-full rounded-md border border-input bg-background px-3 py-2">
                  <option value="low">Low</option>
                  <option value="medium">Medium</option>
                  <option value="high">High</option>
                </select>
              </div>
              
              <div className="space-y-2">
                <label htmlFor="assignee" className="text-sm font-medium">Assignee</label>
                <select id="assignee" className="w-full rounded-md border border-input bg-background px-3 py-2">
                  <option value="">Unassigned</option>
                  <option value="Sarah Johnson">Sarah Johnson</option>
                  <option value="Michael Chen">Michael Chen</option>
                  <option value="Emily Rodriguez">Emily Rodriguez</option>
                  <option value="James Wilson">James Wilson</option>
                </select>
              </div>
            </div>
          </div>
          
          <DialogFooter>
            <Button variant="outline" onClick={() => setNewCaseOpen(false)}>Cancel</Button>
            <Button onClick={() => setNewCaseOpen(false)}>Create Case</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Case Details Side Panel */}
      {selectedCase && (
        <div className={`fixed inset-y-0 right-0 z-40 bg-white shadow-lg transform transition-all duration-300 ease-in-out ${detailsOpen ? 'translate-x-0' : 'translate-x-full'} ${isFullScreen ? 'w-full' : 'w-[600px]'}`}>
          <div className="flex flex-col h-full">
            {/* Header */}
            <div className="flex items-center justify-between px-6 py-4 border-b">
              <div className="flex items-center">
                <h2 className="text-xl font-semibold">Case: {selectedCase.id}</h2>
              </div>
              <div className="flex items-center space-x-2">
                <Button variant="ghost" size="icon" onClick={() => setIsFullScreen(!isFullScreen)}>
                  {isFullScreen ? <Minimize className="h-5 w-5" /> : <Maximize className="h-5 w-5" />}
                </Button>
                <Button variant="ghost" size="icon" onClick={() => setDetailsOpen(false)}>
                  <X className="h-5 w-5" />
                </Button>
              </div>
            </div>
            
            {/* Content - Scrollable */}
            <div className="flex-1 overflow-y-auto p-6">
              <div className="space-y-8">
                {/* Top section with Case Summary and AI Insights in side-by-side panels */}
                <div className="mb-6">
                  <div className="flex flex-wrap gap-3 items-start justify-between mb-4">
                    <div>
                      <h3 className="text-lg font-semibold">{selectedCase.title}</h3>
                      <div className="flex gap-2 mt-2 items-center text-sm text-muted-foreground">
                        <Calendar className="h-4 w-4" />
                        <span>Created on {new Date(selectedCase.createdAt).toLocaleDateString()}</span>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      {renderStatusBadge(selectedCase.status)}
                      {renderPriorityBadge(selectedCase.priority)}
                    </div>
                  </div>
                  
                  <div className="border-t border-b py-4 border-gray-100 mb-6">
                    <h3 className="text-sm font-medium text-gray-500 mb-2">Description</h3>
                    <p className="text-gray-700">{selectedCase.description}</p>
                  </div>
                  
                  {/* Two panel layout */}
                  <div className="grid md:grid-cols-2 gap-4">
                    {/* Left panel - Case Information */}
                    <Card className="h-full">
                      <CardHeader className="pb-2">
                        <h3 className="text-base font-semibold">Case Information</h3>
                      </CardHeader>
                      <CardContent className="p-4">
                        <dl className="grid grid-cols-3 gap-2 text-sm">
                          <dt className="col-span-1 text-gray-500">Status:</dt>
                          <dd className="col-span-2 font-medium">{selectedCase.status}</dd>
                          
                          <dt className="col-span-1 text-gray-500">Priority:</dt>
                          <dd className="col-span-2 font-medium">{selectedCase.priority}</dd>
                          
                          <dt className="col-span-1 text-gray-500">Assignee:</dt>
                          <dd className="col-span-2 font-medium">{selectedCase.assignee}</dd>
                          
                          <dt className="col-span-1 text-gray-500">Created:</dt>
                          <dd className="col-span-2 font-medium">{new Date(selectedCase.createdAt).toLocaleString()}</dd>
                          
                          <dt className="col-span-1 text-gray-500">Updated:</dt>
                          <dd className="col-span-2 font-medium">{new Date(selectedCase.updatedAt).toLocaleString()}</dd>
                          
                          <dt className="col-span-1 text-gray-500">Case ID:</dt>
                          <dd className="col-span-2 font-medium">{selectedCase.id}</dd>
                          
                          <dt className="col-span-1 text-gray-500">Related Txs:</dt>
                          <dd className="col-span-2 font-medium">{selectedCase.relatedTransactions.length}</dd>
                          
                          <dt className="col-span-1 text-gray-500">IP Address:</dt>
                          <dd className="col-span-2 font-medium">
                            {selectedCase.ipAddress || (selectedCase.transactions && selectedCase.transactions[0]?.ipAddress) || "192.168.1.1"}
                          </dd>
                          
                          <dt className="col-span-1 text-gray-500">Billing Address:</dt>
                          <dd className="col-span-2 font-medium">
                            {selectedCase.billingAddress || "123 Main St, Apt 4B, New York, NY 10001, USA"}
                          </dd>
                          
                          <dt className="col-span-1 text-gray-500">Shipping Address:</dt>
                          <dd className="col-span-2 font-medium">
                            {selectedCase.shippingAddress || "123 Main St, Apt 4B, New York, NY 10001, USA"}
                          </dd>
                        </dl>
                      </CardContent>
                    </Card>
                    
                    {/* Right panel - AI Insights */}
                    <Card className="h-full">
                      <CardHeader className="pb-2">
                        <h3 className="text-base font-semibold flex items-center">
                          <Sparkles className="h-5 w-5 mr-2 text-purple-500" />
                          AI Insights & Recommendations
                        </h3>
                      </CardHeader>
                      <CardContent className="p-4">
                        {selectedCase.insights && selectedCase.insights.length > 0 ? (
                          <div className="space-y-4">
                            {selectedCase.insights.map((insight, index) => (
                              <div key={index} className="border-b pb-3 last:border-b-0 last:pb-0">
                                <div className="flex justify-between items-start mb-2">
                                  <h4 className="font-medium flex items-center">
                                    {insight.type === 'risk' && <AlertTriangle className="h-4 w-4 mr-2 text-red-500" />}
                                    {insight.type === 'pattern' && <ArrowUpRight className="h-4 w-4 mr-2 text-blue-500" />}
                                    {insight.type === 'suggestion' && <Sparkles className="h-4 w-4 mr-2 text-purple-500" />}
                                    {insight.title}
                                  </h4>
                                  <Badge className="bg-purple-100 text-purple-800 border-purple-200 border">
                                    {Math.round(insight.confidence * 100)}% confidence
                                  </Badge>
                                </div>
                                <p className="text-gray-700 text-sm">{insight.description}</p>
                              </div>
                            ))}
                          </div>
                        ) : (
                          <div className="text-center py-6 text-gray-500">
                            <Sparkles className="h-8 w-8 mx-auto mb-2 opacity-40" />
                            <p>No AI insights available for this case</p>
                          </div>
                        )}
                      </CardContent>
                    </Card>
                  </div>
                </div>
                
                {/* Related Transactions Table */}
                <div>
                  <h3 className="text-base font-semibold mb-3">Related Transactions</h3>
                  {selectedCase.transactions && selectedCase.transactions.length > 0 ? (
                    <Card>
                      <CardContent className="p-0">
                        <Table>
                          <TableHeader>
                            <TableRow>
                              <TableHead>Transaction ID</TableHead>
                              <TableHead>Date</TableHead>
                              <TableHead>Amount</TableHead>
                              <TableHead>Status</TableHead>
                              <TableHead>Risk Score</TableHead>
                              <TableHead>IP Address</TableHead>
                              <TableHead>Location</TableHead>
                            </TableRow>
                          </TableHeader>
                          <TableBody>
                            {selectedCase.transactions.map((tx) => (
                              <React.Fragment key={tx.id}>
                                <TableRow 
                                  className="cursor-pointer hover:bg-gray-50"
                                  onClick={() => toggleExpandedRow(tx.id)}
                                >
                                  <TableCell className="font-medium">{tx.id}</TableCell>
                                  <TableCell>{new Date(tx.date).toLocaleString()}</TableCell>
                                  <TableCell>
                                    <div className="flex items-center">
                                      <DollarSign className="h-3.5 w-3.5 mr-1 text-gray-500" />
                                      <span className="font-medium">{tx.amount.toLocaleString('en-US', {
                                        minimumFractionDigits: 2,
                                        maximumFractionDigits: 2
                                      })}</span>
                                    </div>
                                  </TableCell>
                                  <TableCell>
                                    {tx.status === 'completed' && (
                                      <Badge className="bg-green-100 text-green-800 border-green-200 border">Completed</Badge>
                                    )}
                                    {tx.status === 'rejected' && (
                                      <Badge className="bg-red-100 text-red-800 border-red-200 border">Rejected</Badge>
                                    )}
                                    {tx.status === 'blocked' && (
                                      <Badge className="bg-red-100 text-red-800 border-red-200 border">Blocked</Badge>
                                    )}
                                  </TableCell>
                                  <TableCell>
                                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                                      tx.riskScore > 80 ? 'bg-red-100 text-red-800' :
                                      tx.riskScore > 50 ? 'bg-yellow-100 text-yellow-800' :
                                      'bg-green-100 text-green-800'
                                    }`}>
                                      {tx.riskScore}
                                    </span>
                                  </TableCell>
                                  <TableCell>
                                    <div className="flex items-center">
                                      <Globe className="h-3.5 w-3.5 mr-1 text-gray-500" />
                                      <span>{tx.ipAddress || '—'}</span>
                                    </div>
                                  </TableCell>
                                  <TableCell className="relative">
                                    <div className="flex items-center justify-between">
                                      <span>{tx.location || '—'}</span>
                                      <button className="ml-2 text-gray-500 hover:text-gray-700">
                                        {expandedTxRows[tx.id] ? 
                                          <ChevronUp className="h-4 w-4" /> : 
                                          <ChevronDown className="h-4 w-4" />
                                        }
                                      </button>
                                    </div>
                                  </TableCell>
                                </TableRow>
                                
                                {/* Expanded row for address details */}
                                {expandedTxRows[tx.id] && (
                                  <TableRow className="bg-gray-50">
                                    <TableCell colSpan={7} className="p-4">
                                      <div className="space-y-3">
                                        {tx.billingAddress && (
                                          <div className="flex items-start gap-2">
                                            <CreditCard className="h-4 w-4 mt-0.5 text-gray-500" />
                                            <div>
                                              <div className="font-medium text-sm">Billing Address</div>
                                              <div className="text-sm text-gray-600">{tx.billingAddress}</div>
                                            </div>
                                          </div>
                                        )}
                                        
                                        {tx.shippingAddress && (
                                          <div className="flex items-start gap-2">
                                            <Truck className="h-4 w-4 mt-0.5 text-gray-500" />
                                            <div>
                                              <div className="font-medium text-sm">Shipping Address</div>
                                              <div className="text-sm text-gray-600">{tx.shippingAddress}</div>
                                            </div>
                                          </div>
                                        )}
                                        
                                        {tx.cardType && (
                                          <div className="flex items-start gap-2">
                                            <CreditCard className="h-4 w-4 mt-0.5 text-gray-500" />
                                            <div>
                                              <div className="font-medium text-sm">Payment Method</div>
                                              <div className="text-sm text-gray-600">{tx.cardType}</div>
                                            </div>
                                          </div>
                                        )}
                                      </div>
                                    </TableCell>
                                  </TableRow>
                                )}
                              </React.Fragment>
                            ))}
                          </TableBody>
                        </Table>
                      </CardContent>
                    </Card>
                  ) : (
                    <Card>
                      <CardContent className="p-6 text-center">
                        <p className="text-gray-500">No related transactions found for this case</p>
                      </CardContent>
                    </Card>
                  )}
                </div>
                
                {/* Case Activity Timeline */}
                <div>
                  <h3 className="text-base font-semibold mb-3">Case Activity</h3>
                  <div className="space-y-4">
                    <div className="flex gap-3">
                      <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                        <AlertCircle className="h-4 w-4 text-blue-600" />
                      </div>
                      <div>
                        <div className="text-sm font-medium">Case Created</div>
                        <div className="text-xs text-gray-500">{new Date(selectedCase.createdAt).toLocaleString()}</div>
                        <div className="text-sm mt-1">
                          Case was created and assigned to {selectedCase.assignee !== 'Unassigned' ? selectedCase.assignee : 'the queue'}.
                        </div>
                      </div>
                    </div>
                    
                    {selectedCase.status !== 'open' && (
                      <div className="flex gap-3">
                        <div className="w-8 h-8 bg-yellow-100 rounded-full flex items-center justify-center">
                          <Clock className="h-4 w-4 text-yellow-600" />
                        </div>
                        <div>
                          <div className="text-sm font-medium">Investigation Started</div>
                          <div className="text-xs text-gray-500">{new Date(selectedCase.updatedAt).toLocaleString()}</div>
                          <div className="text-sm mt-1">
                            {selectedCase.assignee} began investigating the case.
                          </div>
                        </div>
                      </div>
                    )}
                    
                    {selectedCase.status === 'closed' && (
                      <div className="flex gap-3">
                        <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center">
                          <CheckCircle className="h-4 w-4 text-green-600" />
                        </div>
                        <div>
                          <div className="text-sm font-medium">Case Closed</div>
                          <div className="text-xs text-gray-500">{new Date(selectedCase.updatedAt).toLocaleString()}</div>
                          <div className="text-sm mt-1">
                            {selectedCase.assignee} closed the case.
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
                
                {/* Comment Section */}
                <div>
                  <h3 className="text-base font-semibold mb-3">Add Comment</h3>
                  <Textarea placeholder="Add a comment to this case..." className="min-h-[120px]" />
                </div>
              </div>
            </div>
            
            {/* Footer */}
            <div className="px-6 py-4 border-t">
              <div className="flex justify-between items-center">
                <div className="flex gap-2">
                  {selectedCase.status !== 'closed' && (
                    <Button variant="destructive">
                      <XCircle className="mr-2 h-4 w-4" />
                      Close Case
                    </Button>
                  )}
                  {selectedCase.status === 'open' && (
                    <Button>
                      <Clock className="mr-2 h-4 w-4" />
                      Start Investigation
                    </Button>
                  )}
                </div>
                
                <Button variant="outline">
                  <FileText className="mr-2 h-4 w-4" />
                  Export Details
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}
      
      {/* Overlay when side panel is open */}
      {detailsOpen && (
        <div
          className="fixed inset-0 bg-black/20 z-30 cursor-pointer"
          onClick={() => setDetailsOpen(false)}
        />
      )}
    </div>
  );
}