import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  Plus, 
  Upload, 
  Download, 
  Trash2, 
  Search,
  Filter,
  Shield,
  AlertCircle,
  CheckCircle,
  Lock,
  Users,
  Globe,
  CreditCard,
  Mail
} from 'lucide-react';

interface FraudList {
  id: string;
  name: string;
  type: 'positive' | 'negative' | 'custom' | 'encrypted';
  category: string;
  entries: number;
  lastUpdated: string;
  status: 'active' | 'inactive' | 'pending';
  description: string;
}

export default function ListManager() {
  const [lists, setLists] = useState<FraudList[]>([
    {
      id: 'positive-emails',
      name: 'Trusted Email Domains',
      type: 'positive',
      category: 'Email',
      entries: 1247,
      lastUpdated: '2024-01-20',
      status: 'active',
      description: 'Verified corporate and trusted email domains'
    },
    {
      id: 'blocked-ips',
      name: 'Blocked IP Addresses',
      type: 'negative',
      category: 'Network',
      entries: 5892,
      lastUpdated: '2024-01-20',
      status: 'active',
      description: 'Known malicious IP addresses and proxy servers'
    },
    {
      id: 'high-risk-countries',
      name: 'High Risk Countries',
      type: 'negative',
      category: 'Geography',
      entries: 23,
      lastUpdated: '2024-01-19',
      status: 'active',
      description: 'Countries with elevated fraud risk levels'
    },
    {
      id: 'encrypted-pci',
      name: 'PCI Compliance Data',
      type: 'encrypted',
      category: 'Payment',
      entries: 892,
      lastUpdated: '2024-01-18',
      status: 'active',
      description: 'Encrypted payment card data for compliance'
    }
  ]);

  const [searchTerm, setSearchTerm] = useState('');
  const [selectedType, setSelectedType] = useState<string>('all');

  const filteredLists = lists.filter(list => {
    const matchesSearch = list.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         list.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesType = selectedType === 'all' || list.type === selectedType;
    return matchesSearch && matchesType;
  });

  const getListIcon = (category: string) => {
    switch (category) {
      case 'Email': return <Mail className="w-4 h-4" />;
      case 'Network': return <Globe className="w-4 h-4" />;
      case 'Geography': return <Globe className="w-4 h-4" />;
      case 'Payment': return <CreditCard className="w-4 h-4" />;
      default: return <Shield className="w-4 h-4" />;
    }
  };

  const getTypeColor = (type: string) => {
    switch (type) {
      case 'positive': return 'bg-green-100 text-green-800 border-green-300';
      case 'negative': return 'bg-red-100 text-red-800 border-red-300';
      case 'encrypted': return 'bg-purple-100 text-purple-800 border-purple-300';
      default: return 'bg-blue-100 text-blue-800 border-blue-300';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'active': return <CheckCircle className="w-4 h-4 text-green-600" />;
      case 'inactive': return <AlertCircle className="w-4 h-4 text-red-600" />;
      default: return <AlertCircle className="w-4 h-4 text-yellow-600" />;
    }
  };

  const addNewList = () => {
    const newList: FraudList = {
      id: `list-${Date.now()}`,
      name: 'New List',
      type: 'custom',
      category: 'Custom',
      entries: 0,
      lastUpdated: new Date().toISOString().split('T')[0],
      status: 'pending',
      description: 'Enter description for new list'
    };
    setLists([...lists, newList]);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-xl font-bold text-gray-900 flex items-center gap-2">
            <Shield className="w-6 h-6 text-blue-600" />
            List Management
          </h3>
          <p className="text-gray-600 mt-1">
            Manage positive, negative, custom, and encrypted lists for fraud detection
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline">
            <Upload className="w-4 h-4 mr-2" />
            Import Lists
          </Button>
          <Button onClick={addNewList}>
            <Plus className="w-4 h-4 mr-2" />
            Create List
          </Button>
        </div>
      </div>

      {/* Search and Filters */}
      <Card>
        <CardContent className="pt-4">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                <Input
                  placeholder="Search lists by name or description..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
            <div className="flex gap-2">
              <select 
                value={selectedType}
                onChange={(e) => setSelectedType(e.target.value)}
                className="px-3 py-2 border border-gray-300 rounded-md"
              >
                <option value="all">All Types</option>
                <option value="positive">Positive Lists</option>
                <option value="negative">Negative Lists</option>
                <option value="custom">Custom Lists</option>
                <option value="encrypted">Encrypted Lists</option>
              </select>
              <Button variant="outline" size="sm">
                <Filter className="w-4 h-4 mr-2" />
                More Filters
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Lists Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredLists.map((list) => (
          <Card key={list.id} className="hover:shadow-md transition-shadow">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  {getListIcon(list.category)}
                  <CardTitle className="text-base">{list.name}</CardTitle>
                </div>
                {list.type === 'encrypted' && <Lock className="w-4 h-4 text-gray-400" />}
              </div>
              <div className="flex items-center gap-2">
                <Badge className={`text-xs ${getTypeColor(list.type)}`}>
                  {list.type.toUpperCase()}
                </Badge>
                <Badge variant="outline" className="text-xs">
                  {list.category}
                </Badge>
              </div>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-gray-600 mb-4">{list.description}</p>
              
              <div className="space-y-3">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-500">Entries:</span>
                  <span className="font-medium">{list.entries.toLocaleString()}</span>
                </div>
                
                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-500">Last Updated:</span>
                  <span className="font-medium">{list.lastUpdated}</span>
                </div>
                
                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-500">Status:</span>
                  <div className="flex items-center gap-1">
                    {getStatusIcon(list.status)}
                    <span className="font-medium capitalize">{list.status}</span>
                  </div>
                </div>
              </div>
              
              <div className="flex gap-2 mt-4 pt-3 border-t border-gray-100">
                <Button variant="outline" size="sm" className="flex-1">
                  Edit
                </Button>
                <Button variant="outline" size="sm">
                  <Download className="w-3 h-3" />
                </Button>
                <Button variant="outline" size="sm">
                  <Trash2 className="w-3 h-3" />
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Quick Actions */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Quick Actions</CardTitle>
          <CardDescription>Common list management operations</CardDescription>
        </CardHeader>
        <CardContent>
          <Tabs defaultValue="bulk-upload" className="w-full">
            <TabsList className="grid w-full grid-cols-4">
              <TabsTrigger value="bulk-upload">Bulk Upload</TabsTrigger>
              <TabsTrigger value="merge-lists">Merge Lists</TabsTrigger>
              <TabsTrigger value="export-all">Export All</TabsTrigger>
              <TabsTrigger value="sync-external">Sync External</TabsTrigger>
            </TabsList>
            
            <TabsContent value="bulk-upload" className="space-y-4">
              <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center">
                <Upload className="w-8 h-8 text-gray-400 mx-auto mb-2" />
                <h3 className="font-medium mb-1">Bulk Upload Lists</h3>
                <p className="text-sm text-gray-600 mb-4">
                  Upload multiple CSV, JSON, or Excel files at once
                </p>
                <Button variant="outline">
                  Choose Files
                </Button>
              </div>
              <div className="text-xs text-gray-500">
                <p><strong>Supported formats:</strong> CSV, JSON, Excel (.xlsx, .xls)</p>
                <p><strong>Max file size:</strong> 50MB per file</p>
                <p><strong>Expected columns:</strong> value, type, category, description</p>
              </div>
            </TabsContent>
            
            <TabsContent value="merge-lists" className="space-y-4">
              <div>
                <Label>Select lists to merge</Label>
                <div className="mt-2 space-y-2">
                  {lists.slice(0, 3).map(list => (
                    <label key={list.id} className="flex items-center space-x-2">
                      <input type="checkbox" className="rounded" />
                      <span className="text-sm">{list.name}</span>
                    </label>
                  ))}
                </div>
                <Button className="mt-3">Merge Selected Lists</Button>
              </div>
            </TabsContent>
            
            <TabsContent value="export-all" className="space-y-4">
              <div>
                <Label>Export format</Label>
                <select className="w-full p-2 border border-gray-300 rounded-md mt-1">
                  <option>CSV Format</option>
                  <option>JSON Format</option>
                  <option>Excel Format</option>
                </select>
                <Button className="mt-3">
                  <Download className="w-4 h-4 mr-2" />
                  Export All Lists
                </Button>
              </div>
            </TabsContent>
            
            <TabsContent value="sync-external" className="space-y-4">
              <div>
                <Label>External data sources</Label>
                <div className="mt-2 space-y-2">
                  <div className="flex items-center justify-between p-2 border border-gray-200 rounded">
                    <span className="text-sm">Third-party IP Intelligence</span>
                    <Button size="sm" variant="outline">Sync</Button>
                  </div>
                  <div className="flex items-center justify-between p-2 border border-gray-200 rounded">
                    <span className="text-sm">Fraud Database Updates</span>
                    <Button size="sm" variant="outline">Sync</Button>
                  </div>
                </div>
              </div>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>

      {/* Statistics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="pt-4 text-center">
            <div className="text-2xl font-bold text-green-600">
              {lists.filter(l => l.type === 'positive').length}
            </div>
            <div className="text-sm text-gray-600">Positive Lists</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4 text-center">
            <div className="text-2xl font-bold text-red-600">
              {lists.filter(l => l.type === 'negative').length}
            </div>
            <div className="text-sm text-gray-600">Negative Lists</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4 text-center">
            <div className="text-2xl font-bold text-blue-600">
              {lists.filter(l => l.type === 'custom').length}
            </div>
            <div className="text-sm text-gray-600">Custom Lists</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4 text-center">
            <div className="text-2xl font-bold text-purple-600">
              {lists.reduce((sum, list) => sum + list.entries, 0).toLocaleString()}
            </div>
            <div className="text-sm text-gray-600">Total Entries</div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}