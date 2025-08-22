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
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';
import { apiRequest } from '@/lib/queryClient';
import NaturalLanguageRule from './natural-language-rule';
import VoiceInput from './voice-input';
import { convertDescriptionToRule } from '@/lib/mockNlpRuleConverter';
import { Wand2, CheckCircle, AlertCircle } from 'lucide-react';
import VisualRuleBuilder from './visual-rule-builder';
import RuleGraphVisualizer from './rule-graph-visualizer';
import {
  DndContext,
  DragEndEvent,
  DragOverlay,
  DragStartEvent,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragOverEvent,
  useDroppable,
} from '@dnd-kit/core';
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import {
  CSS,
} from '@dnd-kit/utilities';
import {
  useSortable,
} from '@dnd-kit/sortable';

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
  // Early return with loading state if component is not ready
  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full"></div>
      </div>
    );
  }
  const [formState, setFormState] = useState(() => ({
    id: rule?.id || 0,
    ruleId: rule?.ruleId || '#000',
    name: rule?.name || '',
    description: rule?.description || '',
    category: rule?.category || 'device',
    riskScoreImpact: rule?.riskScoreImpact || 10,
    status: rule?.status !== undefined ? rule.status : true,
    action: rule?.action || 'add_risk_score',
    conditions: rule?.conditions || { type: 'AND', conditions: [] }
  }));
  
  // Drag and drop state for visual rule builder
  const [droppedComponents, setDroppedComponents] = useState<Array<{
    id: string;
    type: string;
    label: string;
    icon: string;
    category?: string;
    config?: any;
  }>>([]);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [selectedComponent, setSelectedComponent] = useState<string | null>(null);
  
  // DnD sensors
  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );
  
  // Rule component definitions
  const ruleComponents = {
    conditions: [
      { id: 'transaction-amount', icon: "💰", label: "Transaction Amount", type: "condition", category: "financial" },
      { id: 'location-check', icon: "🌍", label: "Location Check", type: "condition", category: "geographic" },
      { id: 'card-brand', icon: "💳", label: "Card Brand", type: "condition", category: "payment" },
      { id: 'time-window', icon: "🕒", label: "Time Window", type: "condition", category: "temporal" },
      { id: 'user-profile', icon: "👤", label: "User Profile", type: "condition", category: "identity" },
      { id: 'device-check', icon: "📱", label: "Device Check", type: "condition", category: "device" }
    ],
    operators: [
      { id: 'and-operator', icon: "∧", label: "AND Operator", type: "operator" },
      { id: 'or-operator', icon: "∨", label: "OR Operator", type: "operator" },
      { id: 'not-operator', icon: "¬", label: "NOT Operator", type: "operator" }
    ],
    actions: [
      { id: 'block-transaction', icon: "🚫", label: "Block Transaction", type: "action" },
      { id: 'flag-review', icon: "🔍", label: "Flag for Review", type: "action" },
      { id: 'add-risk-score', icon: "📊", label: "Add Risk Score", type: "action" },
      { id: 'send-alert', icon: "🚨", label: "Send Alert", type: "action" }
    ]
  };
  
  // Handle drag start
  const handleDragStart = (event: DragStartEvent) => {
    setActiveId(event.active.id as string);
  };
  
  // Handle drag end
  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    
    if (over && over.id === 'rule-canvas') {
      // Find the component being dragged
      const allComponents = [...ruleComponents.conditions, ...ruleComponents.operators, ...ruleComponents.actions];
      const draggedComponent = allComponents.find(comp => comp.id === active.id);
      
      if (draggedComponent) {
        // Add component to canvas
        const newComponent = {
          ...draggedComponent,
          id: `${draggedComponent.id}-${Date.now()}`, // Make unique
        };
        
        setDroppedComponents(prev => [...prev, newComponent]);
      }
    } else if (over && active.id !== over.id) {
      // Reorder components in canvas
      setDroppedComponents((items) => {
        const oldIndex = items.findIndex(item => item.id === active.id);
        const newIndex = items.findIndex(item => item.id === over.id);
        
        return arrayMove(items, oldIndex, newIndex);
      });
    }
    
    setActiveId(null);
  };
  
  // Clear canvas
  const clearCanvas = () => {
    setDroppedComponents([]);
    setSelectedComponent(null);
  };
  
  // Remove component
  const removeComponent = (id: string) => {
    setDroppedComponents(prev => prev.filter(comp => comp.id !== id));
    if (selectedComponent === id) {
      setSelectedComponent(null);
    }
  };

  // Droppable canvas component
  const DroppableCanvas = ({ children }: { children: React.ReactNode }) => {
    const { isOver, setNodeRef } = useDroppable({
      id: 'rule-canvas',
    });

    return (
      <div
        ref={setNodeRef}
        className={`col-span-6 bg-white rounded-lg border-2 border-dashed p-6 relative min-h-[400px] ${
          isOver ? 'border-primary-400 bg-primary-50' : 'border-gray-300'
        }`}
      >
        {children}
      </div>
    );
  };

  // Draggable component for palette
  const DraggableComponent = ({ component }: { component: any }) => {
    if (!component || !component.id) {
      return null;
    }
    
    const {
      attributes,
      listeners,
      setNodeRef,
      transform,
      isDragging,
    } = useSortable({ id: component.id });

    const style = {
      transform: CSS.Transform.toString(transform),
      opacity: isDragging ? 0.5 : 1,
    };

    const getColorClasses = (type: string) => {
      switch (type) {
        case 'condition':
          return 'bg-gray-50 border-gray-200 hover:bg-gray-100';
        case 'operator':
          return 'bg-purple-50 border-purple-200 hover:bg-purple-100';
        case 'action':
          return 'bg-red-50 border-red-200 hover:bg-red-100';
        default:
          return 'bg-gray-50 border-gray-200 hover:bg-gray-100';
      }
    };

    return (
      <div
        ref={setNodeRef}
        style={style}
        {...attributes}
        {...listeners}
        className={`flex items-center p-2 rounded border cursor-grab transition-colors ${getColorClasses(component.type)}`}
      >
        <span className="text-sm mr-2">{component.icon}</span>
        <span className="text-xs font-medium text-gray-700">{component.label}</span>
      </div>
    );
  };

  // Dropped component in canvas
  const DroppedComponent = ({ component, index }: { component: any; index: number }) => {
    if (!component || !component.id) {
      return null;
    }
    
    const {
      attributes,
      listeners,
      setNodeRef,
      transform,
      transition,
      isDragging,
    } = useSortable({ id: component.id });

    const style = {
      transform: CSS.Transform.toString(transform),
      transition,
      opacity: isDragging ? 0.5 : 1,
    };

    const getColorClasses = (type: string) => {
      switch (type) {
        case 'condition':
          return selectedComponent === component.id 
            ? 'bg-green-100 border-green-400 text-green-800' 
            : 'bg-green-50 border-green-200 text-green-700 hover:bg-green-100';
        case 'operator':
          return selectedComponent === component.id 
            ? 'bg-purple-100 border-purple-400 text-purple-800' 
            : 'bg-purple-50 border-purple-200 text-purple-700 hover:bg-purple-100';
        case 'action':
          return selectedComponent === component.id 
            ? 'bg-red-100 border-red-400 text-red-800' 
            : 'bg-red-50 border-red-200 text-red-700 hover:bg-red-100';
        default:
          return 'bg-gray-50 border-gray-200 text-gray-700 hover:bg-gray-100';
      }
    };

    return (
      <div
        ref={setNodeRef}
        style={style}
        {...attributes}
        className={`flex items-center justify-between p-3 rounded-lg border-2 cursor-pointer transition-all ${getColorClasses(component.type)}`}
        onClick={() => setSelectedComponent(component.id)}
      >
        <div className="flex items-center gap-2" {...listeners}>
          <span className="text-base">{component.icon}</span>
          <span className="text-sm font-medium">{component.label}</span>
          {component.type === 'operator' && (
            <span className="text-xs bg-white/50 px-1 py-0.5 rounded">Logic</span>
          )}
        </div>
        <div className="flex items-center gap-1">
          <span className="text-xs text-gray-500">#{index + 1}</span>
          <button
            onClick={(e) => {
              e.stopPropagation();
              removeComponent(component.id);
            }}
            className="p-1 hover:bg-white/50 rounded transition-colors"
          >
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-3 h-3">
              <path d="M18 6 6 18"/>
              <path d="m6 6 12 12"/>
            </svg>
          </button>
        </div>
      </div>
    );
  };
  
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
          
          <Tabs defaultValue="graph-view" className="w-full">
            <TabsList className="mb-2 w-full">
              <TabsTrigger value="graph-view" className="flex-1">Graph View</TabsTrigger>
              <TabsTrigger value="visual-builder" className="flex-1">Rule Builder</TabsTrigger>
              <TabsTrigger value="builder" className="flex-1">Condition Builder</TabsTrigger>
              <TabsTrigger value="natural" className="flex-1">Natural Script</TabsTrigger>
              <TabsTrigger value="amdl" className="flex-1">AMDL</TabsTrigger>
              <TabsTrigger value="xml" className="flex-1">XML Rules</TabsTrigger>
              <TabsTrigger value="json" className="flex-1">JSON View</TabsTrigger>
              <TabsTrigger value="python" className="flex-1">Python Rules</TabsTrigger>
            </TabsList>
            
            <TabsContent value="graph-view" className="bg-gradient-to-br from-purple-50 to-pink-50 p-6 rounded-md border border-purple-200">
              <RuleGraphVisualizer rule={rule} />
            </TabsContent>
            
            <TabsContent value="visual-builder" className="bg-gradient-to-br from-blue-50 to-indigo-50 p-6 rounded-md border border-blue-200">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5 text-blue-600">
                      <path d="M12 2H2v10h10V2Z"/>
                      <path d="M22 12h-10v10h10V12Z"/>
                      <path d="M12 12H2v10h10V12Z"/>
                      <path d="M22 2h-10v10h10V2Z"/>
                    </svg>
                    Visual Rule Builder
                  </h3>
                  <p className="text-sm text-gray-600">Drag and drop components to build fraud detection rules without coding</p>
                </div>
                <div className="flex items-center gap-2">
                  <Badge variant="outline" className="bg-white border-blue-300 text-blue-700">
                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-3 h-3 mr-1">
                      <path d="M9.663 17h4.673M12 3v1m6.364 1.636-.707.707M21 12h-1M4 12H3m3.343-5.657-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z"/>
                    </svg>
                    AI Assisted
                  </Badge>
                </div>
              </div>

              <DndContext
                sensors={sensors}
                collisionDetection={closestCenter}
                onDragStart={handleDragStart}
                onDragEnd={handleDragEnd}
              >
                <div className="grid grid-cols-12 gap-6 min-h-[500px]">
                {/* Rule Components Palette */}
                <div className="col-span-3 bg-white rounded-lg border border-gray-200 p-4">
                  <h4 className="font-medium text-gray-900 mb-3 flex items-center gap-2">
                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4">
                      <path d="M12 2H2v10h10V2Z"/>
                      <path d="M22 12h-10v10h10V12Z"/>
                    </svg>
                    Rule Components
                  </h4>
                  
                  <SortableContext items={[...ruleComponents.conditions.map(c => c.id), ...ruleComponents.operators.map(c => c.id), ...ruleComponents.actions.map(c => c.id)]} strategy={verticalListSortingStrategy}>
                    <div className="space-y-3">
                      {/* Conditions Section */}
                      <div>
                        <div className="text-xs font-medium text-gray-500 uppercase tracking-wide mb-2">Conditions</div>
                        <div className="space-y-2">
                          {ruleComponents.conditions.map((component) => (
                            <DraggableComponent key={component.id} component={component} />
                          ))}
                        </div>
                      </div>

                      {/* Logic Operators */}
                      <div>
                        <div className="text-xs font-medium text-gray-500 uppercase tracking-wide mb-2">Logic</div>
                        <div className="space-y-2">
                          {ruleComponents.operators.map((component) => (
                            <DraggableComponent key={component.id} component={component} />
                          ))}
                        </div>
                      </div>

                      {/* Actions */}
                      <div>
                        <div className="text-xs font-medium text-gray-500 uppercase tracking-wide mb-2">Actions</div>
                        <div className="space-y-2">
                          {ruleComponents.actions.map((component) => (
                            <DraggableComponent key={component.id} component={component} />
                          ))}
                        </div>
                      </div>
                    </div>
                  </SortableContext>
                </div>

                {/* Visual Rule Canvas */}
                <DroppableCanvas>
                  <div className="absolute top-4 left-4 flex items-center gap-2">
                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4 text-gray-400">
                      <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/>
                      <polyline points="3.27 6.96 12 12.01 20.73 6.96"/>
                      <line x1="12" y1="22.08" x2="12" y2="12"/>
                    </svg>
                    <span className="text-sm font-medium text-gray-500">Rule Canvas</span>
                  </div>

                  <div className="mt-12 space-y-4">
                    {droppedComponents.length === 0 ? (
                      <div className="flex items-center justify-center min-h-[300px]">
                        <div className="text-center">
                          <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-3">
                            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-8 h-8 text-gray-400">
                              <path d="M12 2H2v10h10V2Z"/>
                              <path d="M22 12h-10v10h10V12Z"/>
                              <path d="M12 12H2v10h10V12Z"/>
                              <path d="M22 2h-10v10h10V2Z"/>
                            </svg>
                          </div>
                          <p className="text-gray-500 text-sm">Drag components here to build your rule</p>
                          <p className="text-gray-400 text-xs mt-1">Start with a condition from the left panel</p>
                        </div>
                      </div>
                    ) : (
                      <SortableContext items={droppedComponents.map(c => c.id)} strategy={verticalListSortingStrategy}>
                        <div className="space-y-3">
                          {droppedComponents.map((component, index) => (
                            <DroppedComponent key={component.id} component={component} index={index} />
                          ))}
                        </div>
                      </SortableContext>
                    )}
                  </div>

                  <div className="absolute bottom-4 right-4 flex gap-2">
                    <Button variant="outline" size="sm" onClick={clearCanvas}>
                      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4 mr-1">
                        <path d="M3 6h18"/>
                        <path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/>
                        <path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/>
                      </svg>
                      Clear
                    </Button>
                    <Button variant="outline" size="sm">
                      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4 mr-1">
                        <path d="M3 17v3a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-3"/>
                        <path d="M8 12l4 4 4-4"/>
                        <path d="M12 2v14"/>
                      </svg>
                      Save Template
                    </Button>
                  </div>
                </DroppableCanvas>

                {/* Rule Properties Panel */}
                <div className="col-span-3 bg-white rounded-lg border border-gray-200 p-4">
                  <h4 className="font-medium text-gray-900 mb-3 flex items-center gap-2">
                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4">
                      <path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z"/>
                      <circle cx="12" cy="12" r="3"/>
                    </svg>
                    Properties
                  </h4>

                  <div className="space-y-4 text-sm">
                    <div>
                      <label className="block text-xs font-medium text-gray-700 mb-1">Selected Component</label>
                      <div className="p-2 bg-gray-50 rounded border text-gray-500 text-xs">
                        {selectedComponent ? 
                          droppedComponents.find(c => c.id === selectedComponent)?.label || 'Unknown component'
                          : 'No component selected'
                        }
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-gray-700 mb-1">Rule Logic</label>
                      <div className="space-y-1">
                        <div className="flex items-center justify-between text-xs">
                          <span>Conditions:</span>
                          <span className="text-gray-500">{droppedComponents.filter(c => c.type === 'condition').length}</span>
                        </div>
                        <div className="flex items-center justify-between text-xs">
                          <span>Actions:</span>
                          <span className="text-gray-500">{droppedComponents.filter(c => c.type === 'action').length}</span>
                        </div>
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-gray-700 mb-1">AI Suggestions</label>
                      <div className="p-3 bg-blue-50 rounded border border-blue-200">
                        <div className="flex items-start gap-2">
                          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4 text-blue-600 mt-0.5 flex-shrink-0">
                            <path d="M9.663 17h4.673M12 3v1m6.364 1.636-.707.707M21 12h-1M4 12H3m3.343-5.657-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z"/>
                          </svg>
                          <div>
                            <p className="text-xs text-blue-800 font-medium">Start with Transaction Amount</p>
                            <p className="text-xs text-blue-600 mt-1">Most fraud rules begin with financial thresholds. Drag the Transaction Amount component to get started.</p>
                          </div>
                        </div>
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-gray-700 mb-2">Quick Templates</label>
                      <div className="space-y-1">
                        {[
                          "High Value Transaction",
                          "Velocity Check",
                          "Geographic Risk",
                          "Device Anomaly"
                        ].map((template, index) => (
                          <button
                            key={index}
                            className="w-full text-left px-2 py-1 text-xs bg-gray-50 hover:bg-gray-100 rounded border border-gray-200 transition-colors"
                          >
                            {template}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Action Bar */}
              <div className="flex items-center justify-between mt-6 p-4 bg-white rounded-lg border border-gray-200">
                <div className="flex items-center gap-4 text-sm">
                  <div className="flex items-center gap-2">
                    <div className={`w-3 h-3 rounded-full ${droppedComponents.length > 0 ? 'bg-green-500' : 'bg-yellow-500'}`}></div>
                    <span className="text-gray-600">{droppedComponents.length > 0 ? 'Rule Valid' : 'Add Components'}</span>
                  </div>
                  <div className="text-gray-400">|</div>
                  <span className="text-gray-600">{droppedComponents.length} components added</span>
                </div>

                <div className="flex items-center gap-3">
                  <Button variant="outline" size="sm">
                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4 mr-1">
                      <polyline points="1 4 1 10 7 10"/>
                      <path d="M3.51 15a9 9 0 1 0 2.13-9.36L1 10"/>
                    </svg>
                    Undo
                  </Button>
                  <Button variant="outline" size="sm">
                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4 mr-1">
                      <path d="M5 3a2 2 0 0 0-2 2"/>
                      <path d="M19 3a2 2 0 0 1 2 2"/>
                      <path d="M21 19a2 2 0 0 1-2 2"/>
                      <path d="M5 21a2 2 0 0 1-2-2"/>
                      <path d="M9 3h1"/>
                      <path d="M9 21h1"/>
                      <path d="M14 3h1"/>
                      <path d="M14 21h1"/>
                      <path d="M3 9v1"/>
                      <path d="M21 9v1"/>
                      <path d="M3 14v1"/>
                      <path d="M21 14v1"/>
                    </svg>
                    Test Rule
                  </Button>
                  <Button size="sm">
                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4 mr-1">
                      <path d="M9.663 17h4.673M12 3v1m6.364 1.636-.707.707M21 12h-1M4 12H3m3.343-5.657-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z"/>
                    </svg>
                    Generate Code
                  </Button>
                </div>
              </div>
                
                <DragOverlay>
                  {activeId ? (
                    <div className="flex items-center p-2 bg-white rounded border border-gray-300 shadow-lg cursor-grabbing">
                      <span className="text-sm mr-2">
                        {[...ruleComponents.conditions, ...ruleComponents.operators, ...ruleComponents.actions]
                          .find(c => c.id === activeId)?.icon}
                      </span>
                      <span className="text-xs font-medium text-gray-700">
                        {[...ruleComponents.conditions, ...ruleComponents.operators, ...ruleComponents.actions]
                          .find(c => c.id === activeId)?.label}
                      </span>
                    </div>
                  ) : null}
                </DragOverlay>
              </DndContext>
            </TabsContent>
            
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
            
            <TabsContent value="amdl" className="bg-gray-50 rounded-md border border-gray-200">
              <div className="p-3 bg-green-50 border-b border-green-200 flex items-center gap-2 text-sm text-green-800">
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5">
                  <path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z" />
                  <polyline points="14 2 14 8 20 8" />
                  <path d="M12 18v-6" />
                  <path d="M8 15h8" />
                </svg>
                <span>
                  <span className="font-semibold">AMDL Rule Definition</span> - Featurespace Adaptive Modeling Definition Language
                </span>
              </div>
              
              <div className="p-4">
                <div className="mb-3 flex items-center gap-2">
                  <div className="px-2 py-1 rounded-full bg-green-100 text-green-800 text-xs font-medium">Enterprise</div>
                  <span className="text-xs text-gray-500">Write machine-readable fraud detection rules with AMDL</span>
                </div>
                
                <div className="font-mono text-xs bg-[#1e1e1e] p-3 rounded-lg text-white overflow-auto h-72 mb-3 relative">
                  <div className="absolute top-2 right-2 flex space-x-1">
                    <button className="text-gray-400 hover:text-white px-1.5 py-0.5 rounded bg-gray-800 text-[10px] font-medium">
                      Validate
                    </button>
                    <button className="text-gray-400 hover:text-white px-1.5 py-0.5 rounded bg-gray-800 text-[10px] font-medium">
                      Export
                    </button>
                  </div>
                  <div className="absolute top-0 left-0 w-8 h-full bg-gray-900 flex flex-col items-center pt-3 text-gray-500 text-[10px]">
                    {Array.from({ length: 40 }).map((_, i) => (
                      <div key={i} className="h-[18px]">{i + 1}</div>
                    ))}
                  </div>
                  <textarea
                    className="w-full h-full bg-transparent outline-none pl-8 resize-none text-white font-mono text-xs whitespace-pre overflow-auto"
                    defaultValue={`# AMDL Rule: High Risk Transaction Detection
# Featurespace Adaptive Modeling Definition Language

RULE "high_value_transaction_with_unusual_location" 
DESCRIPTION "Detect high value transactions from unusual locations"
CATEGORY "transaction_monitoring"
VERSION 1.0

WHEN
  # Check for high value transaction
  transaction.amount > 1000.00 USD
  AND
  # Check for unusual location
  (
    user.location_risk_score > 75
    OR
    transaction.country NOT IN user.previous_countries
  )
  AND
  # Check for high velocity
  COUNT(
    transactions WHERE
      transaction.timestamp > NOW() - 24 HOURS
      AND transaction.user_id = user.id
  ) > 5

THEN
  # Set risk factors
  SET risk_score = 85
  SET risk_reason = "High value transaction from unusual location with high velocity"
  SET action = "REVIEW"
  
  # Calculate dynamic risk adjustment
  IF transaction.amount > 5000.00 USD THEN
    SET risk_score = risk_score + 10
  END IF
  
  # Apply final decision
  IF risk_score > 90 THEN
    SET action = "BLOCK"
  END IF
END`}
                    spellCheck={false}
                  />
                </div>
                
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-3 mb-4">
                  <div className="border rounded-md p-3 bg-white">
                    <h4 className="text-sm font-medium mb-2 flex items-center gap-1">
                      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4">
                        <path d="M12 2H2v10h10V2Z" />
                        <path d="M22 12h-10v10h10V12Z" />
                        <path d="M12 12H2v10h10V12Z" />
                        <path d="M22 2h-10v10h10V2Z" />
                      </svg>
                      AMDL Features
                    </h4>
                    <ul className="text-xs text-gray-600 space-y-1">
                      <li><code>WHEN-THEN</code> structure</li>
                      <li><code>SET</code> for output variables</li>
                      <li><code>COUNT</code>, <code>SUM</code> aggregations</li>
                      <li>Dynamic rule conditions</li>
                      <li>Temporal expressions</li>
                    </ul>
                  </div>
                  
                  <div className="border rounded-md p-3 bg-white">
                    <h4 className="text-sm font-medium mb-2 flex items-center gap-1">
                      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4">
                        <path d="M17 18a2 2 0 0 1-2 2H9a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h6a2 2 0 0 1 2 2v12Z" />
                        <path d="M12 4v16" />
                      </svg>
                      Available Variables
                    </h4>
                    <ul className="text-xs text-gray-600 space-y-1">
                      <li><code>transaction.*</code> - Current transaction</li>
                      <li><code>user.*</code> - User profile data</li>
                      <li><code>device.*</code> - Device information</li>
                      <li><code>history.*</code> - Historical patterns</li>
                      <li><code>network.*</code> - Network connections</li>
                    </ul>
                  </div>
                  
                  <div className="border rounded-md p-3 bg-white">
                    <h4 className="text-sm font-medium mb-2 flex items-center gap-1">
                      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4">
                        <path d="m22 2-7 20-4-9-9-4Z" />
                        <path d="M22 2 11 13" />
                      </svg>
                      Time Functions
                    </h4>
                    <ul className="text-xs text-gray-600 space-y-1">
                      <li><code>NOW()</code> - Current timestamp</li>
                      <li><code>HOURS</code>, <code>DAYS</code>, <code>WEEKS</code></li>
                      <li><code>DATE_DIFF()</code> - Time difference</li>
                      <li><code>IN_BUSINESS_HOURS()</code> - Business hours</li>
                      <li><code>HOLIDAY()</code> - Check for holiday</li>
                    </ul>
                  </div>
                </div>
                
                <div className="flex items-center gap-3 mb-3">
                  <Button variant="default" size="sm" className="gap-1">
                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4">
                      <path d="M5 3a2 2 0 0 0-2 2" />
                      <path d="M19 3a2 2 0 0 1 2 2" />
                      <path d="M21 19a2 2 0 0 1-2 2" />
                      <path d="M5 21a2 2 0 0 1-2-2" />
                      <path d="M9 3h1" />
                      <path d="M9 21h1" />
                      <path d="M14 3h1" />
                      <path d="M14 21h1" />
                      <path d="M3 9v1" />
                      <path d="M21 9v1" />
                      <path d="M3 14v1" />
                      <path d="M21 14v1" />
                    </svg>
                    Test Rule
                  </Button>
                  
                  <Button variant="outline" size="sm" className="gap-1">
                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4">
                      <path d="M12 12h-2a2 2 0 1 0 0 4h4a2 2 0 1 1 0 4h-6" />
                      <path d="M12 6V4" />
                      <path d="M12 12v-2" />
                      <path d="M12 18v2" />
                    </svg>
                    Simulate Impact
                  </Button>
                  
                  <div className="ml-auto">
                    <Button variant="link" size="sm" className="text-gray-500 gap-1">
                      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4">
                        <circle cx="12" cy="12" r="10" />
                        <path d="M12 16v-4" />
                        <path d="M12 8h.01" />
                      </svg>
                      View AMDL Documentation
                    </Button>
                  </div>
                </div>
                
                <p className="text-xs text-gray-500 mt-4 border-t pt-3 border-gray-200">
                  <strong>Note:</strong> AMDL rules are compiled into optimized execution plans that run on the Featurespace transaction monitoring platform. Import/export available for enterprise users.
                </p>
              </div>
            </TabsContent>
            
            <TabsContent value="xml" className="bg-gray-50 rounded-md border border-gray-200">
              <div className="p-3 bg-orange-50 border-b border-orange-200 flex items-center gap-2 text-sm text-orange-800">
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5">
                  <polyline points="16 18 22 12 16 6" />
                  <polyline points="8 6 2 12 8 18" />
                </svg>
                <span>
                  <span className="font-semibold">XML-Based Rule Engine</span> - Structured markup for enterprise fraud detection systems
                </span>
              </div>
              
              <div className="p-4">
                <div className="mb-3 flex items-center gap-2">
                  <div className="px-2 py-1 rounded-full bg-orange-100 text-orange-800 text-xs font-medium">XML Schema</div>
                  <span className="text-xs text-gray-500">Define rules using structured XML markup for enterprise systems</span>
                </div>
                
                <div className="font-mono text-xs bg-[#1e1e1e] p-3 rounded-lg text-white overflow-auto h-72 mb-3 relative">
                  <div className="absolute top-2 right-2 flex space-x-1">
                    <button className="text-gray-400 hover:text-white px-1.5 py-0.5 rounded bg-gray-800 text-[10px] font-medium">
                      Validate
                    </button>
                    <button className="text-gray-400 hover:text-white px-1.5 py-0.5 rounded bg-gray-800 text-[10px] font-medium">
                      Schema
                    </button>
                  </div>
                  <div className="absolute top-0 left-0 w-8 h-full bg-gray-900 flex flex-col items-center pt-3 text-gray-500 text-[10px]">
                    {Array.from({ length: 50 }).map((_, i) => (
                      <div key={i} className="h-[18px]">{i + 1}</div>
                    ))}
                  </div>
                  <textarea
                    className="w-full h-full bg-transparent outline-none pl-8 resize-none text-white font-mono text-xs whitespace-pre overflow-auto"
                    defaultValue={`<?xml version="1.0" encoding="UTF-8"?>
<!-- XML-Based Fraud Detection Rule -->
<FraudRule xmlns="http://fraud-detection.com/rules/v1.0" 
           ruleId="high_risk_transaction_001" 
           version="1.0">
  
  <MetaData>
    <Name>High Value Transaction with Location Risk</Name>
    <Description>Detects high value transactions from unusual locations</Description>
    <Category>transaction_monitoring</Category>
    <Priority>HIGH</Priority>
    <CreatedBy>fraud_analyst</CreatedBy>
    <LastModified>2024-01-15T10:30:00Z</LastModified>
  </MetaData>
  
  <Conditions operator="AND">
    
    <!-- Transaction Amount Check -->
    <Condition type="numeric">
      <Field>transaction.amount</Field>
      <Operator>greater_than</Operator>
      <Value currency="USD">1000.00</Value>
    </Condition>
    
    <!-- Location Risk Assessment -->
    <ConditionGroup operator="OR">
      <Condition type="numeric">
        <Field>user.location_risk_score</Field>
        <Operator>greater_than</Operator>
        <Value>75</Value>
      </Condition>
      
      <Condition type="set_membership">
        <Field>transaction.country_code</Field>
        <Operator>not_in</Operator>
        <ValueSet>
          <Value>user.previous_countries</Value>
        </ValueSet>
      </Condition>
    </ConditionGroup>
    
    <!-- Velocity Check -->
    <Condition type="aggregation">
      <Field>transactions</Field>
      <AggregateFunction>count</AggregateFunction>
      <TimeWindow>
        <Duration>24</Duration>
        <Unit>hours</Unit>
      </TimeWindow>
      <Filter>
        <Field>transaction.user_id</Field>
        <Operator>equals</Operator>
        <Value>user.id</Value>
      </Filter>
      <Operator>greater_than</Operator>
      <Value>5</Value>
    </Condition>
    
  </Conditions>
  
  <Actions>
    <Action type="set_risk_score">
      <Value>85</Value>
      <Reason>High value transaction from unusual location with high velocity</Reason>
    </Action>
    
    <Action type="conditional">
      <Condition>
        <Field>transaction.amount</Field>
        <Operator>greater_than</Operator>
        <Value>5000.00</Value>
      </Condition>
      <ThenAction type="increase_risk_score">
        <Value>10</Value>
      </ThenAction>
    </Action>
    
    <Action type="decision">
      <Condition>
        <Field>computed.risk_score</Field>
        <Operator>greater_than</Operator>
        <Value>90</Value>
      </Condition>
      <ThenAction type="block_transaction">
        <Reason>Risk score exceeds threshold</Reason>
      </ThenAction>
      <ElseAction type="flag_for_review">
        <Reason>High risk transaction requiring manual review</Reason>
      </ElseAction>
    </Action>
  </Actions>
  
</FraudRule>`}
                    spellCheck={false}
                  />
                </div>
                
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-3 mb-4">
                  <div className="border rounded-md p-3 bg-white">
                    <h4 className="text-sm font-medium mb-2 flex items-center gap-1">
                      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4">
                        <polyline points="16 18 22 12 16 6" />
                        <polyline points="8 6 2 12 8 18" />
                      </svg>
                      XML Elements
                    </h4>
                    <ul className="text-xs text-gray-600 space-y-1">
                      <li><code>&lt;FraudRule&gt;</code> - Root element</li>
                      <li><code>&lt;Conditions&gt;</code> - Rule logic</li>
                      <li><code>&lt;Actions&gt;</code> - Outcome definitions</li>
                      <li><code>&lt;ConditionGroup&gt;</code> - Nested logic</li>
                      <li><code>&lt;TimeWindow&gt;</code> - Temporal scope</li>
                    </ul>
                  </div>
                  
                  <div className="border rounded-md p-3 bg-white">
                    <h4 className="text-sm font-medium mb-2 flex items-center gap-1">
                      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4">
                        <path d="M17 18a2 2 0 0 1-2 2H9a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h6a2 2 0 0 1 2 2v12Z" />
                        <path d="M12 4v16" />
                      </svg>
                      Operators
                    </h4>
                    <ul className="text-xs text-gray-600 space-y-1">
                      <li><code>greater_than</code>, <code>less_than</code></li>
                      <li><code>equals</code>, <code>not_equals</code></li>
                      <li><code>in</code>, <code>not_in</code></li>
                      <li><code>contains</code>, <code>matches</code></li>
                      <li><code>AND</code>, <code>OR</code> logical operators</li>
                    </ul>
                  </div>
                  
                  <div className="border rounded-md p-3 bg-white">
                    <h4 className="text-sm font-medium mb-2 flex items-center gap-1">
                      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4">
                        <path d="M12 2H2v10h10V2Z" />
                        <path d="M22 12h-10v10h10V12Z" />
                        <path d="M12 12H2v10h10V12Z" />
                        <path d="M22 2h-10v10h10V2Z" />
                      </svg>
                      Action Types
                    </h4>
                    <ul className="text-xs text-gray-600 space-y-1">
                      <li><code>set_risk_score</code> - Set risk value</li>
                      <li><code>block_transaction</code> - Block payment</li>
                      <li><code>flag_for_review</code> - Manual review</li>
                      <li><code>send_alert</code> - Notification</li>
                      <li><code>conditional</code> - If/then logic</li>
                    </ul>
                  </div>
                </div>
                
                <div className="flex items-center gap-3 mb-3">
                  <Button variant="default" size="sm" className="gap-1">
                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4">
                      <path d="M5 3a2 2 0 0 0-2 2" />
                      <path d="M19 3a2 2 0 0 1 2 2" />
                      <path d="M21 19a2 2 0 0 1-2 2" />
                      <path d="M5 21a2 2 0 0 1-2-2" />
                      <path d="M9 3h1" />
                      <path d="M9 21h1" />
                      <path d="M14 3h1" />
                      <path d="M14 21h1" />
                      <path d="M3 9v1" />
                      <path d="M21 9v1" />
                      <path d="M3 14v1" />
                      <path d="M21 14v1" />
                    </svg>
                    Test Rule
                  </Button>
                  
                  <Button variant="outline" size="sm" className="gap-1">
                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4">
                      <circle cx="12" cy="12" r="3" />
                      <path d="M12 1v6m0 6v6" />
                      <path d="m15.5 3.5-3 3-3-3" />
                      <path d="m15.5 20.5-3-3-3 3" />
                    </svg>
                    Validate Schema
                  </Button>
                  
                  <div className="ml-auto">
                    <Button variant="link" size="sm" className="text-gray-500 gap-1">
                      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4">
                        <circle cx="12" cy="12" r="10" />
                        <path d="M12 16v-4" />
                        <path d="M12 8h.01" />
                      </svg>
                      View XML Schema
                    </Button>
                  </div>
                </div>
                
                <p className="text-xs text-gray-500 mt-4 border-t pt-3 border-gray-200">
                  <strong>Note:</strong> XML rules follow a defined schema for compatibility with enterprise fraud detection systems. Schema validation ensures proper syntax and structure.
                </p>
              </div>
            </TabsContent>
            
            <TabsContent value="json" className="bg-gray-50 p-4 rounded-md border border-gray-200">
              <div className="font-mono text-xs bg-gray-100 p-3 rounded-lg whitespace-pre-wrap overflow-auto max-h-80">
                {JSON.stringify(formState.conditions, null, 2)}
              </div>
              <p className="text-xs text-gray-500 mt-2">
                Advanced: Edit the JSON directly if you're familiar with the rule format.
              </p>
            </TabsContent>
            
            <TabsContent value="python" className="bg-gray-50 rounded-md border border-gray-200">
              <div className="p-3 bg-blue-50 border-b border-blue-200 flex items-center gap-2 text-sm text-blue-800">
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5">
                  <path d="M12 8a3 3 0 0 0-3-3h0a3 3 0 0 0-3 3v1a1 1 0 0 1-1 1 1 1 0 0 0-1 1v3a1 1 0 0 0 1 1h10a1 1 0 0 0 1-1v-3a1 1 0 0 0-1-1 1 1 0 0 1-1-1V8Z" />
                  <path d="M9 12v5a1 1 0 0 0 1 1h4a1 1 0 0 0 1-1v-5" />
                </svg>
                <span>
                  <span className="font-semibold">Advanced Data Science Rules</span> - For creating custom Python-based fraud detection rules
                </span>
              </div>
              
              <div className="p-4">
                <div className="mb-3 flex items-center gap-2">
                  <div className="px-2 py-1 rounded-full bg-purple-100 text-purple-800 text-xs font-medium">Data Science Team</div>
                  <span className="text-xs text-gray-500">Write custom Python code for advanced fraud detection</span>
                </div>
                
                <div className="font-mono text-xs bg-[#1e1e1e] p-3 rounded-lg text-white overflow-auto h-72 mb-3 relative">
                  <div className="absolute top-2 right-2 flex space-x-1">
                    <button className="text-gray-400 hover:text-white px-1.5 py-0.5 rounded bg-gray-800 text-[10px] font-medium">
                      Format
                    </button>
                    <button className="text-gray-400 hover:text-white px-1.5 py-0.5 rounded bg-gray-800 text-[10px] font-medium">
                      Run
                    </button>
                  </div>
                  <div className="absolute top-0 left-0 w-8 h-full bg-gray-900 flex flex-col items-center pt-3 text-gray-500 text-[10px]">
                    {Array.from({ length: 40 }).map((_, i) => (
                      <div key={i} className="h-[18px]">{i + 1}</div>
                    ))}
                  </div>
                  <textarea
                    className="w-full h-full bg-transparent outline-none pl-8 resize-none text-white font-mono text-xs whitespace-pre overflow-auto"
                    defaultValue={`# Advanced Python Rule for Fraud Detection
# Available transaction data is in 'tx' variable

import numpy as np
from datetime import datetime, timedelta

def detect_fraud(tx, historical_data, user_profile):
    """
    Custom fraud detection function
    
    Parameters:
    - tx: Current transaction data
    - historical_data: User's previous transactions
    - user_profile: User profile information
    
    Returns:
    - score: Risk score (0-100)
    - reason: Reason for the score
    - block: Boolean whether to block transaction
    """
    
    # Example implementation
    risk_score = 0
    reasons = []
    
    # === Velocity Checks ===
    if historical_data:
        # Check for unusual transaction frequency
        recent_txs = [t for t in historical_data 
                     if datetime.fromisoformat(t['timestamp']) > 
                        datetime.now() - timedelta(hours=24)]
        
        if len(recent_txs) > 5:
            risk_score += 25
            reasons.append("High transaction frequency: 5+ in 24hrs")
    
    # === Amount Analysis ===
    if tx['amount'] > 1000:
        risk_score += 15
        reasons.append("High transaction amount")
    
    # === Location/IP Analysis ===
    high_risk_countries = ['XY', 'ZZ']  # Example country codes
    if tx.get('country_code') in high_risk_countries:
        risk_score += 40
        reasons.append("Transaction from high-risk country")
    
    # Block transaction if risk score is above threshold
    should_block = risk_score >= 75
    
    return {
        'score': risk_score,
        'reasons': reasons,
        'block': should_block
    }`}
                    spellCheck={false}
                  />
                </div>
                
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-3 mb-4">
                  <div className="border rounded-md p-3 bg-white">
                    <h4 className="text-sm font-medium mb-2 flex items-center gap-1">
                      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4">
                        <path d="m22 2-7 20-4-9-9-4Z" />
                        <path d="M22 2 11 13" />
                      </svg>
                      Available Data
                    </h4>
                    <ul className="text-xs text-gray-600 space-y-1">
                      <li><code>tx</code> - Current transaction</li>
                      <li><code>historical_data</code> - Past transactions</li>
                      <li><code>user_profile</code> - User data</li>
                      <li><code>device_info</code> - Device fingerprint</li>
                      <li><code>location_data</code> - Geolocation info</li>
                    </ul>
                  </div>
                  
                  <div className="border rounded-md p-3 bg-white">
                    <h4 className="text-sm font-medium mb-2 flex items-center gap-1">
                      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4">
                        <path d="M17 18a2 2 0 0 1-2 2H9a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h6a2 2 0 0 1 2 2v12Z" />
                        <path d="M12 4v16" />
                      </svg>
                      Libraries
                    </h4>
                    <ul className="text-xs text-gray-600 space-y-1">
                      <li><code>numpy</code>, <code>pandas</code></li>
                      <li><code>scikit-learn</code></li>
                      <li><code>tensorflow</code> (lite)</li>
                      <li><code>datetime</code>, <code>time</code></li>
                      <li><code>re</code>, <code>json</code>, <code>requests</code></li>
                    </ul>
                  </div>
                  
                  <div className="border rounded-md p-3 bg-white">
                    <h4 className="text-sm font-medium mb-2 flex items-center gap-1">
                      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4">
                        <path d="M12 2H2v10h10V2Z" />
                        <path d="M22 12h-10v10h10V12Z" />
                        <path d="M12 12H2v10h10V12Z" />
                        <path d="M22 2h-10v10h10V2Z" />
                      </svg>
                      Rule Output
                    </h4>
                    <ul className="text-xs text-gray-600 space-y-1">
                      <li><code>score</code> - Risk score (0-100)</li>
                      <li><code>reasons</code> - List of reasons</li>
                      <li><code>block</code> - Whether to block</li>
                      <li><code>review</code> - Flag for review</li>
                      <li><code>additional_data</code> - Optional data</li>
                    </ul>
                  </div>
                </div>
                
                <div className="flex items-center gap-3 mb-3">
                  <Button variant="default" size="sm" className="gap-1">
                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4">
                      <path d="M12 2H2v10h10V2Z" />
                      <path d="M22 12h-10v10h10V12Z" />
                      <path d="M12 12H2v10h10V12Z" />
                      <path d="M22 2h-10v10h10V2Z" />
                    </svg>
                    Test Rule
                  </Button>
                  
                  <Button variant="outline" size="sm" className="gap-1">
                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4">
                      <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
                      <circle cx="9" cy="7" r="4" />
                      <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
                      <path d="M16 3.13a4 4 0 0 1 0 7.75" />
                    </svg>
                    Request Review
                  </Button>
                  
                  <div className="ml-auto">
                    <Button variant="link" size="sm" className="text-gray-500 gap-1">
                      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4">
                        <path d="M2 15V9a4 4 0 0 1 4-4h12a4 4 0 0 1 4 4v6a4 4 0 0 1-4 4H6a4 4 0 0 1-4-4Z" />
                        <path d="M2 15a4 4 0 0 1 4-4h16" />
                        <path d="M2 11h20" />
                      </svg>
                      View Documentation
                    </Button>
                  </div>
                </div>
                
                <p className="text-xs text-gray-500 mt-4 border-t pt-3 border-gray-200">
                  <strong>Note:</strong> Python rules are executed in a secure sandbox environment. Custom modules can be requested through the data science team portal.
                </p>
              </div>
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
