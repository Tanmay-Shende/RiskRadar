import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { 
  Calendar, 
  Download, 
  FileText, 
  RefreshCw, 
  Settings,
  Clock, 
  BarChart3,
  LineChart,
  PieChart,
  List,
  Users,
  AlertTriangle,
  CheckCircle,
  Ban,
  Copy,
  Mail
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';

export default function Reports() {
  const [activeTab, setActiveTab] = useState('scheduled');
  const [dateRange, setDateRange] = useState('30d');
  
  // Sample report data - in a real app, this would come from an API
  const scheduledReports = [
    {
      id: 'REP-001',
      name: 'Weekly Fraud Detection Summary',
      description: 'Summarizes all fraud attempts, blocked transactions, and risk scores for the past week.',
      frequency: 'Weekly',
      lastRun: '2023-11-27T08:00:00Z',
      nextRun: '2023-12-04T08:00:00Z',
      recipients: 'fraud-team@example.com',
      status: 'active'
    },
    {
      id: 'REP-002',
      name: 'Monthly Risk Assessment',
      description: 'Comprehensive monthly report on risk factors, detection efficacy, and fraud trends.',
      frequency: 'Monthly',
      lastRun: '2023-11-01T00:00:00Z',
      nextRun: '2023-12-01T00:00:00Z',
      recipients: 'executive-team@example.com, fraud-team@example.com',
      status: 'active'
    },
    {
      id: 'REP-003',
      name: 'Daily Transaction Monitoring',
      description: 'Daily summary of flagged transactions requiring review.',
      frequency: 'Daily',
      lastRun: '2023-11-28T00:00:00Z',
      nextRun: '2023-11-29T00:00:00Z',
      recipients: 'transactions-team@example.com',
      status: 'active'
    },
    {
      id: 'REP-004',
      name: 'Quarterly Compliance Report',
      description: 'Detailed analysis of fraud prevention efficacy and regulatory compliance.',
      frequency: 'Quarterly',
      lastRun: '2023-09-30T00:00:00Z',
      nextRun: '2023-12-31T00:00:00Z',
      recipients: 'compliance@example.com, legal@example.com',
      status: 'active'
    },
    {
      id: 'REP-005',
      name: 'High-Risk User Activity',
      description: 'Report on users with high risk scores and their recent activities.',
      frequency: 'Weekly',
      lastRun: '2023-11-27T08:00:00Z',
      nextRun: '2023-12-04T08:00:00Z',
      recipients: 'user-security@example.com',
      status: 'paused'
    },
  ];

  const recentReports = [
    {
      id: 'RR-001',
      name: 'Weekly Fraud Detection Summary',
      date: '2023-11-27T08:00:00Z',
      type: 'Scheduled',
      format: 'PDF',
      size: '2.4 MB',
      createdBy: 'System'
    },
    {
      id: 'RR-002',
      name: 'Daily Transaction Monitoring',
      date: '2023-11-28T00:00:00Z',
      type: 'Scheduled',
      format: 'CSV',
      size: '3.7 MB',
      createdBy: 'System'
    },
    {
      id: 'RR-003',
      name: 'Ad-hoc Suspicious Activity',
      date: '2023-11-26T14:30:00Z',
      type: 'Manual',
      format: 'PDF',
      size: '1.8 MB',
      createdBy: 'Sarah Johnson'
    },
    {
      id: 'RR-004',
      name: 'Daily Transaction Monitoring',
      date: '2023-11-27T00:00:00Z',
      type: 'Scheduled',
      format: 'CSV',
      size: '3.5 MB',
      createdBy: 'System'
    },
    {
      id: 'RR-005',
      name: 'Rule Performance Analysis',
      date: '2023-11-25T10:15:00Z',
      type: 'Manual',
      format: 'PDF',
      size: '4.2 MB',
      createdBy: 'Michael Chen'
    },
  ];

  const availableReportTemplates = [
    {
      id: 'TEMP-001',
      name: 'Fraud Activity Summary',
      description: 'Summarizes fraud attempts, blocked transactions, detection rates, and key metrics.',
      category: 'Fraud Detection',
      icon: <AlertTriangle className="h-5 w-5" />
    },
    {
      id: 'TEMP-002',
      name: 'Transaction Analysis',
      description: 'Detailed breakdown of transaction volumes, risks, and approval/decline rates.',
      category: 'Transactions',
      icon: <BarChart3 className="h-5 w-5" />
    },
    {
      id: 'TEMP-003',
      name: 'Rules Effectiveness',
      description: 'Analysis of rule performance, false positive rates, and trigger frequencies.',
      category: 'Rules Engine',
      icon: <CheckCircle className="h-5 w-5" />
    },
    {
      id: 'TEMP-004',
      name: 'User Risk Profile',
      description: 'Report on user risk scores, suspicious activities, and behavioral patterns.',
      category: 'User Analysis',
      icon: <Users className="h-5 w-5" />
    },
    {
      id: 'TEMP-005',
      name: 'Blocked Transactions',
      description: 'Details about blocked transactions, reasons for blocks, and potential losses prevented.',
      category: 'Fraud Prevention',
      icon: <Ban className="h-5 w-5" />
    },
    {
      id: 'TEMP-006',
      name: 'Trend Analysis',
      description: 'Historical trends of fraud attempts, detection improvements, and emerging patterns.',
      category: 'Analytics',
      icon: <LineChart className="h-5 w-5" />
    },
  ];

  // Format date
  const formatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  return (
    <div className="space-y-6">
      {/* Page header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-gray-900">Reports</h1>
          <p className="text-gray-500 mt-1">
            Generate and manage fraud detection reports
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Select value={dateRange} onValueChange={setDateRange}>
            <SelectTrigger className="w-[180px]">
              <Calendar className="mr-2 h-4 w-4" />
              <SelectValue placeholder="Select date range" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="7d">Last 7 days</SelectItem>
              <SelectItem value="30d">Last 30 days</SelectItem>
              <SelectItem value="90d">Last 90 days</SelectItem>
              <SelectItem value="12m">Last 12 months</SelectItem>
            </SelectContent>
          </Select>
          <Button>
            <FileText className="mr-2 h-4 w-4" />
            New Report
          </Button>
        </div>
      </div>

      {/* Tabs */}
      <Tabs defaultValue="scheduled" value={activeTab} onValueChange={setActiveTab}>
        <TabsList>
          <TabsTrigger value="scheduled">Scheduled Reports</TabsTrigger>
          <TabsTrigger value="recent">Recent Reports</TabsTrigger>
          <TabsTrigger value="templates">Report Templates</TabsTrigger>
        </TabsList>

        {/* Scheduled Reports Tab */}
        <TabsContent value="scheduled" className="space-y-6">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle>Scheduled Reports</CardTitle>
              <CardDescription>
                Reports that run automatically on a set schedule
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-[100px]">ID</TableHead>
                    <TableHead>Report Name</TableHead>
                    <TableHead className="w-[120px]">Frequency</TableHead>
                    <TableHead className="w-[120px]">Last Run</TableHead>
                    <TableHead className="w-[120px]">Next Run</TableHead>
                    <TableHead className="w-[100px]">Status</TableHead>
                    <TableHead className="w-[200px]">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {scheduledReports.map((report) => (
                    <TableRow key={report.id}>
                      <TableCell className="font-medium">{report.id}</TableCell>
                      <TableCell>
                        <div>
                          <div className="font-medium">{report.name}</div>
                          <div className="text-sm text-muted-foreground">{report.description}</div>
                        </div>
                      </TableCell>
                      <TableCell>{report.frequency}</TableCell>
                      <TableCell>{formatDate(report.lastRun)}</TableCell>
                      <TableCell>{formatDate(report.nextRun)}</TableCell>
                      <TableCell>
                        <Badge className={`${
                          report.status === 'active' 
                            ? 'bg-green-100 text-green-800 border-green-200' 
                            : 'bg-gray-100 text-gray-800 border-gray-200'
                        } border`}>
                          {report.status === 'active' ? 'Active' : 'Paused'}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <div className="flex space-x-2">
                          <Button variant="outline" size="sm">
                            <Download className="h-4 w-4" />
                          </Button>
                          <Button variant="outline" size="sm">
                            <Mail className="h-4 w-4" />
                          </Button>
                          <Button variant="outline" size="sm">
                            <Settings className="h-4 w-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Recent Reports Tab */}
        <TabsContent value="recent" className="space-y-6">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle>Recent Reports</CardTitle>
              <CardDescription>
                Recently generated reports available for download
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-[100px]">ID</TableHead>
                    <TableHead>Report Name</TableHead>
                    <TableHead className="w-[150px]">Generated On</TableHead>
                    <TableHead className="w-[100px]">Type</TableHead>
                    <TableHead className="w-[100px]">Format</TableHead>
                    <TableHead className="w-[100px]">Size</TableHead>
                    <TableHead className="w-[150px]">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {recentReports.map((report) => (
                    <TableRow key={report.id}>
                      <TableCell className="font-medium">{report.id}</TableCell>
                      <TableCell>
                        <div className="font-medium">{report.name}</div>
                        <div className="text-sm text-muted-foreground">Created by: {report.createdBy}</div>
                      </TableCell>
                      <TableCell>{formatDate(report.date)}</TableCell>
                      <TableCell>{report.type}</TableCell>
                      <TableCell>{report.format}</TableCell>
                      <TableCell>{report.size}</TableCell>
                      <TableCell>
                        <div className="flex space-x-2">
                          <Button variant="outline" size="sm">
                            <Download className="h-4 w-4" />
                          </Button>
                          <Button variant="outline" size="sm">
                            <Copy className="h-4 w-4" />
                          </Button>
                          <Button variant="outline" size="sm">
                            <Mail className="h-4 w-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Report Templates Tab */}
        <TabsContent value="templates" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {availableReportTemplates.map((template) => (
              <Card key={template.id} className="overflow-hidden">
                <CardHeader className="pb-2">
                  <div className="flex items-center gap-2">
                    <div className="p-2 rounded-lg bg-primary-50">
                      {template.icon}
                    </div>
                    <div>
                      <CardTitle className="text-base">{template.name}</CardTitle>
                      <CardDescription className="text-xs">{template.category}</CardDescription>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-gray-500 mb-4">
                    {template.description}
                  </p>
                  <div className="flex justify-between items-center">
                    <Badge variant="outline">{template.id}</Badge>
                    <Button size="sm">
                      Generate
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}