import React from 'react';
import { 
  Card, 
  CardContent, 
  CardHeader, 
  CardTitle,
  CardFooter
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Filter, SortDesc } from 'lucide-react';

interface RiskRule {
  id: number;
  ruleId: string;
  name: string;
  description: string;
  category: string;
  riskScoreImpact: number;
  status: boolean;
  action: string;
}

interface RuleListProps {
  rules: RiskRule[];
  onSelectRule: (rule: RiskRule) => void;
  onToggleRuleStatus: (ruleId: number, status: boolean) => void;
  loading?: boolean;
}

export default function RuleList({ 
  rules, 
  onSelectRule, 
  onToggleRuleStatus,
  loading = false 
}: RuleListProps) {
  const getCategoryBadgeColor = (category: string) => {
    switch (category) {
      case 'location':
        return 'bg-blue-100 text-blue-800';
      case 'device':
        return 'bg-purple-100 text-purple-800';
      case 'transaction':
        return 'bg-green-100 text-green-800';
      case 'user_profile':
        return 'bg-indigo-100 text-indigo-800';
      case 'velocity':
        return 'bg-yellow-100 text-yellow-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getCategoryLabel = (category: string) => {
    switch (category) {
      case 'user_profile':
        return 'User Profile';
      default:
        return category.charAt(0).toUpperCase() + category.slice(1);
    }
  };

  if (loading) {
    return (
      <Card>
        <CardHeader className="p-4 border-b border-gray-100 flex flex-row items-center justify-between">
          <CardTitle className="text-base font-medium">
            <div className="h-5 bg-gray-200 rounded w-32 animate-pulse"></div>
          </CardTitle>
          <div className="flex space-x-2">
            <div className="h-8 bg-gray-200 rounded w-20 animate-pulse"></div>
            <div className="h-8 bg-gray-200 rounded w-20 animate-pulse"></div>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          <div className="animate-pulse">
            <div className="h-10 bg-gray-100 w-full"></div>
            {[1, 2, 3, 4, 5].map((i) => (
              <div key={i} className="p-6 border-b border-gray-100">
                <div className="flex items-center justify-between mb-2">
                  <div className="h-5 bg-gray-200 rounded w-1/4"></div>
                  <div className="h-6 bg-gray-200 rounded-full w-16"></div>
                </div>
                <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
                <div className="flex items-center justify-between mt-3">
                  <div className="h-5 bg-gray-200 rounded w-20"></div>
                  <div className="flex space-x-3">
                    <div className="h-8 bg-gray-200 rounded w-16"></div>
                    <div className="h-8 bg-gray-200 rounded w-16"></div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
        <CardFooter className="px-6 py-4 border-t border-gray-200 flex items-center justify-between">
          <div className="h-5 bg-gray-200 rounded w-32 animate-pulse"></div>
          <div className="flex space-x-2">
            <div className="h-8 bg-gray-200 rounded w-24 animate-pulse"></div>
            <div className="h-8 bg-gray-200 rounded w-24 animate-pulse"></div>
          </div>
        </CardFooter>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader className="p-4 border-b border-gray-100 flex flex-row items-center justify-between">
        <CardTitle className="text-base font-medium">Active Rules</CardTitle>
        <div className="flex space-x-2">
          <Button variant="ghost" size="sm" className="h-8 px-3 text-xs flex items-center">
            <Filter className="h-3.5 w-3.5 mr-1" /> Filter
          </Button>
          <Button variant="ghost" size="sm" className="h-8 px-3 text-xs flex items-center">
            <SortDesc className="h-3.5 w-3.5 mr-1" /> Sort
          </Button>
        </div>
      </CardHeader>
      <CardContent className="p-0">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  ID
                </th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Name
                </th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Category
                </th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Risk Score
                </th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Status
                </th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {rules.map((rule, index) => (
                <tr 
                  key={rule.id} 
                  className={`hover:bg-gray-50 cursor-pointer ${index % 2 === 1 ? 'bg-gray-50' : ''}`}
                  onClick={() => onSelectRule(rule)}
                >
                  <td className="px-6 py-4 whitespace-nowrap font-mono text-sm">
                    {rule.ruleId}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm font-medium text-gray-900">{rule.name}</div>
                    <div className="text-xs text-gray-500">{rule.description}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${getCategoryBadgeColor(rule.category)}`}>
                      {getCategoryLabel(rule.category)}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    +{rule.riskScoreImpact}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`flex items-center text-xs font-medium ${rule.status ? 'text-green-700' : 'text-gray-500'}`}>
                      <span className={`h-2 w-2 ${rule.status ? 'bg-green-500' : 'bg-gray-400'} rounded-full mr-1.5`}></span>
                      {rule.status ? 'Active' : 'Disabled'}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                    <Button 
                      variant="link" 
                      className="text-primary-600 hover:text-primary-900 mr-3 p-0 h-auto"
                      onClick={(e) => {
                        e.stopPropagation();
                        onSelectRule(rule);
                      }}
                    >
                      Edit
                    </Button>
                    <Button 
                      variant="link" 
                      className="text-gray-600 hover:text-gray-900 p-0 h-auto"
                      onClick={(e) => {
                        e.stopPropagation();
                        onToggleRuleStatus(rule.id, !rule.status);
                      }}
                    >
                      {rule.status ? 'Disable' : 'Enable'}
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </CardContent>
      <CardFooter className="px-6 py-4 border-t border-gray-200 flex items-center justify-between">
        <div className="text-sm text-gray-500">
          Showing {rules.length} of {rules.length} rules
        </div>
        <div className="flex space-x-2">
          <Button variant="outline" size="sm" disabled>
            Previous
          </Button>
          <Button variant="outline" size="sm">
            Next
          </Button>
        </div>
      </CardFooter>
    </Card>
  );
}
