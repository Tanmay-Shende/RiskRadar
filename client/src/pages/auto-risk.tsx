import React, { useState } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Slider } from '@/components/ui/slider';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import { Bot, CreditCard, ShoppingCart, Globe, Clock, Zap, Settings, Shield, AlertTriangle, ChevronRight } from 'lucide-react';
import { 
  Select, 
  SelectContent, 
  SelectGroup, 
  SelectItem, 
  SelectLabel, 
  SelectTrigger, 
  SelectValue 
} from '@/components/ui/select';
import { 
  RadioGroup, 
  RadioGroupItem 
} from '@/components/ui/radio-group';
import { Label } from '@/components/ui/label';
import { Progress } from '@/components/ui/progress';

// Accordion for toggle sections
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

// Types
type RiskCategory = 'ecommerce' | 'financial' | 'geographic' | 'newCustomers';
type RiskLevel = 'aggressive' | 'balanced' | 'conservative';

interface RiskProfile {
  category: RiskCategory;
  target: number;
  currentMetric: number;
  riskLevel: RiskLevel;
  isEnabled: boolean;
  customInstructions?: string;
}

// Helper functions
const calculateEffectiveness = (current: number, target: number): number => {
  if (current <= target) return 100;
  
  // The higher the difference, the lower the effectiveness
  const ratio = target / current;
  return Math.max(0, Math.min(100, ratio * 100));
};

const formatBasisPoints = (value: number): string => {
  return `${value} bps`;
};

