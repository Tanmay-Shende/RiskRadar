import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Slider } from '@/components/ui/slider';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import { Bot, CreditCard, ShoppingCart, CreditCard as CardIcon, Banknote, Globe, Building, Map, Clock, Zap, Settings, Shield, AlertTriangle, ChevronRight, Lightbulb, X, PlusCircle, CreditCard as CreditCardIcon, Smartphone, Store, HelpCircle } from 'lucide-react';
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
import { Checkbox } from '@/components/ui/checkbox';

// Accordion for toggle sections
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

// Types
type RiskCategory = 'payment' | 'financial' | 'geographic' | 'cardRange' | 'fullBusiness';
type RiskLevel = 'aggressive' | 'balanced' | 'conservative';
type RiskIntensity = 'light' | 'standard' | 'full';
type PaymentChannel = 'ecommerce' | 'pos' | 'atm' | 'moto' | 'recurring';
type FinancialInstrument = 'credit' | 'debit' | 'bankAccount' | 'wallet' | 'crypto';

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

interface CardRangeItem {
  id: string;
  name: string;
  bin: string;
  issuer: string;
  riskLevel: number;
}

interface PaymentSettings {
  selectedChannels: PaymentChannel[];
}

interface FinancialSettings {
  selectedInstruments: FinancialInstrument[];
}

interface GeographicSettings {
  selectedCountries: string[];
  selectedRegions: string[];
}

interface CardRangeSettings {
  selectedRanges: string[];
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
  paymentSettings?: PaymentSettings;
  financialSettings?: FinancialSettings;
  geographicSettings?: GeographicSettings;
  cardRangeSettings?: CardRangeSettings;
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

// Mock payment channels with descriptions
const paymentChannels: Record<PaymentChannel, {name: string, description: string, icon: React.ReactNode}> = {
  ecommerce: {
    name: 'E-commerce',
    description: 'Online transactions via web or mobile app',
    icon: <ShoppingCart className="h-5 w-5" />
  },
  pos: {
    name: 'Point of Sale',
    description: 'In-store physical transactions',
    icon: <Store className="h-5 w-5" />
  },
  atm: {
    name: 'ATM',
    description: 'Cash withdrawals and deposits',
    icon: <Banknote className="h-5 w-5" />
  },
  moto: {
    name: 'Mail/Telephone Orders',
    description: 'Manual entry transactions',
    icon: <Smartphone className="h-5 w-5" />
  },
  recurring: {
    name: 'Recurring Payments',
    description: 'Subscription and scheduled transactions',
    icon: <Clock className="h-5 w-5" />
  }
};

// Mock financial instruments
const financialInstruments: Record<FinancialInstrument, {name: string, description: string, icon: React.ReactNode}> = {
  credit: {
    name: 'Credit Cards',
    description: 'All credit card transactions',
    icon: <CreditCardIcon className="h-5 w-5" />
  },
  debit: {
    name: 'Debit Cards',
    description: 'All debit card transactions',
    icon: <CardIcon className="h-5 w-5" />
  },
  bankAccount: {
    name: 'Bank Accounts',
    description: 'ACH and direct bank transfers',
    icon: <Building className="h-5 w-5" />
  },
  wallet: {
    name: 'Digital Wallets',
    description: 'PayPal, Apple Pay, Google Pay, etc.',
    icon: <Smartphone className="h-5 w-5" />
  },
  crypto: {
    name: 'Cryptocurrency',
    description: 'Bitcoin, Ethereum, and other crypto payments',
    icon: <Zap className="h-5 w-5" />
  }
};

// Mock card ranges
const cardRanges: CardRangeItem[] = [
  { id: 'visa-premium', name: 'Visa Premium', bin: '4123', issuer: 'Visa', riskLevel: 15 },
  { id: 'visa-business', name: 'Visa Business', bin: '4488', issuer: 'Visa', riskLevel: 25 },
  { id: 'visa-prepaid', name: 'Visa Prepaid', bin: '4853', issuer: 'Visa', riskLevel: 45 },
  { id: 'mc-standard', name: 'Mastercard Standard', bin: '5212', issuer: 'Mastercard', riskLevel: 20 },
  { id: 'mc-world', name: 'Mastercard World', bin: '5412', issuer: 'Mastercard', riskLevel: 18 },
  { id: 'mc-business', name: 'Mastercard Business', bin: '5535', issuer: 'Mastercard', riskLevel: 28 },
  { id: 'amex-green', name: 'Amex Green', bin: '3711', issuer: 'American Express', riskLevel: 22 },
  { id: 'amex-platinum', name: 'Amex Platinum', bin: '3782', issuer: 'American Express', riskLevel: 12 },
  { id: 'discover-it', name: 'Discover It', bin: '6512', issuer: 'Discover', riskLevel: 30 },
];

export default function AutoRiskProtect() {
  // State for natural language input
  const [naturalLanguageInput, setNaturalLanguageInput] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [processingMessage, setProcessingMessage] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<RiskCategory>('payment');
  
  // State for risk request and response
  const [requestPayload, setRequestPayload] = useState<string>(`{
  "transaction_id": "txn_9847362",
  "timestamp": "2025-04-21T14:32:45Z",
  "card_number": "**** **** **** 1234",
  "cardholder_name": "John Doe",
  "merchant": {
    "name": "ElectroMart",
    "location": {
      "city": "Los Angeles",
      "state": "CA",
      "country": "USA"
    },
    "merchant_id": "merch_56789"
  },
  "transaction_amount": 1250.75,
  "currency": "USD",
  "transaction_type": "purchase",
  "channel": "online",
  "ip_address": "192.168.1.101",
  "device_id": "device_abc123"
}`);
  const [riskResponse, setRiskResponse] = useState<any>({
    "transaction_id": "txn_9847362",
    "timestamp": "2025-04-21T14:32:45Z",
    "risk_score": 92,
    "risk_level": "High",
    "decision": "BLOCK",
    "reason_codes": [
      "UNUSUAL_LOCATION",
      "HIGH_VALUE_PURCHASE",
      "DEVICE_MISMATCH"
    ],
    "rules_triggered": [
      {
        "rule_id": "rule_12345",
        "name": "Location Mismatch",
        "description": "Customer's location doesn't match billing address"
      },
      {
        "rule_id": "rule_23456",
        "name": "High Value Transaction",
        "description": "Transaction amount exceeds risk threshold"
      }
    ],
    "suggested_action": "Request additional verification",
    "notes": "User usually transacts from NY, not CA. High-value item flagged."
  });
  const [isEvaluating, setIsEvaluating] = useState(false);

  // Create references for each category card
  const categoryRefs = {
    payment: React.useRef<HTMLDivElement>(null),
    financial: React.useRef<HTMLDivElement>(null),
    geographic: React.useRef<HTMLDivElement>(null),
    cardRange: React.useRef<HTMLDivElement>(null),
    fullBusiness: React.useRef<HTMLDivElement>(null),
  };

  // Function to scroll to the selected category
  const scrollToCategory = (category: RiskCategory) => {
    setSelectedCategory(category);
    
    setTimeout(() => {
      if (categoryRefs[category]?.current) {
        categoryRefs[category].current?.scrollIntoView({ 
          behavior: 'smooth', 
          block: 'center' 
        });
      }
    }, 100);
  };

  // State for risk profiles
  const [riskProfiles, setRiskProfiles] = useState<Record<RiskCategory, RiskProfile>>({
    payment: {
      category: 'payment',
      target: 8, // 8 basis points
      currentMetric: 15, // 15 basis points
      riskLevel: 'balanced',
      riskIntensity: 'standard',
      sliderValue: 50,
      isEnabled: false,
      paymentSettings: {
        selectedChannels: []
      }
    },
    financial: {
      category: 'financial',
      target: 5, // 5 basis points
      currentMetric: 7, // 7 basis points
      riskLevel: 'conservative',
      riskIntensity: 'standard',
      sliderValue: 16,
      isEnabled: false,
      financialSettings: {
        selectedInstruments: []
      }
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
        selectedCountries: [],
        selectedRegions: []
      }
    },
    cardRange: {
      category: 'cardRange',
      target: 10, // 10 basis points
      currentMetric: 18, // 18 basis points
      riskLevel: 'balanced',
      riskIntensity: 'standard',
      sliderValue: 50,
      isEnabled: false,
      cardRangeSettings: {
        selectedRanges: []
      }
    },
    fullBusiness: {
      category: 'fullBusiness',
      target: 20, // 20 basis points
      currentMetric: 32, // 32 basis points
      riskLevel: 'aggressive',
      riskIntensity: 'standard',
      sliderValue: 84,
      isEnabled: false,
    },
  });

