import React, { useState } from 'react';
import { Button } from '@/components/ui/button';

interface RuleComponent {
  id: string;
  type: 'condition' | 'operator' | 'action';
  label: string;
  icon: string;
  category?: string;
}

interface DroppedComponent extends RuleComponent {
  uniqueId: string;
}

export default function VisualRuleBuilder() {
  const [droppedComponents, setDroppedComponents] = useState<DroppedComponent[]>([]);
  const [selectedComponent, setSelectedComponent] = useState<string | null>(null);
  const [draggedItem, setDraggedItem] = useState<RuleComponent | null>(null);

  // Available components
  const ruleComponents: RuleComponent[] = [
    // Conditions
    { id: 'transaction-amount', icon: "💰", label: "Transaction Amount", type: "condition", category: "financial" },
    { id: 'location-check', icon: "🌍", label: "Location Check", type: "condition", category: "geographic" },
    { id: 'card-brand', icon: "💳", label: "Card Brand", type: "condition", category: "payment" },
    { id: 'time-window', icon: "🕒", label: "Time Window", type: "condition", category: "temporal" },
    { id: 'user-profile', icon: "👤", label: "User Profile", type: "condition", category: "identity" },
    { id: 'device-check', icon: "📱", label: "Device Check", type: "condition", category: "device" },
    
    // Operators
    { id: 'and-operator', icon: "∧", label: "AND Operator", type: "operator" },
    { id: 'or-operator', icon: "∨", label: "OR Operator", type: "operator" },
    { id: 'not-operator', icon: "¬", label: "NOT Operator", type: "operator" },
    
    // Actions
    { id: 'block-transaction', icon: "🚫", label: "Block Transaction", type: "action" },
    { id: 'flag-review', icon: "🔍", label: "Flag for Review", type: "action" },
    { id: 'add-risk-score', icon: "📊", label: "Add Risk Score", type: "action" },
    { id: 'send-alert', icon: "🚨", label: "Send Alert", type: "action" }
  ];

  // Handle drag start
  const handleDragStart = (e: React.DragEvent, component: RuleComponent) => {
    setDraggedItem(component);
    e.dataTransfer.effectAllowed = 'copy';
  };

  // Handle drag over canvas
  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'copy';
  };

  // Handle drop on canvas
  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    
    if (draggedItem) {
      const newComponent: DroppedComponent = {
        ...draggedItem,
        uniqueId: `${draggedItem.id}-${Date.now()}`
      };
      
      setDroppedComponents(prev => [...prev, newComponent]);
      setDraggedItem(null);
    }
  };

  // Remove component from canvas
  const removeComponent = (uniqueId: string) => {
    setDroppedComponents(prev => prev.filter(comp => comp.uniqueId !== uniqueId));
    if (selectedComponent === uniqueId) {
      setSelectedComponent(null);
    }
  };

  // Clear canvas
  const clearCanvas = () => {
    setDroppedComponents([]);
    setSelectedComponent(null);
  };

  // Get component style based on type
  const getComponentStyle = (type: string, isSelected = false) => {
    const baseClasses = "flex items-center justify-between p-3 rounded-lg border-2 cursor-pointer transition-all";
    
    switch (type) {
      case 'condition':
        return `${baseClasses} ${isSelected 
          ? 'bg-green-100 border-green-400 text-green-800' 
          : 'bg-green-50 border-green-200 text-green-700 hover:bg-green-100'}`;
      case 'operator':
        return `${baseClasses} ${isSelected 
          ? 'bg-purple-100 border-purple-400 text-purple-800' 
          : 'bg-purple-50 border-purple-200 text-purple-700 hover:bg-purple-100'}`;
      case 'action':
        return `${baseClasses} ${isSelected 
          ? 'bg-red-100 border-red-400 text-red-800' 
          : 'bg-red-50 border-red-200 text-red-700 hover:bg-red-100'}`;
      default:
        return `${baseClasses} bg-gray-50 border-gray-200 text-gray-700 hover:bg-gray-100`;
    }
  };

  const getPaletteStyle = (type: string) => {
    const baseClasses = "flex items-center p-2 rounded border cursor-grab hover:shadow-md transition-all";
    
    switch (type) {
      case 'condition':
        return `${baseClasses} bg-gray-50 border-gray-200 hover:bg-gray-100`;
      case 'operator':
        return `${baseClasses} bg-purple-50 border-purple-200 hover:bg-purple-100`;
      case 'action':
        return `${baseClasses} bg-red-50 border-red-200 hover:bg-red-100`;
      default:
        return `${baseClasses} bg-gray-50 border-gray-200 hover:bg-gray-100`;
    }
  };

  return (
    <div className="grid grid-cols-12 gap-6 h-full">
      {/* Component Palette */}
      <div className="col-span-3 bg-white rounded-lg border border-gray-200 p-4 h-fit">
        <h4 className="font-medium text-gray-900 mb-3 flex items-center gap-2">
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4">
            <path d="M12 2H2v10h10V2Z"/>
            <path d="M22 12h-10v10h10V12Z"/>
            <path d="M12 12H2v10h10V12Z"/>
            <path d="M22 2h-10v10h10V2Z"/>
          </svg>
          Rule Components
        </h4>
        
        <div className="space-y-3">
          {/* Conditions Section */}
          <div>
            <div className="text-xs font-medium text-gray-500 uppercase tracking-wide mb-2">Conditions</div>
            <div className="space-y-2">
              {ruleComponents.filter(c => c.type === 'condition').map((component) => (
                <div
                  key={component.id}
                  className={getPaletteStyle(component.type)}
                  draggable
                  onDragStart={(e) => handleDragStart(e, component)}
                >
                  <span className="text-sm mr-2">{component.icon}</span>
                  <span className="text-xs font-medium text-gray-700">{component.label}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Logic Operators */}
          <div>
            <div className="text-xs font-medium text-gray-500 uppercase tracking-wide mb-2">Logic</div>
            <div className="space-y-2">
              {ruleComponents.filter(c => c.type === 'operator').map((component) => (
                <div
                  key={component.id}
                  className={getPaletteStyle(component.type)}
                  draggable
                  onDragStart={(e) => handleDragStart(e, component)}
                >
                  <span className="text-sm mr-2 font-bold text-purple-600">{component.icon}</span>
                  <span className="text-xs font-medium text-purple-700">{component.label}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Actions */}
          <div>
            <div className="text-xs font-medium text-gray-500 uppercase tracking-wide mb-2">Actions</div>
            <div className="space-y-2">
              {ruleComponents.filter(c => c.type === 'action').map((component) => (
                <div
                  key={component.id}
                  className={getPaletteStyle(component.type)}
                  draggable
                  onDragStart={(e) => handleDragStart(e, component)}
                >
                  <span className="text-sm mr-2">{component.icon}</span>
                  <span className="text-xs font-medium text-red-700">{component.label}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Rule Canvas */}
      <div className="col-span-6 bg-white rounded-lg border-2 border-dashed border-gray-300 p-6 relative min-h-[400px]"
           onDragOver={handleDragOver}
           onDrop={handleDrop}>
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
            <div className="space-y-3">
              {droppedComponents.map((component, index) => (
                <div
                  key={component.uniqueId}
                  className={getComponentStyle(component.type, selectedComponent === component.uniqueId)}
                  onClick={() => setSelectedComponent(component.uniqueId)}
                >
                  <div className="flex items-center gap-2">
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
                        removeComponent(component.uniqueId);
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
              ))}
            </div>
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
      </div>

      {/* Properties Panel */}
      <div className="col-span-3 bg-white rounded-lg border border-gray-200 p-4 h-fit">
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
                droppedComponents.find(c => c.uniqueId === selectedComponent)?.label || 'Unknown component'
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
  );
}