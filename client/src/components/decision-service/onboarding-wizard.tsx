import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { 
  CheckCircle, 
  ArrowLeft, 
  ArrowRight, 
  Upload, 
  Target, 
  TrendingUp, 
  AlertTriangle,
  FileText,
  Settings,
  Brain
} from 'lucide-react';

interface OnboardingData {
  businessInfo: {
    companyName: string;
    industry: string;
    transactionVolume: string;
    avgTransactionValue: string;
  };
  fraudData: {
    currentFraudRate: string;
    fraudCost: string;
    detectionMethods: string[];
  };
  riskTolerance: {
    maxFraudRate: number;
    customerExperience: number;
    falsePositiveRate: number;
  };
  dataUploads: {
    transactions: File | null;
    fraudMarking: File | null;
    customLists: File | null;
  };
}

interface OnboardingWizardProps {
  onComplete?: (data: OnboardingData) => void;
  onSaveProgress?: (data: OnboardingData, step: number) => void;
}

export default function OnboardingWizard({ onComplete, onSaveProgress }: OnboardingWizardProps) {
  const [currentStep, setCurrentStep] = useState(1);
  const [completedSteps, setCompletedSteps] = useState<number[]>([]);
  const [isGenerating, setIsGenerating] = useState(false);

  const [data, setData] = useState<OnboardingData>({
    businessInfo: {
      companyName: '',
      industry: '',
      transactionVolume: '',
      avgTransactionValue: ''
    },
    fraudData: {
      currentFraudRate: '',
      fraudCost: '',
      detectionMethods: []
    },
    riskTolerance: {
      maxFraudRate: 2.5,
      customerExperience: 7,
      falsePositiveRate: 3.0
    },
    dataUploads: {
      transactions: null,
      fraudMarking: null,
      customLists: null
    }
  });

  const steps = [
    {
      id: 1,
      title: 'Business Information',
      description: 'Tell us about your business and transaction patterns',
      icon: Target,
      fields: ['companyName', 'industry', 'transactionVolume', 'avgTransactionValue']
    },
    {
      id: 2,
      title: 'Current Fraud Landscape',
      description: 'Help us understand your current fraud situation',
      icon: AlertTriangle,
      fields: ['currentFraudRate', 'fraudCost', 'detectionMethods']
    },
    {
      id: 3,
      title: 'Risk Tolerance',
      description: 'Define your acceptable risk levels and business objectives',
      icon: Settings,
      fields: ['maxFraudRate', 'customerExperience', 'falsePositiveRate']
    },
    {
      id: 4,
      title: 'Data Upload',
      description: 'Upload historical data to improve strategy accuracy',
      icon: Upload,
      fields: ['transactions', 'fraudMarking', 'customLists']
    },
    {
      id: 5,
      title: 'Strategy Generation',
      description: 'Generate your initial fraud prevention strategy',
      icon: Brain,
      fields: []
    }
  ];

  const industries = [
    'E-commerce', 'Financial Services', 'Gaming', 'Travel', 'Marketplace',
    'SaaS/Software', 'Healthcare', 'Education', 'Retail', 'Other'
  ];

  const detectionMethods = [
    'Manual Review', 'Rule-based System', 'Machine Learning', 'Third-party APIs',
    'Device Fingerprinting', 'Behavioral Analytics', 'Geolocation', 'None'
  ];

  const isStepComplete = (stepId: number): boolean => {
    const step = steps.find(s => s.id === stepId);
    if (!step) return false;

    switch (stepId) {
      case 1:
        return !!(data.businessInfo.companyName && data.businessInfo.industry);
      case 2:
        return !!(data.fraudData.currentFraudRate && data.fraudData.fraudCost);
      case 3:
        return true; // Risk tolerance has defaults
      case 4:
        return true; // Data upload is optional
      case 5:
        return completedSteps.includes(5);
      default:
        return false;
    }
  };

  const handleNext = () => {
    if (isStepComplete(currentStep) && !completedSteps.includes(currentStep)) {
      setCompletedSteps([...completedSteps, currentStep]);
    }
    
    if (onSaveProgress) {
      onSaveProgress(data, currentStep);
    }

    if (currentStep < steps.length) {
      setCurrentStep(currentStep + 1);
    }
  };

  const handlePrevious = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleGenerateStrategy = async () => {
    setIsGenerating(true);
    
    // Simulate strategy generation
    setTimeout(() => {
      setIsGenerating(false);
      setCompletedSteps([...completedSteps, 5]);
      if (onComplete) {
        onComplete(data);
      }
    }, 3000);
  };

  const handleFileUpload = (fileType: keyof OnboardingData['dataUploads'], file: File | null) => {
    setData(prev => ({
      ...prev,
      dataUploads: {
        ...prev.dataUploads,
        [fileType]: file
      }
    }));
  };

  const toggleDetectionMethod = (method: string) => {
    setData(prev => ({
      ...prev,
      fraudData: {
        ...prev.fraudData,
        detectionMethods: prev.fraudData.detectionMethods.includes(method)
          ? prev.fraudData.detectionMethods.filter(m => m !== method)
          : [...prev.fraudData.detectionMethods, method]
      }
    }));
  };

  const getProgressPercentage = () => {
    return (completedSteps.length / steps.length) * 100;
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Progress Header */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="text-2xl">Strategy Setup Wizard</CardTitle>
              <CardDescription>
                Create your fraud prevention strategy in 5 simple steps
              </CardDescription>
            </div>
            <Badge variant="outline" className="text-lg px-3 py-1">
              Step {currentStep} of {steps.length}
            </Badge>
          </div>
          <div className="space-y-2 mt-4">
            <div className="flex justify-between text-sm">
              <span>Setup Progress</span>
              <span>{completedSteps.length} of {steps.length} completed</span>
            </div>
            <Progress value={getProgressPercentage()} className="w-full" />
          </div>
        </CardHeader>
      </Card>

      {/* Step Progress Indicators */}
      <div className="grid grid-cols-5 gap-4">
        {steps.map((step) => {
          const isCompleted = completedSteps.includes(step.id);
          const isCurrent = currentStep === step.id;
          const isAccessible = step.id <= currentStep || isCompleted;

          return (
            <Card 
              key={step.id} 
              className={`cursor-pointer transition-all ${
                isCompleted ? 'bg-green-50 border-green-300' :
                isCurrent ? 'bg-blue-50 border-blue-300' :
                isAccessible ? 'hover:bg-gray-50' : 'opacity-50'
              }`}
              onClick={() => isAccessible && setCurrentStep(step.id)}
            >
              <CardContent className="pt-4 text-center">
                <div className={`w-8 h-8 mx-auto mb-2 rounded-full flex items-center justify-center ${
                  isCompleted ? 'bg-green-600 text-white' :
                  isCurrent ? 'bg-blue-600 text-white' :
                  'bg-gray-300 text-gray-600'
                }`}>
                  {isCompleted ? (
                    <CheckCircle className="w-5 h-5" />
                  ) : (
                    <step.icon className="w-5 h-5" />
                  )}
                </div>
                <h3 className="font-medium text-sm">{step.title}</h3>
                <p className="text-xs text-gray-600 mt-1">{step.description}</p>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Step Content */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            {React.createElement(steps[currentStep - 1].icon, { className: "w-6 h-6" })}
            {steps[currentStep - 1].title}
          </CardTitle>
          <CardDescription>
            {steps[currentStep - 1].description}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">

          {/* Step 1: Business Information */}
          {currentStep === 1 && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <Label htmlFor="companyName">Company Name *</Label>
                <Input
                  id="companyName"
                  value={data.businessInfo.companyName}
                  onChange={(e) => setData(prev => ({
                    ...prev,
                    businessInfo: { ...prev.businessInfo, companyName: e.target.value }
                  }))}
                  placeholder="Enter your company name"
                />
              </div>
              
              <div>
                <Label htmlFor="industry">Industry *</Label>
                <select
                  id="industry"
                  value={data.businessInfo.industry}
                  onChange={(e) => setData(prev => ({
                    ...prev,
                    businessInfo: { ...prev.businessInfo, industry: e.target.value }
                  }))}
                  className="w-full p-2 border border-gray-300 rounded-md"
                >
                  <option value="">Select your industry</option>
                  {industries.map(industry => (
                    <option key={industry} value={industry}>{industry}</option>
                  ))}
                </select>
              </div>

              <div>
                <Label htmlFor="transactionVolume">Monthly Transaction Volume</Label>
                <Input
                  id="transactionVolume"
                  value={data.businessInfo.transactionVolume}
                  onChange={(e) => setData(prev => ({
                    ...prev,
                    businessInfo: { ...prev.businessInfo, transactionVolume: e.target.value }
                  }))}
                  placeholder="e.g., 10,000 transactions"
                />
              </div>

              <div>
                <Label htmlFor="avgTransactionValue">Average Transaction Value</Label>
                <Input
                  id="avgTransactionValue"
                  value={data.businessInfo.avgTransactionValue}
                  onChange={(e) => setData(prev => ({
                    ...prev,
                    businessInfo: { ...prev.businessInfo, avgTransactionValue: e.target.value }
                  }))}
                  placeholder="e.g., $150"
                />
              </div>
            </div>
          )}

          {/* Step 2: Current Fraud Landscape */}
          {currentStep === 2 && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <Label htmlFor="currentFraudRate">Current Fraud Rate (%) *</Label>
                  <Input
                    id="currentFraudRate"
                    type="number"
                    step="0.1"
                    value={data.fraudData.currentFraudRate}
                    onChange={(e) => setData(prev => ({
                      ...prev,
                      fraudData: { ...prev.fraudData, currentFraudRate: e.target.value }
                    }))}
                    placeholder="e.g., 2.5"
                  />
                </div>

                <div>
                  <Label htmlFor="fraudCost">Monthly Fraud Cost (USD) *</Label>
                  <Input
                    id="fraudCost"
                    value={data.fraudData.fraudCost}
                    onChange={(e) => setData(prev => ({
                      ...prev,
                      fraudData: { ...prev.fraudData, fraudCost: e.target.value }
                    }))}
                    placeholder="e.g., $25,000"
                  />
                </div>
              </div>

              <div>
                <Label>Current Detection Methods</Label>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mt-2">
                  {detectionMethods.map(method => (
                    <label key={method} className="flex items-center space-x-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={data.fraudData.detectionMethods.includes(method)}
                        onChange={() => toggleDetectionMethod(method)}
                        className="rounded"
                      />
                      <span className="text-sm">{method}</span>
                    </label>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Step 3: Risk Tolerance */}
          {currentStep === 3 && (
            <div className="space-y-6">
              <div>
                <Label>Maximum Acceptable Fraud Rate: {data.riskTolerance.maxFraudRate}%</Label>
                <input
                  type="range"
                  min="0"
                  max="10"
                  step="0.1"
                  value={data.riskTolerance.maxFraudRate}
                  onChange={(e) => setData(prev => ({
                    ...prev,
                    riskTolerance: { ...prev.riskTolerance, maxFraudRate: parseFloat(e.target.value) }
                  }))}
                  className="w-full mt-2"
                />
                <div className="flex justify-between text-xs text-gray-500 mt-1">
                  <span>0% (Strict)</span>
                  <span>10% (Permissive)</span>
                </div>
              </div>

              <div>
                <Label>Customer Experience Priority: {data.riskTolerance.customerExperience}/10</Label>
                <input
                  type="range"
                  min="1"
                  max="10"
                  step="1"
                  value={data.riskTolerance.customerExperience}
                  onChange={(e) => setData(prev => ({
                    ...prev,
                    riskTolerance: { ...prev.riskTolerance, customerExperience: parseInt(e.target.value) }
                  }))}
                  className="w-full mt-2"
                />
                <div className="flex justify-between text-xs text-gray-500 mt-1">
                  <span>1 (Security First)</span>
                  <span>10 (Convenience First)</span>
                </div>
              </div>

              <div>
                <Label>Acceptable False Positive Rate: {data.riskTolerance.falsePositiveRate}%</Label>
                <input
                  type="range"
                  min="0"
                  max="20"
                  step="0.5"
                  value={data.riskTolerance.falsePositiveRate}
                  onChange={(e) => setData(prev => ({
                    ...prev,
                    riskTolerance: { ...prev.riskTolerance, falsePositiveRate: parseFloat(e.target.value) }
                  }))}
                  className="w-full mt-2"
                />
                <div className="flex justify-between text-xs text-gray-500 mt-1">
                  <span>0% (No false alarms)</span>
                  <span>20% (Higher tolerance)</span>
                </div>
              </div>

              <Alert className="bg-blue-50 border-blue-300">
                <AlertTriangle className="h-4 w-4" />
                <AlertDescription>
                  These settings help us create a strategy that balances security and user experience 
                  according to your business needs. You can adjust these later.
                </AlertDescription>
              </Alert>
            </div>
          )}

          {/* Step 4: Data Upload */}
          {currentStep === 4 && (
            <div className="space-y-6">
              <Alert className="bg-green-50 border-green-300">
                <FileText className="h-4 w-4" />
                <AlertDescription>
                  Uploading historical data significantly improves strategy accuracy. All uploads are optional but recommended.
                </AlertDescription>
              </Alert>

              {/* Transaction Data Upload */}
              <div className="border-2 border-dashed border-gray-300 rounded-lg p-6">
                <div className="text-center">
                  <Upload className="w-8 h-8 text-gray-400 mx-auto mb-2" />
                  <h3 className="text-lg font-medium">Transaction History</h3>
                  <p className="text-gray-600 mb-4">Upload past transaction data (CSV, JSON, Excel)</p>
                  <input
                    type="file"
                    accept=".csv,.json,.xlsx,.xls"
                    onChange={(e) => handleFileUpload('transactions', e.target.files?.[0] || null)}
                    className="hidden"
                    id="transactions-upload"
                  />
                  <label htmlFor="transactions-upload">
                    <Button variant="outline" className="cursor-pointer">
                      Choose File
                    </Button>
                  </label>
                  {data.dataUploads.transactions && (
                    <p className="text-sm text-green-600 mt-2">
                      ✓ {data.dataUploads.transactions.name}
                    </p>
                  )}
                </div>
              </div>

              {/* Similar upload sections for fraud marking and custom lists */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="border border-gray-300 rounded-lg p-4 text-center">
                  <h4 className="font-medium mb-2">Fraud Markings</h4>
                  <input
                    type="file"
                    accept=".csv,.json,.xlsx,.xls"
                    onChange={(e) => handleFileUpload('fraudMarking', e.target.files?.[0] || null)}
                    className="hidden"
                    id="fraud-upload"
                  />
                  <label htmlFor="fraud-upload">
                    <Button variant="outline" size="sm" className="cursor-pointer">
                      Upload
                    </Button>
                  </label>
                  {data.dataUploads.fraudMarking && (
                    <p className="text-xs text-green-600 mt-1">
                      ✓ {data.dataUploads.fraudMarking.name}
                    </p>
                  )}
                </div>

                <div className="border border-gray-300 rounded-lg p-4 text-center">
                  <h4 className="font-medium mb-2">Custom Lists</h4>
                  <input
                    type="file"
                    accept=".csv,.json,.xlsx,.xls"
                    onChange={(e) => handleFileUpload('customLists', e.target.files?.[0] || null)}
                    className="hidden"
                    id="lists-upload"
                  />
                  <label htmlFor="lists-upload">
                    <Button variant="outline" size="sm" className="cursor-pointer">
                      Upload
                    </Button>
                  </label>
                  {data.dataUploads.customLists && (
                    <p className="text-xs text-green-600 mt-1">
                      ✓ {data.dataUploads.customLists.name}
                    </p>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Step 5: Strategy Generation */}
          {currentStep === 5 && (
            <div className="text-center space-y-6">
              {!isGenerating && !completedSteps.includes(5) && (
                <>
                  <div className="bg-blue-50 rounded-lg p-8">
                    <Brain className="w-16 h-16 text-blue-600 mx-auto mb-4" />
                    <h3 className="text-xl font-bold text-gray-900 mb-2">
                      Ready to Generate Your Strategy
                    </h3>
                    <p className="text-gray-600 mb-6">
                      Based on your inputs, we'll create a comprehensive fraud prevention strategy 
                      tailored to your business needs and risk tolerance.
                    </p>
                    <Button onClick={handleGenerateStrategy} size="lg" className="px-8">
                      <Brain className="w-5 h-5 mr-2" />
                      Generate Strategy
                    </Button>
                  </div>
                </>
              )}

              {isGenerating && (
                <div className="bg-yellow-50 rounded-lg p-8">
                  <div className="animate-spin w-16 h-16 border-4 border-blue-600 border-t-transparent rounded-full mx-auto mb-4"></div>
                  <h3 className="text-xl font-bold text-gray-900 mb-2">
                    Generating Your Strategy...
                  </h3>
                  <p className="text-gray-600">
                    Analyzing your data and creating optimized fraud detection rules...
                  </p>
                </div>
              )}

              {completedSteps.includes(5) && (
                <div className="bg-green-50 rounded-lg p-8">
                  <CheckCircle className="w-16 h-16 text-green-600 mx-auto mb-4" />
                  <h3 className="text-xl font-bold text-gray-900 mb-2">
                    Strategy Generated Successfully!
                  </h3>
                  <p className="text-gray-600 mb-6">
                    Your fraud prevention strategy has been created and is ready for deployment.
                  </p>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                    <div className="bg-white rounded p-4">
                      <TrendingUp className="w-8 h-8 text-blue-600 mx-auto mb-2" />
                      <div className="font-medium">12 Rules Created</div>
                      <div className="text-gray-600">Optimized for your risk profile</div>
                    </div>
                    <div className="bg-white rounded p-4">
                      <Target className="w-8 h-8 text-green-600 mx-auto mb-2" />
                      <div className="font-medium">94.2% Accuracy</div>
                      <div className="text-gray-600">Based on historical data</div>
                    </div>
                    <div className="bg-white rounded p-4">
                      <CheckCircle className="w-8 h-8 text-purple-600 mx-auto mb-2" />
                      <div className="font-medium">Ready to Deploy</div>
                      <div className="text-gray-600">Strategy validated and tested</div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Navigation Buttons */}
          <div className="flex justify-between pt-6 border-t border-gray-200">
            <Button
              variant="outline"
              onClick={handlePrevious}
              disabled={currentStep === 1}
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              Previous
            </Button>

            <div className="flex gap-2">
              <Button variant="outline" onClick={() => onSaveProgress?.(data, currentStep)}>
                Save Progress
              </Button>
              
              {currentStep < steps.length ? (
                <Button
                  onClick={handleNext}
                  disabled={!isStepComplete(currentStep)}
                >
                  Next
                  <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              ) : (
                <Button
                  onClick={() => onComplete?.(data)}
                  disabled={!completedSteps.includes(5)}
                >
                  Complete Setup
                </Button>
              )}
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}