import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { ArrowLeft, Upload, Download, Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import RuleList from '@/components/rules/rule-list';
import RuleEditor from '@/components/rules/editor';
import { apiRequest, queryClient } from '@/lib/queryClient';
import { useToast } from '@/hooks/use-toast';
import { RiskRule } from '@shared/schema';

export default function RulesEngine() {
  const [selectedRule, setSelectedRule] = useState<any>(null);
  const [isCreatingRule, setIsCreatingRule] = useState(false);
  const { toast } = useToast();

  // Fetch all rules
  const { data: rules = [], isLoading, isError, refetch } = useQuery<any[]>({
    queryKey: ['/api/rules'],
    refetchOnWindowFocus: false
  });

  // Handle rule selection
  const handleSelectRule = (rule: any) => {
    setSelectedRule(rule);
    setIsCreatingRule(false);
  };

  // Handle toggling rule status
  const handleToggleRuleStatus = async (ruleId: number, newStatus: boolean) => {
    try {
      await apiRequest('PATCH', `/api/rules/${ruleId}`, { status: newStatus });
      
      toast({
        title: `Rule ${newStatus ? 'enabled' : 'disabled'}`,
        description: `The rule has been ${newStatus ? 'enabled' : 'disabled'} successfully.`
      });
      
      // Refresh rules list
      queryClient.invalidateQueries({ queryKey: ['/api/rules'] });
    } catch (error) {
      toast({
        title: "Error updating rule",
        description: "There was an error updating the rule status.",
        variant: "destructive"
      });
    }
  };

  // Handle creating a new rule
  const handleCreateRule = () => {
    setSelectedRule(null);
    setIsCreatingRule(true);
  };

  // Handle saving a rule
  const handleSaveRule = (updatedRule: any) => {
    if (!updatedRule) {
      // Cancel was clicked
      setSelectedRule(null);
      setIsCreatingRule(false);
      return;
    }
    
    // Success message already shown in the editor component
    
    // Refresh rules list
    queryClient.invalidateQueries({ queryKey: ['/api/rules'] });
    setSelectedRule(null);
    setIsCreatingRule(false);
  };

  if (isError) {
    return (
      <div className="flex flex-col items-center justify-center h-full">
        <div className="text-red-500 text-lg font-semibold mb-2">
          Error loading rules
        </div>
        <Button onClick={() => refetch()}>Try Again</Button>
      </div>
    );
  }

  return (
    <div>
      {/* Header */}
      <div className="mb-4 md:mb-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <div className="flex items-center">
          <Button variant="ghost" size="icon" asChild className="mr-2 md:mr-3 p-0 h-auto">
            <a href="/">
              <ArrowLeft className="h-5 w-5 text-gray-500" />
            </a>
          </Button>
          <h1 className="text-xl md:text-2xl font-semibold text-gray-900">Rules Engine</h1>
        </div>
        <div className="flex flex-wrap w-full sm:w-auto gap-2 sm:gap-0 sm:space-x-3">
          <Button variant="outline" className="flex items-center text-sm h-9 px-3 sm:px-4 flex-1 sm:flex-none">
            <Upload className="h-4 w-4 mr-1" />
            <span className="sm:inline">Import</span>
          </Button>
          <Button variant="outline" className="flex items-center text-sm h-9 px-3 sm:px-4 flex-1 sm:flex-none">
            <Download className="h-4 w-4 mr-1" />
            <span className="sm:inline">Export</span>
          </Button>
          <Button 
            onClick={handleCreateRule} 
            className="flex items-center text-sm h-9 px-3 sm:px-4 flex-1 sm:flex-none"
          >
            <Plus className="h-4 w-4 mr-1" />
            <span className="sm:inline">New Rule</span>
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-4 md:gap-6">
        {/* Rules Categories - Only visible on large screens or when no rule is selected */}
        <div className={`bg-white rounded-lg shadow-sm border border-gray-200 ${(selectedRule || isCreatingRule) ? 'hidden lg:block' : 'block'}`}>
          <div className="p-4 border-b border-gray-100">
            <h3 className="font-medium">Rule Categories</h3>
          </div>
          <div className="p-3">
            <div className="relative">
              <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-gray-500">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
              </span>
              <input 
                type="text" 
                className="w-full py-2 pl-10 pr-4 text-sm text-gray-900 bg-gray-100 border-none rounded-md focus:ring-2 focus:ring-primary-500" 
                placeholder="Search rules..." 
              />
            </div>
            <div className="mt-3 space-y-1">
              <button className="w-full text-left px-3 py-2 text-sm rounded-md bg-primary-50 text-primary-700 font-medium">
                All Rules <span className="float-right text-xs bg-gray-200 rounded-full px-2 py-0.5">{Array.isArray(rules) ? rules.length : 0}</span>
              </button>
              <button className="w-full text-left px-3 py-2 text-sm rounded-md hover:bg-gray-50 text-gray-700">
                Transaction Rules <span className="float-right text-xs bg-gray-200 rounded-full px-2 py-0.5">
                  {Array.isArray(rules) ? rules.filter((r: any) => r.category === 'transaction').length : 0}
                </span>
              </button>
              <button className="w-full text-left px-3 py-2 text-sm rounded-md hover:bg-gray-50 text-gray-700">
                Location Rules <span className="float-right text-xs bg-gray-200 rounded-full px-2 py-0.5">
                  {Array.isArray(rules) ? rules.filter((r: any) => r.category === 'location').length : 0}
                </span>
              </button>
              <button className="w-full text-left px-3 py-2 text-sm rounded-md hover:bg-gray-50 text-gray-700">
                User Profile Rules <span className="float-right text-xs bg-gray-200 rounded-full px-2 py-0.5">
                  {Array.isArray(rules) ? rules.filter((r: any) => r.category === 'user_profile').length : 0}
                </span>
              </button>
              <button className="w-full text-left px-3 py-2 text-sm rounded-md hover:bg-gray-50 text-gray-700">
                Device Rules <span className="float-right text-xs bg-gray-200 rounded-full px-2 py-0.5">
                  {Array.isArray(rules) ? rules.filter((r: any) => r.category === 'device').length : 0}
                </span>
              </button>
              <button className="w-full text-left px-3 py-2 text-sm rounded-md hover:bg-gray-50 text-gray-700">
                Velocity Rules <span className="float-right text-xs bg-gray-200 rounded-full px-2 py-0.5">
                  {Array.isArray(rules) ? rules.filter((r: any) => r.category === 'velocity').length : 0}
                </span>
              </button>
            </div>
            
            <div className="mt-6">
              <h4 className="text-xs text-gray-500 font-medium px-3 mb-2">RULE SETS</h4>
              <div className="space-y-1">
                <button className="w-full text-left px-3 py-2 text-sm rounded-md hover:bg-gray-50 text-gray-700">
                  Default Configuration
                </button>
                <button className="w-full text-left px-3 py-2 text-sm rounded-md hover:bg-gray-50 text-gray-700">
                  High Security
                </button>
                <button className="w-full text-left px-3 py-2 text-sm rounded-md hover:bg-gray-50 text-gray-700">
                  Low Friction
                </button>
                <button className="w-full text-left px-3 py-2 text-sm rounded-md hover:bg-gray-50 text-gray-700">
                  New User Protection
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Rules List and Editor */}
        <div className={`${(selectedRule || isCreatingRule) ? 'lg:col-span-3' : 'lg:col-span-3'} space-y-4 md:space-y-6`}>
          {/* Back button for mobile view when editing/creating a rule */}
          {(selectedRule || isCreatingRule) && (
            <div className="lg:hidden">
              <Button 
                variant="outline" 
                className="mb-4" 
                onClick={() => {
                  setSelectedRule(null);
                  setIsCreatingRule(false);
                }}
              >
                ← Back to Rules
              </Button>
            </div>
          )}
          
          {selectedRule || isCreatingRule ? (
            <RuleEditor 
              rule={selectedRule} 
              onSave={handleSaveRule}
              loading={false}
            />
          ) : (
            <RuleList 
              rules={rules} 
              onSelectRule={handleSelectRule}
              onToggleRuleStatus={handleToggleRuleStatus}
              loading={isLoading} 
            />
          )}
        </div>
      </div>
    </div>
  );
}
