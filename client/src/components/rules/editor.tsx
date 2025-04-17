import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { useToast } from '@/hooks/use-toast';
import { apiRequest } from '@/lib/queryClient';
import NaturalLanguageRule from './natural-language-rule';
import VoiceInput from './voice-input';
import { convertDescriptionToRule } from '@/lib/mockNlpRuleConverter';
import { Wand2, CheckCircle, AlertCircle } from 'lucide-react';

interface RuleEditorProps {
  rule?: {
    id: number;
    ruleId: string;
    name: string;
    description: string;
    category: string;
    riskScoreImpact: number;
    status: boolean;
    action: string;
    conditions: any;
  };
  onSave: (updatedRule: any) => void;
  loading?: boolean;
}

export default function RuleEditor({ rule, onSave, loading = false }: RuleEditorProps) {
  const [formState, setFormState] = useState(rule || {
    id: 0,
    ruleId: '#000',
    name: '',
    description: '',
    category: 'device',
    status: true,
    action: 'add_risk_score',
    conditions: { type: 'AND', conditions: [] }
  });
  
  // Make the form state updater available to the VoiceInput component
  React.useEffect(() => {
    // This is a simplified approach for prototype purposes
    // In a real app, we'd use React's context or props properly
    (window as any).updateRuleFormState = (updates: any) => {
      setFormState(prev => ({
        ...prev,
        ...updates
      }));
      
      // If we have conditions, also update the conditions display
      if (updates.conditions) {
        setConditions(getRuleConditionsAsText(updates.conditions));
      }
    };
    
    // Listen for rule update events from voice input
    const handleRuleUpdate = (e: CustomEvent) => {
      const { rule, ruleText } = e.detail;
      if (rule) {
        // Create a properly typed rule object that matches the expected structure
        const typedRule = {
          type: rule.type || 'AND',
          conditions: Array.isArray(rule.conditions) ? rule.conditions : [],
        };
        
        setFormState(prev => ({
          ...prev,
          conditions: typedRule,
          action: rule.action || prev.action
        }));
        
        // Update the conditions display
        setConditions(getRuleConditionsAsText(typedRule));
      }
    };
    
    document.addEventListener('rule:update', handleRuleUpdate as EventListener);
    
    return () => {
      delete (window as any).updateRuleFormState;
      document.removeEventListener('rule:update', handleRuleUpdate as EventListener);
    };
  }, []);
  
  // For auto-suggesting rule name and category
  const [suggestedName, setSuggestedName] = useState('');
  const [suggestedCategory, setSuggestedCategory] = useState('');
  
  const [conditions, setConditions] = useState<string[]>(
    rule?.conditions ? getRuleConditionsAsText(rule.conditions) : []
  );
  
  // For NLP rule conversion
  const [isConverting, setIsConverting] = useState(false);
  const [conversionSuccess, setConversionSuccess] = useState(false);
  const [conversionError, setConversionError] = useState<string | null>(null);
  
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { toast } = useToast();

  // Create text representation of rule conditions
  function getRuleConditionsAsText(conditions: any): string[] {
    if (!conditions || !conditions.conditions) return [];
    
    const result: string[] = [];
    const { type, conditions: subConditions } = conditions;
    
    // First create all individual condition strings
    const conditionStrings = subConditions.map((c: any) => {
      if (c.field && c.operator && c.value !== undefined) {
        return `${c.field} ${c.operator} ${typeof c.value === 'object' ? JSON.stringify(c.value) : c.value}`;
      }
      return '';
    }).filter(Boolean);
    
    // Add them all with the connector types in between
    for (let i = 0; i < conditionStrings.length; i++) {
      result.push(conditionStrings[i]);
      if (i < conditionStrings.length - 1) {
        result.push(type); // Add the connector (AND/OR)
      }
    }
    
    return result;
  }

  const handleInputChange = (field: string, value: any) => {
    setFormState({
      ...formState,
      [field]: value
    });
    
    // Auto-generate rule name and category based on conditions or description
    if (field === 'description' || field === 'conditions') {
      const desc = field === 'description' ? value : formState.description;
      
      // Only suggest if user hasn't already set a name or if name is empty
      if (!formState.name || formState.name === '') {
        // Generate rule name based on description
        const words = desc.toLowerCase().split(/\s+/);
        
        // Look for keywords to determine category and name
        const transactionWords = ['transaction', 'amount', 'payment', 'purchase', 'limit'];
        const locationWords = ['country', 'location', 'region', 'ip', 'address', 'geo'];
        const deviceWords = ['device', 'browser', 'mobile', 'desktop', 'fingerprint'];
        const userWords = ['user', 'account', 'profile', 'customer', 'behavior'];
        const velocityWords = ['frequency', 'rate', 'multiple', 'repeated', 'velocity', 'per'];
        
        // Check for category keywords
        let detectedCategory = '';
        if (words.some((word: string) => transactionWords.includes(word))) {
          detectedCategory = 'transaction';
        } else if (words.some((word: string) => locationWords.includes(word))) {
          detectedCategory = 'location';
        } else if (words.some((word: string) => deviceWords.includes(word))) {
          detectedCategory = 'device';
        } else if (words.some((word: string) => userWords.includes(word))) {
          detectedCategory = 'user_profile';
        } else if (words.some((word: string) => velocityWords.includes(word))) {
          detectedCategory = 'velocity';
        }
        
        if (detectedCategory && detectedCategory !== formState.category) {
          setSuggestedCategory(detectedCategory);
          // Auto-apply the category suggestion after a delay
          setTimeout(() => {
            handleInputChange('category', detectedCategory);
            setSuggestedCategory('');
          }, 500);
        }
        
        // Generate rule name based on description and detected category
        if (desc.length > 5) {
          // Extract key words for rule name
          const relevantWords = words.filter((w: string) => 
            w.length > 3 && 
            !['rule', 'that', 'this', 'when', 'with', 'from', 'have', 'for'].includes(w)
          ).slice(0, 3);
          
          if (relevantWords.length > 0) {
            const suggestedName = relevantWords.join('_');
            setSuggestedName(suggestedName);
            // Auto-apply the name suggestion after a delay
            setTimeout(() => {
              handleInputChange('name', suggestedName);
              setSuggestedName('');
            }, 500);
          }
        }
      }
    }
  };

  const handleSaveRule = async () => {
    if (!formState.name || !formState.category) {
      toast({
        title: "Validation Error",
        description: "Please fill in all required fields.",
        variant: "destructive"
      });
      return;
    }

    setIsSubmitting(true);

    try {
      if (rule?.id) {
        // Update existing rule
        const response = await apiRequest('PATCH', `/api/rules/${rule.id}`, formState);
        const updatedRule = await response.json();
        onSave(updatedRule);
        toast({
          title: "Rule updated",
          description: `Rule ${formState.name} has been updated successfully.`
        });
      } else {
        // Create new rule
        // Note: This would need a POST endpoint we don't have in the demo
        // For now we'll just simulate a success
        setTimeout(() => {
          onSave({ ...formState, id: Math.floor(Math.random() * 1000) });
          toast({
            title: "Rule created",
            description: `Rule ${formState.name} has been created successfully.`
          });
        }, 500);
      }
    } catch (error) {
      toast({
        title: "Error saving rule",
        description: "There was an error saving the rule. Please try again.",
        variant: "destructive"
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  if (loading) {
    return (
      <Card>
        <CardHeader className="border-b border-gray-100 p-4">
          <CardTitle className="text-base font-medium">
            <div className="animate-pulse h-5 bg-gray-200 rounded w-1/3"></div>
          </CardTitle>
        </CardHeader>
        <CardContent className="p-5">
          <div className="animate-pulse">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
              {[1, 2, 3, 4, 5, 6].map((i) => (
                <div key={i}>
                  <div className="h-4 bg-gray-200 rounded w-1/4 mb-2"></div>
                  <div className="h-10 bg-gray-200 rounded w-full"></div>
                </div>
              ))}
            </div>
            
            <div className="mb-6">
              <div className="h-4 bg-gray-200 rounded w-1/4 mb-2"></div>
              <div className="h-20 bg-gray-200 rounded w-full"></div>
            </div>
            
            <div className="mb-6">
              <div className="h-4 bg-gray-200 rounded w-1/4 mb-2"></div>
              <div className="h-32 bg-gray-200 rounded w-full"></div>
            </div>
            
            <div className="flex justify-end space-x-3">
              <div className="h-10 bg-gray-200 rounded w-24"></div>
              <div className="h-10 bg-gray-200 rounded w-32"></div>
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader className="border-b border-gray-100 p-4">
        <CardTitle className="text-base font-medium">
          {rule ? `Edit Rule: ${rule.name}` : 'Create New Rule'}
        </CardTitle>
      </CardHeader>
      <CardContent className="p-5">
        {/* Description and Conditions at the top */}
        <div className="mb-6">
          <div className="flex justify-between items-center">
            <Label htmlFor="description" className="block text-sm font-medium text-gray-700 mb-1">Rule Description</Label>
            <div className="flex space-x-2">
              <VoiceInput 
                onTextUpdate={(text) => handleInputChange('description', text)} 
                currentText={formState.description}
              />
              
              <Button 
                variant="outline" 
                size="sm" 
                className="h-7 px-2 flex items-center"
                onClick={() => {
                  // Reset previous conversion states
                  setConversionSuccess(false);
                  setConversionError(null);
                  
                  if (!formState.description || formState.description.length < 10) {
                    setConversionError("Please provide a more detailed description to create a rule.");
                    return;
                  }
                  
                  setIsConverting(true);
                  
                  // Simulate a short delay for the NLP processing
                  setTimeout(() => {
                    try {
                      const result = convertDescriptionToRule(formState.description);
                      
                      if (result) {
                        // Update form state with the converted rule
                        // Ensure we're using a properly typed rule object
                        const typedResult = {
                          type: result.type,
                          conditions: Array.isArray(result.conditions) ? result.conditions : []
                        };
                        
                        setFormState(prev => ({
                          ...prev,
                          conditions: typedResult,
                          action: result.action || prev.action
                        }));
                        
                        // Update the conditions display
                        setConditions(getRuleConditionsAsText(typedResult));
                        
                        setConversionSuccess(true);
                        
                        toast({
                          title: "Rule created from description",
                          description: "Successfully converted your description into rule conditions."
                        });
                      } else {
                        setConversionError("Could not create a rule from this description. Please provide more specific details.");
                      }
                    } catch (error) {
                      setConversionError("There was an error creating the rule. Please try again with a different description.");
                    } finally {
                      setIsConverting(false);
                    }
                  }, 1000);
                }}
                disabled={isConverting || !formState.description || formState.description.length < 10}
              >
                {isConverting ? (
                  <>
                    <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-primary" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    Converting...
                  </>
                ) : (
                  <>
                    <Wand2 className="h-4 w-4 mr-1" />
                    Convert to Rule
                  </>
                )}
              </Button>
            </div>
          </div>
          <Textarea
            id="description"
            value={formState.description}
            onChange={(e) => {
              handleInputChange('description', e.target.value);
              // Reset conversion states when user edits the description
              setConversionSuccess(false);
              setConversionError(null);
            }}
            rows={2}
            className="w-full"
            placeholder="Describe what this rule detects or prevents..."
          />
          {suggestedName && (
            <div className="mt-1 text-xs text-green-600">
              Suggesting rule name: "{suggestedName}"
            </div>
          )}
          
          {conversionSuccess && (
            <Alert className="mt-2 py-2 bg-green-50 text-green-800 border border-green-200">
              <CheckCircle className="h-4 w-4 text-green-500" />
              <AlertTitle className="text-sm font-medium">Success</AlertTitle>
              <AlertDescription className="text-xs">
                Successfully converted description to rule conditions.
              </AlertDescription>
            </Alert>
          )}
          
          {conversionError && (
            <Alert className="mt-2 py-2 bg-red-50 text-red-800 border border-red-200" variant="destructive">
              <AlertCircle className="h-4 w-4 text-red-500" />
              <AlertTitle className="text-sm font-medium">Error</AlertTitle>
              <AlertDescription className="text-xs">
                {conversionError}
              </AlertDescription>
            </Alert>
          )}
        </div>
        
        <div className="mb-6">
          <Label htmlFor="conditions" className="block text-sm font-medium text-gray-700 mb-1">Rule Conditions</Label>
          
          <Tabs defaultValue="builder" className="w-full">
            <TabsList className="mb-2 w-full">
              <TabsTrigger value="builder" className="flex-1">Condition Builder</TabsTrigger>
              <TabsTrigger value="natural" className="flex-1">Natural Script</TabsTrigger>
              <TabsTrigger value="json" className="flex-1">JSON View</TabsTrigger>
            </TabsList>
            
            <TabsContent value="builder" className="bg-gray-50 p-4 rounded-md border border-gray-200">
              <div className="flex flex-wrap gap-2 mb-3">
                {conditions.map((condition, index) => (
                  <div key={index} className={`
                    flex items-center px-3 py-1 rounded-full text-sm border
                    ${['AND', 'OR'].includes(condition) 
                      ? 'bg-primary-100 text-primary-800 border-primary-200' 
                      : 'bg-white border-gray-200 text-gray-800'}
                  `}>
                    <span>{condition}</span>
                    <button 
                      className="ml-2 text-gray-400 hover:text-gray-600"
                      onClick={() => {
                        const newConditions = [...conditions];
                        newConditions.splice(index, 1);
                        setConditions(newConditions);
                      }}
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
                        <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
                      </svg>
                    </button>
                  </div>
                ))}
              </div>
              <div className="flex justify-between items-center mt-2">
                <Button variant="link" className="h-auto p-0 text-primary-600">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-1" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M10 3a1 1 0 011 1v5h5a1 1 0 110 2h-5v5a1 1 0 11-2 0v-5H4a1 1 0 110-2h5V4a1 1 0 011-1z" clipRule="evenodd" />
                  </svg>
                  Add condition
                </Button>
                <div className="flex space-x-2">
                  <Button variant="ghost" size="sm" className="h-auto text-xs">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-1" viewBox="0 0 20 20" fill="currentColor">
                      <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
                    </svg>
                    Advanced
                  </Button>
                </div>
              </div>
            </TabsContent>
            
            <TabsContent value="natural">
              <NaturalLanguageRule 
                onRuleChange={(parsedRule) => {
                  if (parsedRule && parsedRule.conditions) {
                    // Update the form state with the new conditions
                    handleInputChange('conditions', parsedRule);
                    
                    // If we have an action from the natural language, update that too
                    if (parsedRule.action) {
                      const actionMap: {[key: string]: string} = {
                        'Decline': 'block_transaction',
                        'Flag_For_Review': 'flag_for_review',
                        'Request_Verification': 'request_verification',
                        'Add_Risk_Score': 'add_risk_score'
                      };
                      
                      const actionValue = actionMap[parsedRule.action] || formState.action;
                      handleInputChange('action', actionValue);
                    }
                    
                    // Update the conditions display
                    setConditions(getRuleConditionsAsText({
                      type: parsedRule.type,
                      conditions: parsedRule.conditions
                    }));
                  }
                }}
              />
            </TabsContent>
            
            <TabsContent value="json" className="bg-gray-50 p-4 rounded-md border border-gray-200">
              <div className="font-mono text-xs bg-gray-100 p-3 rounded-lg whitespace-pre-wrap overflow-auto max-h-80">
                {JSON.stringify(formState.conditions, null, 2)}
              </div>
              <p className="text-xs text-gray-500 mt-2">
                Advanced: Edit the JSON directly if you're familiar with the rule format.
              </p>
            </TabsContent>
          </Tabs>
        </div>
        
        {/* Rule metadata */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-6">
          <div>
            <Label htmlFor="ruleName" className="block text-sm font-medium text-gray-700 mb-1">Rule Name</Label>
            <Input
              id="ruleName"
              value={formState.name}
              onChange={(e) => handleInputChange('name', e.target.value)}
              className="w-full"
              placeholder="A descriptive name for this rule"
            />
          </div>
          <div>
            <Label htmlFor="ruleId" className="block text-sm font-medium text-gray-700 mb-1">Rule ID</Label>
            <Input
              id="ruleId"
              value={formState.ruleId}
              disabled
              className="w-full bg-gray-50"
            />
          </div>
          <div>
            <Label htmlFor="category" className="block text-sm font-medium text-gray-700 mb-1">Category</Label>
            <Select
              value={formState.category}
              onValueChange={(value) => handleInputChange('category', value)}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select category" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="device">Device</SelectItem>
                <SelectItem value="location">Location</SelectItem>
                <SelectItem value="transaction">Transaction</SelectItem>
                <SelectItem value="user_profile">User Profile</SelectItem>
                <SelectItem value="velocity">Velocity</SelectItem>
              </SelectContent>
            </Select>
            {suggestedCategory && (
              <div className="mt-1 text-xs text-green-600">
                Suggesting category: "{suggestedCategory}"
              </div>
            )}
          </div>
          <div>
            <Label htmlFor="action" className="block text-sm font-medium text-gray-700 mb-1">Action</Label>
            <Select
              value={formState.action}
              onValueChange={(value) => handleInputChange('action', value)}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select action" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="add_risk_score">Add risk score only</SelectItem>
                <SelectItem value="flag_for_review">Flag for review</SelectItem>
                <SelectItem value="block_transaction">Block transaction</SelectItem>
                <SelectItem value="request_verification">Request additional verification</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div>
            <Label className="block text-sm font-medium text-gray-700 mb-1">Status</Label>
            <div className="flex items-center mt-2">
              <Switch
                checked={formState.status}
                onCheckedChange={(checked) => handleInputChange('status', checked)}
                id="status-switch"
              />
              <Label htmlFor="status-switch" className="ml-2 text-sm font-medium text-green-700">
                {formState.status ? 'Active' : 'Inactive'}
              </Label>
            </div>
          </div>
        </div>
        
        <div className="mt-6">
          <Label htmlFor="testRule" className="block text-sm font-medium text-gray-700 mb-1">Test Rule</Label>
          <div className="bg-gray-50 p-4 rounded-md border border-gray-200 flex items-center">
            <Input
              id="testRule"
              placeholder="Enter IP address to test"
              className="flex-1"
            />
            <Button className="ml-2">
              Test
            </Button>
          </div>
        </div>
        
        <div className="mt-6 flex justify-end space-x-3">
          <Button variant="outline" onClick={() => onSave(undefined)}>
            Cancel
          </Button>
          <Button onClick={handleSaveRule} disabled={isSubmitting}>
            {isSubmitting ? 'Saving...' : (rule ? 'Save Changes' : 'Create Rule')}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
