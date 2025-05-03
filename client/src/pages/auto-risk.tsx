import React, { useState } from 'react';
import { 
  Activity, BarChart, Brain, BrainCog, Clock, Cog, EyeIcon, 
  GlobeIcon, HelpCircle, MapPin, ScrollText, ShieldCheck, 
  Sliders, Tag, Wallet, X, Zap, Shield, Settings
} from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { Switch } from '@/components/ui/switch';
import { Slider } from '@/components/ui/slider';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';

type RiskCategory = 'fullBusiness' | 'payment' | 'financial' | 'geographic' | 'cardRange';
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

export default function AutoRiskProtect() {
  const { toast } = useToast();
  const [selectedCategory, setSelectedCategory] = useState<RiskCategory>('fullBusiness');
  const [showSuccessPanel, setShowSuccessPanel] = useState(false);
  const [deploymentStatus, setDeploymentStatus] = useState<'shadow' | 'production'>('shadow');
  const [showAnalysisModal, setShowAnalysisModal] = useState(false);
  
  // Sample data
  const paymentChannels: PaymentChannel[] = ['ecommerce', 'pos', 'atm', 'moto', 'recurring'];
  const financialInstruments: FinancialInstrument[] = ['credit', 'debit', 'bankAccount', 'wallet', 'crypto'];
  
  const countries: Country[] = [
    {
      id: 'us',
      name: 'United States',
      regions: [
        { id: 'us-ny', name: 'New York', riskLevel: 30 },
        { id: 'us-ca', name: 'California', riskLevel: 35 },
        { id: 'us-fl', name: 'Florida', riskLevel: 65 },
        { id: 'us-tx', name: 'Texas', riskLevel: 45 },
      ]
    },
    {
      id: 'ca',
      name: 'Canada',
      regions: [
        { id: 'ca-on', name: 'Ontario', riskLevel: 25 },
        { id: 'ca-qc', name: 'Quebec', riskLevel: 35 },
      ]
    },
    {
      id: 'mx',
      name: 'Mexico',
      regions: [
        { id: 'mx-cmx', name: 'Mexico City', riskLevel: 70 },
        { id: 'mx-jal', name: 'Jalisco', riskLevel: 60 },
      ]
    },
    {
      id: 'gb',
      name: 'United Kingdom',
      regions: [
        { id: 'gb-eng', name: 'England', riskLevel: 25 },
        { id: 'gb-sct', name: 'Scotland', riskLevel: 20 },
      ]
    },
    {
      id: 'fr',
      name: 'France',
      regions: [
        { id: 'fr-idf', name: 'Île-de-France', riskLevel: 40 },
        { id: 'fr-pac', name: 'Provence-Alpes-Côte d\'Azur', riskLevel: 35 },
      ]
    },
  ];
  
  const cardRanges: CardRangeItem[] = [
    { id: '1', name: 'Premium Travel Cards', bin: '4123XX', issuer: 'Visa', riskLevel: 20 },
    { id: '2', name: 'Platinum Rewards', bin: '5423XX', issuer: 'Mastercard', riskLevel: 25 },
    { id: '3', name: 'Business Corporate', bin: '3782XX', issuer: 'Amex', riskLevel: 15 },
    { id: '4', name: 'Secured Credit Cards', bin: '4789XX', issuer: 'Visa', riskLevel: 65 },
    { id: '5', name: 'Prepaid Gift Cards', bin: '5612XX', issuer: 'Mastercard', riskLevel: 80 },
    { id: '6', name: 'Instant Issue Debit', bin: '4437XX', issuer: 'Visa', riskLevel: 60 },
  ];
  
  // Initial risk profiles
  const [riskProfiles, setRiskProfiles] = useState<Record<RiskCategory, RiskProfile>>({
    fullBusiness: {
      category: 'fullBusiness',
      target: 60, // target basis points (0.6%)
      currentMetric: 55, // current basis points (0.55%)
      riskLevel: 'balanced',
      riskIntensity: 'standard',
      sliderValue: 50, // middle of slider
      isEnabled: false,
    },
    payment: {
      category: 'payment',
      target: 40, // target basis points (0.4%)
      currentMetric: 38, // current basis points (0.38%)
      riskLevel: 'conservative',
      riskIntensity: 'standard',
      sliderValue: 30,
      isEnabled: false,
      paymentSettings: {
        selectedChannels: ['ecommerce', 'moto'],
      }
    },
    financial: {
      category: 'financial',
      target: 50, // target basis points (0.5%)
      currentMetric: 48, // current basis points (0.48%)
      riskLevel: 'balanced',
      riskIntensity: 'standard',
      sliderValue: 50,
      isEnabled: false,
      financialSettings: {
        selectedInstruments: ['credit', 'debit'],
      }
    },
    geographic: {
      category: 'geographic',
      target: 70, // target basis points (0.7%)
      currentMetric: 65, // current basis points (0.65%)
      riskLevel: 'aggressive',
      riskIntensity: 'standard',
      sliderValue: 70,
      isEnabled: false,
      geographicSettings: {
        selectedCountries: ['mx', 'us'],
        selectedRegions: ['mx-cmx', 'us-fl'],
      }
    },
    cardRange: {
      category: 'cardRange',
      target: 55, // target basis points (0.55%)
      currentMetric: 52, // current basis points (0.52%)
      riskLevel: 'balanced',
      riskIntensity: 'light',
      sliderValue: 45,
      isEnabled: false,
      cardRangeSettings: {
        selectedRanges: ['4', '5', '6'],
      }
    },
  });

  // Helper functions
  const scrollToCategory = (category: RiskCategory) => {
    setSelectedCategory(category);
  };

  const updateRiskProfile = (category: RiskCategory, changes: Partial<RiskProfile>) => {
    setRiskProfiles(prevProfiles => ({
      ...prevProfiles,
      [category]: {
        ...prevProfiles[category],
        ...changes,
      }
    }));
  };

  const getCategoryDisplayName = (category: RiskCategory): string => {
    switch (category) {
      case 'fullBusiness':
        return 'Full Auto Protection';
      case 'payment':
        return 'Payment Channels';
      case 'financial':
        return 'Financial Instruments';
      case 'geographic':
        return 'Geographic Risk';
      case 'cardRange':
        return 'Card BIN Ranges';
      default:
        return category;
    }
  };

  const getCategoryIcon = (category: RiskCategory) => {
    switch (category) {
      case 'fullBusiness':
        return <Shield className="h-5 w-5 text-blue-600" />;
      case 'payment':
        return <Wallet className="h-5 w-5 text-blue-600" />;
      case 'financial':
        return <BarChart className="h-5 w-5 text-blue-600" />;
      case 'geographic':
        return <GlobeIcon className="h-5 w-5 text-blue-600" />;
      case 'cardRange':
        return <Tag className="h-5 w-5 text-blue-600" />;
      default:
        return <Cog className="h-5 w-5 text-blue-600" />;
    }
  };
  
  const formatBasisPoints = (bps: number): string => {
    return (bps / 100).toFixed(2) + '%';
  };
  
  const getRiskLevelColor = (level: RiskLevel): string => {
    switch (level) {
      case 'conservative':
        return 'text-green-600';
      case 'balanced':
        return 'text-blue-600';
      case 'aggressive':
        return 'text-amber-600';
      default:
        return 'text-gray-600';
    }
  };
  
  const getRiskIntensityLabel = (intensity: RiskIntensity): string => {
    switch (intensity) {
      case 'light':
        return 'Light Protection';
      case 'standard':
        return 'Standard Protection';
      case 'full':
        return 'Full Protection';
      default:
        return intensity;
    }
  };
  
  const handleChannelToggle = (channel: PaymentChannel) => {
    const currentSettings = riskProfiles.payment.paymentSettings;
    if (!currentSettings) return;
    
    const isSelected = currentSettings.selectedChannels.includes(channel);
    const newChannels = isSelected 
      ? currentSettings.selectedChannels.filter(c => c !== channel)
      : [...currentSettings.selectedChannels, channel];
    
    updateRiskProfile('payment', {
      paymentSettings: {
        selectedChannels: newChannels
      }
    });
  };
  
  const handleInstrumentToggle = (instrument: FinancialInstrument) => {
    const currentSettings = riskProfiles.financial.financialSettings;
    if (!currentSettings) return;
    
    const isSelected = currentSettings.selectedInstruments.includes(instrument);
    const newInstruments = isSelected 
      ? currentSettings.selectedInstruments.filter(i => i !== instrument)
      : [...currentSettings.selectedInstruments, instrument];
    
    updateRiskProfile('financial', {
      financialSettings: {
        selectedInstruments: newInstruments
      }
    });
  };
  
  const handleRegionToggle = (regionId: string) => {
    const currentSettings = riskProfiles.geographic.geographicSettings;
    if (!currentSettings) return;
    
    const isSelected = currentSettings.selectedRegions.includes(regionId);
    const newRegions = isSelected 
      ? currentSettings.selectedRegions.filter(r => r !== regionId)
      : [...currentSettings.selectedRegions, regionId];
    
    // Get country of this region
    let countryId = '';
    for (const country of countries) {
      if (country.regions.some(r => r.id === regionId)) {
        countryId = country.id;
        break;
      }
    }
    
    // Make sure country is also selected
    let newCountries = [...currentSettings.selectedCountries];
    if (!isSelected && !newCountries.includes(countryId)) {
      newCountries.push(countryId);
    }
    
    updateRiskProfile('geographic', {
      geographicSettings: {
        selectedCountries: newCountries,
        selectedRegions: newRegions
      }
    });
  };
  
  const handleCardRangeToggle = (rangeId: string) => {
    const currentSettings = riskProfiles.cardRange.cardRangeSettings;
    if (!currentSettings) return;
    
    const isSelected = currentSettings.selectedRanges.includes(rangeId);
    const newRanges = isSelected 
      ? currentSettings.selectedRanges.filter(r => r !== rangeId)
      : [...currentSettings.selectedRanges, rangeId];
    
    updateRiskProfile('cardRange', {
      cardRangeSettings: {
        selectedRanges: newRanges
      }
    });
  };
  
  const handleApplySettings = () => {
    toast({
      title: "Settings Applied",
      description: `${getCategoryDisplayName(selectedCategory)} protection settings have been applied successfully in shadow mode.`,
      variant: "default"
    });
    
    setShowSuccessPanel(true);
    setDeploymentStatus('shadow');
  };
  
  // Render helpers
  const renderAIAnalysisModal = () => {
    return (
      <Dialog open={showAnalysisModal} onOpenChange={setShowAnalysisModal}>
        <DialogContent className="max-w-3xl h-[80vh] flex flex-col">
          <DialogHeader>
            <DialogTitle>AI Risk Analysis</DialogTitle>
            <DialogDescription>
              Our AI engine is analyzing your selected protection settings and providing recommendations.
            </DialogDescription>
          </DialogHeader>
          
          <div className="flex-grow overflow-auto mt-4">
            <Tabs defaultValue="analysis">
              <TabsList className="mb-4">
                <TabsTrigger value="analysis">Risk Analysis</TabsTrigger>
                <TabsTrigger value="simulation">Transaction Simulation</TabsTrigger>
                <TabsTrigger value="recommendations">Recommendations</TabsTrigger>
              </TabsList>
              
              <TabsContent value="analysis" className="p-4 border rounded-md">
                <div className="mb-6">
                  <h3 className="text-lg font-medium mb-2">Risk Assessment for {getCategoryDisplayName(selectedCategory)}</h3>
                  <p className="text-sm text-gray-500">The AI has analyzed your {getCategoryDisplayName(selectedCategory)} protection settings and detected the following:</p>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <Card>
                    <CardContent className="p-4">
                      <div className="flex items-center mb-2">
                        <Shield className="h-4 w-4 text-blue-600 mr-2" />
                        <h4 className="font-medium">Protection Level</h4>
                      </div>
                      <p className="text-2xl font-bold mb-2">{riskProfiles[selectedCategory].riskLevel === 'conservative' ? 'Moderate' : riskProfiles[selectedCategory].riskLevel === 'balanced' ? 'Balanced' : 'Aggressive'}</p>
                      <p className="text-sm text-gray-500">Your current protection level is appropriate for your business type based on historical data patterns.</p>
                    </CardContent>
                  </Card>
                  
                  <Card>
                    <CardContent className="p-4">
                      <div className="flex items-center mb-2">
                        <Activity className="h-4 w-4 text-green-600 mr-2" />
                        <h4 className="font-medium">Expected Fraud Reduction</h4>
                      </div>
                      <p className="text-2xl font-bold mb-2">67%</p>
                      <p className="text-sm text-gray-500">Estimated reduction in fraud attempts based on your current settings.</p>
                    </CardContent>
                  </Card>
                  
                  <Card>
                    <CardContent className="p-4">
                      <div className="flex items-center mb-2">
                        <BarChart className="h-4 w-4 text-amber-600 mr-2" />
                        <h4 className="font-medium">False Positive Rate</h4>
                      </div>
                      <p className="text-2xl font-bold mb-2">2.3%</p>
                      <p className="text-sm text-gray-500">Predicted false positive rate for legitimate transactions.</p>
                    </CardContent>
                  </Card>
                </div>
                
                <div className="mt-6">
                  <h4 className="font-medium mb-2">Risk Score Distribution</h4>
                  <div className="h-60 bg-gray-50 rounded-md border p-4 flex items-center justify-center">
                    <p className="text-gray-400">AI-generated risk distribution visualization</p>
                  </div>
                </div>
              </TabsContent>
              
              <TabsContent value="simulation" className="p-4 border rounded-md">
                <div className="mb-6">
                  <h3 className="text-lg font-medium mb-2">Transaction Simulation</h3>
                  <p className="text-sm text-gray-500">
                    Showing how your selected protection settings would affect these sample transactions:
                  </p>
                </div>
                
                <div className="space-y-4">
                  {[1, 2, 3, 4, 5].map(index => (
                    <Card key={index}>
                      <CardContent className="p-4">
                        <div className="flex justify-between items-start">
                          <div>
                            <h4 className="font-medium">Sample Transaction #{index}</h4>
                            <p className="text-sm text-gray-500">
                              ${(Math.random() * 1000).toFixed(2)} • {['Credit Card', 'Debit Card', 'Bank Transfer'][Math.floor(Math.random() * 3)]}
                            </p>
                            <div className="mt-2 text-sm">
                              <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs ${
                                index % 3 === 0 ? 'bg-red-100 text-red-800' : 
                                index % 3 === 1 ? 'bg-amber-100 text-amber-800' : 
                                'bg-green-100 text-green-800'
                              }`}>
                                {index % 3 === 0 ? 'Blocked' : index % 3 === 1 ? 'Flagged for Review' : 'Approved'}
                              </span>
                            </div>
                          </div>
                          <div className="text-center">
                            <div className="text-xl font-bold">
                              {index % 3 === 0 ? '87' : index % 3 === 1 ? '62' : '23'}
                            </div>
                            <div className="text-xs text-gray-500">Risk Score</div>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </TabsContent>
              
              <TabsContent value="recommendations" className="p-4 border rounded-md">
                <div className="mb-6">
                  <h3 className="text-lg font-medium mb-2">AI Recommendations</h3>
                  <p className="text-sm text-gray-500">
                    Based on your industry and settings, our AI recommends the following optimizations:
                  </p>
                </div>
                
                <div className="space-y-4">
                  <Card>
                    <CardContent className="p-4">
                      <div className="flex items-start">
                        <div className="bg-blue-100 rounded-full p-1.5 mr-3">
                          <Sliders className="h-4 w-4 text-blue-600" />
                        </div>
                        <div>
                          <h4 className="font-medium">Adjust Risk Threshold</h4>
                          <p className="text-sm text-gray-500 mt-1">
                            Consider increasing your risk threshold by 5 points to reduce false positives while maintaining strong fraud protection.
                          </p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                  
                  <Card>
                    <CardContent className="p-4">
                      <div className="flex items-start">
                        <div className="bg-purple-100 rounded-full p-1.5 mr-3">
                          <GlobeIcon className="h-4 w-4 text-purple-600" />
                        </div>
                        <div>
                          <h4 className="font-medium">Regional Adjustments</h4>
                          <p className="text-sm text-gray-500 mt-1">
                            Your settings are overly strict for transactions from Canada. Consider lowering restrictions for Canadian regions.
                          </p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                  
                  <Card>
                    <CardContent className="p-4">
                      <div className="flex items-start">
                        <div className="bg-green-100 rounded-full p-1.5 mr-3">
                          <Activity className="h-4 w-4 text-green-600" />
                        </div>
                        <div>
                          <h4 className="font-medium">Transaction Velocity</h4>
                          <p className="text-sm text-gray-500 mt-1">
                            Adding velocity rules for high-frequency small transactions could reduce fraud by an additional 12% based on recent patterns.
                          </p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </div>
                
                <Button className="mt-6 w-full">Apply AI Recommendations</Button>
              </TabsContent>
            </Tabs>
          </div>
        </DialogContent>
      </Dialog>
    );
  };

  const renderRiskProfileCard = (profile: RiskProfile) => {
    // Common risk profile UI
    return (
      <div className="space-y-6">
        {/* Target Risk Level */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <h3 className="font-medium">Target Risk Level</h3>
            <div className="text-sm flex">
              <span className={`${profile.riskLevel === 'conservative' ? 'font-semibold text-green-600' : 'text-gray-500'} mr-3`}>Conservative</span>
              <span className={`${profile.riskLevel === 'balanced' ? 'font-semibold text-blue-600' : 'text-gray-500'} mr-3`}>Balanced</span>
              <span className={`${profile.riskLevel === 'aggressive' ? 'font-semibold text-amber-600' : 'text-gray-500'}`}>Aggressive</span>
            </div>
          </div>
          
          <Slider
            value={[profile.sliderValue]}
            max={100}
            step={1}
            className="mt-3"
            onValueChange={(value) => {
              let level: RiskLevel;
              let intensity: RiskIntensity;
              
              // Determine risk level based on slider
              if (value[0] < 33) {
                level = 'conservative';
              } else if (value[0] < 66) {
                level = 'balanced';
              } else {
                level = 'aggressive';
              }
              
              // Determine intensity based on slider position within each third
              const position = value[0] % 33;
              if (position < 11) {
                intensity = 'light';
              } else if (position < 22) {
                intensity = 'standard';
              } else {
                intensity = 'full';
              }
              
              // Calculate target basis points (0.2% to 1.0%)
              const target = Math.round(20 + (value[0] * 0.8));
              
              updateRiskProfile(profile.category, {
                sliderValue: value[0],
                riskLevel: level,
                riskIntensity: intensity,
                target,
              });
            }}
          />
          
          <div className="flex items-center justify-between mt-2 text-sm text-gray-500">
            <span>Lower Risk</span>
            <span className="font-medium">
              {formatBasisPoints(profile.target)} Target Loss Rate
            </span>
            <span>Higher Risk</span>
          </div>
        </div>
        
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-medium">Protection Intensity</h3>
              <Badge className={
                profile.riskIntensity === 'light' ? 'bg-blue-100 text-blue-800 hover:bg-blue-100' :
                profile.riskIntensity === 'standard' ? 'bg-purple-100 text-purple-800 hover:bg-purple-100' :
                'bg-amber-100 text-amber-800 hover:bg-amber-100'
              }>
                {getRiskIntensityLabel(profile.riskIntensity)}
              </Badge>
            </div>
            
            <p className="text-sm text-gray-500 mb-4">
              {profile.riskIntensity === 'light' 
                ? 'Basic protection that minimizes false positives and customer friction.'
                : profile.riskIntensity === 'standard'
                ? 'Balanced protection that catches most fraud without significantly impacting legitimate customers.'
                : 'Maximum protection that aggressively blocks suspicious activity, may increase false positives.'}
            </p>
            
            <div className="grid grid-cols-3 gap-2 mb-4">
              <div className={`border rounded-md p-2 text-center text-sm ${
                profile.riskIntensity === 'light' ? 'bg-blue-50 border-blue-200' : 'bg-gray-50'
              }`}>
                <div className="font-medium mb-1">Light</div>
                <div className="text-xs text-gray-500">Minimal Checks</div>
              </div>
              <div className={`border rounded-md p-2 text-center text-sm ${
                profile.riskIntensity === 'standard' ? 'bg-purple-50 border-purple-200' : 'bg-gray-50'
              }`}>
                <div className="font-medium mb-1">Standard</div>
                <div className="text-xs text-gray-500">Core Rules</div>
              </div>
              <div className={`border rounded-md p-2 text-center text-sm ${
                profile.riskIntensity === 'full' ? 'bg-amber-50 border-amber-200' : 'bg-gray-50'
              }`}>
                <div className="font-medium mb-1">Full</div>
                <div className="text-xs text-gray-500">All Checks</div>
              </div>
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              <div className="bg-gray-50 p-3 rounded-md">
                <div className="text-sm font-medium mb-1">Rules Count</div>
                <div className="text-2xl font-bold">18</div>
              </div>
              <div className="bg-gray-50 p-3 rounded-md">
                <div className="text-sm font-medium mb-1">Avg. Decision Time</div>
                <div className="text-2xl font-bold">82<span className="text-sm">ms</span></div>
              </div>
            </div>
          </CardContent>
        </Card>
        
        {/* Category-specific settings */}
        {profile.category === 'payment' && profile.paymentSettings && (
          <div>
            <h3 className="font-medium mb-3">Payment Channels</h3>
            <div className="grid grid-cols-1 gap-2">
              {paymentChannels.map(channel => (
                <Card key={channel} className={profile.paymentSettings?.selectedChannels.includes(channel) ? 'border-blue-200' : ''}>
                  <CardContent className="p-3 flex items-center justify-between">
                    <div className="flex items-center">
                      <div className={`h-8 w-8 rounded-full mr-3 flex items-center justify-center ${
                        profile.paymentSettings?.selectedChannels.includes(channel) ? 'bg-blue-100' : 'bg-gray-100'
                      }`}>
                        <Wallet className={`h-4 w-4 ${
                          profile.paymentSettings?.selectedChannels.includes(channel) ? 'text-blue-600' : 'text-gray-500'
                        }`} />
                      </div>
                      <div>
                        <h4 className="text-sm font-medium">{
                          channel === 'ecommerce' ? 'E-Commerce' :
                          channel === 'pos' ? 'Point of Sale' :
                          channel === 'atm' ? 'ATM Transactions' :
                          channel === 'moto' ? 'Mail/Phone Orders' :
                          'Recurring Payments'
                        }</h4>
                        <p className="text-xs text-gray-500">
                          {
                            channel === 'ecommerce' ? 'Online purchase transactions' :
                            channel === 'pos' ? 'In-person card payments' :
                            channel === 'atm' ? 'Cash withdrawals' :
                            channel === 'moto' ? 'Phone/mail payment' :
                            'Subscription/recurring billing'
                          }
                        </p>
                      </div>
                    </div>
                    <Switch
                      checked={profile.paymentSettings?.selectedChannels.includes(channel)}
                      onCheckedChange={() => handleChannelToggle(channel)}
                    />
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        )}
        
        {profile.category === 'financial' && profile.financialSettings && (
          <div>
            <h3 className="font-medium mb-3">Financial Instruments</h3>
            <div className="grid grid-cols-1 gap-2">
              {financialInstruments.map(instrument => (
                <Card key={instrument} className={profile.financialSettings?.selectedInstruments.includes(instrument) ? 'border-blue-200' : ''}>
                  <CardContent className="p-3 flex items-center justify-between">
                    <div className="flex items-center">
                      <div className={`h-8 w-8 rounded-full mr-3 flex items-center justify-center ${
                        profile.financialSettings?.selectedInstruments.includes(instrument) ? 'bg-blue-100' : 'bg-gray-100'
                      }`}>
                        <BarChart className={`h-4 w-4 ${
                          profile.financialSettings?.selectedInstruments.includes(instrument) ? 'text-blue-600' : 'text-gray-500'
                        }`} />
                      </div>
                      <div>
                        <h4 className="text-sm font-medium">{
                          instrument === 'credit' ? 'Credit Cards' :
                          instrument === 'debit' ? 'Debit Cards' :
                          instrument === 'bankAccount' ? 'Bank Accounts' :
                          instrument === 'wallet' ? 'Digital Wallets' :
                          'Cryptocurrencies'
                        }</h4>
                        <p className="text-xs text-gray-500">
                          {
                            instrument === 'credit' ? 'Visa, Mastercard, Amex, etc.' :
                            instrument === 'debit' ? 'Bank-issued debit cards' :
                            instrument === 'bankAccount' ? 'ACH, wire transfers, etc.' :
                            instrument === 'wallet' ? 'Apple Pay, Google Pay, etc.' :
                            'Bitcoin, Ethereum, etc.'
                          }
                        </p>
                      </div>
                    </div>
                    <Switch
                      checked={profile.financialSettings?.selectedInstruments.includes(instrument)}
                      onCheckedChange={() => handleInstrumentToggle(instrument)}
                    />
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        )}
        
        {profile.category === 'geographic' && profile.geographicSettings && (
          <div>
            <h3 className="font-medium mb-3">Geographic Coverage</h3>
            
            {/* Selected regions display */}
            {profile.geographicSettings.selectedRegions.length > 0 && (
              <div className="flex flex-wrap gap-2 mb-4">
                {profile.geographicSettings.selectedRegions.map(regionId => {
                  // Find the region and country
                  let region: Region | undefined;
                  let countryName = '';
                  
                  for (const country of countries) {
                    const foundRegion = country.regions.find(r => r.id === regionId);
                    if (foundRegion) {
                      region = foundRegion;
                      countryName = country.name;
                      break;
                    }
                  }
                  
                  if (!region) return null;
                  
                  // Determine risk level color
                  const riskColor = 
                    region.riskLevel > 70 ? 'bg-red-500' :
                    region.riskLevel > 50 ? 'bg-amber-500' :
                    region.riskLevel > 30 ? 'bg-blue-500' :
                    'bg-green-500';
                  
                  return (
                    <Badge key={regionId} variant="outline" className="pl-2 pr-3 py-1 bg-gray-50 flex items-center gap-2">
                      <span className={`w-2 h-2 rounded-full ${riskColor}`}></span>
                      <span>{region.name}</span>
                      <span className="text-xs text-gray-500">({countryName})</span>
                    </Badge>
                  );
                })}
              </div>
            )}
            
            <Accordion type="single" collapsible className="border rounded-md">
              {countries.map((country) => (
                <AccordionItem key={country.id} value={country.id}>
                  <AccordionTrigger className="px-4 py-2 hover:no-underline">
                    <div className="flex items-center">
                      <GlobeIcon className="h-4 w-4 mr-2 text-gray-500" />
                      <span>{country.name}</span>
                    </div>
                  </AccordionTrigger>
                  <AccordionContent>
                    <div className="px-4 py-2 space-y-2">
                      {country.regions.map((region) => (
                        <div key={region.id} className="flex items-center justify-between">
                          <div className="flex items-center">
                            <MapPin className="h-3 w-3 mr-2 text-gray-500" />
                            <span className="text-sm">{region.name}</span>
                            <div className={`ml-2 w-2 h-2 rounded-full ${
                              region.riskLevel > 70 ? 'bg-red-500' :
                              region.riskLevel > 50 ? 'bg-amber-500' :
                              region.riskLevel > 30 ? 'bg-blue-500' :
                              'bg-green-500'
                            }`}></div>
                          </div>
                          <Switch
                            checked={profile.geographicSettings?.selectedRegions.includes(region.id)}
                            onCheckedChange={() => handleRegionToggle(region.id)}
                            className="scale-75"
                          />
                        </div>
                      ))}
                    </div>
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </div>
        )}
        
        {profile.category === 'cardRange' && profile.cardRangeSettings && (
          <div>
            <h3 className="font-medium mb-3">Card BIN Ranges</h3>
            <div className="grid grid-cols-1 gap-2">
              {cardRanges.map(range => (
                <Card key={range.id} className={profile.cardRangeSettings?.selectedRanges.includes(range.id) ? 'border-blue-200' : ''}>
                  <CardContent className="p-3 flex items-center justify-between">
                    <div className="flex items-center">
                      <div className={`h-8 w-8 rounded-full mr-3 flex items-center justify-center ${
                        profile.cardRangeSettings?.selectedRanges.includes(range.id) ? 'bg-blue-100' : 'bg-gray-100'
                      }`}>
                        <Tag className={`h-4 w-4 ${
                          profile.cardRangeSettings?.selectedRanges.includes(range.id) ? 'text-blue-600' : 'text-gray-500'
                        }`} />
                      </div>
                      <div>
                        <div className="flex items-center">
                          <h4 className="text-sm font-medium">{range.name}</h4>
                          <span className={`ml-2 px-1.5 py-0.5 text-xs rounded ${
                            range.riskLevel > 70 ? 'bg-red-100 text-red-700' :
                            range.riskLevel > 50 ? 'bg-amber-100 text-amber-700' :
                            range.riskLevel > 30 ? 'bg-blue-100 text-blue-700' :
                            'bg-green-100 text-green-700'
                          }`}>
                            {range.riskLevel}% Risk
                          </span>
                        </div>
                        <p className="text-xs text-gray-500 flex items-center">
                          <span className="font-mono">{range.bin}</span>
                          <Separator orientation="vertical" className="mx-2 h-3" />
                          <span>{range.issuer}</span>
                        </p>
                      </div>
                    </div>
                    <Switch
                      checked={profile.cardRangeSettings?.selectedRanges.includes(range.id)}
                      onCheckedChange={() => handleCardRangeToggle(range.id)}
                    />
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        )}
        
        {profile.category === 'fullBusiness' && (
          <div>
            <h3 className="font-medium mb-3">Full Auto Protection</h3>
            <p className="text-sm text-gray-500 mb-4">
              This setting activates comprehensive AI-powered protection across all transaction types, payment methods, and regions. Our system will automatically adapt to protect your business.
            </p>
            
            <Card>
              <CardContent className="p-4">
                <div className="flex items-center mb-4">
                  <div className="h-10 w-10 rounded-full bg-blue-100 flex items-center justify-center mr-3">
                    <BrainCog className="h-5 w-5 text-blue-600" />
                  </div>
                  <div>
                    <h4 className="font-medium">AI Strategy Agent</h4>
                    <p className="text-xs text-gray-500">Continuously optimizes protection strategies</p>
                  </div>
                </div>
                
                <div className="space-y-2 mb-4">
                  <div className="flex items-center justify-between bg-gray-50 p-2 rounded-md">
                    <div className="flex items-center">
                      <ScrollText className="h-4 w-4 mr-2 text-gray-500" />
                      <span className="text-sm">Active Rule Sets</span>
                    </div>
                    <Badge>18 Rules</Badge>
                  </div>
                  
                  <div className="flex items-center justify-between bg-gray-50 p-2 rounded-md">
                    <div className="flex items-center">
                      <Activity className="h-4 w-4 mr-2 text-gray-500" />
                      <span className="text-sm">Risk Coverage</span>
                    </div>
                    <Badge variant="outline" className="bg-green-50 text-green-700">94.2%</Badge>
                  </div>
                  
                  <div className="flex items-center justify-between bg-gray-50 p-2 rounded-md">
                    <div className="flex items-center">
                      <Sliders className="h-4 w-4 mr-2 text-gray-500" />
                      <span className="text-sm">False Positive Rate</span>
                    </div>
                    <Badge variant="outline" className="bg-blue-50 text-blue-700">2.4%</Badge>
                  </div>
                </div>
                
                <Button 
                  variant="outline" 
                  className="w-full"
                  onClick={() => setShowAnalysisModal(true)}
                >
                  <Brain className="h-4 w-4 mr-2" />
                  Run AI Analysis
                </Button>
              </CardContent>
            </Card>
            
            <div className="mt-4">
              <textarea
                className="w-full p-3 border rounded-md text-sm"
                placeholder="Add custom instructions or notes for the AI Strategy Agent..."
                rows={3}
                value={profile.customInstructions || ''}
                onChange={(e) => updateRiskProfile(profile.category, {
                  customInstructions: e.target.value
                })}
              />
            </div>
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="h-full flex flex-col min-h-screen bg-gray-50">
      <div className="flex-grow container mx-auto py-6 px-4">
        <div className="mb-6">
          <h1 className="text-2xl font-bold">Auto Risk Protection</h1>
          <p className="text-gray-500">Configure automated protection strategies for your business</p>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Left Column - Category Selection */}
          <div className="space-y-4">
            {/* Category Options */}
            <div className="bg-white rounded-md shadow-sm">
              {Object.entries(riskProfiles).map(([key, profile]) => {
                const category = key as RiskCategory;
                return (
                  <div 
                    key={category} 
                    className={`border-b last:border-b-0 ${selectedCategory === category ? 'bg-blue-50' : ''}`}
                  >
                    <div 
                      className={`px-4 py-3 cursor-pointer flex items-center justify-between ${selectedCategory === category ? 'border-l-4 border-blue-500 pl-3' : ''}`}
                      onClick={() => scrollToCategory(category)}
                    >
                      <div className="flex items-center">
                        <div className={`h-9 w-9 rounded-full mr-3 flex items-center justify-center ${
                          profile.isEnabled ? 'bg-blue-100' : 'bg-gray-100'
                        }`}>
                          {getCategoryIcon(category)}
                        </div>
                        <div>
                          <h3 className="font-medium text-gray-900">{getCategoryDisplayName(category)}</h3>
                          <p className="text-xs text-gray-500">
                            {profile.isEnabled ? 
                              `${profile.riskLevel.charAt(0).toUpperCase() + profile.riskLevel.slice(1)} (${formatBasisPoints(profile.target)})` : 
                              'Disabled'}
                          </p>
                        </div>
                      </div>
                      <Switch
                        checked={profile.isEnabled}
                        onCheckedChange={(isEnabled) => {
                          updateRiskProfile(category, { isEnabled });
                          if (isEnabled && selectedCategory !== category) {
                            scrollToCategory(category);
                          }
                        }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        
        {/* Right Side - Configuration Details */}
        <div className="md:col-span-2">
          {showSuccessPanel ? (
            // Success Panel (takes over the entire right side)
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
                
                {/* Deployment Controls */}
                <div className="flex justify-end mt-6">
                  {deploymentStatus === 'shadow' && (
                    <Button 
                      className="ml-2 bg-green-600 hover:bg-green-700 text-white"
                      onClick={() => {
                        setDeploymentStatus('production');
                        toast({
                          title: "Success!",
                          description: "Protection is now running in production mode.",
                          variant: "default"
                        });
                      }}
                    >
                      Apply to Production
                    </Button>
                  )}
                </div>
              </div>
            </div>
          ) : (
            // Regular Configuration Panel
            <>
              {/* Configuration heading - always visible */}
              <div className="mb-6 flex items-center justify-between border-b pb-2">
                <div className="flex items-center">
                  {getCategoryIcon(selectedCategory)}
                  <h2 className="text-lg font-semibold ml-1">{getCategoryDisplayName(selectedCategory)} Configuration</h2>
                </div>
                {!riskProfiles[selectedCategory].isEnabled && (
                  <Badge variant="outline" className="bg-gray-100 text-gray-500 border-gray-200">
                    Disabled
                  </Badge>
                )}
              </div>
              
              {/* Content is always visible but dimmed/disabled when off */}
              <div className={!riskProfiles[selectedCategory].isEnabled ? "opacity-60 pointer-events-none" : ""}>
                {renderRiskProfileCard(riskProfiles[selectedCategory])}
                
                <div className="flex justify-end mt-6">
                  <Button 
                    className="ml-2" 
                    onClick={handleApplySettings}
                    disabled={!riskProfiles[selectedCategory].isEnabled}
                  >
                    <Zap className="h-4 w-4 mr-2" /> Apply Settings
                  </Button>
                </div>
              </div>
              
              {/* Render the AI Analysis Modal */}
              {renderAIAnalysisModal()}
            </>
          )}
        </div>
      </div>
    </div>
    </div>
  );
}