export default function AutoRiskProtect() {
  // State for natural language input
  const [naturalLanguageInput, setNaturalLanguageInput] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [processingMessage, setProcessingMessage] = useState('');

  // State for risk profiles
  const [riskProfiles, setRiskProfiles] = useState<Record<RiskCategory, RiskProfile>>({
    ecommerce: {
      category: 'ecommerce',
      target: 8, // 8 basis points
      currentMetric: 15, // 15 basis points
      riskLevel: 'balanced',
      isEnabled: true,
    },
    financial: {
      category: 'financial',
      target: 5, // 5 basis points
      currentMetric: 7, // 7 basis points
      riskLevel: 'conservative',
      isEnabled: false,
    },
    geographic: {
      category: 'geographic',
      target: 12, // 12 basis points
      currentMetric: 25, // 25 basis points
      riskLevel: 'balanced',
      isEnabled: false,
    },
    newCustomers: {
      category: 'newCustomers',
      target: 20, // 20 basis points
      currentMetric: 32, // 32 basis points
      riskLevel: 'aggressive',
      isEnabled: false,
    },
  });

  // Function to handle natural language processing
  const handleNaturalLanguageSubmit = () => {
    if (!naturalLanguageInput.trim()) return;

    setIsProcessing(true);
    setProcessingMessage('Processing your request...');

    // This is a simulation of processing - in a real app this would call an API
    setTimeout(() => {
      const updatedProfiles = { ...riskProfiles };
      
      // Simple parsing logic based on keywords (this would be more sophisticated in a real app)
      const input = naturalLanguageInput.toLowerCase();
      
      if (input.includes('ecommerce') || input.includes('e-commerce')) {
        const bpsMatch = input.match(/(\d+)\s*(?:basis points|bps)/i);
        if (bpsMatch && bpsMatch[1]) {
          const targetBps = parseInt(bpsMatch[1], 10);
          updatedProfiles.ecommerce.target = targetBps;
          updatedProfiles.ecommerce.isEnabled = true;
        }
        
        if (input.includes('aggressive')) {
          updatedProfiles.ecommerce.riskLevel = 'aggressive';
        } else if (input.includes('conservative')) {
          updatedProfiles.ecommerce.riskLevel = 'conservative';
        } else {
          updatedProfiles.ecommerce.riskLevel = 'balanced';
        }
      }
      
      if (input.includes('financial') || input.includes('finance')) {
        updatedProfiles.financial.isEnabled = true;
      }
      
      if (input.includes('geographic') || input.includes('location') || input.includes('regional')) {
        updatedProfiles.geographic.isEnabled = true;
      }
      
      if (input.includes('new customer') || input.includes('new business')) {
        updatedProfiles.newCustomers.isEnabled = true;
      }
      
      // Update the state
      setRiskProfiles(updatedProfiles);
      setIsProcessing(false);
      setProcessingMessage('');
      setNaturalLanguageInput('');
    }, 2000); // 2 second delay to simulate processing
  };

  // Function to update risk profile
  const updateRiskProfile = (category: RiskCategory, changes: Partial<RiskProfile>) => {
    setRiskProfiles(prev => ({
      ...prev,
      [category]: {
        ...prev[category],
        ...changes
      }
    }));
  };

  // Function to get category display name
  const getCategoryDisplayName = (category: RiskCategory): string => {
    switch (category) {
      case 'ecommerce': return 'E-commerce Fraud';
      case 'financial': return 'Financial Transactions';
      case 'geographic': return 'Geographic Risk';
      case 'newCustomers': return 'New Customer Onboarding';
      default: return '';
    }
  };

  // Function to get category icon
  const getCategoryIcon = (category: RiskCategory) => {
    switch (category) {
      case 'ecommerce': return <ShoppingCart className="h-5 w-5 mr-2" />;
      case 'financial': return <CreditCard className="h-5 w-5 mr-2" />;
      case 'geographic': return <Globe className="h-5 w-5 mr-2" />;
      case 'newCustomers': return <Clock className="h-5 w-5 mr-2" />;
      default: return null;
    }
  };

  // Render the risk profile card
  const renderRiskProfileCard = (profile: RiskProfile) => {
    const effectiveness = calculateEffectiveness(profile.currentMetric, profile.target);
    
    return (
      <Card key={profile.category} className={profile.isEnabled ? 'border-blue-500' : 'opacity-70'}>
        <CardHeader className="pb-3">
          <div className="flex justify-between items-center">
            <div className="flex items-center">
              {getCategoryIcon(profile.category)}
              <CardTitle className="text-lg">{getCategoryDisplayName(profile.category)}</CardTitle>
            </div>
            <Switch 
              checked={profile.isEnabled}
              onCheckedChange={(checked) => updateRiskProfile(profile.category, { isEnabled: checked })}
            />
          </div>
          <CardDescription>
            Current: {formatBasisPoints(profile.currentMetric)} | Target: {formatBasisPoints(profile.target)}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div>
              <div className="flex justify-between mb-1">
                <span className="text-sm font-medium">Risk Reduction Effectiveness</span>
                <span className="text-sm font-medium">{effectiveness.toFixed(0)}%</span>
              </div>
              <Progress value={effectiveness} className="h-2" />
            </div>
            
            <div className="space-y-1">
              <Label>Target Fraud Rate (basis points)</Label>
              <div className="flex items-center gap-2">
                <Slider 
                  value={[profile.target]} 
                  min={1} 
                  max={50} 
                  step={1}
                  onValueChange={(values) => updateRiskProfile(profile.category, { target: values[0] })}
                  disabled={!profile.isEnabled}
                />
                <Input 
                  type="number" 
                  value={profile.target} 
                  onChange={(e) => updateRiskProfile(profile.category, { target: parseInt(e.target.value) || 1 })}
                  className="w-16"
                  disabled={!profile.isEnabled}
                />
              </div>
            </div>
            
            <div className="space-y-1">
              <Label>Risk Appetite</Label>
              <RadioGroup 
                value={profile.riskLevel} 
                onValueChange={(value: RiskLevel) => updateRiskProfile(profile.category, { riskLevel: value })}
                disabled={!profile.isEnabled}
              >
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="conservative" id={`${profile.category}-conservative`} />
                  <Label htmlFor={`${profile.category}-conservative`} className="cursor-pointer">Conservative</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="balanced" id={`${profile.category}-balanced`} />
                  <Label htmlFor={`${profile.category}-balanced`} className="cursor-pointer">Balanced</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="aggressive" id={`${profile.category}-aggressive`} />
                  <Label htmlFor={`${profile.category}-aggressive`} className="cursor-pointer">Aggressive</Label>
                </div>
              </RadioGroup>
            </div>
            
            <Accordion type="single" collapsible>
              <AccordionItem value="advanced">
                <AccordionTrigger className="py-1 text-sm">Advanced Settings</AccordionTrigger>
                <AccordionContent>
                  <div className="space-y-3">
                    <div>
                      <Label>Custom Instructions</Label>
                      <Textarea 
                        placeholder="Add specific instructions for this risk category..."
                        value={profile.customInstructions || ''}
                        onChange={(e) => updateRiskProfile(profile.category, { customInstructions: e.target.value })}
                        disabled={!profile.isEnabled}
                      />
                    </div>
                    
                    <Button 
                      variant="outline" 
                      size="sm"
                      disabled={!profile.isEnabled}
                    >
                      <Settings className="h-4 w-4 mr-1" /> Advanced Configuration
                    </Button>
                  </div>
                </AccordionContent>
              </AccordionItem>
            </Accordion>
          </div>
        </CardContent>
      </Card>
    );
  };

  return (
    <div className="container mx-auto py-6">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-2xl font-bold">Auto Risk Protect</h1>
          <p className="text-muted-foreground">
            Configure your automated risk protection settings
          </p>
        </div>
        <div className="flex items-center">
          <Badge variant="outline" className="mr-2 bg-amber-50 border-amber-200 text-amber-700">
            <AlertTriangle className="h-3 w-3 mr-1" /> Beta
          </Badge>
          <Badge variant="outline" className="bg-blue-50 border-blue-200 text-blue-700">
            <Shield className="h-3 w-3 mr-1" /> AI-Powered
          </Badge>
        </div>
      </div>

      <Tabs defaultValue="visual">
        <TabsList className="mb-4">
          <TabsTrigger value="visual">Visual Configuration</TabsTrigger>
          <TabsTrigger value="language">Natural Language</TabsTrigger>
        </TabsList>
        
        <TabsContent value="visual" className="space-y-6">
          <div className="grid md:grid-cols-2 gap-6">
            {Object.values(riskProfiles).map(profile => renderRiskProfileCard(profile))}
          </div>
          
          <div className="flex justify-end">
            <Button className="ml-2">
              <Zap className="h-4 w-4 mr-2" /> Apply Settings
            </Button>
          </div>
        </TabsContent>
        
        <TabsContent value="language" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Bot className="h-5 w-5 mr-2" /> Natural Language Configuration
              </CardTitle>
              <CardDescription>
                Simply describe what you want to achieve, and we'll configure the right settings for you.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <Textarea 
                  placeholder="Example: I want to reduce my ecommerce fraud to 5 basis points with a conservative approach, and also automate my geographic risk management."
                  value={naturalLanguageInput}
                  onChange={(e) => setNaturalLanguageInput(e.target.value)}
                  className="min-h-[120px]"
                />
                
                <div className="flex justify-between items-center">
                  <div>
                    {isProcessing && (
                      <p className="text-sm text-blue-600 animate-pulse">
                        {processingMessage}
                      </p>
                    )}
                  </div>
                  <Button onClick={handleNaturalLanguageSubmit} disabled={isProcessing}>
                    Process <ChevronRight className="h-4 w-4 ml-1" />
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader>
              <CardTitle>Example Commands</CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2">
                <li className="text-sm cursor-pointer hover:text-blue-600" onClick={() => setNaturalLanguageInput("I want to reduce my ecommerce fraud to 5 basis points with a conservative approach")}>
                  "I want to reduce my ecommerce fraud to 5 basis points with a conservative approach"
                </li>
                <li className="text-sm cursor-pointer hover:text-blue-600" onClick={() => setNaturalLanguageInput("Automate new customer risk management with an aggressive stance targeting 15 bps")}>
                  "Automate new customer risk management with an aggressive stance targeting 15 bps"
                </li>
                <li className="text-sm cursor-pointer hover:text-blue-600" onClick={() => setNaturalLanguageInput("Enable all categories and apply a balanced approach across the board")}>
                  "Enable all categories and apply a balanced approach across the board"
                </li>
                <li className="text-sm cursor-pointer hover:text-blue-600" onClick={() => setNaturalLanguageInput("Target 10 basis points fraud rate for all transaction types")}>
                  "Target 10 basis points fraud rate for all transaction types"
                </li>
              </ul>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}