  // Function to handle risk evaluation
  const handleRiskEvaluation = () => {
    try {
      // Parse the JSON to validate it
      const request = JSON.parse(requestPayload);
      
      setIsEvaluating(true);
      
      // In a real app, this would be an API call to evaluate risk
      setTimeout(() => {
        // Generate response based on transaction details
        const isSuspicious = 
          request.transaction_amount > 1000 || 
          request.channel === 'online' || 
          (request.merchant?.location?.country !== 'USA');
        
        const riskScore = isSuspicious ? 
          Math.floor(Math.random() * 30) + 70 : // 70-99 for suspicious
          Math.floor(Math.random() * 40) + 10;  // 10-49 for normal
        
        // Generate reason codes based on transaction details
        const reasonCodes = [];
        if (request.transaction_amount > 1000) reasonCodes.push("HIGH_VALUE_PURCHASE");
        if (request.channel === 'online') reasonCodes.push("ONLINE_CHANNEL_RISK");
        if (request.merchant?.location?.country !== 'USA') reasonCodes.push("UNUSUAL_LOCATION");
        
        // Generate response
        const response = {
          transaction_id: request.transaction_id,
          timestamp: new Date().toISOString(),
          risk_score: riskScore,
          risk_level: riskScore > 80 ? "High" : riskScore > 50 ? "Medium" : "Low",
          decision: riskScore > 80 ? "BLOCK" : riskScore > 50 ? "REVIEW" : "APPROVE",
          reason_codes: reasonCodes,
          rules_triggered: reasonCodes.map((code, index) => ({
            rule_id: `rule_${10000 + index}`,
            name: code.split('_').map(word => word.charAt(0) + word.slice(1).toLowerCase()).join(' '),
            description: `Transaction flagged due to ${code.split('_').join(' ').toLowerCase()}`
          })),
          suggested_action: riskScore > 80 ? "Request additional verification" : "Monitor transaction",
          notes: `Automatic risk assessment completed. Risk score: ${riskScore}`
        };
        
        setRiskResponse(response);
        setIsEvaluating(false);
      }, 1500);
    } catch (error) {
      alert("Invalid JSON format. Please check your request payload.");
      setIsEvaluating(false);
    }
  };
  
  // Function to load sample request
  const loadSampleRequest = () => {
    setRequestPayload(JSON.stringify({
      "transaction_id": "txn_9847362",
      "timestamp": "2025-04-21T14:32:45Z",
      "card_number": "**** **** **** 1234",
      "cardholder_name": "John Doe",
      "merchant": {
        "name": "ElectroMart",
        "location": {
          "city": "Los Angeles",
          "state": "CA",
          "country": "USA"
        },
        "merchant_id": "merch_56789"
      },
      "transaction_amount": 1250.75,
      "currency": "USD",
      "transaction_type": "purchase",
      "channel": "online",
      "ip_address": "192.168.1.101",
      "device_id": "device_abc123"
    }, null, 2));
  };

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
      
      if (input.includes('ecommerce') || input.includes('e-commerce') || input.includes('online')) {
        const bpsMatch = input.match(/(\d+)\s*(?:basis points|bps)/i);
        if (bpsMatch && bpsMatch[1]) {
          const targetBps = parseInt(bpsMatch[1], 10);
          updatedProfiles.payment.target = targetBps;
          updatedProfiles.payment.isEnabled = true;
          
          // Update payment settings
          if (!updatedProfiles.payment.paymentSettings) {
            updatedProfiles.payment.paymentSettings = { selectedChannels: [] };
          }
          if (!updatedProfiles.payment.paymentSettings.selectedChannels.includes('ecommerce')) {
            updatedProfiles.payment.paymentSettings.selectedChannels.push('ecommerce');
          }
        }
        
        if (input.includes('aggressive')) {
          updatedProfiles.payment.riskLevel = 'aggressive';
          updatedProfiles.payment.riskIntensity = 'standard';
          updatedProfiles.payment.sliderValue = 84;
        } else if (input.includes('conservative')) {
          updatedProfiles.payment.riskLevel = 'conservative';
          updatedProfiles.payment.riskIntensity = 'standard';
          updatedProfiles.payment.sliderValue = 16;
        } else {
          updatedProfiles.payment.riskLevel = 'balanced';
          updatedProfiles.payment.riskIntensity = 'standard';
          updatedProfiles.payment.sliderValue = 50;
        }
      }
      
