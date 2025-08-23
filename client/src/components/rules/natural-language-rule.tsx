import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { AlertCircle, CheckCircle2, Command } from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';

interface NaturalLanguageRuleProps {
  onRuleChange: (parsedRule: any) => void;
  initialValue?: string;
}

export default function NaturalLanguageRule({ onRuleChange, initialValue = '' }: NaturalLanguageRuleProps) {
  const [ruleText, setRuleText] = useState(initialValue);
  const [parsedRules, setParsedRules] = useState<any[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [isValid, setIsValid] = useState(false);
  
  // Autocompletion state
  const [suggestions, setSuggestions] = useState<Array<{text: string, type: string, description?: string}>>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [selectedSuggestion, setSelectedSuggestion] = useState(-1);
  const [cursorPosition, setCursorPosition] = useState(0);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  
  // Suggestion data
  const fieldSuggestions = [
    { text: ':Transaction_Amount:', type: 'field', description: 'Transaction amount in USD' },
    { text: ':IP_Address:', type: 'field', description: 'Client IP address' },
    { text: ':Device_ID:', type: 'field', description: 'Unique device identifier' },
    { text: ':User_Age:', type: 'field', description: 'User account age in days' },
    { text: ':Login_Attempts:', type: 'field', description: 'Failed login attempts' },
    { text: ':Country_Code:', type: 'field', description: 'ISO country code' },
    { text: ':Card_Brand:', type: 'field', description: 'Credit card brand (Network 1, Network 2, etc.)' },
    { text: ':Merchant_Category:', type: 'field', description: 'Merchant category code' },
    { text: ':Risk_Score:', type: 'field', description: 'Current risk score (0-100)' },
    { text: ':Velocity_Count:', type: 'field', description: 'Transaction velocity count' }
  ];
  
  const operatorSuggestions = [
    { text: 'is greater than', type: 'operator', description: 'Numeric comparison >' },
    { text: 'is less than', type: 'operator', description: 'Numeric comparison <' },
    { text: 'is equal to', type: 'operator', description: 'Exact match =' },
    { text: 'is not equal to', type: 'operator', description: 'Not equal !=' },
    { text: 'is in', type: 'operator', description: 'Contains in list/set' },
    { text: 'is not in', type: 'operator', description: 'Not in list/set' },
    { text: 'contains', type: 'operator', description: 'String contains' },
    { text: 'matches', type: 'operator', description: 'Regex pattern match' },
    { text: 'within', type: 'operator', description: 'Time/range constraint' }
  ];
  
  const actionSuggestions = [
    { text: '::Decline::', type: 'action', description: 'Block transaction immediately' },
    { text: '::Flag_For_Review::', type: 'action', description: 'Send to manual review queue' },
    { text: '::Request_Verification::', type: 'action', description: 'Request additional verification' },
    { text: '::Add_Risk_Score::', type: 'action', description: 'Increase risk score by amount' },
    { text: '::Send_Alert::', type: 'action', description: 'Send notification alert' },
    { text: '::Apply_Challenge::', type: 'action', description: 'Apply fraud challenge (CAPTCHA, 3DS)' }
  ];
  
  const contextualSuggestions = [
    { text: 'If ', type: 'keyword', description: 'Start condition statement' },
    { text: ' and ', type: 'keyword', description: 'Logical AND operator' },
    { text: ' or ', type: 'keyword', description: 'Logical OR operator' },
    { text: ' then ', type: 'keyword', description: 'Action trigger' },
    { text: ' within ', type: 'keyword', description: 'Time constraint' },
    { text: ' minutes', type: 'unit', description: 'Time unit' },
    { text: ' hours', type: 'unit', description: 'Time unit' },
    { text: ' days', type: 'unit', description: 'Time unit' }
  ];
  
  // Smart autocompletion function
  const getSmartSuggestions = useCallback((text: string, position: number) => {
    const beforeCursor = text.substring(0, position);
    const currentWord = beforeCursor.split(/\s+/).pop() || '';
    const lowerText = beforeCursor.toLowerCase();
    
    let suggestions: Array<{text: string, type: string, description?: string}> = [];
    
    // Check context and provide relevant suggestions
    if (beforeCursor.length === 0 || lowerText.endsWith('\n') || /^\s*$/.test(beforeCursor)) {
      // Start of line - suggest "If"
      suggestions = [{ text: 'If ', type: 'keyword', description: 'Start condition statement' }];
    } else if (currentWord.startsWith(':') && !currentWord.endsWith(':')) {
      // User is typing a field name
      suggestions = fieldSuggestions.filter(s => 
        s.text.toLowerCase().includes(currentWord.toLowerCase())
      );
    } else if (lowerText.includes('if ') && !lowerText.includes(' then ')) {
      // In condition part - suggest fields, operators, or logical connectors
      if (currentWord === '' || /\s$/.test(beforeCursor)) {
        if (beforeCursor.includes(':') && beforeCursor.includes(':')) {
          // After field, suggest operators
          suggestions = operatorSuggestions;
        } else {
          // Suggest fields
          suggestions = fieldSuggestions;
        }
      } else if (currentWord.toLowerCase().includes('is') || 
                 currentWord.toLowerCase().includes('greater') ||
                 currentWord.toLowerCase().includes('less') ||
                 currentWord.toLowerCase().includes('equal')) {
        // User typing operator
        suggestions = operatorSuggestions.filter(s => 
          s.text.toLowerCase().includes(currentWord.toLowerCase())
        );
      } else if (/\b(and|or)\b/i.test(currentWord)) {
        // Logical operators
        suggestions = [
          { text: ' and ', type: 'keyword', description: 'Logical AND operator' },
          { text: ' or ', type: 'keyword', description: 'Logical OR operator' }
        ].filter(s => s.text.trim().toLowerCase().includes(currentWord.toLowerCase()));
      }
    } else if (lowerText.includes(' then ')) {
      // In action part - suggest actions
      if (currentWord.startsWith('::') && !currentWord.endsWith('::')) {
        suggestions = actionSuggestions.filter(s => 
          s.text.toLowerCase().includes(currentWord.toLowerCase())
        );
      } else {
        suggestions = actionSuggestions;
      }
    } else if (/\b(within|after|before)\b/i.test(lowerText)) {
      // Time context - suggest time units
      if (/\d+\s*$/.test(beforeCursor)) {
        suggestions = [
          { text: ' minutes', type: 'unit', description: 'Time unit: minutes' },
          { text: ' hours', type: 'unit', description: 'Time unit: hours' },
          { text: ' days', type: 'unit', description: 'Time unit: days' }
        ];
      }
    }
    
    // Add contextual suggestions based on what's missing
    if (lowerText.includes('if ') && !lowerText.includes(' then ')) {
      suggestions.push({ text: ' then ', type: 'keyword', description: 'Action trigger' });
    }
    
    return suggestions.slice(0, 8); // Limit to 8 suggestions
  }, [fieldSuggestions, operatorSuggestions, actionSuggestions]);
  
  // Handle input changes and trigger suggestions
  const handleInputChange = useCallback((e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const newText = e.target.value;
    const position = e.target.selectionStart;
    
    setRuleText(newText);
    setCursorPosition(position);
    
    // Get smart suggestions
    const newSuggestions = getSmartSuggestions(newText, position);
    setSuggestions(newSuggestions);
    setShowSuggestions(newSuggestions.length > 0);
    setSelectedSuggestion(-1);
    
    // Parse rule for validation
    parseRule(newText);
  }, [getSmartSuggestions]);
  
  // Handle keyboard navigation in suggestions
  const handleKeyDown = useCallback((e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (!showSuggestions || suggestions.length === 0) return;
    
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedSuggestion(prev => 
        prev < suggestions.length - 1 ? prev + 1 : 0
      );
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedSuggestion(prev => 
        prev > 0 ? prev - 1 : suggestions.length - 1
      );
    } else if (e.key === 'Tab' || e.key === 'Enter') {
      if (selectedSuggestion >= 0) {
        e.preventDefault();
        applySuggestion(suggestions[selectedSuggestion]);
      }
    } else if (e.key === 'Escape') {
      setShowSuggestions(false);
      setSelectedSuggestion(-1);
    }
  }, [showSuggestions, suggestions, selectedSuggestion]);
  
  // Apply selected suggestion
  const applySuggestion = useCallback((suggestion: {text: string, type: string}) => {
    if (!textareaRef.current) return;
    
    const textarea = textareaRef.current;
    const text = ruleText;
    const position = cursorPosition;
    
    // Find the current word being typed
    const beforeCursor = text.substring(0, position);
    const afterCursor = text.substring(position);
    const words = beforeCursor.split(/\s+/);
    const currentWord = words.pop() || '';
    const beforeWord = words.join(' ') + (words.length > 0 ? ' ' : '');
    
    // Replace current word with suggestion
    let newText = '';
    if (suggestion.type === 'field' && currentWord.startsWith(':')) {
      // Replace incomplete field
      newText = beforeWord + suggestion.text + afterCursor;
    } else if (suggestion.type === 'action' && currentWord.startsWith('::')) {
      // Replace incomplete action
      newText = beforeWord + suggestion.text + afterCursor;
    } else {
      // Add suggestion
      newText = beforeCursor + suggestion.text + afterCursor;
    }
    
    setRuleText(newText);
    setShowSuggestions(false);
    setSelectedSuggestion(-1);
    
    // Set cursor position after inserted text
    const newPosition = beforeCursor.length + suggestion.text.length;
    setTimeout(() => {
      textarea.focus();
      textarea.setSelectionRange(newPosition, newPosition);
    }, 0);
    
    parseRule(newText);
  }, [ruleText, cursorPosition]);
  
  // Add a global hook so the voice input can update this state
  useEffect(() => {
    // Create a global event listener for rule text updates
    const handleRuleTextUpdate = (e: CustomEvent) => {
      if (e.detail && e.detail.ruleText) {
        setRuleText(e.detail.ruleText);
        // Process the rule to ensure it's parsed
        parseRule(e.detail.ruleText);
      }
    };
    
    document.addEventListener('natural-rule:update', handleRuleTextUpdate as EventListener);
    
    return () => {
      document.removeEventListener('natural-rule:update', handleRuleTextUpdate as EventListener);
    };
  }, []);

  // Examples to help users understand the format
  const examples = [
    'If :Transaction_Amount: is greater than 10000 then ::Decline::',
    'If :IP_Address: is in BlockList then ::Decline::',
    'If :Login_Attempts: is greater than 5 within 10 minutes then ::Request_Verification::',
    'If :Device_ID: is new and :Transaction_Amount: is greater than 5000 then ::Flag_For_Review::',
  ];

  // Define a function to parse rules in natural language
  const parseRule = (text: string) => {
    setError(null);
    setIsValid(false);
    
    if (!text.trim()) {
      setParsedRules([]);
      return;
    }

    const rules: any[] = [];
    const lines = text.split('\n').filter(line => line.trim());

    for (const line of lines) {
      try {
        // Basic pattern matching for rule format
        // If :field: is operator value then ::action::
        const rulePattern = /If\s+:([^:]+):\s+is\s+([^:]+)\s+then\s+::([^:]+)::/i;
        const match = line.match(rulePattern);

        if (!match) {
          throw new Error(`Invalid rule format: "${line}". 
          Format should be: "If :field: is operator value then ::action::"`);
        }

        const [_, field, condition, action] = match;
        
        // Parse the condition part to extract operator and value
        let operator, value;
        
        // Handle "is in BlockList" style conditions
        if (condition.toLowerCase().includes('in blocklist')) {
          operator = 'in_blocklist';
          value = true;
        } 
        // Handle "is X than Y" style conditions (greater than, less than)
        else if (condition.toLowerCase().includes('greater than')) {
          operator = 'greater_than';
          value = condition.toLowerCase().replace('greater than', '').trim();
          // Try to convert to number if possible
          if (!isNaN(Number(value))) {
            value = Number(value);
          }
        } 
        else if (condition.toLowerCase().includes('less than')) {
          operator = 'less_than';
          value = condition.toLowerCase().replace('less than', '').trim();
          // Try to convert to number if possible
          if (!isNaN(Number(value))) {
            value = Number(value);
          }
        }
        // Handle "is equal to" or just "is X" conditions
        else if (condition.toLowerCase().includes('equal to')) {
          operator = 'equals';
          value = condition.toLowerCase().replace('equal to', '').trim();
          // Try to convert to number if possible
          if (!isNaN(Number(value))) {
            value = Number(value);
          }
        }
        // Check for complex conditions with timeframes
        else if (condition.toLowerCase().includes('within')) {
          const timeParts = condition.split('within');
          if (timeParts.length === 2) {
            // Extract the base condition
            const baseCondition = timeParts[0].trim();
            if (baseCondition.toLowerCase().includes('greater than')) {
              operator = 'greater_than_time_window';
              value = {
                threshold: Number(baseCondition.toLowerCase().replace('greater than', '').trim()),
                timeWindow: timeParts[1].trim()
              };
            }
          } else {
            throw new Error(`Could not parse time condition: "${condition}"`);
          }
        }
        else {
          // For simple "is X" conditions
          operator = 'equals';
          value = condition.trim();
        }

        // Create a parsed rule object
        const parsedRule = {
          field: field.trim(),
          operator,
          value,
          action: action.trim()
        };

        rules.push(parsedRule);
      } catch (err: any) {
        setError(err.message);
        return;
      }
    }

    setParsedRules(rules);
    setIsValid(rules.length > 0);

    // Pass the parsed rules up to the parent component
    if (rules.length > 0) {
      onRuleChange({
        type: 'AND',
        conditions: rules.map(rule => ({
          field: rule.field,
          operator: rule.operator,
          value: rule.value
        })),
        action: rules[0].action // Use the action from the first rule if multiple
      });
    }
  };

  // Parse rules whenever ruleText changes
  useEffect(() => {
    const timeoutId = setTimeout(() => {
      parseRule(ruleText);
    }, 500); // Debounce to avoid parsing on every keystroke

    return () => clearTimeout(timeoutId);
  }, [ruleText]);

  return (
    <div className="space-y-4">
      <div>
        <Label htmlFor="natural-rule" className="block text-sm font-medium mb-1">
          Enter Rule in Natural Script
        </Label>
        <div className="relative">
          <Textarea
            ref={textareaRef}
            id="natural-rule"
            data-testid="natural-script-textarea"
            value={ruleText}
            onChange={handleInputChange}
            onKeyDown={handleKeyDown}
            placeholder="Start typing 'If' to get intelligent suggestions..."
            className="min-h-[150px] font-mono text-sm"
          />
          
          {/* Autocompletion Dropdown */}
          {showSuggestions && suggestions.length > 0 && (
            <div className="absolute top-full left-0 right-0 mt-1 bg-white border border-gray-200 rounded-md shadow-lg z-50 max-h-64 overflow-y-auto">
              <div className="p-2 border-b border-gray-100 bg-gray-50">
                <div className="flex items-center gap-2 text-xs text-gray-600">
                  <Command className="w-3 h-3" />
                  <span>Smart suggestions • Use ↑↓ to navigate, Tab/Enter to select</span>
                </div>
              </div>
              {suggestions.map((suggestion, index) => (
                <div
                  key={index}
                  className={`px-3 py-2 cursor-pointer border-l-2 ${
                    index === selectedSuggestion 
                      ? 'bg-blue-50 border-blue-500' 
                      : 'border-transparent hover:bg-gray-50'
                  }`}
                  onClick={() => applySuggestion(suggestion)}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <code className={`px-1.5 py-0.5 rounded text-xs font-mono ${
                        suggestion.type === 'field' ? 'bg-green-100 text-green-800' :
                        suggestion.type === 'operator' ? 'bg-blue-100 text-blue-800' :
                        suggestion.type === 'action' ? 'bg-red-100 text-red-800' :
                        suggestion.type === 'keyword' ? 'bg-purple-100 text-purple-800' :
                        'bg-gray-100 text-gray-800'
                      }`}>
                        {suggestion.text}
                      </code>
                      <span className={`px-1.5 py-0.5 rounded-full text-xs font-medium ${
                        suggestion.type === 'field' ? 'bg-green-200 text-green-800' :
                        suggestion.type === 'operator' ? 'bg-blue-200 text-blue-800' :
                        suggestion.type === 'action' ? 'bg-red-200 text-red-800' :
                        suggestion.type === 'keyword' ? 'bg-purple-200 text-purple-800' :
                        'bg-gray-200 text-gray-800'
                      }`}>
                        {suggestion.type}
                      </span>
                    </div>
                  </div>
                  {suggestion.description && (
                    <div className="text-xs text-gray-500 mt-1">{suggestion.description}</div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
      
      {error && (
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertTitle>Error</AlertTitle>
          <AlertDescription>
            {error}
          </AlertDescription>
        </Alert>
      )}
      
      {isValid && (
        <Alert className="bg-green-50 text-green-800 border-green-200">
          <CheckCircle2 className="h-4 w-4 text-green-500" />
          <AlertTitle className="text-green-800">Valid Rule</AlertTitle>
          <AlertDescription className="text-green-700">
            Rule successfully parsed and is valid.
          </AlertDescription>
        </Alert>
      )}

      {/* AI-Powered Contextual Help */}
      <div className="bg-gradient-to-r from-blue-50 to-indigo-50 p-4 rounded-md border border-blue-200">
        <div className="flex items-center gap-2 mb-3">
          <Command className="w-4 h-4 text-blue-600" />
          <h4 className="text-sm font-medium text-blue-800">AI Writing Assistant</h4>
          <span className="px-2 py-1 bg-blue-200 text-blue-800 text-xs rounded-full font-medium">Smart</span>
        </div>
        
        <div className="space-y-3">
          {/* Current Context Help */}
          <div className="bg-white/60 p-3 rounded border border-blue-100">
            <div className="text-xs font-medium text-blue-700 mb-1">💡 Next Steps</div>
            <div className="text-xs text-blue-600">
              {ruleText.length === 0 
                ? "Start by typing 'If' to begin writing your rule. I'll suggest fields and operators as you type."
                : ruleText.toLowerCase().includes('if ') && !ruleText.toLowerCase().includes(' then ')
                ? "Add conditions using fields like :Transaction_Amount: or :IP_Address:, then type 'then' for actions."
                : ruleText.toLowerCase().includes(' then ')
                ? "Define what action to take. Try ::Decline::, ::Flag_For_Review::, or ::Add_Risk_Score::."
                : "Continue building your rule. Type 'If' to start a new condition."
              }
            </div>
          </div>
          
          {/* Smart Examples */}
          <div>
            <div className="text-xs font-medium text-blue-700 mb-2">🚀 Quick Start Templates</div>
            <div className="grid grid-cols-1 gap-2">
              {examples.map((example, index) => (
                <div key={index} className="flex items-center justify-between bg-white/60 p-2 rounded border border-blue-100">
                  <code className="font-mono text-xs text-blue-800 flex-1">{example}</code>
                  <Button 
                    variant="ghost" 
                    size="sm" 
                    className="ml-2 h-6 text-xs text-blue-800 hover:text-blue-900 px-2"
                    onClick={() => {
                      setRuleText(example);
                      parseRule(example);
                    }}
                  >
                    Use
                  </Button>
                </div>
              ))}
            </div>
          </div>
          
          {/* Live Typing Tips */}
          {ruleText.length > 0 && (
            <div className="bg-amber-50 p-2 rounded border border-amber-200">
              <div className="flex items-center gap-1 text-xs text-amber-700">
                <span>⚡</span>
                <span className="font-medium">Tip:</span>
                <span>
                  {ruleText.includes(':') && !ruleText.includes('::')
                    ? "Type ':' again to see field suggestions, or complete with operators like 'is greater than'."
                    : ruleText.includes('::') && ruleText.split('::').length === 2
                    ? "Complete your action by typing another '::' or select from suggestions."
                    : "Use Tab or Enter to accept suggestions, Escape to dismiss."
                  }
                </span>
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="bg-gray-50 p-4 rounded-md border border-gray-200">
        <h4 className="text-sm font-medium text-gray-700 mb-2">Supported Fields</h4>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
          <div className="p-2 bg-white rounded border border-gray-100">
            <span className="font-mono text-xs">:Transaction_Amount:</span>
          </div>
          <div className="p-2 bg-white rounded border border-gray-100">
            <span className="font-mono text-xs">:IP_Address:</span>
          </div>
          <div className="p-2 bg-white rounded border border-gray-100">
            <span className="font-mono text-xs">:Device_ID:</span>
          </div>
          <div className="p-2 bg-white rounded border border-gray-100">
            <span className="font-mono text-xs">:User_Age:</span>
          </div>
          <div className="p-2 bg-white rounded border border-gray-100">
            <span className="font-mono text-xs">:Login_Attempts:</span>
          </div>
          <div className="p-2 bg-white rounded border border-gray-100">
            <span className="font-mono text-xs">:Country_Code:</span>
          </div>
        </div>
      </div>

      <div className="bg-gray-50 p-4 rounded-md border border-gray-200">
        <h4 className="text-sm font-medium text-gray-700 mb-2">Supported Actions</h4>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
          <div className="p-2 bg-white rounded border border-gray-100">
            <span className="font-mono text-xs">::Decline::</span>
          </div>
          <div className="p-2 bg-white rounded border border-gray-100">
            <span className="font-mono text-xs">::Flag_For_Review::</span>
          </div>
          <div className="p-2 bg-white rounded border border-gray-100">
            <span className="font-mono text-xs">::Request_Verification::</span>
          </div>
          <div className="p-2 bg-white rounded border border-gray-100">
            <span className="font-mono text-xs">::Add_Risk_Score::</span>
          </div>
        </div>
      </div>
    </div>
  );
}