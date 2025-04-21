import React from 'react';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { AlertTriangle, Shield } from 'lucide-react';

interface ResponsePanelProps {
  responseData: any;
}

export default function ResponsePanel({ responseData }: ResponsePanelProps) {
  // Function to render the risk indicator based on risk score
  const renderRiskIndicator = () => {
    if (!responseData || !responseData.risk_score) return null;
    
    if (responseData.risk_score > 50) {
      return (
        <div className={`flex items-center p-3 rounded-md border ${
          responseData.risk_score > 80 
            ? 'bg-red-50 border-red-200' 
            : 'bg-amber-50 border-amber-200'
        }`}>
          <div className="mr-3">
            <div className={`h-10 w-10 rounded-full flex items-center justify-center ${
              responseData.risk_score > 80 
                ? 'bg-red-100 text-red-600' 
                : 'bg-amber-100 text-amber-600'
            }`}>
              <AlertTriangle className="h-6 w-6" />
            </div>
          </div>
          <div>
            <h4 className="font-medium text-gray-900">
              {responseData.risk_score > 80 ? 'High' : 'Medium'} Risk Transaction
            </h4>
            <p className="text-sm text-gray-600">
              {responseData.risk_score > 80 
                ? 'Transaction blocked due to multiple risk signals' 
                : 'Transaction flagged for review'}
            </p>
          </div>
        </div>
      );
    } else {
      return (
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
      );
    }
  };

  return (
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
            <pre className="text-sm font-mono whitespace-pre-wrap text-gray-800">
              {JSON.stringify(responseData, null, 2)}
            </pre>
          </div>
          
          {renderRiskIndicator()}
        </div>
      </CardContent>
    </Card>
  );
}