      if (input.includes('financial') || input.includes('finance') || 
          input.includes('credit') || input.includes('debit')) {
        updatedProfiles.financial.isEnabled = true;
      }
      
      if (input.includes('geographic') || input.includes('location') || 
          input.includes('regional') || input.includes('countries')) {
        updatedProfiles.geographic.isEnabled = true;
      }
      
      if (input.includes('card range') || input.includes('card bin') || 
          input.includes('issuer') || input.includes('card type')) {
        updatedProfiles.cardRange.isEnabled = true;
      }
      
      if (input.includes('full business') || input.includes('entire business') || 
          input.includes('all channels') || input.includes('auto mode')) {
        updatedProfiles.fullBusiness.isEnabled = true;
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
      case 'payment': return 'Payment Channels';
      case 'financial': return 'Financial Instruments';
      case 'geographic': return 'Geographic Risk';
      case 'cardRange': return 'Card Range Protection';
      case 'fullBusiness': return 'Full Auto Mode (Business)';
      default: return '';
    }
  };

  // Function to get category icon
  const getCategoryIcon = (category: RiskCategory) => {
    switch (category) {
      case 'payment': return <ShoppingCart className="h-5 w-5 mr-2" />;
      case 'financial': return <CreditCard className="h-5 w-5 mr-2" />;
      case 'geographic': return <Globe className="h-5 w-5 mr-2" />;
      case 'cardRange': return <CardIcon className="h-5 w-5 mr-2" />;
      case 'fullBusiness': return <Shield className="h-5 w-5 mr-2" />;
      default: return null;
    }
  };

  // Render the risk profile card
  const renderRiskProfileCard = (profile: RiskProfile) => {
    const effectiveness = calculateEffectiveness(profile.currentMetric, profile.target);
    const isSelected = selectedCategory === profile.category;
    
    return (
      <Card 
        key={profile.category} 
        ref={categoryRefs[profile.category]}
        className={`transition-all ${isSelected ? 'ring-2 ring-blue-500 shadow-lg' : ''} ${profile.isEnabled ? 'border-blue-500' : 'opacity-70'}`}
      >
        <CardHeader className="pb-3">
          <div className="flex justify-between items-center">
            <div className="flex items-center">
              {getCategoryIcon(profile.category)}
              <CardTitle className="text-lg">{getCategoryDisplayName(profile.category)}</CardTitle>
              {isSelected && (
                <Badge variant="outline" className="ml-2 bg-blue-50 text-blue-600 border-blue-200">
                  Selected
                </Badge>
              )}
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
          <div className="grid grid-cols-[60%_40%] gap-0 mb-4">
            <div className="space-y-4">
              <div className="space-y-1">
                <Label className="text-sm">Risk Reduction Effectiveness</Label>
                <div className="flex justify-between mb-1">
                  <span className="text-xs text-muted-foreground">Current → Target</span>
                  <span className="text-sm font-medium">{effectiveness.toFixed(0)}%</span>
                </div>
                <Progress value={effectiveness} className="h-2 mt-1" />
              </div>
              
              <div className="space-y-1 pt-2">
                <Label className="text-sm">Target Fraud Rate (bps)</Label>
                <div className="flex items-center gap-2 mt-1">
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
                    className="w-14"
                    disabled={!profile.isEnabled}
                  />
                </div>
              </div>
            </div>
            
            <div className="space-y-3 pl-8 border-l border-gray-100">
              <Label className="text-sm pl-2">Risk Appetite</Label>
              
              <div className="pl-2">
                {/* Slider version */}
                <div className="mb-4 mt-3">
                  <div className="space-y-2">
                    <div className="flex justify-between mb-1">
                      <span className="text-xs text-muted-foreground">Risk Level</span>
                      <span className={`text-sm font-medium
                        ${profile.riskLevel === 'conservative' ? 'text-green-600' :
                          profile.riskLevel === 'balanced' ? 'text-blue-600' :
                          'text-amber-600'}
                      `}>
                        {profile.riskLevel === 'conservative' ? 'Conservative' :
                         profile.riskLevel === 'balanced' ? 'Balanced' :
                         'Aggressive'}
                         <span className="text-xs text-muted-foreground ml-1.5">
                          {/* Show fine-grained position indicator based on actual intensity */}
                          ({profile.riskIntensity === 'light' ? 'Light' : 
                            profile.riskIntensity === 'standard' ? 'Standard' : 
                            'Full'})
                         </span>
                      </span>
                    </div>
                    
                    <div className="flex items-center w-full">
                      <Slider 
                        value={[profile.sliderValue]}
                        min={0} 
                        max={100} 
                        step={1}
                        onValueChange={(values) => {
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
                          
                          updateRiskProfile(profile.category, { 
                            sliderValue: value,
                            riskLevel: level,
                            riskIntensity: intensity
                          });
                        }}
                        disabled={!profile.isEnabled}
                        className="w-full"
                      />
                    </div>
                    
                    <div className="flex items-center justify-between text-xs text-muted-foreground pt-1">
                      <span className={profile.riskLevel === 'conservative' ? 'text-green-600 font-medium' : ''}>Conservative</span>
                      <span className={profile.riskLevel === 'balanced' ? 'text-blue-600 font-medium' : ''}>Balanced</span>
                      <span className={profile.riskLevel === 'aggressive' ? 'text-amber-600 font-medium' : ''}>Aggressive</span>
                    </div>
                  </div>
                </div>
                
                <div className="mt-5 pt-2 border-t border-gray-100">
                  <div className={`
                    text-sm rounded-md p-2
                    ${profile.riskLevel === 'conservative' ? 'bg-green-50 text-green-800' : 
                      profile.riskLevel === 'balanced' ? 'bg-blue-50 text-blue-800' : 
                      'bg-amber-50 text-amber-800'}
                  `}>
                    {profile.riskLevel === 'conservative' && (
                      <p><span className="font-medium">Conservative:</span> Minimizes false positives, focuses on the most suspicious activities only</p>
                    )}
                    {profile.riskLevel === 'balanced' && (
                      <p><span className="font-medium">Balanced:</span> Equal priority to catching fraud and minimizing customer friction</p>
                    )}
                    {profile.riskLevel === 'aggressive' && (
                      <p><span className="font-medium">Aggressive:</span> Prioritizes fraud detection, may increase false positives</p>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
          
          {/* Payment Channels Settings Section */}
          {profile.category === 'payment' && (
            <div className="mt-6 pt-4 border-t border-gray-100">
              <div className="mb-6 bg-gray-50 p-3 rounded-md">
                <h4 className="text-sm font-semibold mb-3">Selected Payment Channels</h4>
                <div className="flex flex-wrap gap-2">
                  {profile.paymentSettings?.selectedChannels.map(channelId => {
                    const channel = paymentChannels[channelId];
                    
                    return (
                      <div key={channelId} className="flex items-center bg-white rounded-full px-3 py-1 border border-gray-200 shadow-sm">
                        <span className="flex items-center">
                          <span className="mr-2">{channel.icon}</span>
                          <span className="text-xs font-medium text-gray-700">{channel.name}</span>
                        </span>
                        <button 
                          className="ml-2 text-gray-400 hover:text-gray-700"
                          onClick={(e) => {
                            e.stopPropagation();
                            if (profile.paymentSettings) {
                              updateRiskProfile(profile.category, {
                                paymentSettings: {
                                  ...profile.paymentSettings,
                                  selectedChannels: profile.paymentSettings.selectedChannels.filter(id => id !== channelId)
                                }
                              });
                            }
                          }}
                        >
                          <X className="h-3 w-3" />
                        </button>
                      </div>
                    );
                  })}
                  
                  {(!profile.paymentSettings?.selectedChannels || profile.paymentSettings.selectedChannels.length === 0) && (
                    <p className="text-sm text-gray-500 italic">No payment channels selected yet</p>
                  )}
                </div>
              </div>
              
              <div className="space-y-4">
                <h4 className="text-sm font-medium">Add Payment Channels to Auto-Protect</h4>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mt-2">
                  {Object.entries(paymentChannels).map(([id, channel]) => {
                    const isSelected = profile.paymentSettings?.selectedChannels.includes(id as PaymentChannel);
                    
                    return (
                      <div 
                        key={id}
                        className={`
                          border rounded-md p-3 cursor-pointer transition-all
                          ${isSelected ? 'bg-blue-50 border-blue-200' : 'bg-white hover:bg-gray-50'} 
                        `}
                        onClick={() => {
                          if (!profile.isEnabled) return;
                          
                          if (profile.paymentSettings) {
                            // Toggle selection
                            if (isSelected) {
                              updateRiskProfile(profile.category, {
                                paymentSettings: {
                                  ...profile.paymentSettings,
                                  selectedChannels: profile.paymentSettings.selectedChannels.filter(c => c !== id as PaymentChannel)
                                }
                              });
                            } else {
                              updateRiskProfile(profile.category, {
                                paymentSettings: {
                                  ...profile.paymentSettings,
                                  selectedChannels: [...profile.paymentSettings.selectedChannels, id as PaymentChannel]
                                }
                              });
                            }
                          } else {
                            // Initialize the settings with this channel
                            updateRiskProfile(profile.category, {
                              paymentSettings: {
                                selectedChannels: [id as PaymentChannel]
                              }
                            });
                          }
                        }}
                      >
                        <div className="flex items-center justify-between">
                          <div className="flex items-center">
                            <div className={`p-2 rounded-md ${isSelected ? 'bg-blue-100' : 'bg-gray-100'}`}>
                              {channel.icon}
                            </div>
                            <div className="ml-3">
                              <p className="font-medium text-sm">{channel.name}</p>
                              <p className="text-xs text-gray-500">{channel.description}</p>
                            </div>
                          </div>
                          <Checkbox 
                            checked={isSelected}
                            disabled={!profile.isEnabled}
                            onCheckedChange={() => {}}
                            className="ml-2"
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* Financial Instruments Settings Section */}
          {profile.category === 'financial' && (
            <div className="mt-6 pt-4 border-t border-gray-100">
              <div className="mb-6 bg-gray-50 p-3 rounded-md">
                <h4 className="text-sm font-semibold mb-3">Selected Financial Instruments</h4>
                <div className="flex flex-wrap gap-2">
                  {profile.financialSettings?.selectedInstruments.map(instrumentId => {
                    const instrument = financialInstruments[instrumentId];
                    
                    return (
                      <div key={instrumentId} className="flex items-center bg-white rounded-full px-3 py-1 border border-gray-200 shadow-sm">
                        <span className="flex items-center">
                          <span className="mr-2">{instrument.icon}</span>
                          <span className="text-xs font-medium text-gray-700">{instrument.name}</span>
                        </span>
                        <button 
                          className="ml-2 text-gray-400 hover:text-gray-700"
                          onClick={(e) => {
                            e.stopPropagation();
                            if (profile.financialSettings) {
                              updateRiskProfile(profile.category, {
                                financialSettings: {
                                  ...profile.financialSettings,
                                  selectedInstruments: profile.financialSettings.selectedInstruments.filter(id => id !== instrumentId)
                                }
                              });
                            }
                          }}
                        >
                          <X className="h-3 w-3" />
                        </button>
                      </div>
                    );
                  })}
                  
                  {(!profile.financialSettings?.selectedInstruments || profile.financialSettings.selectedInstruments.length === 0) && (
                    <p className="text-sm text-gray-500 italic">No financial instruments selected yet</p>
                  )}
                </div>
              </div>
              
              <div className="space-y-4">
                <h4 className="text-sm font-medium">Add Financial Instruments to Auto-Protect</h4>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mt-2">
                  {Object.entries(financialInstruments).map(([id, instrument]) => {
                    const isSelected = profile.financialSettings?.selectedInstruments.includes(id as FinancialInstrument);
                    
                    return (
                      <div 
                        key={id}
                        className={`
                          border rounded-md p-3 cursor-pointer transition-all
                          ${isSelected ? 'bg-blue-50 border-blue-200' : 'bg-white hover:bg-gray-50'} 
                        `}
                        onClick={() => {
                          if (!profile.isEnabled) return;
                          
                          if (profile.financialSettings) {
                            // Toggle selection
                            if (isSelected) {
                              updateRiskProfile(profile.category, {
                                financialSettings: {
                                  ...profile.financialSettings,
                                  selectedInstruments: profile.financialSettings.selectedInstruments.filter(c => c !== id as FinancialInstrument)
                                }
                              });
                            } else {
                              updateRiskProfile(profile.category, {
                                financialSettings: {
                                  ...profile.financialSettings,
                                  selectedInstruments: [...profile.financialSettings.selectedInstruments, id as FinancialInstrument]
                                }
                              });
                            }
                          } else {
                            // Initialize the settings with this instrument
                            updateRiskProfile(profile.category, {
                              financialSettings: {
                                selectedInstruments: [id as FinancialInstrument]
                              }
                            });
                          }
                        }}
                      >
                        <div className="flex items-center justify-between">
                          <div className="flex items-center">
                            <div className={`p-2 rounded-md ${isSelected ? 'bg-blue-100' : 'bg-gray-100'}`}>
                              {instrument.icon}
                            </div>
                            <div className="ml-3">
                              <p className="font-medium text-sm">{instrument.name}</p>
                              <p className="text-xs text-gray-500">{instrument.description}</p>
                            </div>
                          </div>
                          <Checkbox 
                            checked={isSelected}
                            disabled={!profile.isEnabled}
                            onCheckedChange={() => {}}
                            className="ml-2"
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}
          
          {/* Card Range Settings Section */}
          {profile.category === 'cardRange' && (
            <div className="mt-6 pt-4 border-t border-gray-100">
              <div className="mb-6 bg-gray-50 p-3 rounded-md">
                <h4 className="text-sm font-semibold mb-3">Selected Card Ranges</h4>
                <div className="flex flex-wrap gap-2">
                  {profile.cardRangeSettings?.selectedRanges.map(rangeId => {
                    const range = cardRanges.find(r => r.id === rangeId);
                    if (!range) return null;
                    
                    return (
                      <div key={rangeId} className="flex items-center bg-white rounded-full px-3 py-1 border border-gray-200 shadow-sm">
                        <span className="flex items-center">
                          <span 
                            className={`inline-block w-2 h-2 rounded-full mr-2 ${
                              range.riskLevel > 35 ? 'bg-red-500' : 
                              range.riskLevel > 25 ? 'bg-orange-500' : 'bg-yellow-500'
                            }`}
                          />
                          <span className="text-xs font-medium text-gray-700">{range.name}</span>
                          <span className="ml-1 text-xs text-gray-500">({range.issuer})</span>
                        </span>
                        <button 
                          className="ml-2 text-gray-400 hover:text-gray-700"
                          onClick={(e) => {
                            e.stopPropagation();
                            if (profile.cardRangeSettings) {
                              updateRiskProfile(profile.category, {
                                cardRangeSettings: {
                                  ...profile.cardRangeSettings,
                                  selectedRanges: profile.cardRangeSettings.selectedRanges.filter(id => id !== rangeId)
                                }
                              });
                            }
                          }}
                        >
                          <X className="h-3 w-3" />
                        </button>
                      </div>
                    );
                  })}
                  
                  {(!profile.cardRangeSettings?.selectedRanges || profile.cardRangeSettings.selectedRanges.length === 0) && (
                    <p className="text-sm text-gray-500 italic">No card ranges selected yet</p>
                  )}
                </div>
              </div>
              
              <Accordion type="single" collapsible>
                <AccordionItem value="card-range-selector">
                  <AccordionTrigger className="py-2 text-sm font-medium">
                    Add Card Ranges to Auto-Protect
                  </AccordionTrigger>
                  <AccordionContent>
                    <div className="space-y-4 pt-2">
                      <Label className="mb-2 text-sm">Select Card Ranges</Label>
                      <div className="grid grid-cols-1 gap-2 mt-2">
                        {cardRanges.map(range => {
                          const isSelected = profile.cardRangeSettings?.selectedRanges.includes(range.id);
                          
                          return (
                            <div 
                              key={range.id}
                              className={`
                                border rounded-md p-3 cursor-pointer flex items-center justify-between
                                ${isSelected ? 'bg-blue-50 border-blue-200' : 'bg-white hover:bg-gray-50'} 
                              `}
                              onClick={() => {
                                if (!profile.isEnabled) return;
                                
                                if (profile.cardRangeSettings) {
                                  // Toggle selection
                                  if (isSelected) {
                                    updateRiskProfile(profile.category, {
                                      cardRangeSettings: {
                                        ...profile.cardRangeSettings,
                                        selectedRanges: profile.cardRangeSettings.selectedRanges.filter(id => id !== range.id)
                                      }
                                    });
                                  } else {
                                    updateRiskProfile(profile.category, {
                                      cardRangeSettings: {
                                        ...profile.cardRangeSettings,
                                        selectedRanges: [...profile.cardRangeSettings.selectedRanges, range.id]
                                      }
                                    });
                                  }
                                } else {
                                  // Initialize with this range
                                  updateRiskProfile(profile.category, {
                                    cardRangeSettings: {
                                      selectedRanges: [range.id]
                                    }
                                  });
                                }
                              }}
                            >
                              <div className="flex items-center">
                                <span 
                                  className={`inline-block w-3 h-3 rounded-full mr-3 ${
                                    range.riskLevel > 35 ? 'bg-red-500' : 
                                    range.riskLevel > 25 ? 'bg-orange-500' : 'bg-yellow-500'
                                  }`}
                                />
                                <div>
                                  <p className="font-medium text-sm">{range.name}</p>
                                  <div className="flex text-xs text-gray-500 mt-1">
                                    <span className="mr-3">Issuer: {range.issuer}</span>
                                    <span className="mr-3">BIN: {range.bin}xx</span>
                                    <span>Risk Score: {range.riskLevel}</span>
                                  </div>
                                </div>
                              </div>
                              <Checkbox 
                                checked={isSelected}
                                disabled={!profile.isEnabled}
                                onCheckedChange={() => {}}
                              />
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  </AccordionContent>
                </AccordionItem>
              </Accordion>
            </div>
          )}
          
          {/* Full Business Auto Mode Section */}
          {profile.category === 'fullBusiness' && (
            <div className="mt-6 pt-4 border-t border-gray-100">
              <div className="p-4 border border-amber-200 bg-amber-50 rounded-md">
                <h4 className="text-sm text-amber-800 font-medium flex items-center">
                  <AlertTriangle className="h-4 w-4 mr-2" />
                  Full Business Auto-Protect
                </h4>
                <p className="text-xs text-amber-700 mt-2">
                  This mode will enable auto-protection for your entire business across all channels, 
                  financial instruments, and regions. Use with caution, as this will apply your risk 
                  appetite settings to all transactions.
                </p>
              </div>
              
              <div className="mt-4 space-y-4">
                <div className="p-3 bg-gray-50 rounded-md">
                  <p className="text-sm font-medium">When enabled, this will apply auto-protection to:</p>
                  <ul className="mt-2 space-y-2">
                    <li className="flex items-center text-sm">
                      <span className="mr-2 text-blue-500">✓</span>
                      All payment channels (Online, POS, ATM, etc.)
                    </li>
                    <li className="flex items-center text-sm">
                      <span className="mr-2 text-blue-500">✓</span>
                      All financial instruments (Credit, debit, wallet, etc.)
                    </li>
                    <li className="flex items-center text-sm">
                      <span className="mr-2 text-blue-500">✓</span>
                      All geographic regions
                    </li>
                    <li className="flex items-center text-sm">
                      <span className="mr-2 text-blue-500">✓</span>
                      All card ranges
                    </li>
                  </ul>
                </div>
                
                <div className="flex items-center justify-between p-3 border rounded-md">
                  <div>
                    <p className="font-medium">Confirm Business Auto-Protect</p>
                    <p className="text-sm text-gray-500">Enable AI-powered fraud prevention for all transactions</p>
                  </div>
                  <Switch 
                    checked={profile.isEnabled}
                    onCheckedChange={(checked) => updateRiskProfile(profile.category, { isEnabled: checked })}
                  />
                </div>
              </div>
            </div>
          )}
          
          {/* Special Geographic Settings Section */}
          {profile.category === 'geographic' && (
            <div className="mt-6 pt-4 border-t border-gray-100">
              <div className="mb-6 bg-gray-50 p-3 rounded-md">
                <h4 className="text-sm font-semibold mb-3">Selected High-Risk Regions</h4>
                <div className="flex flex-wrap gap-2">
                  {profile.geographicSettings?.selectedRegions.map(regionId => {
                    // Find the region in our countries data
                    const regionInfo = countries
                      .flatMap(country => country.regions)
                      .find(region => region.id === regionId);
                    
                    const parentCountry = countries.find(c => 
                      c.regions.some(r => r.id === regionId)
                    );
                    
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
                            const updatedRegions = profile.geographicSettings?.selectedRegions.filter(id => id !== regionId) || [];
                            updateRiskProfile(profile.category, {
                              geographicSettings: {
                                ...profile.geographicSettings!,
                                selectedRegions: updatedRegions
                              }
                            });
                          }}
                        />
                      </Badge>
                    ) : null;
                  })}
                  
                  {(!profile.geographicSettings?.selectedRegions.length) && (
                    <span className="text-xs text-muted-foreground">No regions selected</span>
                  )}
                </div>
              </div>
              
              <div className="grid grid-cols-2 gap-4 mb-4">
                <div>
                  <Label className="text-sm font-medium">Global Regions</Label>
                  <Select
                    value=""
                    onValueChange={(value) => {
                      // Add country to selected countries if not already there
                      if (value && !profile.geographicSettings?.selectedCountries.includes(value)) {
                        updateRiskProfile(profile.category, {
                          geographicSettings: {
                            ...profile.geographicSettings!,
                            selectedCountries: [...(profile.geographicSettings?.selectedCountries || []), value]
                          }
                        });
                      }
                    }}
                    disabled={!profile.isEnabled}
                  >
                    <SelectTrigger className="w-full">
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
                  <Label className="text-sm font-medium">Countries</Label>
                  <Select
                    value=""
                    onValueChange={(value) => {
                      // Add region to selected regions if not already there
                      if (value && !profile.geographicSettings?.selectedRegions.includes(value)) {
                        updateRiskProfile(profile.category, {
                          geographicSettings: {
                            ...profile.geographicSettings!,
                            selectedRegions: [...(profile.geographicSettings?.selectedRegions || []), value]
                          }
                        });
                      }
                    }}
                    disabled={!profile.isEnabled}
                  >
                    <SelectTrigger className="w-full">
                      <SelectValue placeholder="Select country" />
                    </SelectTrigger>
                    <SelectContent>
                      {/* Only show regions for selected countries */}
                      {countries
                        .filter(country => profile.geographicSettings?.selectedCountries.includes(country.id))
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
              
              <div className="mb-4">
                <div className="flex justify-between mb-1">
                  <span className="text-sm font-medium">Selected Global Regions</span>
                  <span className="text-xs font-medium">{profile.geographicSettings?.selectedCountries.length || 0}</span>
                </div>
                <div className="flex flex-wrap gap-1.5 mt-1.5">
                  {profile.geographicSettings?.selectedCountries.map(countryId => {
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
                            const updatedRegions = profile.geographicSettings?.selectedRegions.filter(
                              id => !countryRegionIds.includes(id)
                            ) || [];
                            
                            updateRiskProfile(profile.category, {
                              geographicSettings: {
                                selectedCountries: profile.geographicSettings?.selectedCountries.filter(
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
          )}
          
          <Accordion type="single" collapsible className="mt-4">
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

      {/* Natural Language Input Section */}
      <Card className="mb-8 border-primary-100 bg-primary-50/30">
        <CardHeader className="pb-2">
          <CardTitle className="flex items-center">
            <Lightbulb className="h-5 w-5 mr-2 text-amber-500" /> What's your fraud goal?
          </CardTitle>
          <CardDescription>
            Tell us what you want to achieve for your {getCategoryDisplayName(selectedCategory).toLowerCase()} or other risk areas
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <Textarea 
              placeholder={`Example: I want to reduce my ${selectedCategory} risk to 5 basis points with a conservative approach.`}
              value={naturalLanguageInput}
              onChange={(e) => setNaturalLanguageInput(e.target.value)}
              className="min-h-[90px]"
            />
            
            <div className="flex flex-col sm:flex-row gap-3">
              <div className="flex-grow">
                {isProcessing ? (
                  <p className="text-sm text-blue-600 animate-pulse">
                    {processingMessage}
                  </p>
                ) : (
                  <div className="flex flex-wrap gap-2">
                    <Badge 
                      variant="outline" 
                      className="cursor-pointer bg-white hover:bg-gray-50"
                      onClick={() => setNaturalLanguageInput(`I want to reduce my ${selectedCategory} fraud to 5 basis points with a conservative approach`)}
                    >
                      Reduce {getCategoryDisplayName(selectedCategory).toLowerCase()} fraud
                    </Badge>
                    <Badge 
                      variant="outline" 
                      className="cursor-pointer bg-white hover:bg-gray-50"
                      onClick={() => setNaturalLanguageInput(`Set a target of 10 basis points for ${selectedCategory} with balanced approach`)}
                    >
                      Set 10 bps target
                    </Badge>
                    <Badge 
                      variant="outline" 
                      className="cursor-pointer bg-white hover:bg-gray-50"
                      onClick={() => setNaturalLanguageInput("Enable all risk categories with optimized settings")}
                    >
                      Auto-optimize all
                    </Badge>
                  </div>
                )}
              </div>
              <Button onClick={handleNaturalLanguageSubmit} disabled={isProcessing} className="shrink-0">
                <Bot className="h-4 w-4 mr-2" /> Configure
              </Button>
            </div>
            
            {/* Example Commands Section - Moved inside the card */}
            <div className="mt-4 pt-4 border-t border-gray-100">
              <Accordion type="single" collapsible>
                <AccordionItem value="examples" className="border-0">
                  <AccordionTrigger className="text-sm font-medium py-2 px-0">
                    <div className="flex items-center">
                      <Bot className="h-4 w-4 mr-2" /> 
                      View more example commands
                    </div>
                  </AccordionTrigger>
                  <AccordionContent>
                    <div className="pt-2">
                      <ul className="space-y-2">
                        <li className="text-sm cursor-pointer hover:text-blue-600" onClick={() => setNaturalLanguageInput("I want to protect online payment channels with a target of 5 basis points and conservative approach")}>
                          "I want to protect online payment channels with a target of 5 basis points and conservative approach"
                        </li>
                        <li className="text-sm cursor-pointer hover:text-blue-600" onClick={() => setNaturalLanguageInput("Secure credit card transactions with an aggressive stance targeting 15 bps")}>
                          "Secure credit card transactions with an aggressive stance targeting 15 bps"
                        </li>
                        <li className="text-sm cursor-pointer hover:text-blue-600" onClick={() => setNaturalLanguageInput("Enable all protection categories and apply a balanced approach across the board")}>
                          "Enable all protection categories and apply a balanced approach across the board"
                        </li>
                        <li className="text-sm cursor-pointer hover:text-blue-600" onClick={() => setNaturalLanguageInput("Target 10 basis points fraud rate for all payment channels including POS and online")}>
                          "Target 10 basis points fraud rate for all payment channels including POS and online"
                        </li>
                        <li className="text-sm cursor-pointer hover:text-blue-600" onClick={() => setNaturalLanguageInput("I want to focus on high-risk card ranges and set a target of 7 bps")}>
                          "I want to focus on high-risk card ranges and set a target of 7 bps"
                        </li>
                      </ul>
                    </div>
                  </AccordionContent>
                </AccordionItem>
              </Accordion>
            </div>
          </div>
        </CardContent>
      </Card>
      
      {/* Request and Response Panels */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
        {/* Request Panel */}
        <Card>
          <CardHeader>
            <div className="flex justify-between mb-2">
              <CardTitle>Risk Request</CardTitle>
            </div>
            <CardDescription>Submit a transaction to evaluate for risk</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="relative">
                <Textarea
                  id="request-json"
                  placeholder="Paste your JSON request payload here"
                  className="font-mono text-sm min-h-[300px] resize-y"
                  value={requestPayload}
                  onChange={(e) => setRequestPayload(e.target.value)}
                />
              </div>
              
              <div className="flex justify-between">
                <Button variant="outline" className="w-[120px]" onClick={loadSampleRequest}>
                  <CreditCardIcon className="h-4 w-4 mr-2" /> Sample
                </Button>
                <Button className="w-[120px]" onClick={handleRiskEvaluation} disabled={isEvaluating}>
                  {isEvaluating ? (
                    <>
                      <div className="h-4 w-4 mr-2 animate-spin rounded-full border-2 border-gray-300 border-t-white"></div>
                      Evaluating
                    </>
                  ) : (
                    <>
                      <Zap className="h-4 w-4 mr-2" /> Evaluate
                    </>
                  )}
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
        
        {/* Response Panel */}
        <Card>
          <CardHeader>
            <div className="flex justify-between mb-2">
              <CardTitle>Risk Response</CardTitle>
            </div>
            <CardDescription>Risk evaluation and decision</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="border border-gray-200 rounded-md p-4 bg-gray-50 h-[300px] overflow-auto">
                <pre className="text-sm font-mono whitespace-pre-wrap text-gray-800">{JSON.stringify(riskResponse, null, 2)}</pre>
              </div>
              
              {riskResponse.risk_score > 50 && (
                <div className={`flex items-center p-3 rounded-md border ${
                  riskResponse.risk_score > 80 
                    ? 'bg-red-50 border-red-200' 
                    : 'bg-amber-50 border-amber-200'
                }`}>
                  <div className="mr-3">
                    <div className={`h-10 w-10 rounded-full flex items-center justify-center ${
                      riskResponse.risk_score > 80 
                        ? 'bg-red-100 text-red-600' 
                        : 'bg-amber-100 text-amber-600'
                    }`}>
                      <AlertTriangle className="h-6 w-6" />
                    </div>
                  </div>
                  <div>
                    <h4 className="font-medium text-gray-900">
                      {riskResponse.risk_score > 80 ? 'High' : 'Medium'} Risk Transaction
                    </h4>
                    <p className="text-sm text-gray-600">
                      {riskResponse.risk_score > 80 
                        ? 'Transaction blocked due to multiple risk signals' 
                        : 'Transaction flagged for review'}
                    </p>
                  </div>
                </div>
              )}
              
              {riskResponse.risk_score <= 50 && (
                <div className="flex items-center bg-green-50 p-3 rounded-md border border-green-200">
                  <div className="mr-3">
                    <div className="h-10 w-10 rounded-full bg-green-100 flex items-center justify-center text-green-600">
                      <Shield className="h-6 w-6" />
                    </div>
                  </div>
                  <div>
                    <h4 className="font-medium text-gray-900">Low Risk Transaction</h4>
                    <p className="text-sm text-gray-600">Transaction approved</p>
                  </div>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
      
      {/* Visual Configuration Section - Side by Side Layout */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Left Side - Category Selection */}
        <div className="md:col-span-1">
          <div className="space-y-4">
            <div className="flex items-center border-b pb-2 mb-4">
              <h3 className="text-lg font-semibold">Protection Categories</h3>
            </div>
            
            <div className="space-y-3">
              {Object.entries(riskProfiles).map(([key, profile]) => {
                const category = key as RiskCategory;
                const isActive = selectedCategory === category;
                
                return (
                  <div 
                    key={category}
                    className={`
                      border rounded-md p-3 cursor-pointer transition-all
                      ${profile.isEnabled ? 'bg-white' : 'bg-gray-50/50 border-dashed'}
                      ${isActive ? 'ring-2 ring-blue-500 shadow-sm' : 'hover:border-blue-200'}
                    `}
                    onClick={() => {
                      scrollToCategory(category);
                    }}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-1.5">
                        {getCategoryIcon(category)}
                        <span className="font-medium">{getCategoryDisplayName(category)}</span>
                      </div>
                      <Switch 
                        checked={profile.isEnabled}
                        onCheckedChange={(checked) => {
                          updateRiskProfile(category, { isEnabled: checked });
                        }}
                        onClick={(e) => e.stopPropagation()}
                      />
                    </div>
                    
                    {profile.isEnabled && (
                      <div className="grid grid-cols-2 gap-x-1 gap-y-1 mt-3 text-sm border-t pt-2">
                        <div className="text-muted-foreground">Target:</div>
                        <div className="text-right font-medium">{formatBasisPoints(profile.target)}</div>
                        
                        <div className="text-muted-foreground">Approach:</div>
                        <div className="text-right">
                          <Badge 
                            className={`
                              ${profile.riskLevel === 'conservative' ? 'bg-green-50 text-green-700 border-green-200' : 
                                profile.riskLevel === 'balanced' ? 'bg-blue-50 text-blue-700 border-blue-200' : 
                                'bg-amber-50 text-amber-700 border-amber-200'}
                            `}
                          >
                            {profile.riskLevel.charAt(0).toUpperCase() + profile.riskLevel.slice(1)}
                          </Badge>
                        </div>
                        
                        {category === 'payment' && profile.paymentSettings && profile.paymentSettings.selectedChannels && profile.paymentSettings.selectedChannels.length > 0 && (
                          <>
                            <div className="text-muted-foreground">Channels:</div>
                            <div className="text-right font-medium">{profile.paymentSettings.selectedChannels.length}</div>
                          </>
                        )}
                        
                        {category === 'financial' && profile.financialSettings && profile.financialSettings.selectedInstruments && profile.financialSettings.selectedInstruments.length > 0 && (
                          <>
                            <div className="text-muted-foreground">Instruments:</div>
                            <div className="text-right font-medium">{profile.financialSettings.selectedInstruments.length}</div>
                          </>
                        )}
                        
                        {category === 'geographic' && profile.geographicSettings && profile.geographicSettings.selectedRegions && profile.geographicSettings.selectedRegions.length > 0 && (
                          <>
                            <div className="text-muted-foreground">Regions:</div>
                            <div className="text-right font-medium">{profile.geographicSettings.selectedRegions.length}</div>
                          </>
                        )}
                        
                        {category === 'cardRange' && profile.cardRangeSettings && profile.cardRangeSettings.selectedRanges && profile.cardRangeSettings.selectedRanges.length > 0 && (
                          <>
                            <div className="text-muted-foreground">Card Ranges:</div>
                            <div className="text-right font-medium">{profile.cardRangeSettings.selectedRanges.length}</div>
                          </>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
        
        {/* Right Side - Configuration Details */}
        <div className="md:col-span-2">
          {riskProfiles[selectedCategory].isEnabled ? (
            <>
              {/* Active configuration heading */}
              <div className="mb-6 flex items-center border-b pb-2">
                <div className="flex items-center">
                  {getCategoryIcon(selectedCategory)}
                  <h2 className="text-lg font-semibold ml-1">{getCategoryDisplayName(selectedCategory)} Configuration</h2>
                </div>
              </div>
              
              {/* Only show the selected risk category */}
              <div>
                {renderRiskProfileCard(riskProfiles[selectedCategory])}
              </div>
              
              <div className="flex justify-end mt-6">
                <Button className="ml-2">
                  <Zap className="h-4 w-4 mr-2" /> Apply Settings
                </Button>
              </div>
            </>
          ) : (
            <div className="h-full flex flex-col items-center justify-center p-12 text-center">
              <div className="bg-gray-50 p-8 rounded-lg border border-dashed border-gray-200 max-w-md">
                <HelpCircle className="h-12 w-12 mx-auto text-gray-300 mb-4" />
                <h3 className="text-lg font-medium text-gray-700 mb-2">No Protection Category Enabled</h3>
                <p className="text-gray-500">
                  Please enable a protection category from the left panel to configure your risk settings.
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}