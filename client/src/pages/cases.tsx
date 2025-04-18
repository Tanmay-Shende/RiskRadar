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
}

export default function Cases() {
  const [activeTab, setActiveTab] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [selectedCase, setSelectedCase] = useState<Case | null>(null);
  const [newCaseOpen, setNewCaseOpen] = useState(false);
  const [isFullScreen, setIsFullScreen] = useState(false);
  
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
        location: 'Lagos, Nigeria'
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
        location: 'Lagos, Nigeria'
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
        location: 'New York, USA'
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
        location: 'New York, USA'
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
        location: 'New York, USA'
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
        location: 'New York, USA'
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
      relatedTransactions: ['TX8429731', 'TX8429735']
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
      relatedTransactions: ['TX8428501', 'TX8428505', 'TX8428510', 'TX8428520']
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
                filteredCases.map((caseItem) => (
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
        </CardContent>
      </Card>

      {/* Case Details Dialog */}
      {selectedCase && (
        <Dialog open={detailsOpen} onOpenChange={setDetailsOpen}>
          <DialogContent className="max-w-3xl">
            <DialogHeader>
              <DialogTitle>Case Details: {selectedCase.id}</DialogTitle>
            </DialogHeader>
            
            <div className="space-y-6">
              <div className="flex flex-wrap gap-3 items-start justify-between">
                <div>
                  <h2 className="text-lg font-semibold">{selectedCase.title}</h2>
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
              
              <div className="border-t border-b py-4 border-gray-100">
                <h3 className="text-sm font-medium text-gray-500 mb-2">Description</h3>
                <p className="text-gray-700">{selectedCase.description}</p>
              </div>

              <div className="grid md:grid-cols-2 gap-6">
                <div>
                  <h3 className="text-sm font-medium text-gray-500 mb-3">Case Information</h3>
                  <dl className="grid grid-cols-3 gap-1 text-sm">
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
                  </dl>
                </div>
                
                <div>
                  <h3 className="text-sm font-medium text-gray-500 mb-3">Related Transactions</h3>
                  {selectedCase.relatedTransactions.length > 0 ? (
                    <ul className="space-y-2">
                      {selectedCase.relatedTransactions.map((txId) => (
                        <li key={txId} className="flex items-center gap-2 bg-gray-50 p-2 rounded">
                          <FileText className="h-4 w-4 text-blue-500" />
                          <span className="text-sm font-medium">{txId}</span>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="text-sm text-gray-500">No related transactions</p>
                  )}
                </div>
              </div>

              <div>
                <h3 className="text-sm font-medium text-gray-500 mb-3">Case Activity</h3>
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
              
              <div>
                <h3 className="text-sm font-medium text-gray-500 mb-2">Add Comment</h3>
                <Textarea placeholder="Add a comment to this case..." />
              </div>
            </div>
            
            <DialogFooter className="flex justify-between items-center">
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
              <Button variant="outline" onClick={() => setDetailsOpen(false)}>
                Close
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )}

      {/* New Case Dialog */}
      <Dialog open={newCaseOpen} onOpenChange={setNewCaseOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Create New Case</DialogTitle>
          </DialogHeader>
          
          <div className="space-y-4">
            <div className="space-y-2">
              <label className="text-sm font-medium" htmlFor="case-title">
                Title
              </label>
              <Input id="case-title" placeholder="Case title" />
            </div>
            
            <div className="space-y-2">
              <label className="text-sm font-medium" htmlFor="case-description">
                Description
              </label>
              <Textarea id="case-description" placeholder="Describe the case details..." />
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-sm font-medium" htmlFor="case-priority">
                  Priority
                </label>
                <select id="case-priority" className="w-full border border-gray-300 rounded-md p-2">
                  <option value="high">High</option>
                  <option value="medium">Medium</option>
                  <option value="low">Low</option>
                </select>
              </div>
              
              <div className="space-y-2">
                <label className="text-sm font-medium" htmlFor="case-assignee">
                  Assignee
                </label>
                <select id="case-assignee" className="w-full border border-gray-300 rounded-md p-2">
                  <option value="">Unassigned</option>
                  <option value="Sarah Johnson">Sarah Johnson</option>
                  <option value="Michael Chen">Michael Chen</option>
                  <option value="Emily Rodriguez">Emily Rodriguez</option>
                  <option value="James Wilson">James Wilson</option>
                </select>
              </div>
            </div>
            
            <div className="space-y-2">
              <label className="text-sm font-medium">
                Related Transactions
              </label>
              <Input placeholder="Transaction IDs (comma separated)" />
            </div>
          </div>
          
          <DialogFooter>
            <Button variant="outline" onClick={() => setNewCaseOpen(false)}>
              Cancel
            </Button>
            <Button onClick={() => setNewCaseOpen(false)}>
              Create Case
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}