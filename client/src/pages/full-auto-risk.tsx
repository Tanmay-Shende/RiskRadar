import React, { useState, useEffect } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import { 
  ShieldCheck, 
  Zap, 
  Shield, 
  Bot, 
  AlertTriangle, 
  ChevronRight,
  Globe,
  CreditCard, 
  ShoppingCart, 
  Clock,
  Lightbulb,
  Lock,
  Eye,
  Check,
  X,
  ArrowRight,
  ChevronDown,
  RefreshCw
} from 'lucide-react';
import { Slider } from '@/components/ui/slider';
import { Progress } from '@/components/ui/progress';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs";

// Types (copied from auto-risk.tsx for consistency)
type RiskCategory = 'ecommerce' | 'financial' | 'geographic' | 'newCustomers';
type RiskLevel = 'aggressive' | 'balanced' | 'conservative';
type RiskIntensity = 'light' | 'standard' | 'full';
type AutoPilotLevel = 'standard' | 'enhanced' | 'full';

interface Region {
  id: string;
  name: string;
  riskLevel: number; // 0-100 risk score
}

interface Country {
  id: string;
  name: string;
  regions: Region[];
}

interface GeographicSettings {
  selectedCountries: string[];
  selectedRegions: string[];
}

interface RiskProfile {
  category: RiskCategory;
  target: number;
  currentMetric: number;
  riskLevel: RiskLevel;
  riskIntensity: RiskIntensity;
  sliderValue: number; // Store the exact slider position
  isEnabled: boolean;
  customInstructions?: string;
  geographicSettings?: GeographicSettings;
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

// Mock data for global regions
const countries: Country[] = [
  {
    id: 'na',
    name: 'North America',
    regions: [
      { id: 'na-us', name: 'United States', riskLevel: 25 },
      { id: 'na-ca', name: 'Canada', riskLevel: 18 },
      { id: 'na-mx', name: 'Mexico', riskLevel: 32 },
    ]
  },
  {
    id: 'latam',
    name: 'Latin America',
    regions: [
      { id: 'latam-br', name: 'Brazil', riskLevel: 45 },
      { id: 'latam-mx', name: 'Mexico', riskLevel: 38 },
      { id: 'latam-co', name: 'Colombia', riskLevel: 42 },
      { id: 'latam-ar', name: 'Argentina', riskLevel: 35 },
    ]
  },
  {
    id: 'eu',
    name: 'Europe',
    regions: [
      { id: 'eu-uk', name: 'United Kingdom', riskLevel: 22 },
      { id: 'eu-fr', name: 'France', riskLevel: 24 },
      { id: 'eu-de', name: 'Germany', riskLevel: 18 },
      { id: 'eu-it', name: 'Italy', riskLevel: 28 },
    ]
  },
  {
    id: 'apac',
    name: 'Asia Pacific',
    regions: [
      { id: 'apac-jp', name: 'Japan', riskLevel: 15 },
      { id: 'apac-cn', name: 'China', riskLevel: 38 },
      { id: 'apac-au', name: 'Australia', riskLevel: 24 },
      { id: 'apac-in', name: 'India', riskLevel: 42 },
    ]
  },
  {
    id: 'mea',
    name: 'Middle East & Africa',
    regions: [
      { id: 'mea-ae', name: 'UAE', riskLevel: 32 },
      { id: 'mea-za', name: 'South Africa', riskLevel: 40 },
      { id: 'mea-eg', name: 'Egypt', riskLevel: 38 },
      { id: 'mea-sa', name: 'Saudi Arabia', riskLevel: 30 },
    ]
  },
];

// Tesla FSD-inspired color scheme
const colors = {
  primary: '#3E6AE1', // Blue similar to Tesla's UI
  success: '#00A651', // Green for positive states
  warning: '#FBB829', // Amber/yellow for caution
  danger: '#E82127', // Tesla red for critical items
  light: '#F4F4F4', // Light background
  dark: '#171A20', // Dark text/bg
  gray: '#EAEAEA', // Light gray for inactive items
};

export default function FullAutoRiskProtect() {
  // State for auto-pilot level
  const [autopilotLevel, setAutopilotLevel] = useState<AutoPilotLevel>('standard');
  const [riskScore, setRiskScore] = useState(78);
  const [naturalLanguageInput, setNaturalLanguageInput] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [processingMessage, setProcessingMessage] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<RiskCategory>('ecommerce');
  const [showDetailed, setShowDetailed] = useState(false);
  const [simulatedFraudReduction, setSimulatedFraudReduction] = useState(34);
  const [showFullRiskSettings, setShowFullRiskSettings] = useState(false);
  
  // State for risk profiles (same as the original page)
  const [riskProfiles, setRiskProfiles] = useState<Record<RiskCategory, RiskProfile>>({
    ecommerce: {
      category: 'ecommerce',
      target: 8, // 8 basis points
      currentMetric: 15, // 15 basis points
      riskLevel: 'balanced',
      riskIntensity: 'standard',
      sliderValue: 50,
      isEnabled: true,
    },
    financial: {
      category: 'financial',
      target: 5, // 5 basis points
      currentMetric: 7, // 7 basis points
      riskLevel: 'conservative',
      riskIntensity: 'standard',
      sliderValue: 16,
      isEnabled: false,
    },
    geographic: {
      category: 'geographic',
      target: 12, // 12 basis points
      currentMetric: 25, // 25 basis points
      riskLevel: 'balanced',
      riskIntensity: 'standard',
      sliderValue: 50,
      isEnabled: false,
      geographicSettings: {
        selectedCountries: ['na', 'eu', 'apac'],
        selectedRegions: ['na-us', 'eu-uk', 'apac-au']
      }
    },
    newCustomers: {
      category: 'newCustomers',
      target: 20, // 20 basis points
      currentMetric: 32, // 32 basis points
      riskLevel: 'aggressive',
      riskIntensity: 'standard',
      sliderValue: 84,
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
          updatedProfiles.ecommerce.riskIntensity = 'standard';
          updatedProfiles.ecommerce.sliderValue = 84;
        } else if (input.includes('conservative')) {
          updatedProfiles.ecommerce.riskLevel = 'conservative';
          updatedProfiles.ecommerce.riskIntensity = 'standard';
          updatedProfiles.ecommerce.sliderValue = 16;
        } else {
          updatedProfiles.ecommerce.riskLevel = 'balanced';
          updatedProfiles.ecommerce.riskIntensity = 'standard';
          updatedProfiles.ecommerce.sliderValue = 50;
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
      // Simulate fraud reduction changes
      setSimulatedFraudReduction(Math.floor(Math.random() * 20) + 25); // Random between 25-45%
      setIsProcessing(false);
      setProcessingMessage('');
      setNaturalLanguageInput('');
    }, 2000); // 2 second delay to simulate processing
  };
  
  // Function to update risk profile (copied from original)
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
      case 'ecommerce': return <ShoppingCart className="h-5 w-5" />;
      case 'financial': return <CreditCard className="h-5 w-5" />;
      case 'geographic': return <Globe className="h-5 w-5" />;
      case 'newCustomers': return <Clock className="h-5 w-5" />;
      default: return null;
    }
  };

  // Tesla-like Slider UI component
  interface TeslaSliderProps {
    value: number;
    onChange: (values: number[]) => void;
    min?: number;
    max?: number;
    step?: number;
    disabled?: boolean;
    className?: string;
  }
  
  const TeslaSlider = ({ 
    value, 
    onChange, 
    min = 0, 
    max = 100, 
    step = 1, 
    disabled = false, 
    className = "" 
  }: TeslaSliderProps) => {
    return (
      <div className={`relative ${className}`}>
        <Slider
          value={[value]}
          min={min}
          max={max}
          step={step}
          onValueChange={onChange}
          disabled={disabled}
          className="my-4"
        />
        <div className="absolute left-0 right-0 top-1/2 transform -translate-y-1/2 z-0 flex justify-between px-1 -mt-1 pointer-events-none">
          <div className="w-3 h-3 rounded-full bg-gray-300"></div>
          <div className="w-3 h-3 rounded-full bg-gray-300"></div>
          <div className="w-3 h-3 rounded-full bg-gray-300"></div>
        </div>
      </div>
    );
  };

  // Calculate overall system effectiveness based on active risk profiles
  const calculateOverallEffectiveness = () => {
    const activeProfiles = Object.values(riskProfiles).filter(p => p.isEnabled);
    if (activeProfiles.length === 0) return 0;
    
    const sum = activeProfiles.reduce((acc, profile) => {
      return acc + calculateEffectiveness(profile.currentMetric, profile.target);
    }, 0);
    
    return sum / activeProfiles.length;
  };

  // Function to handle autopilot level change
  const changeAutopilotLevel = (level: AutoPilotLevel) => {
    setAutopilotLevel(level);
    
    // Update all risk profiles based on autopilot level
    const newProfiles = { ...riskProfiles };
    
    Object.keys(newProfiles).forEach(key => {
      const category = key as RiskCategory;
      
      if (level === 'full') {
        // Full = activate all with somewhat aggressive settings
        newProfiles[category].isEnabled = true;
        newProfiles[category].riskLevel = 'balanced';
        newProfiles[category].riskIntensity = 'full';
        newProfiles[category].sliderValue = 67;
      } 
      else if (level === 'enhanced') {
        // Enhanced = activate main categories with balanced settings
        if (category === 'ecommerce' || category === 'financial') {
          newProfiles[category].isEnabled = true;
          newProfiles[category].riskLevel = 'balanced';
          newProfiles[category].riskIntensity = 'standard';
          newProfiles[category].sliderValue = 50;
        } else {
          newProfiles[category].isEnabled = false;
        }
      } 
      else {
        // Standard = only activate ecommerce with conservative settings
        if (category === 'ecommerce') {
          newProfiles[category].isEnabled = true;
          newProfiles[category].riskLevel = 'conservative';
          newProfiles[category].riskIntensity = 'standard';
          newProfiles[category].sliderValue = 16;
        } else {
          newProfiles[category].isEnabled = false;
        }
      }
    });
    
    setRiskProfiles(newProfiles);
    
    // Update simulated fraud reduction
    if (level === 'full') {
      setSimulatedFraudReduction(Math.floor(Math.random() * 10) + 40); // 40-50%
    } else if (level === 'enhanced') {
      setSimulatedFraudReduction(Math.floor(Math.random() * 10) + 30); // 30-40%
    } else {
      setSimulatedFraudReduction(Math.floor(Math.random() * 10) + 20); // 20-30%
    }
  };
  
  // Effect to simulate risk score change when profiles change
  useEffect(() => {
    const activeProfileCount = Object.values(riskProfiles).filter(p => p.isEnabled).length;
    const newScore = Math.max(40, 100 - (activeProfileCount * 12) - Math.floor(Math.random() * 10));
    setRiskScore(newScore);
  }, [riskProfiles]);

  return (
    <div className="container mx-auto py-6 px-4 md:px-0">
      {/* Tesla-inspired header with risk score */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold" style={{ color: colors.dark }}>
            Full Auto Risk Protect
            <Badge 
              variant="outline" 
              className="ml-2 relative top-[-2px]" 
              style={{ background: colors.light, color: colors.primary, borderColor: colors.primary }}
            >
              BETA
            </Badge>
          </h1>
          <p className="text-muted-foreground mt-1">
            Intelligent risk management powered by advanced AI
          </p>
        </div>
        
        <div className="mt-4 md:mt-0 flex items-center">
          <div className="mr-6 text-right">
            <div className="text-sm text-muted-foreground">Current Risk Score</div>
            <div className="text-3xl font-semibold" style={{ 
              color: riskScore > 70 ? colors.danger : 
                     riskScore > 40 ? colors.warning : colors.success 
            }}>
              {riskScore}
            </div>
          </div>
          
          <div>
            <div className="relative w-16 h-16 rounded-full border-4 border-gray-200 flex items-center justify-center overflow-hidden">
              <div className="absolute inset-0">
                <svg viewBox="0 0 100 100">
                  <circle
                    cx="50"
                    cy="50"
                    r="45"
                    fill="none"
                    stroke="#e6e6e6"
                    strokeWidth="8"
                  />
                  <circle
                    cx="50"
                    cy="50"
                    r="45"
                    fill="none"
                    stroke={
                      riskScore > 70 ? colors.danger : 
                      riskScore > 40 ? colors.warning : colors.success
                    }
                    strokeWidth="8"
                    strokeDasharray={`${(100 - riskScore) * 2.83} 283`}
                    strokeDashoffset="0"
                    transform="rotate(-90 50 50)"
                  />
                </svg>
              </div>
              <ShieldCheck 
                className="h-8 w-8 z-10" 
                style={{ color: riskScore > 70 ? colors.danger : 
                  riskScore > 40 ? colors.warning : colors.success }}
              />
            </div>
          </div>
        </div>
      </div>
      
      {/* Tesla-like autopilot selector */}
      <div className="mb-10">
        <div className="bg-white rounded-xl shadow-lg overflow-hidden border">
          <div className="p-4 md:p-6">
            <div className="flex items-center mb-4">
              <Shield className="h-6 w-6 mr-2 text-blue-500" />
              <h2 className="text-xl font-semibold">Auto Risk Capability</h2>
            </div>
            
            <div className="flex flex-col space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div 
                  className={`
                    p-4 rounded-lg border border-2 cursor-pointer transition-all
                    ${autopilotLevel === 'standard' 
                      ? 'border-blue-500 bg-blue-50' 
                      : 'border-gray-200 hover:border-blue-200'}
                  `}
                  onClick={() => changeAutopilotLevel('standard')}
                >
                  <div className="flex items-center justify-between mb-4">
                    <div className="text-lg font-medium">Standard</div>
                    {autopilotLevel === 'standard' && (
                      <Check className="h-5 w-5 text-blue-500" />
                    )}
                  </div>
                  <div className="text-sm text-gray-500 mb-3">
                    Basic fraud protection focused on e-commerce transactions
                  </div>
                  <div className="flex items-baseline">
                    <div className="text-2xl font-bold mr-1">Included</div>
                  </div>
                </div>
                
                <div 
                  className={`
                    p-4 rounded-lg border border-2 cursor-pointer transition-all
                    ${autopilotLevel === 'enhanced' 
                      ? 'border-blue-500 bg-blue-50' 
                      : 'border-gray-200 hover:border-blue-200'}
                  `}
                  onClick={() => changeAutopilotLevel('enhanced')}
                >
                  <div className="flex items-center justify-between mb-4">
                    <div className="text-lg font-medium">Enhanced</div>
                    {autopilotLevel === 'enhanced' && (
                      <Check className="h-5 w-5 text-blue-500" />
                    )}
                  </div>
                  <div className="text-sm text-gray-500 mb-3">
                    Advanced protection for multiple transaction types
                  </div>
                  <div className="flex items-baseline">
                    <div className="text-2xl font-bold mr-1">$99</div>
                    <div className="text-gray-500">/month</div>
                  </div>
                </div>
                
                <div 
                  className={`
                    p-4 rounded-lg border border-2 cursor-pointer transition-all
                    ${autopilotLevel === 'full' 
                      ? 'border-blue-500 bg-blue-50' 
                      : 'border-gray-200 hover:border-blue-200'}
                  `}
                  onClick={() => changeAutopilotLevel('full')}
                >
                  <div className="flex items-center justify-between mb-4">
                    <div className="text-lg font-medium">Full</div>
                    {autopilotLevel === 'full' && (
                      <Check className="h-5 w-5 text-blue-500" />
                    )}
                  </div>
                  <div className="text-sm text-gray-500 mb-3">
                    Comprehensive protection across all risk categories
                  </div>
                  <div className="flex items-baseline">
                    <div className="text-2xl font-bold mr-1">$199</div>
                    <div className="text-gray-500">/month</div>
                  </div>
                </div>
              </div>
              
              <div className="bg-blue-50 rounded-lg p-4 flex items-center">
                <Zap className="h-6 w-6 text-amber-500 mr-3 flex-shrink-0" />
                <div>
                  <span className="font-medium">Projected fraud reduction:</span> {simulatedFraudReduction}% with {autopilotLevel} autopilot
                </div>
              </div>
            </div>
          </div>
          
          <div className="bg-gray-50 p-4 border-t">
            <div className="flex items-center justify-between">
              <div className="text-sm text-gray-500">
                {autopilotLevel === 'standard' && (
                  <span>Basic fraud protection for e-commerce transactions only</span>
                )}
                {autopilotLevel === 'enhanced' && (
                  <span>Enhanced protection with financial and e-commerce fraud coverage</span>
                )}
                {autopilotLevel === 'full' && (
                  <span>Full protection across all transaction types and geographic regions</span>
                )}
              </div>
              <Button 
                className="relative"
                style={{ backgroundColor: colors.primary }}
                onClick={() => setShowFullRiskSettings(!showFullRiskSettings)}
              >
                {showFullRiskSettings ? 'Hide Details' : 'Customize'}
                <ChevronDown className={`ml-1 h-4 w-4 transition-transform duration-200 ${showFullRiskSettings ? 'transform rotate-180' : ''}`} />
              </Button>
            </div>
          </div>
        </div>
      </div>
      
      {/* Natural Language Command Interface - Tesla dashboard style */}
      <Card className="mb-8 overflow-hidden border rounded-xl shadow-lg">
        <CardContent className="p-0">
          <div className="bg-gray-100 p-4 md:p-6">
            <div className="flex justify-between items-center mb-4">
              <div className="flex items-center">
                <Bot className="h-5 w-5 mr-2 text-blue-500" />
                <div className="text-lg font-medium">Risk Command Center</div>
              </div>
            </div>
            <div className="flex flex-col md:flex-row gap-4">
              <Textarea 
                placeholder="Describe your risk goals, e.g. 'Reduce e-commerce fraud to 5 basis points with a conservative approach'"
                value={naturalLanguageInput}
                onChange={(e) => setNaturalLanguageInput(e.target.value)}
                className="flex-grow min-h-[60px] bg-white rounded-md"
              />
              <Button 
                className="shrink-0 flex items-center" 
                style={{ backgroundColor: colors.primary }}
                onClick={handleNaturalLanguageSubmit}
                disabled={isProcessing}
              >
                {isProcessing ? (
                  <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                ) : (
                  <Zap className="h-4 w-4 mr-2" />
                )}
                Process
              </Button>
            </div>
            <div className="mt-3 text-xs text-gray-500">
              {isProcessing ? (
                <p className="text-blue-600 animate-pulse">{processingMessage}</p>
              ) : (
                <p>Try: "Enable all risk categories with balanced settings" or "Focus on geographic risk in Latin America"</p>
              )}
            </div>
          </div>
        </CardContent>
      </Card>
      
      {/* Quick status cards - Tesla car status style */}
      <div className="mb-10 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {Object.entries(riskProfiles).map(([key, profile]) => {
          const category = key as RiskCategory;
          const effectiveness = calculateEffectiveness(profile.currentMetric, profile.target);
          
          return (
            <Card 
              key={category}
              className={`overflow-hidden transition-all hover:shadow-md ${!profile.isEnabled && 'opacity-60'}`}
            >
              <CardContent className="p-0">
                <div className="p-4">
                  <div className="flex justify-between items-center mb-2">
                    <div className="flex items-center">
                      <div 
                        className="w-8 h-8 rounded-full flex items-center justify-center mr-2" 
                        style={{ 
                          backgroundColor: profile.isEnabled ? 
                            (profile.riskLevel === 'conservative' ? '#e8f5e9' : 
                             profile.riskLevel === 'balanced' ? '#e1f5fe' : 
                             '#fff8e1') : '#f5f5f5',
                          color: profile.isEnabled ? 
                            (profile.riskLevel === 'conservative' ? colors.success : 
                             profile.riskLevel === 'balanced' ? colors.primary : 
                             colors.warning) : '#9e9e9e'
                        }}
                      >
                        {getCategoryIcon(category)}
                      </div>
                      <div className="font-medium">{getCategoryDisplayName(category).split(' ')[0]}</div>
                    </div>
                    <Switch 
                      checked={profile.isEnabled}
                      onCheckedChange={(checked) => updateRiskProfile(category, { isEnabled: checked })}
                    />
                  </div>
                  
                  <div className="mt-2">
                    <div className="flex justify-between text-sm mb-1">
                      <span className="text-gray-500">Current</span>
                      <span className="font-medium">{formatBasisPoints(profile.currentMetric)}</span>
                    </div>
                    <div className="flex justify-between text-sm mb-3">
                      <span className="text-gray-500">Target</span>
                      <span className="font-medium">{formatBasisPoints(profile.target)}</span>
                    </div>
                    
                    <div className="relative h-1 bg-gray-200 rounded-full overflow-hidden">
                      <div 
                        className="absolute top-0 left-0 h-full rounded-full" 
                        style={{
                          width: `${effectiveness}%`,
                          backgroundColor: profile.isEnabled ? 
                            (profile.riskLevel === 'conservative' ? colors.success : 
                             profile.riskLevel === 'balanced' ? colors.primary : 
                             colors.warning) : '#9e9e9e'
                        }}
                      ></div>
                    </div>
                    
                    <div className="flex justify-between items-center mt-2">
                      <span className="text-xs text-gray-500">
                        {profile.riskLevel.charAt(0).toUpperCase() + profile.riskLevel.slice(1)}
                      </span>
                      <span className="text-xs font-medium">
                        {Math.round(effectiveness)}% effective
                      </span>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>
      
      {/* Detailed settings - Shown when customization is clicked */}
      {showFullRiskSettings && (
        <div className="mb-10 space-y-6">
          <div className="bg-white rounded-xl shadow-lg overflow-hidden border">
            <div className="p-6">
              <h2 className="text-xl font-semibold mb-4">Advanced Configuration</h2>
              
              <Tabs defaultValue="general" className="space-y-4">
                <TabsList className="grid grid-cols-4 mb-2">
                  <TabsTrigger value="general">General</TabsTrigger>
                  <TabsTrigger value="ecommerce">E-commerce</TabsTrigger>
                  <TabsTrigger value="financial">Financial</TabsTrigger>
                  <TabsTrigger value="geographic">Geographic</TabsTrigger>
                </TabsList>
                
                <TabsContent value="general" className="space-y-4">
                  <div className="grid gap-4">
                    <div className="border rounded-lg p-4">
                      <h3 className="font-medium mb-2">Overall Risk Sensitivity</h3>
                      <div className="space-y-6">
                        <div>
                          <div className="flex justify-between text-sm mb-1">
                            <span>Conservative</span>
                            <span>Aggressive</span>
                          </div>
                          <TeslaSlider 
                            value={50}
                            onChange={(val: number[]) => console.log(val)}
                            min={0}
                            max={100}
                          />
                        </div>
                        
                        <div className="bg-blue-50 p-3 rounded-md text-sm">
                          <p className="flex items-start">
                            <Lightbulb className="h-4 w-4 mr-2 text-amber-500 flex-shrink-0 mt-0.5" />
                            <span>
                              Adjusting this slider affects the overall sensitivity of your risk system. 
                              More conservative settings reduce false positives but may miss some fraud.
                            </span>
                          </p>
                        </div>
                      </div>
                    </div>
                    
                    <div className="border rounded-lg p-4">
                      <div className="flex justify-between items-center mb-3">
                        <h3 className="font-medium">Risk Types</h3>
                        <Button 
                          variant="outline" 
                          size="sm"
                          onClick={() => {
                            const newProfiles = { ...riskProfiles };
                            Object.keys(newProfiles).forEach(key => {
                              newProfiles[key as RiskCategory].isEnabled = true;
                            });
                            setRiskProfiles(newProfiles);
                          }}
                        >
                          Enable All
                        </Button>
                      </div>
                      
                      <div className="space-y-3">
                        {Object.entries(riskProfiles).map(([key, profile]) => {
                          const category = key as RiskCategory;
                          return (
                            <div key={category} className="flex items-center justify-between p-2 border rounded-md">
                              <div className="flex items-center">
                                <div 
                                  className="w-8 h-8 rounded-full flex items-center justify-center mr-2" 
                                  style={{ 
                                    backgroundColor: profile.isEnabled ? 
                                      (profile.riskLevel === 'conservative' ? '#e8f5e9' : 
                                       profile.riskLevel === 'balanced' ? '#e1f5fe' : 
                                       '#fff8e1') : '#f5f5f5'
                                  }}
                                >
                                  {getCategoryIcon(category)}
                                </div>
                                <div>
                                  <div className="font-medium">{getCategoryDisplayName(category)}</div>
                                  <div className="text-xs text-gray-500">Target: {formatBasisPoints(profile.target)}</div>
                                </div>
                              </div>
                              <Switch 
                                checked={profile.isEnabled}
                                onCheckedChange={(checked) => updateRiskProfile(category, { isEnabled: checked })}
                              />
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                </TabsContent>
                
                <TabsContent value="ecommerce" className="space-y-4">
                  <div className="border rounded-lg p-4">
                    <div className="flex justify-between items-center mb-4">
                      <h3 className="font-medium">E-commerce Fraud Protection</h3>
                      <Switch 
                        checked={riskProfiles.ecommerce.isEnabled}
                        onCheckedChange={(checked) => updateRiskProfile('ecommerce', { isEnabled: checked })}
                      />
                    </div>
                    
                    <div className="space-y-4">
                      <div>
                        <Label className="mb-1 block">Target Fraud Rate (basis points)</Label>
                        <div className="flex gap-2 items-center">
                          <Slider 
                            value={[riskProfiles.ecommerce.target]} 
                            min={1} 
                            max={50} 
                            step={1}
                            onValueChange={(values) => updateRiskProfile('ecommerce', { target: values[0] })}
                            disabled={!riskProfiles.ecommerce.isEnabled}
                            className="flex-grow"
                          />
                          <Input 
                            type="number" 
                            value={riskProfiles.ecommerce.target} 
                            onChange={(e) => updateRiskProfile('ecommerce', { target: parseInt(e.target.value) || 1 })}
                            className="w-16"
                            disabled={!riskProfiles.ecommerce.isEnabled}
                          />
                        </div>
                      </div>
                      
                      <div>
                        <Label className="mb-1 block">Risk Level</Label>
                        <div className="grid grid-cols-3 gap-2">
                          <Button 
                            variant={riskProfiles.ecommerce.riskLevel === 'conservative' ? 'default' : 'outline'}
                            onClick={() => updateRiskProfile('ecommerce', { 
                              riskLevel: 'conservative',
                              riskIntensity: 'standard',
                              sliderValue: 16
                            })}
                            disabled={!riskProfiles.ecommerce.isEnabled}
                            className={riskProfiles.ecommerce.riskLevel === 'conservative' ? 'bg-green-600' : ''}
                          >
                            Conservative
                          </Button>
                          <Button 
                            variant={riskProfiles.ecommerce.riskLevel === 'balanced' ? 'default' : 'outline'}
                            onClick={() => updateRiskProfile('ecommerce', { 
                              riskLevel: 'balanced',
                              riskIntensity: 'standard',
                              sliderValue: 50
                            })}
                            disabled={!riskProfiles.ecommerce.isEnabled}
                            className={riskProfiles.ecommerce.riskLevel === 'balanced' ? 'bg-blue-600' : ''}
                          >
                            Balanced
                          </Button>
                          <Button 
                            variant={riskProfiles.ecommerce.riskLevel === 'aggressive' ? 'default' : 'outline'}
                            onClick={() => updateRiskProfile('ecommerce', { 
                              riskLevel: 'aggressive', 
                              riskIntensity: 'standard',
                              sliderValue: 84
                            })}
                            disabled={!riskProfiles.ecommerce.isEnabled}
                            className={riskProfiles.ecommerce.riskLevel === 'aggressive' ? 'bg-amber-600' : ''}
                          >
                            Aggressive
                          </Button>
                        </div>
                      </div>
                      
                      <div>
                        <Label className="mb-1 block">Fine-Tuning</Label>
                        <TeslaSlider 
                          value={riskProfiles.ecommerce.sliderValue}
                          onChange={(values) => {
                            // Determine risk level and intensity based on slider position
                            const value = values[0];
                            let level: RiskLevel;
                            let intensity: RiskIntensity;
                            
                            if (value <= 33) {
                              level = 'conservative';
                              intensity = value <= 11 ? 'light' : value <= 22 ? 'standard' : 'full';
                            } else if (value <= 67) {
                              level = 'balanced';
                              intensity = value <= 44 ? 'light' : value <= 56 ? 'standard' : 'full';
                            } else {
                              level = 'aggressive';
                              intensity = value <= 78 ? 'light' : value <= 89 ? 'standard' : 'full';
                            }
                            
                            updateRiskProfile('ecommerce', { 
                              sliderValue: value,
                              riskLevel: level,
                              riskIntensity: intensity
                            });
                          }}
                          disabled={!riskProfiles.ecommerce.isEnabled}
                        />
                        <div className="flex items-center justify-between text-xs">
                          <span className={riskProfiles.ecommerce.riskLevel === 'conservative' ? 'text-green-600 font-medium' : ''}>Conservation</span>
                          <span className={riskProfiles.ecommerce.riskLevel === 'balanced' ? 'text-blue-600 font-medium' : ''}>Balanced</span>
                          <span className={riskProfiles.ecommerce.riskLevel === 'aggressive' ? 'text-amber-600 font-medium' : ''}>Aggressive</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </TabsContent>
                
                <TabsContent value="financial" className="space-y-4">
                  <div className="border rounded-lg p-4">
                    <div className="flex justify-between items-center mb-4">
                      <h3 className="font-medium">Financial Transaction Protection</h3>
                      <Switch 
                        checked={riskProfiles.financial.isEnabled}
                        onCheckedChange={(checked) => updateRiskProfile('financial', { isEnabled: checked })}
                      />
                    </div>
                    
                    <div className="space-y-4">
                      <div>
                        <Label className="mb-1 block">Target Fraud Rate (basis points)</Label>
                        <div className="flex gap-2 items-center">
                          <Slider 
                            value={[riskProfiles.financial.target]} 
                            min={1} 
                            max={50} 
                            step={1}
                            onValueChange={(values) => updateRiskProfile('financial', { target: values[0] })}
                            disabled={!riskProfiles.financial.isEnabled}
                            className="flex-grow"
                          />
                          <Input 
                            type="number" 
                            value={riskProfiles.financial.target} 
                            onChange={(e) => updateRiskProfile('financial', { target: parseInt(e.target.value) || 1 })}
                            className="w-16"
                            disabled={!riskProfiles.financial.isEnabled}
                          />
                        </div>
                      </div>
                      
                      <div>
                        <Label className="mb-1 block">Risk Level</Label>
                        <div className="grid grid-cols-3 gap-2">
                          <Button 
                            variant={riskProfiles.financial.riskLevel === 'conservative' ? 'default' : 'outline'}
                            onClick={() => updateRiskProfile('financial', { 
                              riskLevel: 'conservative',
                              riskIntensity: 'standard',
                              sliderValue: 16
                            })}
                            disabled={!riskProfiles.financial.isEnabled}
                            className={riskProfiles.financial.riskLevel === 'conservative' ? 'bg-green-600' : ''}
                          >
                            Conservative
                          </Button>
                          <Button 
                            variant={riskProfiles.financial.riskLevel === 'balanced' ? 'default' : 'outline'}
                            onClick={() => updateRiskProfile('financial', { 
                              riskLevel: 'balanced',
                              riskIntensity: 'standard',
                              sliderValue: 50
                            })}
                            disabled={!riskProfiles.financial.isEnabled}
                            className={riskProfiles.financial.riskLevel === 'balanced' ? 'bg-blue-600' : ''}
                          >
                            Balanced
                          </Button>
                          <Button 
                            variant={riskProfiles.financial.riskLevel === 'aggressive' ? 'default' : 'outline'}
                            onClick={() => updateRiskProfile('financial', { 
                              riskLevel: 'aggressive', 
                              riskIntensity: 'standard',
                              sliderValue: 84
                            })}
                            disabled={!riskProfiles.financial.isEnabled}
                            className={riskProfiles.financial.riskLevel === 'aggressive' ? 'bg-amber-600' : ''}
                          >
                            Aggressive
                          </Button>
                        </div>
                      </div>
                      
                      <div>
                        <Label className="mb-1 block">Fine-Tuning</Label>
                        <TeslaSlider 
                          value={riskProfiles.financial.sliderValue}
                          onChange={(values) => {
                            const value = values[0];
                            let level: RiskLevel;
                            let intensity: RiskIntensity;
                            
                            if (value <= 33) {
                              level = 'conservative';
                              intensity = value <= 11 ? 'light' : value <= 22 ? 'standard' : 'full';
                            } else if (value <= 67) {
                              level = 'balanced';
                              intensity = value <= 44 ? 'light' : value <= 56 ? 'standard' : 'full';
                            } else {
                              level = 'aggressive';
                              intensity = value <= 78 ? 'light' : value <= 89 ? 'standard' : 'full';
                            }
                            
                            updateRiskProfile('financial', { 
                              sliderValue: value,
                              riskLevel: level,
                              riskIntensity: intensity
                            });
                          }}
                          disabled={!riskProfiles.financial.isEnabled}
                        />
                        <div className="flex items-center justify-between text-xs">
                          <span className={riskProfiles.financial.riskLevel === 'conservative' ? 'text-green-600 font-medium' : ''}>Conservation</span>
                          <span className={riskProfiles.financial.riskLevel === 'balanced' ? 'text-blue-600 font-medium' : ''}>Balanced</span>
                          <span className={riskProfiles.financial.riskLevel === 'aggressive' ? 'text-amber-600 font-medium' : ''}>Aggressive</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </TabsContent>
                
                <TabsContent value="geographic" className="space-y-4">
                  <div className="border rounded-lg p-4">
                    <div className="flex justify-between items-center mb-4">
                      <h3 className="font-medium">Geographic Risk Protection</h3>
                      <Switch 
                        checked={riskProfiles.geographic.isEnabled}
                        onCheckedChange={(checked) => updateRiskProfile('geographic', { isEnabled: checked })}
                      />
                    </div>
                    
                    <div className="space-y-4">
                      <div>
                        <Label className="mb-1 block">Target Fraud Rate (basis points)</Label>
                        <div className="flex gap-2 items-center">
                          <Slider 
                            value={[riskProfiles.geographic.target]} 
                            min={1} 
                            max={50} 
                            step={1}
                            onValueChange={(values) => updateRiskProfile('geographic', { target: values[0] })}
                            disabled={!riskProfiles.geographic.isEnabled}
                            className="flex-grow"
                          />
                          <Input 
                            type="number" 
                            value={riskProfiles.geographic.target} 
                            onChange={(e) => updateRiskProfile('geographic', { target: parseInt(e.target.value) || 1 })}
                            className="w-16"
                            disabled={!riskProfiles.geographic.isEnabled}
                          />
                        </div>
                      </div>
                      
                      <div>
                        <Label className="mb-1 block">Risk Level</Label>
                        <div className="grid grid-cols-3 gap-2">
                          <Button 
                            variant={riskProfiles.geographic.riskLevel === 'conservative' ? 'default' : 'outline'}
                            onClick={() => updateRiskProfile('geographic', { 
                              riskLevel: 'conservative',
                              riskIntensity: 'standard',
                              sliderValue: 16
                            })}
                            disabled={!riskProfiles.geographic.isEnabled}
                            className={riskProfiles.geographic.riskLevel === 'conservative' ? 'bg-green-600' : ''}
                          >
                            Conservative
                          </Button>
                          <Button 
                            variant={riskProfiles.geographic.riskLevel === 'balanced' ? 'default' : 'outline'}
                            onClick={() => updateRiskProfile('geographic', { 
                              riskLevel: 'balanced',
                              riskIntensity: 'standard',
                              sliderValue: 50
                            })}
                            disabled={!riskProfiles.geographic.isEnabled}
                            className={riskProfiles.geographic.riskLevel === 'balanced' ? 'bg-blue-600' : ''}
                          >
                            Balanced
                          </Button>
                          <Button 
                            variant={riskProfiles.geographic.riskLevel === 'aggressive' ? 'default' : 'outline'}
                            onClick={() => updateRiskProfile('geographic', { 
                              riskLevel: 'aggressive', 
                              riskIntensity: 'standard',
                              sliderValue: 84
                            })}
                            disabled={!riskProfiles.geographic.isEnabled}
                            className={riskProfiles.geographic.riskLevel === 'aggressive' ? 'bg-amber-600' : ''}
                          >
                            Aggressive
                          </Button>
                        </div>
                      </div>
                      
                      <div>
                        <Label className="mb-1 block">Selected Regions</Label>
                        <div className="bg-gray-50 p-3 rounded-md flex flex-wrap gap-2 min-h-[50px]">
                          {riskProfiles.geographic.geographicSettings?.selectedRegions.map(regionId => {
                            // Find the region in our countries data
                            const regionInfo = countries
                              .flatMap(country => country.regions)
                              .find(region => region.id === regionId);
                            
                            return regionInfo ? (
                              <Badge 
                                key={regionId} 
                                variant="outline" 
                                className="flex items-center gap-1.5 bg-white text-gray-700 shadow-sm"
                              >
                                <div 
                                  className="w-2 h-2 rounded-full"
                                  style={{ 
                                    backgroundColor: `rgba(${Math.min(255, regionInfo.riskLevel * 5)}, ${Math.max(0, 255 - regionInfo.riskLevel * 5)}, 0, 0.8)` 
                                  }}
                                />
                                {regionInfo.name}
                                <X 
                                  className="h-3 w-3 ml-1 cursor-pointer" 
                                  onClick={() => {
                                    const updatedRegions = riskProfiles.geographic.geographicSettings?.selectedRegions.filter(id => id !== regionId) || [];
                                    updateRiskProfile('geographic', {
                                      geographicSettings: {
                                        ...riskProfiles.geographic.geographicSettings!,
                                        selectedRegions: updatedRegions
                                      }
                                    });
                                  }}
                                />
                              </Badge>
                            ) : null;
                          })}
                          
                          {(!riskProfiles.geographic.geographicSettings?.selectedRegions.length) && (
                            <span className="text-sm text-muted-foreground flex-grow text-center pt-2">No regions selected</span>
                          )}
                        </div>
                      </div>
                      
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <Label className="mb-1 block">Global Regions</Label>
                          <Select
                            value=""
                            onValueChange={(value) => {
                              if (value && !riskProfiles.geographic.geographicSettings?.selectedCountries.includes(value)) {
                                updateRiskProfile('geographic', {
                                  geographicSettings: {
                                    ...riskProfiles.geographic.geographicSettings!,
                                    selectedCountries: [...(riskProfiles.geographic.geographicSettings?.selectedCountries || []), value]
                                  }
                                });
                              }
                            }}
                            disabled={!riskProfiles.geographic.isEnabled}
                          >
                            <SelectTrigger>
                              <SelectValue placeholder="Select region" />
                            </SelectTrigger>
                            <SelectContent>
                              {countries.map(country => (
                                <SelectItem key={country.id} value={country.id}>
                                  {country.name}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>
                        
                        <div>
                          <Label className="mb-1 block">Countries</Label>
                          <Select
                            value=""
                            onValueChange={(value) => {
                              if (value && !riskProfiles.geographic.geographicSettings?.selectedRegions.includes(value)) {
                                updateRiskProfile('geographic', {
                                  geographicSettings: {
                                    ...riskProfiles.geographic.geographicSettings!,
                                    selectedRegions: [...(riskProfiles.geographic.geographicSettings?.selectedRegions || []), value]
                                  }
                                });
                              }
                            }}
                            disabled={!riskProfiles.geographic.isEnabled}
                          >
                            <SelectTrigger>
                              <SelectValue placeholder="Select country" />
                            </SelectTrigger>
                            <SelectContent>
                              {countries
                                .filter(country => riskProfiles.geographic.geographicSettings?.selectedCountries.includes(country.id))
                                .flatMap(country => 
                                  country.regions.map(region => (
                                    <SelectItem key={region.id} value={region.id}>
                                      <div className="flex items-center gap-2">
                                        <div 
                                          className="w-2 h-2 rounded-full"
                                          style={{ 
                                            backgroundColor: `rgba(${Math.min(255, region.riskLevel * 5)}, ${Math.max(0, 255 - region.riskLevel * 5)}, 0, 0.8)` 
                                          }}
                                        />
                                        {region.name}
                                      </div>
                                    </SelectItem>
                                  ))
                                )
                              }
                            </SelectContent>
                          </Select>
                        </div>
                      </div>
                      
                      <div>
                        <Label className="mb-1 block">Selected Global Regions</Label>
                        <div className="flex flex-wrap gap-1.5 mt-1.5">
                          {riskProfiles.geographic.geographicSettings?.selectedCountries.map(countryId => {
                            const country = countries.find(c => c.id === countryId);
                            return country ? (
                              <Badge 
                                key={countryId} 
                                variant="outline"
                                className="bg-white border-gray-200 text-gray-700 flex items-center"
                              >
                                {country.name}
                                <X 
                                  className="h-3 w-3 ml-1 cursor-pointer" 
                                  onClick={() => {
                                    // Remove country and its regions
                                    const countryRegionIds = country.regions.map(r => r.id);
                                    const updatedRegions = riskProfiles.geographic.geographicSettings?.selectedRegions.filter(
                                      id => !countryRegionIds.includes(id)
                                    ) || [];
                                    
                                    updateRiskProfile('geographic', {
                                      geographicSettings: {
                                        selectedCountries: riskProfiles.geographic.geographicSettings?.selectedCountries.filter(
                                          id => id !== countryId
                                        ) || [],
                                        selectedRegions: updatedRegions
                                      }
                                    });
                                  }}
                                />
                              </Badge>
                            ) : null;
                          })}
                        </div>
                      </div>
                    </div>
                  </div>
                </TabsContent>
              </Tabs>
            </div>
            
            <div className="bg-gray-50 p-4 border-t">
              <div className="flex justify-end">
                <Button
                  style={{ backgroundColor: colors.primary }}
                >
                  <Lock className="h-4 w-4 mr-2" />
                  Save Configuration
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}
      
      {/* Footer area with info */}
      <div className="mt-10 mb-4 border-t pt-6">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center">
          <div className="text-sm text-gray-500 mb-4 md:mb-0">
            <p className="flex items-center mb-1">
              <ShieldCheck className="h-4 w-4 mr-2 text-green-500" />
              Auto Risk Protect is currently in beta. Settings will be optimized over time.
            </p>
            <p className="flex items-center">
              <Eye className="h-4 w-4 mr-2 text-blue-500" />
              Your system is actively monitoring for suspicious activities.
            </p>
          </div>
          <Button
            style={{ backgroundColor: colors.dark }}
            className="px-6"
            size="lg"
          >
            Apply Protection Settings
          </Button>
        </div>
      </div>
    </div>
  );
}