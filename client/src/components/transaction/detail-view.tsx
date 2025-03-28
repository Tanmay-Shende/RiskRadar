import React from 'react';
import { ArrowLeft } from 'lucide-react';
import { Link } from 'wouter';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { apiRequest } from '@/lib/queryClient';
import { useToast } from '@/hooks/use-toast';

interface TransactionDetails {
  transaction: {
    id: number;
    transactionId: string;
    amount: number;
    currency: string;
    status: string;
    riskScore: number;
    ipAddress: string;
    location: string;
    device: string;
    createdAt: string;
    paymentMethod: string;
    notes: string;
  };
}

interface TransactionOverviewProps {
  transaction: TransactionDetails['transaction'];
  onStatusChange: (newStatus: string) => void;
  loading?: boolean;
}

export function TransactionOverview({ transaction, onStatusChange, loading = false }: TransactionOverviewProps) {
  const { toast } = useToast();
  
  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
      hour12: true,
      timeZoneName: 'short'
    });
  };

  const formatAmount = (amount: number, currency: string) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: currency,
    }).format(amount);
  };

  const handleApproveTransaction = async () => {
    try {
      await apiRequest('PATCH', `/api/transactions/${transaction.transactionId}/status`, { status: 'approved' });
      onStatusChange('approved');
      toast({
        title: "Transaction approved",
        description: `Transaction ${transaction.transactionId} has been approved.`
      });
    } catch (error) {
      toast({
        title: "Error approving transaction",
        description: "There was an error updating the transaction status.",
        variant: "destructive"
      });
    }
  };

  const handleBlockTransaction = async () => {
    try {
      await apiRequest('PATCH', `/api/transactions/${transaction.transactionId}/status`, { status: 'blocked' });
      onStatusChange('blocked');
      toast({
        title: "Transaction blocked",
        description: `Transaction ${transaction.transactionId} has been blocked.`
      });
    } catch (error) {
      toast({
        title: "Error blocking transaction",
        description: "There was an error updating the transaction status.",
        variant: "destructive"
      });
    }
  };

  if (loading) {
    return (
      <Card className="lg:col-span-2">
        <CardHeader className="border-b border-gray-100 p-5">
          <CardTitle className="text-base font-medium">Transaction Overview</CardTitle>
        </CardHeader>
        <CardContent className="p-5">
          <div className="animate-pulse">
            <div className="grid grid-cols-2 gap-x-8 gap-y-4">
              {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
                <div key={i}>
                  <div className="h-4 bg-gray-200 rounded w-1/3 mb-2"></div>
                  <div className="h-5 bg-gray-200 rounded w-2/3"></div>
                </div>
              ))}
            </div>
            <div className="mt-6">
              <div className="h-4 bg-gray-200 rounded w-1/4 mb-2"></div>
              <div className="h-20 bg-gray-200 rounded w-full"></div>
            </div>
            <div className="mt-6 flex justify-end space-x-3">
              <div className="h-10 bg-gray-200 rounded w-32"></div>
              <div className="h-10 bg-gray-200 rounded w-32"></div>
              <div className="h-10 bg-gray-200 rounded w-32"></div>
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="lg:col-span-2">
      <CardHeader className="border-b border-gray-100 p-5">
        <CardTitle className="text-base font-medium">Transaction Overview</CardTitle>
      </CardHeader>
      <CardContent className="p-5">
        <div className="grid grid-cols-2 gap-x-8 gap-y-4">
          <div>
            <h4 className="text-xs text-gray-500 font-medium mb-1">Transaction ID</h4>
            <p className="font-mono text-sm">{transaction.transactionId}</p>
          </div>
          <div>
            <h4 className="text-xs text-gray-500 font-medium mb-1">Date & Time</h4>
            <p className="text-sm">{formatDate(transaction.createdAt)}</p>
          </div>
          <div>
            <h4 className="text-xs text-gray-500 font-medium mb-1">Amount</h4>
            <p className="text-sm font-semibold">{formatAmount(Number(transaction.amount), transaction.currency)}</p>
          </div>
          <div>
            <h4 className="text-xs text-gray-500 font-medium mb-1">Status</h4>
            <Badge variant={
              transaction.status === 'blocked' ? 'destructive' : 
              transaction.status === 'approved' ? 'success' : 
              'warning'
            }>
              {transaction.status === 'blocked' ? 'Blocked' : 
               transaction.status === 'approved' ? 'Approved' : 
               transaction.status === 'under_review' ? 'Under Review' : 
               'Manual Review'}
            </Badge>
          </div>
          <div>
            <h4 className="text-xs text-gray-500 font-medium mb-1">Payment Method</h4>
            <div className="flex items-center">
              {transaction.paymentMethod?.toLowerCase().includes('visa') && (
                <svg className="h-5 w-5 mr-1 text-blue-800" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M11.5,12.5h-1c-0.8,0-1.5-0.7-1.5-1.5v-2c0-0.8,0.7-1.5,1.5-1.5h2c0.8,0,1.5,0.7,1.5,1.5v0.5h2v-0.5
                    c0-1.9-1.6-3.5-3.5-3.5h-2c-1.9,0-3.5,1.6-3.5,3.5v2c0,1.9,1.6,3.5,3.5,3.5h1c0.8,0,1.5,0.7,1.5,1.5v2c0,0.8-0.7,1.5-1.5,1.5h-2
                    c-0.8,0-1.5-0.7-1.5-1.5V16h-2v1.5c0,1.9,1.6,3.5,3.5,3.5h2c1.9,0,3.5-1.6,3.5-3.5v-2C15,14.1,13.4,12.5,11.5,12.5z"/>
                </svg>
              )}
              <p className="text-sm">{transaction.paymentMethod}</p>
            </div>
          </div>
          <div>
            <h4 className="text-xs text-gray-500 font-medium mb-1">IP Address</h4>
            <div className="flex items-center">
              <p className="text-sm">{transaction.ipAddress}</p>
              {transaction.riskScore >= 75 && (
                <span className="ml-2 px-1.5 py-0.5 text-xs font-medium rounded bg-red-100 text-red-800">
                  High Risk
                </span>
              )}
            </div>
          </div>
          <div>
            <h4 className="text-xs text-gray-500 font-medium mb-1">Device</h4>
            <p className="text-sm">{transaction.device}</p>
          </div>
          <div>
            <h4 className="text-xs text-gray-500 font-medium mb-1">Location</h4>
            <p className="text-sm">{transaction.location}</p>
          </div>
        </div>

        {transaction.notes && (
          <div className="mt-6">
            <h4 className="text-xs text-gray-500 font-medium mb-2">Transaction Notes</h4>
            <div className="bg-gray-50 p-3 rounded-md text-sm text-gray-700">
              {transaction.notes}
            </div>
          </div>
        )}

        <div className="mt-6 flex space-x-3">
          <Button
            variant="default"
            onClick={handleApproveTransaction}
            disabled={transaction.status === 'approved'}
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
            Approve Transaction
          </Button>
          <Button
            variant="destructive"
            onClick={handleBlockTransaction}
            disabled={transaction.status === 'blocked'}
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
            {transaction.status === 'blocked' ? 'Keep Blocked' : 'Block Transaction'}
          </Button>
          <Button variant="outline">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
            </svg>
            Contact User
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}

export function TransactionDetailHeader({ transaction, loading = false }: { transaction?: TransactionDetails['transaction'], loading?: boolean }) {
  if (loading) {
    return (
      <div className="mb-6 flex items-center">
        <Link href="/">
          <a className="mr-3 text-gray-500 hover:text-gray-700">
            <ArrowLeft className="h-5 w-5" />
          </a>
        </Link>
        <div className="animate-pulse">
          <div className="h-8 bg-gray-200 rounded w-48"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="mb-6 flex items-center">
      <Link href="/">
        <a className="mr-3 text-gray-500 hover:text-gray-700">
          <ArrowLeft className="h-5 w-5" />
        </a>
      </Link>
      <h1 className="text-2xl font-semibold text-gray-900">Transaction Details</h1>
      {transaction && (
        <Badge variant={transaction.riskScore >= 75 ? 'destructive' : transaction.riskScore >= 50 ? 'warning' : 'default'} className="ml-4">
          {transaction.riskScore >= 75 ? 'High Risk' : transaction.riskScore >= 50 ? 'Medium Risk' : 'Low Risk'}
        </Badge>
      )}
    </div>
  );
}
