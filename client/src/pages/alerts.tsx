import React, { useState } from 'react';
import { useQuery, useMutation } from '@tanstack/react-query';
import { 
  TableHead, 
  TableRow, 
  TableHeader, 
  TableCell, 
  TableBody, 
  Table 
} from "@/components/ui/table";
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuTrigger 
} from '@/components/ui/dropdown-menu';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { 
  Tabs, 
  TabsContent, 
  TabsList, 
  TabsTrigger 
} from "@/components/ui/tabs";
import { 
  Search, 
  AlertCircle, 
  Clock, 
  Filter, 
  RefreshCw, 
  MoreVertical, 
  CalendarIcon,
  ArrowUpDown, 
  EyeIcon, 
  CheckCircleIcon, 
  ShieldIcon, 
  BellOff, 
  AlertTriangle 
} from 'lucide-react';
import { timeAgo, getRiskColorFromScore, getRiskLevelFromScore } from '@/lib/utils';
import { queryClient, apiRequest } from '@/lib/queryClient';
import { Alert } from '@/lib/data';
import { Separator } from '@/components/ui/separator';
import { useToast } from '@/hooks/use-toast';

export default function Alerts() {
  const [selectedAlert, setSelectedAlert] = useState<Alert | null>(null);
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [severityFilter, setSeverityFilter] = useState<string>('all');
  const [sortField, setSortField] = useState<string>('createdAt');
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('desc');
  const { toast } = useToast();

  // Fetch alerts
  const { data: alerts = [], isLoading, isError, refetch } = useQuery<Alert[]>({
    queryKey: ['/api/alerts'],
    refetchOnWindowFocus: false
  });

  // Mutation for updating alert status
  const updateStatus = useMutation({
    mutationFn: async ({ id, status }: { id: number, status: string }) => {
      return apiRequest(`/api/alerts/${id}/status`, 'PATCH', { status });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/alerts'] });
      if (selectedAlert) {
        toast({
          title: "Alert status updated",
          description: "The alert status has been successfully updated.",
        });
      }
    },
    onError: () => {
      toast({
        title: "Error",
        description: "There was a problem updating the alert status.",
        variant: "destructive"
      });
    }
  });

  // Filter and sort alerts
  const filteredAndSortedAlerts = React.useMemo(() => {
    // First filter by search query
    let filtered = alerts.filter(alert => {
      const lowerQuery = searchQuery.toLowerCase();
      return (
        alert.title.toLowerCase().includes(lowerQuery) ||
        alert.description.toLowerCase().includes(lowerQuery) ||
        alert.type.toLowerCase().includes(lowerQuery)
      );
    });

    // Filter by status
    if (statusFilter !== 'all') {
      filtered = filtered.filter(alert => alert.status === statusFilter);
    }

    // Filter by severity
    if (severityFilter !== 'all') {
      filtered = filtered.filter(alert => alert.severity === severityFilter);
    }

    // Sort alerts
    return filtered.sort((a, b) => {
      if (sortField === 'createdAt') {
        return sortDirection === 'asc' 
          ? new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
          : new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      }
      
      if (sortField === 'severity') {
        const severityValues = { 'high': 3, 'medium': 2, 'low': 1 };
        return sortDirection === 'asc' 
          ? severityValues[a.severity as keyof typeof severityValues] - severityValues[b.severity as keyof typeof severityValues]
          : severityValues[b.severity as keyof typeof severityValues] - severityValues[a.severity as keyof typeof severityValues];
      }
      
      return 0;
    });
  }, [alerts, searchQuery, statusFilter, severityFilter, sortField, sortDirection]);

  // Handle clicking on an alert to view details
  const handleViewDetails = (alert: Alert) => {
    setSelectedAlert(alert);
    setDetailsOpen(true);
  };

  // Handle updating an alert's status
  const handleUpdateStatus = (id: number, status: string) => {
    updateStatus.mutate({ id, status });
    if (selectedAlert && selectedAlert.id === id) {
      setSelectedAlert({...selectedAlert, status});
    }
  };

  // Handle dismissing an alert
  const handleDismissAlert = (id: number) => {
    updateStatus.mutate({ id, status: "resolved" } as { id: number, status: "new" | "in_progress" | "resolved" });
    toast({
      title: "Alert dismissed",
      description: "The alert has been marked as resolved.",
    });
  };

  // Handle investigating an alert
  const handleInvestigateAlert = (id: number) => {
    updateStatus.mutate({ id, status: "in_progress" } as { id: number, status: "new" | "in_progress" | "resolved" });
    toast({
      title: "Investigation started",
      description: "The alert has been marked for investigation.",
    });
  };

  // Handle toggling sort direction
  const toggleSort = (field: string) => {
    if (sortField === field) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDirection('desc');
    }
  };

  // Render severity badge with appropriate color
  const renderSeverityBadge = (severity: string) => {
    let className = '';
    let icon = null;
    
    switch (severity) {
      case 'high':
        className = 'bg-red-100 text-red-800 border-red-200';
        icon = <AlertCircle className="h-3 w-3 mr-1" />;
        break;
      case 'medium':
        className = 'bg-yellow-100 text-yellow-800 border-yellow-200';
        icon = <AlertTriangle className="h-3 w-3 mr-1" />;
        break;
      case 'low':
        className = 'bg-blue-100 text-blue-800 border-blue-200';
        icon = <AlertCircle className="h-3 w-3 mr-1" />;
        break;
      default:
        className = 'bg-gray-100 text-gray-800 border-gray-200';
    }
    
    return (
      <Badge className={`${className} border flex items-center`}>
        {icon}
        {severity.charAt(0).toUpperCase() + severity.slice(1)}
      </Badge>
    );
  };

  // Render status badge with appropriate color
  const renderStatusBadge = (status: string) => {
    let className = '';
    let icon = null;
    let label = '';
    
    switch (status) {
      case 'new':
        className = 'bg-blue-100 text-blue-800 border-blue-200';
        icon = <Clock className="h-3 w-3 mr-1" />;
        label = 'New';
        break;
      case 'in_progress':
        className = 'bg-yellow-100 text-yellow-800 border-yellow-200';
        icon = <ShieldIcon className="h-3 w-3 mr-1" />;
        label = 'In Progress';
        break;
      case 'resolved':
        className = 'bg-green-100 text-green-800 border-green-200';
        icon = <CheckCircleIcon className="h-3 w-3 mr-1" />;
        label = 'Resolved';
        break;
      default:
        className = 'bg-gray-100 text-gray-800 border-gray-200';
        label = status;
    }
    
    return (
      <Badge className={`${className} border flex items-center`}>
        {icon}
        {label}
      </Badge>
    );
  };

  return (
    <div>
      {/* Page header */}
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-gray-900">Fraud Alerts</h1>
          <p className="text-gray-500 mt-1">
            Monitor and manage potential fraud alerts across your platform
          </p>
        </div>
        <div className="flex items-center space-x-3">
          <Button variant="outline" size="sm" onClick={() => refetch()}>
            <RefreshCw className="h-4 w-4 mr-1" />
            Refresh
          </Button>
        </div>
      </div>

      {/* Search and filter container */}
      <Card className="mb-6">
        <CardContent className="p-4">
          <div className="flex flex-wrap items-center gap-4">
            {/* Search */}
            <div className="flex-1 min-w-[280px]">
              <div className="relative">
                <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-gray-500" />
                <Input
                  type="text"
                  placeholder="Search alerts by title, description..."
                  className="pl-9 bg-white"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
            </div>

            {/* Status filter */}
            <div>
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-[140px]">
                  <SelectValue placeholder="Filter by status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Statuses</SelectItem>
                  <SelectItem value="new">New</SelectItem>
                  <SelectItem value="in_progress">In Progress</SelectItem>
                  <SelectItem value="resolved">Resolved</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Severity filter */}
            <div>
              <Select value={severityFilter} onValueChange={setSeverityFilter}>
                <SelectTrigger className="w-[140px]">
                  <SelectValue placeholder="Filter by severity" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Severities</SelectItem>
                  <SelectItem value="high">High</SelectItem>
                  <SelectItem value="medium">Medium</SelectItem>
                  <SelectItem value="low">Low</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Advanced Filter Button */}
            <Button variant="outline" size="sm">
              <Filter className="h-4 w-4 mr-1" />
              More Filters
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Alerts Table */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-lg font-medium">Alert Management</CardTitle>
          <p className="text-sm text-gray-500">
            {filteredAndSortedAlerts.length} alerts found
          </p>
        </CardHeader>
        <CardContent className="p-0">
          {isLoading ? (
            <div className="p-8">
              <div className="animate-pulse space-y-4">
                <div className="h-12 bg-gray-200 rounded"></div>
                {Array.from({ length: 5 }).map((_, i) => (
                  <div key={i} className="h-12 bg-gray-200 rounded"></div>
                ))}
              </div>
            </div>
          ) : isError ? (
            <div className="text-center p-8 text-red-500">
              Error loading alerts. Please try again.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-[300px]">Alert</TableHead>
                    <TableHead className="w-[120px]">Severity</TableHead>
                    <TableHead 
                      className="w-[120px] cursor-pointer"
                      onClick={() => toggleSort('createdAt')}
                    >
                      <div className="flex items-center">
                        Time
                        <ArrowUpDown className="ml-1 h-4 w-4" />
                      </div>
                    </TableHead>
                    <TableHead className="w-[120px]">Status</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredAndSortedAlerts.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={5} className="h-24 text-center text-muted-foreground">
                        No alerts found.
                      </TableCell>
                    </TableRow>
                  ) : (
                    filteredAndSortedAlerts.map((alert) => (
                      <TableRow key={alert.id} className="cursor-pointer hover:bg-muted/50" onClick={() => handleViewDetails(alert)}>
                        <TableCell>
                          <div>
                            <div className="font-medium">{alert.title}</div>
                            <div className="text-sm text-muted-foreground line-clamp-1">{alert.description}</div>
                          </div>
                        </TableCell>
                        <TableCell>
                          {renderSeverityBadge(alert.severity)}
                        </TableCell>
                        <TableCell>
                          <div className="text-sm text-muted-foreground">
                            {timeAgo(new Date(alert.createdAt))}
                          </div>
                        </TableCell>
                        <TableCell>
                          {renderStatusBadge(alert.status)}
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="flex justify-end" onClick={(e) => e.stopPropagation()}>
                            <Button
                              variant="ghost"
                              size="sm"
                              className="h-8 w-8 p-0"
                              onClick={(e) => {
                                e.stopPropagation();
                                handleViewDetails(alert);
                              }}
                            >
                              <span className="sr-only">View details</span>
                              <EyeIcon className="h-4 w-4" />
                            </Button>
                            {alert.status !== 'resolved' && (
                              <Button
                                variant="ghost"
                                size="sm"
                                className="h-8 w-8 p-0"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleDismissAlert(alert.id);
                                }}
                              >
                                <span className="sr-only">Dismiss</span>
                                <BellOff className="h-4 w-4" />
                              </Button>
                            )}
                            {alert.status !== 'in_progress' && alert.status !== 'resolved' && (
                              <Button
                                variant="ghost"
                                size="sm"
                                className="h-8 w-8 p-0"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleInvestigateAlert(alert.id);
                                }}
                              >
                                <span className="sr-only">Investigate</span>
                                <ShieldIcon className="h-4 w-4" />
                              </Button>
                            )}
                            <DropdownMenu>
                              <DropdownMenuTrigger asChild>
                                <Button 
                                  variant="ghost" 
                                  size="sm" 
                                  className="h-8 w-8 p-0"
                                  onClick={(e) => e.stopPropagation()}
                                >
                                  <span className="sr-only">Open menu</span>
                                  <MoreVertical className="h-4 w-4" />
                                </Button>
                              </DropdownMenuTrigger>
                              <DropdownMenuContent align="end">
                                <DropdownMenuItem onClick={() => handleViewDetails(alert)}>
                                  View details
                                </DropdownMenuItem>
                                {alert.status !== 'new' && (
                                  <DropdownMenuItem onClick={() => handleUpdateStatus(alert.id, 'new')}>
                                    Mark as New
                                  </DropdownMenuItem>
                                )}
                                {alert.status !== 'in_progress' && (
                                  <DropdownMenuItem onClick={() => handleUpdateStatus(alert.id, 'in_progress')}>
                                    Mark as In Progress
                                  </DropdownMenuItem>
                                )}
                                {alert.status !== 'resolved' && (
                                  <DropdownMenuItem onClick={() => handleUpdateStatus(alert.id, 'resolved')}>
                                    Mark as Resolved
                                  </DropdownMenuItem>
                                )}
                              </DropdownMenuContent>
                            </DropdownMenu>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Alert Details Modal */}
      {selectedAlert && (
        <Dialog open={detailsOpen} onOpenChange={setDetailsOpen}>
          <DialogContent className="max-w-3xl">
            <DialogHeader>
              <DialogTitle className="text-xl font-semibold">Alert Details</DialogTitle>
            </DialogHeader>
            
            <div className="grid gap-6">
              {/* Alert Overview */}
              <div className="grid gap-3">
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="text-lg font-medium">{selectedAlert.title}</h3>
                    <p className="text-muted-foreground">{selectedAlert.description}</p>
                  </div>
                  {renderSeverityBadge(selectedAlert.severity)}
                </div>
                
                <div className="flex gap-4 text-sm">
                  <div className="text-muted-foreground">Alert ID: <span className="font-medium text-foreground">{selectedAlert.id}</span></div>
                  <div className="text-muted-foreground">Created: <span className="font-medium text-foreground">{new Date(selectedAlert.createdAt).toLocaleString()}</span></div>
                  <div className="text-muted-foreground">Status: <span className="font-medium text-foreground">{selectedAlert.status}</span></div>
                </div>
              </div>

              <Separator />
              
              <Tabs defaultValue="details" className="w-full">
                <TabsList className="grid w-full grid-cols-3 mb-4">
                  <TabsTrigger value="details">Alert Details</TabsTrigger>
                  <TabsTrigger value="entities">Related Entities</TabsTrigger>
                  <TabsTrigger value="actions">Actions History</TabsTrigger>
                </TabsList>
                
                <TabsContent value="details" className="p-0">
                  <div className="grid grid-cols-2 gap-6">
                    <Card>
                      <CardHeader className="pb-2">
                        <CardTitle className="text-sm font-medium">Alert Information</CardTitle>
                      </CardHeader>
                      <CardContent>
                        <dl className="grid grid-cols-2 gap-x-4 gap-y-2 text-sm">
                          <div className="col-span-2 grid grid-cols-2">
                            <dt className="text-muted-foreground">Alert Type</dt>
                            <dd className="font-medium">{selectedAlert.type}</dd>
                          </div>
                          <div className="col-span-2 grid grid-cols-2">
                            <dt className="text-muted-foreground">Severity</dt>
                            <dd className="font-medium">{selectedAlert.severity}</dd>
                          </div>
                          <div className="col-span-2 grid grid-cols-2">
                            <dt className="text-muted-foreground">Detection Time</dt>
                            <dd className="font-medium">{new Date(selectedAlert.createdAt).toLocaleString()}</dd>
                          </div>
                          <div className="col-span-2 grid grid-cols-2">
                            <dt className="text-muted-foreground">Alert Status</dt>
                            <dd className="font-medium">{selectedAlert.status}</dd>
                          </div>
                        </dl>
                      </CardContent>
                    </Card>
                    
                    <Card>
                      <CardHeader className="pb-2">
                        <CardTitle className="text-sm font-medium">Risk Assessment</CardTitle>
                      </CardHeader>
                      <CardContent>
                        <div className="mb-4">
                          <div className="flex items-center justify-between mb-1">
                            <span className="text-sm font-medium">Risk Score</span>
                            <span className="text-sm font-medium">75</span>
                          </div>
                          <div className="h-2 bg-gray-200 rounded-full">
                            <div className="h-2 bg-red-500 rounded-full" style={{ width: '75%' }}></div>
                          </div>
                          <div className="mt-1 text-xs text-muted-foreground">High Risk</div>
                        </div>
                        
                        <div className="space-y-2">
                          <div className="flex items-center text-sm">
                            <AlertCircle className="h-4 w-4 mr-2 text-red-500" />
                            <span>Unusual location for this user</span>
                          </div>
                          <div className="flex items-center text-sm">
                            <AlertCircle className="h-4 w-4 mr-2 text-red-500" />
                            <span>Multiple failed authentication attempts</span>
                          </div>
                          <div className="flex items-center text-sm">
                            <AlertCircle className="h-4 w-4 mr-2 text-yellow-500" />
                            <span>Transaction amount exceeds usual pattern</span>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                    
                    <Card className="col-span-2">
                      <CardHeader className="pb-2">
                        <CardTitle className="text-sm font-medium">Alert Description</CardTitle>
                      </CardHeader>
                      <CardContent>
                        <p className="text-sm">{selectedAlert.description}</p>
                        <div className="mt-4 bg-muted p-3 rounded-md">
                          <p className="text-sm font-medium mb-1">Additional Context:</p>
                          <p className="text-sm text-muted-foreground">
                            This alert was triggered based on anomaly detection in user behavior patterns. 
                            The system detected actions that deviate significantly from the established baseline 
                            for this user account and similar accounts in the same cohort.
                          </p>
                        </div>
                      </CardContent>
                    </Card>
                  </div>
                </TabsContent>
                
                <TabsContent value="entities" className="p-0">
                  <div className="grid grid-cols-2 gap-6">
                    {selectedAlert.relatedUserId && (
                      <Card>
                        <CardHeader className="pb-2">
                          <CardTitle className="text-sm font-medium">Related User</CardTitle>
                        </CardHeader>
                        <CardContent>
                          <div className="flex items-center space-x-3 mb-3">
                            <div className="h-10 w-10 rounded-full bg-gray-200 flex items-center justify-center">
                              <span className="text-gray-500">U</span>
                            </div>
                            <div>
                              <div className="font-medium">User ID: {selectedAlert.relatedUserId}</div>
                              <div className="text-sm text-muted-foreground">Account age: 127 days</div>
                            </div>
                          </div>
                          <dl className="grid grid-cols-2 gap-x-4 gap-y-2 text-sm mt-2">
                            <div className="col-span-2 grid grid-cols-2">
                              <dt className="text-muted-foreground">Risk Score</dt>
                              <dd className="font-medium">64 (Medium)</dd>
                            </div>
                            <div className="col-span-2 grid grid-cols-2">
                              <dt className="text-muted-foreground">Location</dt>
                              <dd className="font-medium">United States</dd>
                            </div>
                            <div className="col-span-2 grid grid-cols-2">
                              <dt className="text-muted-foreground">Last Activity</dt>
                              <dd className="font-medium">Today at 2:34 PM</dd>
                            </div>
                          </dl>
                        </CardContent>
                      </Card>
                    )}
                    
                    {selectedAlert.relatedTransactionId && (
                      <Card>
                        <CardHeader className="pb-2">
                          <CardTitle className="text-sm font-medium">Related Transaction</CardTitle>
                        </CardHeader>
                        <CardContent>
                          <div className="font-medium mb-2">Transaction ID: {selectedAlert.relatedTransactionId}</div>
                          <dl className="grid grid-cols-2 gap-x-4 gap-y-2 text-sm">
                            <div className="col-span-2 grid grid-cols-2">
                              <dt className="text-muted-foreground">Amount</dt>
                              <dd className="font-medium">$1,250.00</dd>
                            </div>
                            <div className="col-span-2 grid grid-cols-2">
                              <dt className="text-muted-foreground">Status</dt>
                              <dd className="font-medium">Blocked</dd>
                            </div>
                            <div className="col-span-2 grid grid-cols-2">
                              <dt className="text-muted-foreground">Date</dt>
                              <dd className="font-medium">Mar 28, 2023</dd>
                            </div>
                            <div className="col-span-2 grid grid-cols-2">
                              <dt className="text-muted-foreground">IP Address</dt>
                              <dd className="font-medium">192.168.1.1</dd>
                            </div>
                          </dl>
                        </CardContent>
                      </Card>
                    )}
                    
                    <Card className="col-span-2">
                      <CardHeader className="pb-2">
                        <CardTitle className="text-sm font-medium">Entity Timeline</CardTitle>
                      </CardHeader>
                      <CardContent>
                        <div className="relative pl-6 border-l border-muted space-y-4">
                          <div className="relative">
                            <div className="absolute -left-[25px] h-6 w-6 rounded-full bg-blue-100 flex items-center justify-center">
                              <CalendarIcon className="h-3 w-3 text-blue-700" />
                            </div>
                            <div>
                              <div className="font-medium">Account Created</div>
                              <div className="text-sm text-muted-foreground">Dec 12, 2022 at 10:30 AM</div>
                            </div>
                          </div>
                          <div className="relative">
                            <div className="absolute -left-[25px] h-6 w-6 rounded-full bg-green-100 flex items-center justify-center">
                              <CheckCircleIcon className="h-3 w-3 text-green-700" />
                            </div>
                            <div>
                              <div className="font-medium">First Transaction</div>
                              <div className="text-sm text-muted-foreground">Dec 13, 2022 at 2:45 PM</div>
                            </div>
                          </div>
                          <div className="relative">
                            <div className="absolute -left-[25px] h-6 w-6 rounded-full bg-yellow-100 flex items-center justify-center">
                              <AlertTriangle className="h-3 w-3 text-yellow-700" />
                            </div>
                            <div>
                              <div className="font-medium">First Flagged Activity</div>
                              <div className="text-sm text-muted-foreground">Mar 27, 2023 at 11:20 AM</div>
                            </div>
                          </div>
                          <div className="relative">
                            <div className="absolute -left-[25px] h-6 w-6 rounded-full bg-red-100 flex items-center justify-center">
                              <AlertCircle className="h-3 w-3 text-red-700" />
                            </div>
                            <div>
                              <div className="font-medium">Current Alert Triggered</div>
                              <div className="text-sm text-muted-foreground">{new Date(selectedAlert.createdAt).toLocaleString()}</div>
                            </div>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  </div>
                </TabsContent>
                
                <TabsContent value="actions" className="p-0">
                  <Card>
                    <CardHeader className="pb-2">
                      <CardTitle className="text-sm font-medium">Action History</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="relative pl-6 border-l border-muted space-y-4">
                        <div className="relative">
                          <div className="absolute -left-[25px] h-6 w-6 rounded-full bg-blue-100 flex items-center justify-center">
                            <AlertCircle className="h-3 w-3 text-blue-700" />
                          </div>
                          <div>
                            <div className="font-medium">Alert Created</div>
                            <div className="text-sm text-muted-foreground">{new Date(selectedAlert.createdAt).toLocaleString()}</div>
                            <div className="text-sm">System automatically flagged suspicious activity</div>
                          </div>
                        </div>
                        
                        {selectedAlert.status === 'in_progress' || selectedAlert.status === 'resolved' ? (
                          <div className="relative">
                            <div className="absolute -left-[25px] h-6 w-6 rounded-full bg-yellow-100 flex items-center justify-center">
                              <ShieldIcon className="h-3 w-3 text-yellow-700" />
                            </div>
                            <div>
                              <div className="font-medium">Started Investigation</div>
                              <div className="text-sm text-muted-foreground">A few moments ago</div>
                              <div className="text-sm">Sarah Johnson started investigating this alert</div>
                            </div>
                          </div>
                        ) : null}
                        
                        {selectedAlert.status === 'resolved' ? (
                          <div className="relative">
                            <div className="absolute -left-[25px] h-6 w-6 rounded-full bg-green-100 flex items-center justify-center">
                              <CheckCircleIcon className="h-3 w-3 text-green-700" />
                            </div>
                            <div>
                              <div className="font-medium">Alert Resolved</div>
                              <div className="text-sm text-muted-foreground">A few moments ago</div>
                              <div className="text-sm">Sarah Johnson marked this alert as resolved</div>
                            </div>
                          </div>
                        ) : null}
                      </div>
                    </CardContent>
                  </Card>
                </TabsContent>
              </Tabs>
            </div>
            
            <DialogFooter className="flex items-center justify-between">
              <div className="flex gap-2">
                {selectedAlert.status !== 'resolved' && (
                  <Button 
                    variant="destructive" 
                    onClick={() => {
                      handleDismissAlert(selectedAlert.id);
                      setDetailsOpen(false);
                    }}
                  >
                    Dismiss Alert
                  </Button>
                )}
                
                {selectedAlert.status === 'new' && (
                  <Button 
                    onClick={() => {
                      handleInvestigateAlert(selectedAlert.id);
                    }}
                  >
                    Start Investigation
                  </Button>
                )}
                
                {selectedAlert.status === 'in_progress' && (
                  <Button 
                    onClick={() => {
                      handleUpdateStatus(selectedAlert.id, 'resolved');
                    }}
                  >
                    Mark as Resolved
                  </Button>
                )}
              </div>
              
              <Button
                variant="outline"
                onClick={() => setDetailsOpen(false)}
              >
                Close
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
}