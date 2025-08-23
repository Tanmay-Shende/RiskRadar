import React from 'react';
import { Link } from 'wouter';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { 
  Shield, 
  Brain, 
  BarChart3,
  Target,
  FileText,
  Code,
  Plus,
  AlertTriangle,
  TrendingUp,
  Activity,
  Eye,
  Filter,
  Search
} from 'lucide-react';

export default function DecisionService() {
  return (
    <div className="p-6 max-w-7xl mx-auto space-y-8">
      {/* Header */}
      <div className="text-center">
        <div className="flex items-center justify-center mb-4">
          <div className="p-3 bg-gradient-to-br from-blue-500 to-purple-500 rounded-2xl">
            <Shield className="w-12 h-12 text-white" />
          </div>
        </div>
        <h1 className="text-4xl font-bold text-gray-900 mb-3">
          Decision as a Service
        </h1>
        <div className="flex items-center justify-center gap-2 mb-4">
          <Badge variant="outline" className="bg-blue-50 border-blue-300 text-blue-700">
            RMaaS Platform
          </Badge>
          <Badge variant="outline" className="bg-purple-50 border-purple-300 text-purple-700">
            Beta Module
          </Badge>
        </div>
        <p className="text-xl text-gray-600 max-w-3xl mx-auto">
          Comprehensive Rule Management as a Service platform for fraud strategy creation, 
          deployment, and continuous optimization. Access sub-modules from the left navigation.
        </p>
      </div>

      {/* Sub-modules Overview */}
      <div className="max-w-4xl mx-auto">
        <h2 className="text-2xl font-bold text-center mb-6">Available Sub-Modules</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card className="text-center border-2 border-blue-200 bg-blue-50">
            <CardContent className="pt-6">
              <Brain className="w-12 h-12 text-blue-600 mx-auto mb-3" />
              <h3 className="font-semibold text-blue-900 mb-2">Strategy Creation</h3>
              <p className="text-sm text-blue-700">Build and design fraud prevention strategies</p>
            </CardContent>
          </Card>
          
          <Card className="text-center border-2 border-green-200 bg-green-50">
            <CardContent className="pt-6">
              <BarChart3 className="w-12 h-12 text-green-600 mx-auto mb-3" />
              <h3 className="font-semibold text-green-900 mb-2">Analytics & Monitoring</h3>
              <p className="text-sm text-green-700">Monitor performance and track metrics</p>
            </CardContent>
          </Card>
          
          <Card className="text-center border-2 border-purple-200 bg-purple-50">
            <CardContent className="pt-6">
              <Eye className="w-12 h-12 text-purple-600 mx-auto mb-3" />
              <h3 className="font-semibold text-purple-900 mb-2">Strategy Viewer</h3>
              <p className="text-sm text-purple-700">View and analyze existing strategies</p>
            </CardContent>
          </Card>
        </div>
        
        <div className="text-center mt-8 p-6 bg-gray-50 rounded-lg">
          <p className="text-gray-600 mb-2">
            Access these modules from the <strong>Beta Features</strong> section in the left navigation
          </p>
          <p className="text-sm text-gray-500">
            Or click directly on the sub-module names in the sidebar
          </p>
        </div>
      </div>

      {/* Quick Stats */}
      <div className="max-w-4xl mx-auto">
        <h2 className="text-2xl font-bold text-center mb-6">Platform Overview</h2>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card>
            <CardContent className="pt-6 text-center">
              <div className="text-3xl font-bold text-blue-600 mb-2">3</div>
              <div className="text-sm text-gray-600">Active Strategies</div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6 text-center">
              <div className="text-3xl font-bold text-green-600 mb-2">94.2%</div>
              <div className="text-sm text-gray-600">Fraud Catch Rate</div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6 text-center">
              <div className="text-3xl font-bold text-purple-600 mb-2">125K</div>
              <div className="text-sm text-gray-600">Monthly Transactions</div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6 text-center">
              <div className="text-3xl font-bold text-orange-600 mb-2">24</div>
              <div className="text-sm text-gray-600">Total Rules</div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Features Overview */}
      <div className="max-w-6xl mx-auto">
        <h2 className="text-2xl font-bold text-center mb-6">Platform Capabilities</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Target className="w-5 h-5 text-blue-600" />
                Multi-Method Strategy Creation
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2 text-sm text-gray-600">
                <li>• Guided onboarding wizard</li>
                <li>• Vendor strategy import</li>
                <li>• Industry-specific templates</li>
                <li>• Manual rule building</li>
                <li>• AI-powered generation</li>
              </ul>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Shield className="w-5 h-5 text-green-600" />
                Comprehensive List Management
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2 text-sm text-gray-600">
                <li>• Positive/negative lists</li>
                <li>• Custom fraud lists</li>
                <li>• Encrypted PCI data</li>
                <li>• Bulk operations & sync</li>
              </ul>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Brain className="w-5 h-5 text-purple-600" />
                AI-Powered Optimization
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2 text-sm text-gray-600">
                <li>• Real-time performance monitoring</li>
                <li>• Automated threat detection</li>
                <li>• Strategy recommendations</li>
                <li>• Continuous improvement</li>
              </ul>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}