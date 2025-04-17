import React, { useState, useEffect } from 'react';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { AlertCircle, CheckCircle2 } from 'lucide-react';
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
        <Textarea
          id="natural-rule"
          data-testid="natural-script-textarea"
          value={ruleText}
          onChange={(e) => setRuleText(e.target.value)}
          placeholder="If :Field_Name: is operator value then ::Action::"
          className="min-h-[150px] font-mono text-sm"
        />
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

      <div className="bg-blue-50 p-4 rounded-md border border-blue-100">
        <h4 className="text-sm font-medium text-blue-800 mb-2">Example Scripts</h4>
        <ul className="list-disc pl-5 space-y-1">
          {examples.map((example, index) => (
            <li key={index} className="text-sm text-blue-700">
              <code className="font-mono bg-blue-100 px-1 py-0.5 rounded">{example}</code>
              <Button 
                variant="ghost" 
                size="sm" 
                className="ml-2 h-6 text-xs text-blue-800 hover:text-blue-900"
                onClick={() => setRuleText(example)}
              >
                Use
              </Button>
            </li>
          ))}
        </ul>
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