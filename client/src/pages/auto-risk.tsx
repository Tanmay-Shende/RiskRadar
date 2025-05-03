import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Slider } from '@/components/ui/slider';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import { Bot, CreditCard, ShoppingCart, CreditCard as CardIcon, Banknote, Globe, Building, Map, Clock, Zap, Settings, Shield, AlertTriangle, ChevronRight, Lightbulb, X, PlusCircle, CreditCard as CreditCardIcon, Smartphone, Store, HelpCircle, ShieldCheck, Eye as EyeIcon, ShieldAlert, Database, LineChart, FileText, Brain, CheckCircle, FileSpreadsheet, Activity, Brain as BrainCog, User, RefreshCw } from 'lucide-react';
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
  const [selectedCategory, setSelectedCategory] = useState<RiskCategory>('fullBusiness');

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
    fullBusiness: {
      category: 'fullBusiness',
      target: 20, // 20 basis points
      currentMetric: 32, // 32 basis points
      riskLevel: 'aggressive',
      riskIntensity: 'standard',
      sliderValue: 84,
      isEnabled: false,
    },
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
  });

  // States for AI analysis modal
  const [showAIAnalysis, setShowAIAnalysis] = useState(false);
  const [analysisStep, setAnalysisStep] = useState(0);
  const [analysisResult, setAnalysisResult] = useState<any>(null);
  const [deploymentStatus, setDeploymentStatus] = useState<'none' | 'shadow' | 'production'>('none');
  const [showSuccessPanel, setShowSuccessPanel] = useState(false);
  
  // Function to handle apply settings button
  const handleApplySettings = () => {
    setShowAIAnalysis(true);
    setAnalysisStep(0);
    
    // Simulate AI analysis steps with increasing timers
    const timer1 = setTimeout(() => setAnalysisStep(1), 1500);
    const timer2 = setTimeout(() => setAnalysisStep(2), 3000);
    const timer3 = setTimeout(() => setAnalysisStep(3), 4500);
    const timer4 = setTimeout(() => {
      setAnalysisStep(4);
      
      // Generate analysis results
      const selectedProfile = riskProfiles[selectedCategory];
      
      // Create mock analysis results
      setAnalysisResult({
        title: `Risk Protection Plan for ${getCategoryDisplayName(selectedCategory)}`,
        description: `Optimized risk settings based on ${selectedProfile.riskLevel} approach with a target of ${formatBasisPoints(selectedProfile.target)}.`,
        effectivenessScore: 87,
        testPeriod: "Last 30 days",
        transactionsAnalyzed: 128432,
        fraudPrevented: 342,
        potentialSavings: "$245,800",
        falsePositiveReduction: "18%",
        customerFrictionReduction: "12%",
        implementationSteps: [
          "Deploy rules to the payment gateway within 24 hours",
          "Monitor performance metrics for the first 7 days",
          "Fine-tune parameters based on initial results",
          "Full implementation across all channels within 14 days"
        ],
        riskComponents: {
          models: selectedProfile.riskLevel === 'aggressive' ? 4 : (selectedProfile.riskLevel === 'balanced' ? 3 : 2),
          rules: selectedProfile.target < 15 ? 28 : (selectedProfile.target < 25 ? 18 : 12),
          signals: selectedProfile.riskIntensity === 'full' ? 42 : (selectedProfile.riskIntensity === 'standard' ? 36 : 24)
        }
      });
    }, 6000);
    
    // Cleanup timers on component unmount
    return () => {
      clearTimeout(timer1);
      clearTimeout(timer2);
      clearTimeout(timer3);
      clearTimeout(timer4);
    };
  };
  
  // Function to render the AI Analysis modal
  const renderAIAnalysisModal = () => {
    if (!showAIAnalysis) return null;
    
    return (
      <div className="fixed top-0 right-0 bottom-0 left-0 lg:left-[var(--sidebar-width)] bg-black/50 flex items-center justify-center z-40 overflow-y-auto">
        <div className="bg-white rounded-lg shadow-xl w-full max-w-3xl my-8 mx-4">
          <div className="p-6">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-semibold flex items-center">
                <Bot className="h-5 w-5 mr-2 text-blue-500" />
                Strategy AI Agent analyzing and preparing protection plan
              </h2>
              <Button variant="ghost" size="sm" onClick={() => setShowAIAnalysis(false)}>
                <X className="h-4 w-4" />
              </Button>
            </div>
            
            {analysisStep < 4 ? (
              <div className="space-y-4">
                <div className="flex items-center space-x-4 mb-6">
                  <div className="w-full bg-gray-100 h-2 rounded-full">
                    <div 
                      className="bg-blue-500 h-2 rounded-full transition-all duration-500 ease-in-out" 
                      style={{ width: `${(analysisStep + 1) * 25}%` }}
                    />
                  </div>
                  <span className="text-sm text-gray-500 whitespace-nowrap">{analysisStep + 1}/4</span>
                </div>
                
                <div className="space-y-2 min-h-[200px]">
                  <div className={`flex items-center ${analysisStep >= 0 ? 'text-blue-600' : 'text-gray-400'}`}>
                    <div className="h-8 w-8 rounded-full bg-blue-100 flex items-center justify-center mr-3">
                      <Bot className="h-4 w-4" />
                    </div>
                    <div>
                      <p className="font-medium">Analyzing risk parameters and goals</p>
                      {analysisStep === 0 && (
                        <p className="text-sm text-gray-500 animate-pulse mt-1">Processing your settings...</p>
                      )}
                    </div>
                  </div>
                  
                  <div className={`flex items-center ${analysisStep >= 1 ? 'text-blue-600' : 'text-gray-400'}`}>
                    <div className="h-8 w-8 rounded-full bg-blue-100 flex items-center justify-center mr-3">
                      <CreditCard className="h-4 w-4" />
                    </div>
                    <div>
                      <p className="font-medium">Evaluating against historical transaction data</p>
                      {analysisStep === 1 && (
                        <p className="text-sm text-gray-500 animate-pulse mt-1">Running simulations on recent transactions...</p>
                      )}
                    </div>
                  </div>
                  
                  <div className={`flex items-center ${analysisStep >= 2 ? 'text-blue-600' : 'text-gray-400'}`}>
                    <div className="h-8 w-8 rounded-full bg-blue-100 flex items-center justify-center mr-3">
                      <Settings className="h-4 w-4" />
                    </div>
                    <div>
                      <p className="font-medium">Optimizing rule parameters</p>
                      {analysisStep === 2 && (
                        <p className="text-sm text-gray-500 animate-pulse mt-1">Fine-tuning thresholds for optimal performance...</p>
                      )}
                    </div>
                  </div>
                  
                  <div className={`flex items-center ${analysisStep >= 3 ? 'text-blue-600' : 'text-gray-400'}`}>
                    <div className="h-8 w-8 rounded-full bg-blue-100 flex items-center justify-center mr-3">
                      <Lightbulb className="h-4 w-4" />
                    </div>
                    <div>
                      <p className="font-medium">Generating implementation plan</p>
                      {analysisStep === 3 && (
                        <p className="text-sm text-gray-500 animate-pulse mt-1">Creating your personalized strategy...</p>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              // Results view
              <div className="space-y-6">
                <div className="bg-green-50 border border-green-200 rounded-lg p-4 flex items-start">
                  <div className="mr-3 mt-0.5">
                    <div className="h-8 w-8 bg-green-100 rounded-full flex items-center justify-center">
                      <Zap className="h-4 w-4 text-green-600" />
                    </div>
                  </div>
                  <div>
                    <h3 className="font-medium text-green-800">{analysisResult.title}</h3>
                    <p className="text-sm text-green-700 mt-1">{analysisResult.description}</p>
                  </div>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="bg-blue-50 rounded-lg p-4 border border-blue-100">
                    <h3 className="text-blue-800 font-medium mb-3">Test Results</h3>
                    <div className="space-y-2">
                      <div className="flex justify-between text-sm">
                        <span className="text-blue-700">Time Period:</span>
                        <span className="font-medium">{analysisResult.testPeriod}</span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span className="text-blue-700">Transactions Analyzed:</span>
                        <span className="font-medium">{analysisResult.transactionsAnalyzed.toLocaleString()}</span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span className="text-blue-700">Fraud Prevented:</span>
                        <span className="font-medium">{analysisResult.fraudPrevented} cases</span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span className="text-blue-700">Potential Savings:</span>
                        <span className="font-medium">{analysisResult.potentialSavings}</span>
                      </div>
                    </div>
                  </div>
                  
                  <div className="bg-purple-50 rounded-lg p-4 border border-purple-100">
                    <h3 className="text-purple-800 font-medium mb-3">Performance Impact</h3>
                    <div className="space-y-3">
                      <div>
                        <div className="flex justify-between text-sm mb-1">
                          <span className="text-purple-700">Effectiveness Score:</span>
                          <span className="font-medium">{analysisResult.effectivenessScore}%</span>
                        </div>
                        <div className="w-full bg-purple-200 rounded-full h-2">
                          <div 
                            className="bg-purple-500 h-2 rounded-full"
                            style={{ width: `${analysisResult.effectivenessScore}%` }}
                          />
                        </div>
                      </div>
                      
                      <div className="flex justify-between text-sm">
                        <span className="text-purple-700">False Positive Reduction:</span>
                        <span className="font-medium">{analysisResult.falsePositiveReduction}</span>
                      </div>
                      
                      <div className="flex justify-between text-sm">
                        <span className="text-purple-700">Customer Friction Reduction:</span>
                        <span className="font-medium">{analysisResult.customerFrictionReduction}</span>
                      </div>
                    </div>
                  </div>
                </div>
                
                <div className="space-y-3">
                  <h3 className="font-medium">Strategy Analysis Results</h3>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="bg-blue-50 p-4 rounded-md border border-blue-100">
                      <h4 className="text-sm font-semibold text-blue-700 mb-2 flex items-center">
                        <Brain className="h-4 w-4 mr-2" />
                        Risk Models
                      </h4>
                      <p className="text-sm text-blue-800 mb-3">
                        {analysisResult.riskComponents.models} AI-driven models analyzing transaction patterns and user behavior.
                      </p>
                      <ul className="text-xs space-y-1.5 text-blue-700">
                        <li className="flex items-start">
                          <CheckCircle className="h-3 w-3 mr-1.5 mt-0.5 flex-shrink-0" />
                          <span>Network anomaly detection model</span>
                        </li>
                        <li className="flex items-start">
                          <CheckCircle className="h-3 w-3 mr-1.5 mt-0.5 flex-shrink-0" />
                          <span>Device fingerprinting analysis</span>
                        </li>
                        <li className="flex items-start">
                          <CheckCircle className="h-3 w-3 mr-1.5 mt-0.5 flex-shrink-0" />
                          <span>Behavioral biometrics pattern recognition</span>
                        </li>
                      </ul>
                    </div>
                    
                    <div className="bg-amber-50 p-4 rounded-md border border-amber-100">
                      <h4 className="text-sm font-semibold text-amber-700 mb-2 flex items-center">
                        <FileSpreadsheet className="h-4 w-4 mr-2" />
                        Active Rules
                      </h4>
                      <p className="text-sm text-amber-800 mb-3">
                        {analysisResult.riskComponents.rules} dynamic rules customized for your risk profile.
                      </p>
                      <ul className="text-xs space-y-1.5 text-amber-700">
                        <li className="flex items-start">
                          <CheckCircle className="h-3 w-3 mr-1.5 mt-0.5 flex-shrink-0" />
                          <span>Velocity threshold monitoring</span>
                        </li>
                        <li className="flex items-start">
                          <CheckCircle className="h-3 w-3 mr-1.5 mt-0.5 flex-shrink-0" />
                          <span>Amount-based risk escalation</span>
                        </li>
                        <li className="flex items-start">
                          <CheckCircle className="h-3 w-3 mr-1.5 mt-0.5 flex-shrink-0" />
                          <span>Cross-channel correlation rules</span>
                        </li>
                      </ul>
                    </div>
                    
                    <div className="bg-purple-50 p-4 rounded-md border border-purple-100">
                      <h4 className="text-sm font-semibold text-purple-700 mb-2 flex items-center">
                        <Activity className="h-4 w-4 mr-2" />
                        Risk Signals
                      </h4>
                      <p className="text-sm text-purple-800 mb-3">
                        {analysisResult.riskComponents.signals} unique data points analyzed per transaction.
                      </p>
                      <ul className="text-xs space-y-1.5 text-purple-700">
                        <li className="flex items-start">
                          <CheckCircle className="h-3 w-3 mr-1.5 mt-0.5 flex-shrink-0" />
                          <span>Device/network intelligence</span>
                        </li>
                        <li className="flex items-start">
                          <CheckCircle className="h-3 w-3 mr-1.5 mt-0.5 flex-shrink-0" />
                          <span>Behavioral & pattern markers</span>
                        </li>
                        <li className="flex items-start">
                          <CheckCircle className="h-3 w-3 mr-1.5 mt-0.5 flex-shrink-0" />
                          <span>Transaction history consistency</span>
                        </li>
                      </ul>
                    </div>
                  </div>
                </div>
                
                <div className="grid grid-cols-3 gap-3 pt-6">
                  <div className="border rounded-md p-3 text-center">
                    <div className="text-2xl font-semibold text-blue-700">{analysisResult.riskComponents.models}</div>
                    <div className="text-xs text-gray-500">Risk Models</div>
                  </div>
                  <div className="border rounded-md p-3 text-center">
                    <div className="text-2xl font-semibold text-blue-700">{analysisResult.riskComponents.rules}</div>
                    <div className="text-xs text-gray-500">Active Rules</div>
                  </div>
                  <div className="border rounded-md p-3 text-center">
                    <div className="text-2xl font-semibold text-blue-700">{analysisResult.riskComponents.signals}</div>
                    <div className="text-xs text-gray-500">Risk Signals</div>
                  </div>
                </div>
                
                <div className="flex justify-between mt-4 pt-4 border-t">
                  <Button variant="outline" onClick={() => setShowAIAnalysis(false)}>
                    Cancel
                  </Button>
                  
                  <div className="space-x-2">
                    <Button 
                      variant="outline"
                      onClick={() => {
                        setDeploymentStatus('shadow');
                        setShowAIAnalysis(false);
                        setShowSuccessPanel(true);
                      }}
                    >
                      Shadow Mode
                    </Button>
                    <Button
                      onClick={() => {
                        setDeploymentStatus('production');
                        setShowAIAnalysis(false);
                        setShowSuccessPanel(true);
                        
                        // Enable Auto Mode for the current category
                        updateRiskProfile(selectedCategory, { isEnabled: true });
                        
                        // If selected category is fullBusiness, enable all protections
                        if (selectedCategory === 'fullBusiness') {
                          const updatedProfiles = { ...riskProfiles };
                          Object.keys(updatedProfiles).forEach(key => {
                            updatedProfiles[key as RiskCategory].isEnabled = true;
                          });
                          setRiskProfiles(updatedProfiles);
                        }
                      }}
                    >
                      Apply to Production
                    </Button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    );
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
    <div className="container mx-auto py-6 relative">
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
            
            {/* Example Commands and Badges Section */}
            <div className="flex flex-col sm:flex-row gap-3 items-start">
              <div className="flex-grow">
                <div className="flex flex-wrap items-center gap-x-4">
                  {/* View More Commands Trigger */}
                  <Accordion type="single" collapsible className="inline-flex">
                    <AccordionItem value="examples" className="border-0">
                      <AccordionTrigger className="text-sm font-medium py-0 px-0 h-8">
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

                  {/* Quick Badges */}
                  {!isProcessing && (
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

                  {/* Processing Message */}
                  {isProcessing && (
                    <p className="text-sm text-blue-600 animate-pulse">
                      {processingMessage}
                    </p>
                  )}
                </div>
              </div>
              
              <Button onClick={handleNaturalLanguageSubmit} disabled={isProcessing} className="shrink-0 mt-0">
                <Bot className="h-4 w-4 mr-2" /> Configure
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
      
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
                <Button className="ml-2" onClick={handleApplySettings}>
                  <Zap className="h-4 w-4 mr-2" /> Apply Settings
                </Button>
              </div>
              
              {/* Render the AI Analysis Modal */}
              {renderAIAnalysisModal()}
              
              {/* Success Panel after deployment */}
              {showSuccessPanel && (
                <div className="fixed top-0 right-0 bottom-0 left-0 lg:left-[var(--sidebar-width)] bg-white z-30 flex flex-col overflow-y-auto">
                  <div className="p-4 sm:p-6 flex-grow w-full">
                    {/* Header Bar with Status and Controls */}
                    <div className="flex items-center justify-between mb-5">
                      <div className="flex items-center">
                        <div className={`h-10 w-10 rounded-full flex items-center justify-center mr-3 ${
                          deploymentStatus === 'production' ? 'bg-green-100' : 'bg-amber-100'
                        }`}>
                          {deploymentStatus === 'production' 
                            ? <ShieldCheck className="h-5 w-5 text-green-600" /> 
                            : <EyeIcon className="h-5 w-5 text-amber-600" />}
                        </div>
                        <div>
                          <h2 className="text-xl font-semibold flex items-center">
                            {deploymentStatus === 'production' ? 'Active Protection' : 'Shadow Mode'}
                            <Badge className={`ml-2 ${
                              deploymentStatus === 'production' ? 'bg-green-100 text-green-700 hover:bg-green-100' : 'bg-amber-100 text-amber-700 hover:bg-amber-100'
                            }`}>
                              {getCategoryDisplayName(selectedCategory)}
                            </Badge>
                          </h2>
                          <p className="text-sm text-gray-500">
                            Target: {formatBasisPoints(riskProfiles[selectedCategory].target)} | 
                            <span className={`ml-1 font-medium ${
                              riskProfiles[selectedCategory].riskLevel === 'conservative' ? 'text-green-600' :
                              riskProfiles[selectedCategory].riskLevel === 'balanced' ? 'text-blue-600' : 'text-amber-600'
                            }`}>
                              {riskProfiles[selectedCategory].riskLevel.charAt(0).toUpperCase() + riskProfiles[selectedCategory].riskLevel.slice(1)} Risk
                            </span>
                          </p>
                        </div>
                      </div>
                      
                      <Button 
                        variant="ghost" 
                        size="sm" 
                        onClick={() => setShowSuccessPanel(false)}
                        className="rounded-full h-8 w-8 p-0"
                      >
                        <X className="h-4 w-4" />
                      </Button>
                    </div>
                    
                    {/* Strategy AI Agent Status - Live Monitoring */}
                    <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-lg border border-blue-100 p-4 mb-6 relative overflow-hidden">
                      <div className="flex items-start relative z-10">
                        <div className="bg-white bg-opacity-70 rounded-full p-2 mr-3">
                          <BrainCog className="h-5 w-5 text-blue-600" />
                        </div>
                        <div>
                          <h3 className="text-blue-800 font-medium flex items-center">
                            Strategy AI Agent 
                            <div className="ml-2 flex items-center">
                              <span className="relative flex h-2 w-2">
                                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-400 opacity-75"></span>
                                <span className="relative inline-flex rounded-full h-2 w-2 bg-blue-500"></span>
                              </span>
                              <span className="ml-1 text-xs text-blue-600 animate-pulse font-normal">Live</span>
                            </div>
                            <Badge variant="outline" className="ml-2 text-[10px] border-blue-200 text-blue-600">18 rules active</Badge>
                          </h3>
                          
                          <div className="mt-2 grid grid-cols-3 gap-3">
                            <div className="flex items-center bg-white bg-opacity-80 px-2 py-1.5 rounded text-xs">
                              <div className="h-4 w-4 rounded-full bg-blue-100 mr-1.5 flex items-center justify-center flex-shrink-0">
                                <Activity className="h-2.5 w-2.5 text-blue-600" />
                              </div>
                              <span>Real-time analysis</span>
                            </div>
                            <div className="flex items-center bg-white bg-opacity-80 px-2 py-1.5 rounded text-xs">
                              <div className="h-4 w-4 rounded-full bg-amber-100 mr-1.5 flex items-center justify-center flex-shrink-0">
                                <Settings className="h-2.5 w-2.5 text-amber-600" />
                              </div>
                              <span>Auto-updating rules</span>
                            </div>
                            <div className="flex items-center bg-white bg-opacity-80 px-2 py-1.5 rounded text-xs">
                              <div className="h-4 w-4 rounded-full bg-purple-100 mr-1.5 flex items-center justify-center flex-shrink-0">
                                <Shield className="h-2.5 w-2.5 text-purple-600" />
                              </div>
                              <span>Active monitoring</span>
                            </div>
                          </div>
                          
                          <div className="mt-3 flex items-center justify-between">
                            <div className="flex items-center text-xs text-blue-600">
                              <Clock className="h-3 w-3 mr-1" />
                              <span>Last update: Just now</span>
                            </div>
                            <Button variant="ghost" size="sm" className="h-7 text-xs text-blue-600 hover:text-blue-800 p-0">
                              <HelpCircle className="h-3 w-3 mr-1" />
                              How it works
                            </Button>
                          </div>
                        </div>
                      </div>
                      
                      {/* Animated background elements */}
                      <div className="absolute top-0 right-0 bottom-0 left-0 opacity-10">
                        <div className="absolute h-40 w-40 rounded-full bg-blue-400 -top-20 -right-20 animate-pulse" style={{animationDuration: '4s'}}></div>
                        <div className="absolute h-24 w-24 rounded-full bg-indigo-400 bottom-0 left-1/4 animate-pulse" style={{animationDuration: '3s'}}></div>
                      </div>
                    </div>
                    
                    {/* Performance Metrics and Analytics */}
                    <div className="grid grid-cols-4 gap-4 mb-6">
                      <Card className="col-span-4 md:col-span-1 bg-green-50">
                        <CardContent className="p-4">
                          <div className="flex flex-col items-center text-center">
                            <div className="text-3xl font-bold text-green-600 flex items-baseline">
                              94<span className="text-lg">%</span>
                            </div>
                            <p className="text-xs text-green-700 font-medium mt-1">Fraud Detection</p>
                            <div className="mt-2 w-full bg-white rounded-full h-1.5">
                              <div className="bg-green-500 h-1.5 rounded-full" style={{width: '94%'}}></div>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                      
                      <Card className="col-span-4 md:col-span-1 bg-blue-50">
                        <CardContent className="p-4">
                          <div className="flex flex-col items-center text-center">
                            <div className="text-3xl font-bold text-blue-600 flex items-baseline">
                              2.4<span className="text-lg">%</span>
                            </div>
                            <p className="text-xs text-blue-700 font-medium mt-1">False Positives</p>
                            <div className="mt-2 w-full bg-white rounded-full h-1.5">
                              <div className="bg-blue-500 h-1.5 rounded-full" style={{width: '24%'}}></div>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                      
                      <Card className="col-span-4 md:col-span-1 bg-purple-50">
                        <CardContent className="p-4">
                          <div className="flex flex-col items-center text-center">
                            <div className="text-3xl font-bold text-purple-600">
                              82<span className="text-base ml-0.5">ms</span>
                            </div>
                            <p className="text-xs text-purple-700 font-medium mt-1">Decision Time</p>
                            <div className="mt-2 w-full bg-white rounded-full h-1.5">
                              <div className="bg-purple-500 h-1.5 rounded-full" style={{width: '20%'}}></div>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                      
                      <Card className="col-span-4 md:col-span-1 bg-amber-50">
                        <CardContent className="p-4">
                          <div className="flex flex-col items-center text-center">
                            <div className="text-3xl font-bold text-amber-600">
                              Low
                            </div>
                            <p className="text-xs text-amber-700 font-medium mt-1">Customer Friction</p>
                            <div className="mt-2 w-full bg-white rounded-full h-1.5">
                              <div className="bg-amber-500 h-1.5 rounded-full" style={{width: '15%'}}></div>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    </div>
                    
                    {/* AI Components - Unified Analysis View */}
                    <div className="mb-6">
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        {/* Risk Models Column */}
                        <div className="bg-gradient-to-b from-blue-50 to-white border rounded-lg shadow-sm p-4">
                          <h3 className="text-blue-700 font-medium text-sm flex items-center mb-3">
                            <Brain className="h-4 w-4 mr-2 text-blue-600" />
                            Risk Models
                          </h3>
                          <div className="grid grid-cols-2 gap-2">
                            <div className="rounded-lg bg-white p-2 flex flex-col items-center text-center border shadow-sm">
                              <div className="h-6 w-6 rounded-full bg-blue-100 flex items-center justify-center mb-1.5 mt-1">
                                <Brain className="h-3 w-3 text-blue-600" />
                              </div>
                              <p className="text-xs font-medium">Neural Network</p>
                              <p className="text-[10px] text-gray-500 mt-0.5">Behavior analysis</p>
                            </div>
                            
                            <div className="rounded-lg bg-white p-2 flex flex-col items-center text-center border shadow-sm">
                              <div className="h-6 w-6 rounded-full bg-blue-100 flex items-center justify-center mb-1.5 mt-1">
                                <Activity className="h-3 w-3 text-blue-600" />
                              </div>
                              <p className="text-xs font-medium">Gradient Boosting</p>
                              <p className="text-[10px] text-gray-500 mt-0.5">Anomaly detection</p>
                            </div>
                            
                            <div className="rounded-lg bg-white p-2 flex flex-col items-center text-center border shadow-sm">
                              <div className="h-6 w-6 rounded-full bg-blue-100 flex items-center justify-center mb-1.5 mt-1">
                                <FileSpreadsheet className="h-3 w-3 text-blue-600" />
                              </div>
                              <p className="text-xs font-medium">Ensemble Rules</p>
                              <p className="text-[10px] text-gray-500 mt-0.5">Multi-factor scoring</p>
                            </div>
                            
                            <div className="rounded-lg bg-white p-2 flex flex-col items-center text-center border shadow-sm">
                              <div className="h-6 w-6 rounded-full bg-blue-100 flex items-center justify-center mb-1.5 mt-1">
                                <LineChart className="h-3 w-3 text-blue-600" />
                              </div>
                              <p className="text-xs font-medium">Sequential Pattern</p>
                              <p className="text-[10px] text-gray-500 mt-0.5">Temporal analysis</p>
                            </div>
                          </div>
                        </div>
                        
                        {/* Signal Analysis Column */}
                        <div className="bg-gradient-to-b from-amber-50 to-white border rounded-lg shadow-sm p-4">
                          <h3 className="text-amber-700 font-medium text-sm flex items-center mb-3">
                            <Activity className="h-4 w-4 mr-2 text-amber-600" />
                            Signal Analysis
                          </h3>
                          <div className="space-y-2">
                            <div className="flex items-center justify-between bg-white rounded-lg p-2 border">
                              <div className="flex items-center">
                                <div className="h-6 w-6 rounded-full bg-amber-100 flex-shrink-0 flex items-center justify-center mr-2">
                                  <Smartphone className="h-3 w-3 text-amber-600" />
                                </div>
                                <div>
                                  <p className="text-xs font-medium">Device Signals</p>
                                  <div className="h-1.5 w-16 bg-gray-100 rounded-full mt-1">
                                    <div className="h-1.5 bg-amber-500 rounded-full" style={{width: '75%'}}></div>
                                  </div>
                                </div>
                              </div>
                              <Badge className="text-[10px] bg-amber-100 text-amber-700 hover:bg-amber-100">58 active</Badge>
                            </div>
                            
                            <div className="flex items-center justify-between bg-white rounded-lg p-2 border">
                              <div className="flex items-center">
                                <div className="h-6 w-6 rounded-full bg-amber-100 flex-shrink-0 flex items-center justify-center mr-2">
                                  <User className="h-3 w-3 text-amber-600" />
                                </div>
                                <div>
                                  <p className="text-xs font-medium">Behavioral Signals</p>
                                  <div className="h-1.5 w-16 bg-gray-100 rounded-full mt-1">
                                    <div className="h-1.5 bg-amber-500 rounded-full" style={{width: '90%'}}></div>
                                  </div>
                                </div>
                              </div>
                              <Badge className="text-[10px] bg-amber-100 text-amber-700 hover:bg-amber-100">75 active</Badge>
                            </div>
                            
                            <div className="flex items-center justify-between bg-white rounded-lg p-2 border">
                              <div className="flex items-center">
                                <div className="h-6 w-6 rounded-full bg-amber-100 flex-shrink-0 flex items-center justify-center mr-2">
                                  <CreditCard className="h-3 w-3 text-amber-600" />
                                </div>
                                <div>
                                  <p className="text-xs font-medium">Transaction Signals</p>
                                  <div className="h-1.5 w-16 bg-gray-100 rounded-full mt-1">
                                    <div className="h-1.5 bg-amber-500 rounded-full" style={{width: '95%'}}></div>
                                  </div>
                                </div>
                              </div>
                              <Badge className="text-[10px] bg-amber-100 text-amber-700 hover:bg-amber-100">86 active</Badge>
                            </div>
                          </div>
                        </div>
                        
                        {/* AI Training Column */}
                        <div className="bg-gradient-to-b from-purple-50 to-white border rounded-lg shadow-sm p-4">
                          <h3 className="text-purple-700 font-medium text-sm flex items-center mb-3">
                            <BrainCog className="h-4 w-4 mr-2 text-purple-600" />
                            AI Training Status
                          </h3>
                          <div className="space-y-2">
                            <div className="bg-white rounded-lg p-3 border">
                              <div className="flex items-center justify-between">
                                <p className="text-xs font-medium">Model training:</p>
                                <Badge className="bg-green-100 text-green-700 hover:bg-green-100 text-[10px]">Up to date</Badge>
                              </div>
                              <div className="flex items-center mt-2">
                                <div className="flex-grow">
                                  <div className="h-1.5 bg-gray-100 rounded-full">
                                    <div className="h-1.5 bg-purple-500 rounded-full" style={{width: '100%'}}></div>
                                  </div>
                                  <div className="flex justify-between mt-1">
                                    <span className="text-[10px] text-gray-500">Last trained: 2h ago</span>
                                    <span className="text-[10px] text-purple-600">95.8% accuracy</span>
                                  </div>
                                </div>
                              </div>
                            </div>
                            
                            <div className="bg-white rounded-lg p-2 border flex flex-col space-y-1">
                              <div className="flex items-center justify-between">
                                <div className="flex items-center">
                                  <div className="h-5 w-5 rounded-full bg-purple-100 flex items-center justify-center mr-1.5">
                                    <RefreshCw className="h-2.5 w-2.5 text-purple-600" />
                                  </div>
                                  <span className="text-xs">Auto-optimization</span>
                                </div>
                                <Badge variant="outline" className="h-4 text-[10px] border-green-300 text-green-600">Active</Badge>
                              </div>
                              <div className="flex items-center justify-between">
                                <div className="flex items-center">
                                  <div className="h-5 w-5 rounded-full bg-purple-100 flex items-center justify-center mr-1.5">
                                    <Zap className="h-2.5 w-2.5 text-purple-600" />
                                  </div>
                                  <span className="text-xs">Real-time learning</span>
                                </div>
                                <Badge variant="outline" className="h-4 text-[10px] border-green-300 text-green-600">Active</Badge>
                              </div>
                              <div className="flex items-center justify-between">
                                <div className="flex items-center">
                                  <div className="h-5 w-5 rounded-full bg-purple-100 flex items-center justify-center mr-1.5">
                                    <Shield className="h-2.5 w-2.5 text-purple-600" />
                                  </div>
                                  <span className="text-xs">Adaptive thresholds</span>
                                </div>
                                <Badge variant="outline" className="h-4 text-[10px] border-green-300 text-green-600">Active</Badge>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                    
                    {/* Active Strategy Stats */}
                    <div className="grid grid-cols-3 gap-4 mb-6">
                      <div className="border rounded-lg p-4 col-span-3 md:col-span-1">
                        <div className="flex items-center justify-between mb-3">
                          <h4 className="text-sm font-medium">Rules Activity</h4>
                          <span className="text-xs text-gray-500">Last 24h</span>
                        </div>
                        <div className="flex items-center justify-between">
                          <div className="space-y-1">
                            <div className="flex items-center">
                              <span className="h-2 w-2 rounded-full bg-green-500 mr-1.5"></span>
                              <span className="text-xs">Rules triggered</span>
                            </div>
                            <div className="flex items-center">
                              <span className="h-2 w-2 rounded-full bg-blue-500 mr-1.5"></span>
                              <span className="text-xs">Rules updated</span>
                            </div>
                            <div className="flex items-center">
                              <span className="h-2 w-2 rounded-full bg-amber-500 mr-1.5"></span>
                              <span className="text-xs">New rules added</span>
                            </div>
                          </div>
                          <div className="h-16 w-16 flex items-center justify-center">
                            <div className="relative h-full w-full">
                              <div className="absolute inset.5 flex items-center justify-center">
                                <span className="text-lg font-semibold">18</span>
                              </div>
                              {/* Placeholder for circular chart */}
                              <div className="h-full w-full rounded-full border-4 border-gray-100"></div>
                              <div className="absolute top-0 right-0 left-0 bottom-0 border-4 border-green-500 rounded-full" style={{clipPath: 'polygon(50% 50%, 0 0, 50% 0, 100% 0, 100% 50%)'}}></div>
                              <div className="absolute top-0 right-0 left-0 bottom-0 border-4 border-blue-500 rounded-full" style={{clipPath: 'polygon(50% 50%, 100% 50%, 100% 100%, 50% 100%)'}}></div>
                              <div className="absolute top-0 right-0 left-0 bottom-0 border-4 border-amber-500 rounded-full" style={{clipPath: 'polygon(50% 50%, 50% 100%, 0 100%, 0 50%)'}}></div>
                            </div>
                          </div>
                        </div>
                      </div>
                      
                      <div className="border rounded-lg p-4 col-span-3 md:col-span-2">
                        <div className="flex items-center justify-between mb-3">
                          <h4 className="text-sm font-medium">Continuous Learning</h4>
                          <span className="text-xs text-blue-600">
                            <Button variant="ghost" size="sm" className="h-6 p-0">
                              <FileText className="h-3 w-3 mr-1" />
                              Full report
                            </Button>
                          </span>
                        </div>
                        <div className="grid grid-cols-3 gap-4">
                          <div className="border rounded-md p-2 text-center bg-gray-50">
                            <div className="text-sm font-semibold mb-1 text-amber-600">
                              {selectedCategory === 'fullBusiness' ? '420+' : '180+'}
                            </div>
                            <div className="text-xs text-gray-600">Risk signals analyzed</div>
                          </div>
                          <div className="border rounded-md p-2 text-center bg-gray-50">
                            <div className="text-sm font-semibold mb-1 text-blue-600">28/day</div>
                            <div className="text-xs text-gray-600">Threshold optimizations</div>
                          </div>
                          <div className="border rounded-md p-2 text-center bg-gray-50">
                            <div className="text-sm font-semibold mb-1 text-green-600">95.8%</div>
                            <div className="text-xs text-gray-600">Model accuracy</div>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Action Panel */}
                    <div className="pt-4 border-t flex justify-between items-center">
                      <div>
                        <p className="text-sm text-gray-500 flex items-center">
                          <AlertTriangle className="h-4 w-4 mr-1.5 text-amber-500" />
                          {deploymentStatus === 'shadow' ? 
                            'Shadow mode is monitoring without enforcement.' : 
                            'Protection is live with automatic rule updates enabled.'}
                        </p>
                      </div>
                      <div className="space-x-2">
                        <Button 
                          variant="outline" 
                          size="sm"
                          onClick={() => setShowSuccessPanel(false)}
                        >
                          Continue Configuring
                        </Button>
                        {deploymentStatus === 'shadow' && (
                          <Button 
                            size="sm"
                            onClick={() => {
                              setDeploymentStatus('production');
                              
                              // Enable Auto Mode for the current category
                              updateRiskProfile(selectedCategory, { isEnabled: true });
                              
                              // If selected category is fullBusiness, enable all protections
                              if (selectedCategory === 'fullBusiness') {
                                const updatedProfiles = { ...riskProfiles };
                                Object.keys(updatedProfiles).forEach(key => {
                                  updatedProfiles[key as RiskCategory].isEnabled = true;
                                });
                                setRiskProfiles(updatedProfiles);
                              }
                            }}
                          >
                            Apply to Production
                          </Button>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              )}
            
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