import React, { useState } from 'react';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { CreditCard, Zap } from 'lucide-react';

interface RequestPanelProps {
  onEvaluate: (requestData: any) => void;
  isEvaluating: boolean;
}

export default function RequestPanel({ onEvaluate, isEvaluating }: RequestPanelProps) {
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

  const handleEvaluate = () => {
    try {
      const parsedRequest = JSON.parse(requestPayload);
      onEvaluate(parsedRequest);
    } catch (error) {
      alert("Invalid JSON format. Please check your request payload.");
    }
  };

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

  return (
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
              <CreditCard className="h-4 w-4 mr-2" /> Sample
            </Button>
            <Button className="w-[120px]" onClick={handleEvaluate} disabled={isEvaluating}>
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
  );
}