import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Switch } from '@/components/ui/switch';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Separator } from '@/components/ui/separator';
import { Label } from '@/components/ui/label';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { 
  User, 
  Bell, 
  Lock, 
  Shield, 
  Settings as SettingsIcon, 
  Sliders, 
  Globe, 
  Database,
  KeyRound,
  Save,
  Plus,
  Trash2,
  Edit,
  Info,
  Copy,
  AlertTriangle
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';

export default function Settings() {
  const [activeTab, setActiveTab] = useState('general');
  const { toast } = useToast();

  const handleSave = () => {
    toast({
      title: "Settings saved",
      description: "Your settings have been successfully saved.",
    });
  };

  return (
    <div className="space-y-6">
      {/* Page header */}
      <div>
        <h1 className="text-2xl font-semibold text-gray-900">Settings</h1>
        <p className="text-gray-500 mt-1">
          Configure system settings and preferences
        </p>
      </div>

      {/* Settings tabs */}
      <Tabs defaultValue="general" value={activeTab} onValueChange={setActiveTab} className="space-y-6">
        <Card>
          <CardHeader className="pb-0">
            <TabsList className="grid grid-cols-6 w-full">
              <TabsTrigger value="general" className="flex items-center gap-2">
                <SettingsIcon className="h-4 w-4" />
                <span className="hidden sm:inline">General</span>
              </TabsTrigger>
              <TabsTrigger value="rules" className="flex items-center gap-2">
                <Sliders className="h-4 w-4" />
                <span className="hidden sm:inline">Rules Engine</span>
              </TabsTrigger>
              <TabsTrigger value="security" className="flex items-center gap-2">
                <Shield className="h-4 w-4" />
                <span className="hidden sm:inline">Security</span>
              </TabsTrigger>
              <TabsTrigger value="notifications" className="flex items-center gap-2">
                <Bell className="h-4 w-4" />
                <span className="hidden sm:inline">Notifications</span>
              </TabsTrigger>
              <TabsTrigger value="api" className="flex items-center gap-2">
                <KeyRound className="h-4 w-4" />
                <span className="hidden sm:inline">API</span>
              </TabsTrigger>
              <TabsTrigger value="users" className="flex items-center gap-2">
                <User className="h-4 w-4" />
                <span className="hidden sm:inline">Users</span>
              </TabsTrigger>
            </TabsList>
          </CardHeader>
        </Card>

        {/* General Settings Tab */}
        <TabsContent value="general" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>System Settings</CardTitle>
              <CardDescription>Configure basic system settings</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label>System Name</Label>
                  <Input defaultValue="RiskShield Fraud Detection" />
                  <p className="text-sm text-muted-foreground">The name of your fraud detection system</p>
                </div>
                
                <div className="space-y-2">
                  <Label>Dashboard Refresh Rate</Label>
                  <select className="w-full border border-gray-300 rounded-md p-2">
                    <option value="30">30 seconds</option>
                    <option value="60">1 minute</option>
                    <option value="300">5 minutes</option>
                    <option value="600">10 minutes</option>
                  </select>
                  <p className="text-sm text-muted-foreground">How often dashboards should refresh data</p>
                </div>
                
                <div className="flex items-center justify-between">
                  <div>
                    <Label>Enable Dark Mode</Label>
                    <p className="text-sm text-muted-foreground">Use dark theme throughout the application</p>
                  </div>
                  <Switch />
                </div>
                
                <div className="flex items-center justify-between">
                  <div>
                    <Label>Enable Analytics</Label>
                    <p className="text-sm text-muted-foreground">Collect anonymous usage data to improve the system</p>
                  </div>
                  <Switch defaultChecked />
                </div>
              </div>
              
              <Separator />
              
              <div className="space-y-2">
                <Label>Default Date Range</Label>
                <select className="w-full border border-gray-300 rounded-md p-2">
                  <option value="7d">Last 7 days</option>
                  <option value="30d" selected>Last 30 days</option>
                  <option value="90d">Last 90 days</option>
                  <option value="custom">Custom</option>
                </select>
                <p className="text-sm text-muted-foreground">Default time period for reports and analytics</p>
              </div>
              
              <div className="space-y-2">
                <Label>Timezone</Label>
                <select className="w-full border border-gray-300 rounded-md p-2">
                  <option value="UTC">UTC</option>
                  <option value="America/New_York">Eastern Time (ET)</option>
                  <option value="America/Chicago">Central Time (CT)</option>
                  <option value="America/Denver">Mountain Time (MT)</option>
                  <option value="America/Los_Angeles">Pacific Time (PT)</option>
                </select>
                <p className="text-sm text-muted-foreground">Timezone used for dates and reports</p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Rules Engine Tab */}
        <TabsContent value="rules" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Rules Engine Configuration</CardTitle>
              <CardDescription>Configure risk scoring rules and thresholds</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-2">
                <Label>Risk Scoring Thresholds</Label>
                <div className="space-y-4">
                  <div className="flex items-center gap-4">
                    <span className="w-32">High Risk:</span>
                    <div className="flex-1">
                      <Input type="number" defaultValue="75" />
                    </div>
                    <span className="text-sm text-muted-foreground">Score ≥ 75</span>
                  </div>
                  <div className="flex items-center gap-4">
                    <span className="w-32">Medium Risk:</span>
                    <div className="flex-1">
                      <Input type="number" defaultValue="50" />
                    </div>
                    <span className="text-sm text-muted-foreground">50 ≤ Score &lt; 75</span>
                  </div>
                  <div className="flex items-center gap-4">
                    <span className="w-32">Low Risk:</span>
                    <div className="flex-1">
                      <Input type="number" defaultValue="25" />
                    </div>
                    <span className="text-sm text-muted-foreground">25 ≤ Score &lt; 50</span>
                  </div>
                </div>
                <p className="text-sm text-muted-foreground">Define thresholds for different risk categories</p>
              </div>
              
              <Separator />
              
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <Label>Automatic Transaction Blocking</Label>
                    <p className="text-sm text-muted-foreground">Automatically block transactions exceeding high risk threshold</p>
                  </div>
                  <Switch defaultChecked />
                </div>
                
                <div className="flex items-center justify-between">
                  <div>
                    <Label>Generate Alerts for Medium Risk</Label>
                    <p className="text-sm text-muted-foreground">Create alerts for transactions with medium risk scores</p>
                  </div>
                  <Switch defaultChecked />
                </div>
                
                <div className="flex items-center justify-between">
                  <div>
                    <Label>Rules Engine Debug Mode</Label>
                    <p className="text-sm text-muted-foreground">Enable detailed logging for rule evaluations</p>
                  </div>
                  <Switch />
                </div>
              </div>
              
              <Separator />
              
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label>ML Model Integration</Label>
                  <Badge className="bg-green-100 text-green-800 border-green-200 border">Active</Badge>
                </div>
                <p className="text-sm text-muted-foreground">Configuration for machine learning model integration</p>
                
                <div className="p-4 bg-muted rounded-md mt-2 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium">Model Version:</span>
                    <span>2.3.5</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium">Last Updated:</span>
                    <span>2023-11-15</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium">Weight in Risk Score:</span>
                    <span>35%</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium">Confidence Threshold:</span>
                    <span>0.75</span>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Security Tab */}
        <TabsContent value="security" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Security Settings</CardTitle>
              <CardDescription>Configure security and access settings</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <Label>Two-Factor Authentication</Label>
                    <p className="text-sm text-muted-foreground">Require 2FA for all user accounts</p>
                  </div>
                  <Switch defaultChecked />
                </div>
                
                <div className="flex items-center justify-between">
                  <div>
                    <Label>Session Timeout</Label>
                    <p className="text-sm text-muted-foreground">Automatically log out inactive users</p>
                  </div>
                  <select className="border border-gray-300 rounded-md p-2">
                    <option value="30">30 minutes</option>
                    <option value="60">1 hour</option>
                    <option value="120">2 hours</option>
                    <option value="240">4 hours</option>
                  </select>
                </div>
                
                <div className="flex items-center justify-between">
                  <div>
                    <Label>IP Restriction</Label>
                    <p className="text-sm text-muted-foreground">Restrict access to specific IP addresses</p>
                  </div>
                  <Switch />
                </div>
              </div>
              
              <Separator />
              
              <div className="space-y-2">
                <Label>Password Policy</Label>
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <Switch id="min-length" defaultChecked />
                    <Label htmlFor="min-length" className="cursor-pointer">Minimum length: 12 characters</Label>
                  </div>
                  
                  <div className="flex items-center gap-2">
                    <Switch id="uppercase" defaultChecked />
                    <Label htmlFor="uppercase" className="cursor-pointer">Require uppercase letters</Label>
                  </div>
                  
                  <div className="flex items-center gap-2">
                    <Switch id="numbers" defaultChecked />
                    <Label htmlFor="numbers" className="cursor-pointer">Require numbers</Label>
                  </div>
                  
                  <div className="flex items-center gap-2">
                    <Switch id="special" defaultChecked />
                    <Label htmlFor="special" className="cursor-pointer">Require special characters</Label>
                  </div>
                  
                  <div className="flex items-center gap-2">
                    <Switch id="expires" defaultChecked />
                    <Label htmlFor="expires" className="cursor-pointer">Password expires after 90 days</Label>
                  </div>
                </div>
              </div>
              
              <Separator />
              
              <div className="space-y-2">
                <Label>Audit Logging</Label>
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <Switch id="login" defaultChecked />
                    <Label htmlFor="login" className="cursor-pointer">Log all login attempts</Label>
                  </div>
                  
                  <div className="flex items-center gap-2">
                    <Switch id="changes" defaultChecked />
                    <Label htmlFor="changes" className="cursor-pointer">Log configuration changes</Label>
                  </div>
                  
                  <div className="flex items-center gap-2">
                    <Switch id="data-access" defaultChecked />
                    <Label htmlFor="data-access" className="cursor-pointer">Log sensitive data access</Label>
                  </div>
                  
                  <div>
                    <Label>Retention Period</Label>
                    <select className="w-full border border-gray-300 rounded-md p-2">
                      <option value="90">90 days</option>
                      <option value="180">180 days</option>
                      <option value="365" selected>1 year</option>
                      <option value="730">2 years</option>
                    </select>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Notifications Tab */}
        <TabsContent value="notifications" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Notification Settings</CardTitle>
              <CardDescription>Configure alerts and notification preferences</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label>Default Alert Recipients</Label>
                  <Input defaultValue="fraud-team@example.com, security@example.com" />
                  <p className="text-sm text-muted-foreground">Comma-separated list of email addresses for system alerts</p>
                </div>
                
                <Separator />
                
                <div className="space-y-1">
                  <Label>Email Notifications</Label>
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <Label htmlFor="high-risk" className="cursor-pointer">High Risk Transactions</Label>
                      <Switch id="high-risk" defaultChecked />
                    </div>
                    
                    <div className="flex items-center justify-between">
                      <Label htmlFor="medium-risk" className="cursor-pointer">Medium Risk Transactions</Label>
                      <Switch id="medium-risk" />
                    </div>
                    
                    <div className="flex items-center justify-between">
                      <Label htmlFor="rules-trigger" className="cursor-pointer">Rule Activation</Label>
                      <Switch id="rules-trigger" defaultChecked />
                    </div>
                    
                    <div className="flex items-center justify-between">
                      <Label htmlFor="system-updates" className="cursor-pointer">System Updates</Label>
                      <Switch id="system-updates" defaultChecked />
                    </div>
                  </div>
                </div>
                
                <Separator />
                
                <div className="space-y-1">
                  <Label>Scheduled Reports</Label>
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <Label htmlFor="daily-summary" className="cursor-pointer">Daily Summary</Label>
                      <Switch id="daily-summary" defaultChecked />
                    </div>
                    
                    <div className="flex items-center justify-between">
                      <Label htmlFor="weekly-report" className="cursor-pointer">Weekly Detailed Report</Label>
                      <Switch id="weekly-report" defaultChecked />
                    </div>
                    
                    <div className="flex items-center justify-between">
                      <Label htmlFor="monthly-insights" className="cursor-pointer">Monthly Insights</Label>
                      <Switch id="monthly-insights" defaultChecked />
                    </div>
                  </div>
                </div>
                
                <Separator />
                
                <div className="space-y-1">
                  <Label>Alert Thresholds</Label>
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span>Transaction Volume Anomaly</span>
                      <select className="border border-gray-300 rounded-md p-2">
                        <option value="10">10% deviation</option>
                        <option value="20" selected>20% deviation</option>
                        <option value="30">30% deviation</option>
                        <option value="50">50% deviation</option>
                      </select>
                    </div>
                    
                    <div className="flex items-center justify-between">
                      <span>Failed Authentication Attempts</span>
                      <select className="border border-gray-300 rounded-md p-2">
                        <option value="3">3 attempts</option>
                        <option value="5" selected>5 attempts</option>
                        <option value="10">10 attempts</option>
                      </select>
                    </div>
                    
                    <div className="flex items-center justify-between">
                      <span>Risk Score Increase</span>
                      <select className="border border-gray-300 rounded-md p-2">
                        <option value="10">10 points</option>
                        <option value="20">20 points</option>
                        <option value="30" selected>30 points</option>
                      </select>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* API Tab */}
        <TabsContent value="api" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>API Settings</CardTitle>
              <CardDescription>Manage API keys and integration settings</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <Label>API Access</Label>
                    <p className="text-sm text-muted-foreground">Enable access to the API</p>
                  </div>
                  <Switch defaultChecked />
                </div>
                
                <div className="flex items-center justify-between">
                  <div>
                    <Label>Rate Limiting</Label>
                    <p className="text-sm text-muted-foreground">Limit API requests per minute</p>
                  </div>
                  <Input className="w-24" type="number" defaultValue="100" />
                </div>
                
                <div className="flex items-center justify-between">
                  <div>
                    <Label>Require Authentication</Label>
                    <p className="text-sm text-muted-foreground">All API endpoints require authentication</p>
                  </div>
                  <Switch defaultChecked />
                </div>
              </div>
              
              <Separator />
              
              <div>
                <div className="flex items-center justify-between mb-4">
                  <Label>API Keys</Label>
                  <Button size="sm">
                    <Plus className="h-4 w-4 mr-1" />
                    Generate New Key
                  </Button>
                </div>
                
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Key Name</TableHead>
                      <TableHead>Created</TableHead>
                      <TableHead>Last Used</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    <TableRow>
                      <TableCell className="font-medium">Production API Key</TableCell>
                      <TableCell>Nov 15, 2023</TableCell>
                      <TableCell>Nov 28, 2023</TableCell>
                      <TableCell>
                        <Badge className="bg-green-100 text-green-800 border-green-200 border">Active</Badge>
                      </TableCell>
                      <TableCell>
                        <div className="flex space-x-2">
                          <Button variant="outline" size="sm">
                            <Edit className="h-4 w-4" />
                          </Button>
                          <Button variant="outline" size="sm">
                            <Copy className="h-4 w-4" />
                          </Button>
                          <Button variant="outline" size="sm" className="text-red-600 border-red-200 hover:bg-red-50">
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell className="font-medium">Development API Key</TableCell>
                      <TableCell>Oct 5, 2023</TableCell>
                      <TableCell>Nov 25, 2023</TableCell>
                      <TableCell>
                        <Badge className="bg-green-100 text-green-800 border-green-200 border">Active</Badge>
                      </TableCell>
                      <TableCell>
                        <div className="flex space-x-2">
                          <Button variant="outline" size="sm">
                            <Edit className="h-4 w-4" />
                          </Button>
                          <Button variant="outline" size="sm">
                            <Copy className="h-4 w-4" />
                          </Button>
                          <Button variant="outline" size="sm" className="text-red-600 border-red-200 hover:bg-red-50">
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell className="font-medium">Testing API Key</TableCell>
                      <TableCell>Sep 12, 2023</TableCell>
                      <TableCell>Nov 10, 2023</TableCell>
                      <TableCell>
                        <Badge className="bg-yellow-100 text-yellow-800 border-yellow-200 border">Expiring</Badge>
                      </TableCell>
                      <TableCell>
                        <div className="flex space-x-2">
                          <Button variant="outline" size="sm">
                            <Edit className="h-4 w-4" />
                          </Button>
                          <Button variant="outline" size="sm">
                            <Copy className="h-4 w-4" />
                          </Button>
                          <Button variant="outline" size="sm" className="text-red-600 border-red-200 hover:bg-red-50">
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  </TableBody>
                </Table>
              </div>
              
              <Separator />
              
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <Label>Webhook Notifications</Label>
                    <p className="text-sm text-muted-foreground">Send event data to external systems</p>
                  </div>
                  <Switch defaultChecked />
                </div>
                
                <div className="space-y-2">
                  <Label>Webhook URL</Label>
                  <Input defaultValue="https://example.com/webhooks/fraud-events" />
                  <p className="text-sm text-muted-foreground">URL to receive webhook notifications</p>
                </div>
                
                <div className="p-4 bg-blue-50 rounded-md border border-blue-200 flex items-start">
                  <Info className="h-5 w-5 text-blue-500 mr-2 mt-0.5" />
                  <div className="text-sm text-blue-700">
                    <p className="font-medium">Webhook Security</p>
                    <p className="mt-1">All webhook requests are signed with a HMAC signature using your API secret. Verify this signature to ensure authenticity.</p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Users Tab */}
        <TabsContent value="users" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>User Management</CardTitle>
              <CardDescription>Manage users and permissions</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="flex justify-between items-center">
                <div className="space-y-1">
                  <h3 className="text-lg font-medium">User Accounts</h3>
                  <p className="text-sm text-muted-foreground">Manage user accounts and permissions</p>
                </div>
                <Button>
                  <Plus className="h-4 w-4 mr-1" />
                  Add User
                </Button>
              </div>
              
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Name</TableHead>
                    <TableHead>Email</TableHead>
                    <TableHead>Role</TableHead>
                    <TableHead>Last Login</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  <TableRow>
                    <TableCell className="font-medium">Sarah Johnson</TableCell>
                    <TableCell>sarah.johnson@example.com</TableCell>
                    <TableCell>Admin</TableCell>
                    <TableCell>Nov 28, 2023</TableCell>
                    <TableCell>
                      <Badge className="bg-green-100 text-green-800 border-green-200 border">Active</Badge>
                    </TableCell>
                    <TableCell>
                      <div className="flex space-x-2">
                        <Button variant="outline" size="sm">
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button variant="outline" size="sm" className="text-red-600 border-red-200 hover:bg-red-50">
                          <Lock className="h-4 w-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell className="font-medium">Michael Chen</TableCell>
                    <TableCell>michael.chen@example.com</TableCell>
                    <TableCell>Analyst</TableCell>
                    <TableCell>Nov 27, 2023</TableCell>
                    <TableCell>
                      <Badge className="bg-green-100 text-green-800 border-green-200 border">Active</Badge>
                    </TableCell>
                    <TableCell>
                      <div className="flex space-x-2">
                        <Button variant="outline" size="sm">
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button variant="outline" size="sm" className="text-red-600 border-red-200 hover:bg-red-50">
                          <Lock className="h-4 w-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell className="font-medium">Emily Rodriguez</TableCell>
                    <TableCell>emily.rodriguez@example.com</TableCell>
                    <TableCell>Manager</TableCell>
                    <TableCell>Nov 25, 2023</TableCell>
                    <TableCell>
                      <Badge className="bg-green-100 text-green-800 border-green-200 border">Active</Badge>
                    </TableCell>
                    <TableCell>
                      <div className="flex space-x-2">
                        <Button variant="outline" size="sm">
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button variant="outline" size="sm" className="text-red-600 border-red-200 hover:bg-red-50">
                          <Lock className="h-4 w-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell className="font-medium">James Wilson</TableCell>
                    <TableCell>james.wilson@example.com</TableCell>
                    <TableCell>Analyst</TableCell>
                    <TableCell>Nov 28, 2023</TableCell>
                    <TableCell>
                      <Badge className="bg-gray-100 text-gray-800 border-gray-200 border">Locked</Badge>
                    </TableCell>
                    <TableCell>
                      <div className="flex space-x-2">
                        <Button variant="outline" size="sm">
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button variant="outline" size="sm" className="text-green-600 border-green-200 hover:bg-green-50">
                          <Shield className="h-4 w-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                </TableBody>
              </Table>
              
              <Separator />
              
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <div className="space-y-1">
                    <h3 className="text-lg font-medium">User Roles</h3>
                    <p className="text-sm text-muted-foreground">Configure role permissions</p>
                  </div>
                  <Button variant="outline">
                    <Plus className="h-4 w-4 mr-1" />
                    New Role
                  </Button>
                </div>
                
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Role Name</TableHead>
                      <TableHead>Description</TableHead>
                      <TableHead>Users</TableHead>
                      <TableHead>Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    <TableRow>
                      <TableCell className="font-medium">Admin</TableCell>
                      <TableCell>Full system access and configuration</TableCell>
                      <TableCell>1</TableCell>
                      <TableCell>
                        <div className="flex space-x-2">
                          <Button variant="outline" size="sm">
                            <Edit className="h-4 w-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell className="font-medium">Manager</TableCell>
                      <TableCell>Can view all data and approve actions</TableCell>
                      <TableCell>1</TableCell>
                      <TableCell>
                        <div className="flex space-x-2">
                          <Button variant="outline" size="sm">
                            <Edit className="h-4 w-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell className="font-medium">Analyst</TableCell>
                      <TableCell>Can view data and investigate cases</TableCell>
                      <TableCell>2</TableCell>
                      <TableCell>
                        <div className="flex space-x-2">
                          <Button variant="outline" size="sm">
                            <Edit className="h-4 w-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell className="font-medium">Read Only</TableCell>
                      <TableCell>View-only access to reports and dashboards</TableCell>
                      <TableCell>0</TableCell>
                      <TableCell>
                        <div className="flex space-x-2">
                          <Button variant="outline" size="sm">
                            <Edit className="h-4 w-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  </TableBody>
                </Table>
              </div>
              
              <div className="p-4 bg-yellow-50 rounded-md border border-yellow-200 flex items-start">
                <AlertTriangle className="h-5 w-5 text-yellow-500 mr-2 mt-0.5" />
                <div className="text-sm text-yellow-700">
                  <p className="font-medium">Security Notice</p>
                  <p className="mt-1">Changes to user permissions will be logged in the audit trail. Admin permissions should be granted sparingly.</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Save button */}
      <div className="flex justify-end">
        <Button onClick={handleSave}>
          <Save className="mr-2 h-4 w-4" />
          Save Settings
        </Button>
      </div>
    </div>
  );
}