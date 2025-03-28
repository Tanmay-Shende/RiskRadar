import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { AlertTriangle, AlertCircle } from 'lucide-react';

interface RiskFactor {
  id: string;
  description: string;
  severity: 'high' | 'medium' | 'low';
}

interface TriggeredRule {
  id: string;
  name: string;
}

interface RiskAssessmentProps {
  riskScore: number;
  riskFactors: RiskFactor[];
  triggeredRules: TriggeredRule[];
  loading?: boolean;
}

export default function RiskAssessment({ 
  riskScore, 
  riskFactors, 
  triggeredRules, 
  loading = false 
}: RiskAssessmentProps) {
  const getRiskColor = (score: number) => {
    if (score >= 75) return 'border-red-500 text-red-600';
    if (score >= 50) return 'border-yellow-500 text-yellow-600';
    return 'border-green-500 text-green-600';
  };

  const getRiskFactorIcon = (severity: string) => {
    if (severity === 'high') {
      return (
        <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-red-100 text-red-800 font-medium text-xs mr-2">
          <AlertTriangle className="h-3 w-3" />
        </span>
      );
    }
    return (
      <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-yellow-100 text-yellow-800 font-medium text-xs mr-2">
        <AlertCircle className="h-3 w-3" />
      </span>
    );
  };

  if (loading) {
    return (
      <Card>
        <CardHeader className="border-b border-gray-100 p-5">
          <CardTitle className="text-base font-medium">Risk Assessment</CardTitle>
        </CardHeader>
        <CardContent className="p-5">
          <div className="animate-pulse">
            <div className="flex justify-center mb-4">
              <div className="w-32 h-32 rounded-full bg-gray-200"></div>
            </div>
            
            <div className="h-4 bg-gray-200 rounded w-1/3 mb-3"></div>
            <div className="space-y-3">
              {[1, 2, 3, 4, 5].map((i) => (
                <div key={i} className="flex items-center">
                  <div className="h-6 w-6 rounded-full bg-gray-200 mr-2"></div>
                  <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                </div>
              ))}
            </div>
            
            <div className="h-4 bg-gray-200 rounded w-1/3 mt-4 mb-3"></div>
            <div className="h-24 bg-gray-200 rounded w-full"></div>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader className="border-b border-gray-100 p-5">
        <CardTitle className="text-base font-medium">Risk Assessment</CardTitle>
      </CardHeader>
      <CardContent className="p-5">
        <div className="flex justify-center mb-4">
          <div className={`w-32 h-32 rounded-full border-8 ${getRiskColor(riskScore)} flex items-center justify-center`}>
            <div className="text-center">
              <p className={`text-3xl font-bold ${getRiskColor(riskScore).split(' ')[1]}`}>{riskScore}</p>
              <p className="text-xs text-gray-600 mt-1">Risk Score</p>
            </div>
          </div>
        </div>

        <h4 className="text-xs text-gray-500 font-medium mb-2">Risk Factors</h4>
        <ul className="space-y-3">
          {riskFactors.map((factor) => (
            <li key={factor.id} className="flex items-center">
              {getRiskFactorIcon(factor.severity)}
              <span className="text-sm">{factor.description}</span>
            </li>
          ))}
        </ul>

        <h4 className="text-xs text-gray-500 font-medium mt-4 mb-2">Triggered Rules</h4>
        <div className="bg-gray-50 p-3 rounded-md text-sm text-gray-700 font-mono">
          {triggeredRules.map((rule) => (
            <p key={rule.id}>Rule {rule.id}: {rule.name}</p>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
