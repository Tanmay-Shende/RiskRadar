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
          deployment, and continuous optimization
        </p>
      </div>

      {/* Navigation Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 max-w-6xl mx-auto">
        <Link href="/decision-strategies">
          <Card className="cursor-pointer hover:shadow-xl transition-all duration-300 hover:scale-105 border-2 hover:border-blue-500">
            <CardHeader className="text-center pb-4">
              <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-purple-500 rounded-2xl flex items-center justify-center mx-auto mb-4">
                <Brain className="w-8 h-8 text-white" />
              </div>
              <CardTitle className="text-2xl">Strategy Creation</CardTitle>
              <CardDescription className="text-base">
                Build fraud prevention strategies with templates, AI assistance, and custom rules
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-3 text-sm">
                <div className="bg-blue-50 rounded-lg p-3 text-center">
                  <Target className="w-5 h-5 text-blue-600 mx-auto mb-1" />
                  <div className="font-medium text-blue-900">Guided Wizard</div>
                </div>
                <div className="bg-purple-50 rounded-lg p-3 text-center">
                  <FileText className="w-5 h-5 text-purple-600 mx-auto mb-1" />
                  <div className="font-medium text-purple-900">Templates</div>
                </div>
                <div className="bg-green-50 rounded-lg p-3 text-center">
                  <Code className="w-5 h-5 text-green-600 mx-auto mb-1" />
                  <div className="font-medium text-green-900">Manual Builder</div>
                </div>
                <div className="bg-orange-50 rounded-lg p-3 text-center">
                  <Brain className="w-5 h-5 text-orange-600 mx-auto mb-1" />
                  <div className="font-medium text-orange-900">AI Assistant</div>
                </div>
              </div>
              <div className="text-center pt-2">
                <Button className="w-full">
                  <Plus className="w-4 h-4 mr-2" />
                  Create New Strategy
                </Button>
              </div>
            </CardContent>
          </Card>
        </Link>

        <Link href="/decision-analytics">
          <Card className="cursor-pointer hover:shadow-xl transition-all duration-300 hover:scale-105 border-2 hover:border-green-500">
            <CardHeader className="text-center pb-4">
              <div className="w-16 h-16 bg-gradient-to-br from-green-500 to-blue-500 rounded-2xl flex items-center justify-center mx-auto mb-4">
                <BarChart3 className="w-8 h-8 text-white" />
              </div>
              <CardTitle className="text-2xl">Analytics & Monitoring</CardTitle>
              <CardDescription className="text-base">
                Real-time performance tracking, alerts, and AI-powered optimization recommendations
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-3 text-sm">
                <div className="bg-green-50 rounded-lg p-3 text-center">
                  <TrendingUp className="w-5 h-5 text-green-600 mx-auto mb-1" />
                  <div className="font-medium text-green-900">Performance</div>
                </div>
                <div className="bg-red-50 rounded-lg p-3 text-center">
                  <AlertTriangle className="w-5 h-5 text-red-600 mx-auto mb-1" />
                  <div className="font-medium text-red-900">Real-time Alerts</div>
                </div>
                <div className="bg-purple-50 rounded-lg p-3 text-center">
                  <Brain className="w-5 h-5 text-purple-600 mx-auto mb-1" />
                  <div className="font-medium text-purple-900">AI Insights</div>
                </div>
                <div className="bg-blue-50 rounded-lg p-3 text-center">
                  <Activity className="w-5 h-5 text-blue-600 mx-auto mb-1" />
                  <div className="font-medium text-blue-900">Live Monitoring</div>
                </div>
              </div>
              <div className="text-center pt-2">
                <Button className="w-full" variant="outline">
                  <BarChart3 className="w-4 h-4 mr-2" />
                  View Dashboard
                </Button>
              </div>
            </CardContent>
          </Card>
        </Link>

        <Link href="/strategy-viewer">
          <Card className="cursor-pointer hover:shadow-xl transition-all duration-300 hover:scale-105 border-2 hover:border-purple-500">
            <CardHeader className="text-center pb-4">
              <div className="w-16 h-16 bg-gradient-to-br from-purple-500 to-indigo-500 rounded-2xl flex items-center justify-center mx-auto mb-4">
                <Eye className="w-8 h-8 text-white" />
              </div>
              <CardTitle className="text-2xl">Strategy Viewer</CardTitle>
              <CardDescription className="text-base">
                View, filter, and analyze your existing fraud detection strategies and rules
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-3 text-sm">
                <div className="bg-purple-50 rounded-lg p-3 text-center">
                  <Eye className="w-5 h-5 text-purple-600 mx-auto mb-1" />
                  <div className="font-medium text-purple-900">Rule Viewer</div>
                </div>
                <div className="bg-indigo-50 rounded-lg p-3 text-center">
                  <Filter className="w-5 h-5 text-indigo-600 mx-auto mb-1" />
                  <div className="font-medium text-indigo-900">Advanced Filters</div>
                </div>
                <div className="bg-pink-50 rounded-lg p-3 text-center">
                  <BarChart3 className="w-5 h-5 text-pink-600 mx-auto mb-1" />
                  <div className="font-medium text-pink-900">Visualizations</div>
                </div>
                <div className="bg-cyan-50 rounded-lg p-3 text-center">
                  <Search className="w-5 h-5 text-cyan-600 mx-auto mb-1" />
                  <div className="font-medium text-cyan-900">Smart Search</div>
                </div>
              </div>
              <div className="text-center pt-2">
                <Button className="w-full" variant="outline">
                  <Eye className="w-4 h-4 mr-2" />
                  View Strategies
                </Button>
              </div>
            </CardContent>
          </Card>
        </Link>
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