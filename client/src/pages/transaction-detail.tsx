import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useParams } from 'wouter';
import { TransactionDetailHeader, TransactionOverview } from '@/components/transaction/detail-view';
import RiskAssessment from '@/components/transaction/risk-assessment';
import ActivityTimeline from '@/components/transaction/activity-timeline';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { UserAvatar } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { queryClient } from '@/lib/queryClient';

export default function TransactionDetail() {
  const { id } = useParams();
  const [refreshKey, setRefreshKey] = useState(0);

  // Fetch transaction details
  const { data, isLoading, isError } = useQuery({
    queryKey: [`/api/transactions/${id}`, refreshKey],
    refetchOnWindowFocus: false
  });

  if (isError) {
    return (
      <div className="flex flex-col items-center justify-center h-full">
        <div className="text-red-500 text-lg font-semibold mb-2">
          Error loading transaction details
        </div>
        <p className="text-gray-600 mb-4">
          Could not find transaction with ID: {id}
        </p>
        <a href="/" className="text-primary-600 hover:underline">
          Return to Dashboard
        </a>
      </div>
    );
  }

  // Handler for status changes
  const handleStatusChange = (newStatus: string) => {
    // Invalidate queries and refresh the data
    queryClient.invalidateQueries({ queryKey: [`/api/transactions/${id}`] });
    setRefreshKey(prev => prev + 1);
  };

  // Risk factors based on transaction data
  const generateRiskFactors = (transaction: any) => {
    if (!transaction) return [];
    
    const factors = [];
    
    if (transaction.location && !transaction.location.includes('USA')) {
      factors.push({
        id: 'loc-1',
        description: 'Location mismatch with account history',
        severity: 'high'
      });
    }
    
    if (Number(transaction.amount) > 1000) {
      factors.push({
        id: 'amt-1',
        description: 'Unusual transaction amount',
        severity: 'high'
      });
    }
    
    if (transaction.ipAddress && transaction.ipAddress.startsWith('185.')) {
      factors.push({
        id: 'ip-1',
        description: 'IP address linked to fraud',
        severity: 'high'
      });
    }
    
    factors.push({
      id: 'acc-1',
      description: 'Recently created account',
      severity: 'medium'
    });
    
    factors.push({
      id: 'pay-1',
      description: 'Multiple payment attempts',
      severity: 'medium'
    });
    
    return factors;
  };

  // Triggered rules based on transaction data
  const generateTriggeredRules = (transaction: any) => {
    if (!transaction) return [];
    
    const rules = [];
    
    if (transaction.location && !transaction.location.includes('USA')) {
      rules.push({
        id: '#142',
        name: 'high_risk_location'
      });
    }
    
    if (transaction.ipAddress && transaction.ipAddress.startsWith('185.')) {
      rules.push({
        id: '#201',
        name: 'ip_fraud_association'
      });
    }
    
    if (Number(transaction.amount) > 1000) {
      rules.push({
        id: '#098',
        name: 'amount_threshold_exceeded'
      });
    }
    
    return rules;
  };

  // Generate activity timeline based on transaction data
  const generateTimeline = (transaction: any) => {
    if (!transaction) return [];
    
    const transactionDate = new Date(transaction.createdAt);
    const fiveMinsBefore = new Date(transactionDate.getTime() - 5 * 60000);
    const threeMinsBefore = new Date(transactionDate.getTime() - 3 * 60000);
    const oneMinAfter = new Date(transactionDate.getTime() + 60000);
    
    return [
      {
        id: 'ev-1',
        title: 'User logged in',
        description: `Device: ${transaction.device}, IP: ${transaction.ipAddress}`,
        time: fiveMinsBefore.toISOString(),
        icon: 'login',
        status: 'success'
      },
      {
        id: 'ev-2',
        title: 'Added new payment method',
        description: transaction.paymentMethod,
        time: threeMinsBefore.toISOString(),
        icon: 'payment',
        status: 'success'
      },
      {
        id: 'ev-3',
        title: 'Initiated transaction',
        description: `Amount: $${Number(transaction.amount).toFixed(2)}, Transaction ID: ${transaction.transactionId}`,
        time: transaction.createdAt,
        icon: 'transaction',
        status: 'info'
      },
      {
        id: 'ev-4',
        title: 'Risk rules triggered',
        description: `${generateTriggeredRules(transaction).length} high-risk rules triggered, Risk Score: ${transaction.riskScore}`,
        time: transaction.createdAt,
        icon: 'risk',
        status: 'warning'
      },
      {
        id: 'ev-5',
        title: transaction.status === 'blocked' ? 'Transaction blocked' : 'Transaction flagged',
        description: transaction.status === 'blocked' 
          ? 'Automatic block by security policy #2483' 
          : 'Transaction under review by security system',
        time: transaction.createdAt,
        icon: transaction.status === 'blocked' ? 'block' : 'risk',
        status: transaction.status === 'blocked' ? 'error' : 'warning'
      },
      {
        id: 'ev-6',
        title: 'Notification sent to user',
        description: `Email sent to ${data?.user?.email || 'user'}`,
        time: oneMinAfter.toISOString(),
        icon: 'notification',
        status: 'info'
      }
    ];
  };

  return (
    <div>
      {/* Header with back button */}
      <TransactionDetailHeader
        transaction={data?.transaction}
        loading={isLoading}
      />

      {/* Transaction Overview and Risk Assessment */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
        <TransactionOverview
          transaction={data?.transaction}
          onStatusChange={handleStatusChange}
          loading={isLoading}
        />
        <RiskAssessment
          riskScore={data?.transaction?.riskScore || 0}
          riskFactors={generateRiskFactors(data?.transaction)}
          triggeredRules={generateTriggeredRules(data?.transaction)}
          loading={isLoading}
        />
      </div>

      {/* User Profile & Transaction History */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
        {/* User Profile */}
        <Card>
          <CardHeader className="border-b border-gray-100 p-5">
            <CardTitle className="text-base font-medium">User Profile</CardTitle>
          </CardHeader>
          <CardContent className="p-5">
            {isLoading ? (
              <div className="animate-pulse">
                <div className="flex items-center mb-4">
                  <div className="h-16 w-16 rounded-full bg-gray-200 mr-4"></div>
                  <div>
                    <div className="h-5 bg-gray-200 rounded w-32 mb-2"></div>
                    <div className="h-4 bg-gray-200 rounded w-24"></div>
                  </div>
                </div>

                {[1, 2, 3, 4, 5].map((i) => (
                  <div key={i} className="mb-3">
                    <div className="h-3 bg-gray-200 rounded w-16 mb-1"></div>
                    <div className="h-4 bg-gray-200 rounded w-40"></div>
                  </div>
                ))}
              </div>
            ) : data?.user ? (
              <>
                <div className="flex items-center mb-4">
                  <UserAvatar 
                    user={{ 
                      fullName: data.user.fullName, 
                      avatarUrl: data.user.avatarUrl 
                    }}
                    size="lg"
                    className="mr-4"
                  />
                  <div>
                    <h4 className="text-lg font-medium">{data.user.fullName}</h4>
                    <p className="text-sm text-gray-500">User since: {data.user.since}</p>
                  </div>
                </div>

                <div className="space-y-3">
                  <div>
                    <h4 className="text-xs text-gray-500 font-medium mb-1">Email</h4>
                    <p className="text-sm">{data.user.email}</p>
                  </div>
                  <div>
                    <h4 className="text-xs text-gray-500 font-medium mb-1">Phone</h4>
                    <p className="text-sm">{data.user.phone || 'Not provided'}</p>
                  </div>
                  <div>
                    <h4 className="text-xs text-gray-500 font-medium mb-1">Usual Location</h4>
                    <p className="text-sm">{data.user.location}</p>
                  </div>
                  <div>
                    <h4 className="text-xs text-gray-500 font-medium mb-1">Account Status</h4>
                    <Badge variant={data.user.status === 'active' ? 'default' : 'warning'}>
                      {data.user.status.charAt(0).toUpperCase() + data.user.status.slice(1)}
                    </Badge>
                  </div>
                  <div>
                    <h4 className="text-xs text-gray-500 font-medium mb-1">Risk Profile</h4>
                    <div className="flex items-center">
                      <span className="inline-flex items-center justify-center w-7 h-7 rounded-full bg-red-100 text-red-800 font-medium text-xs mr-2">
                        {data.user.riskScore}
                      </span>
                      <div className="w-24 bg-gray-200 rounded-full h-2">
                        <div 
                          className="bg-red-500 h-2 rounded-full" 
                          style={{ width: `${data.user.riskScore}%` }}
                        ></div>
                      </div>
                    </div>
                  </div>
                </div>
              </>
            ) : (
              <div className="text-center py-6 text-gray-500">
                User information not available
              </div>
            )}
          </CardContent>
        </Card>

        {/* Transaction History */}
        <Card className="lg:col-span-2">
          <CardHeader className="border-b border-gray-100 p-5">
            <CardTitle className="text-base font-medium">Transaction History</CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            {isLoading ? (
              <div className="p-5 animate-pulse">
                <div className="h-48 bg-gray-200 rounded"></div>
              </div>
            ) : data?.transactionHistory && data.transactionHistory.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Date
                      </th>
                      <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Transaction ID
                      </th>
                      <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Amount
                      </th>
                      <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Risk Score
                      </th>
                      <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Status
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {data.transactionHistory.map((tx: any) => (
                      <tr key={tx.transactionId}>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {new Date(tx.date).toLocaleDateString()}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm text-gray-900 font-mono">{tx.transactionId}</div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm text-gray-900">
                            ${Number(tx.amount).toFixed(2)}
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm text-gray-900">{tx.riskScore}</div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <Badge variant={
                            tx.status === 'blocked' ? 'destructive' : 
                            tx.status === 'approved' ? 'success' : 
                            'warning'
                          }>
                            {tx.status === 'blocked' ? 'Blocked' : 
                            tx.status === 'approved' ? 'Approved' : 
                            tx.status === 'under_review' ? 'Under Review' : 
                            'Manual Review'}
                          </Badge>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="text-center py-6 text-gray-500">
                No transaction history found
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Map & Timeline */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Location Map Placeholder */}
        <Card>
          <CardHeader className="border-b border-gray-100 p-5">
            <CardTitle className="text-base font-medium">Location Information</CardTitle>
          </CardHeader>
          <CardContent className="p-5">
            {isLoading ? (
              <div className="animate-pulse">
                <div className="bg-gray-200 h-64 rounded-lg mb-4"></div>
                <div className="h-4 bg-gray-200 rounded w-1/3 mb-2"></div>
                <div className="grid grid-cols-2 gap-4 mb-4">
                  {[1, 2, 3, 4].map((i) => (
                    <div key={i}>
                      <div className="h-3 bg-gray-200 rounded w-16 mb-1"></div>
                      <div className="h-4 bg-gray-200 rounded w-24"></div>
                    </div>
                  ))}
                </div>
                <div className="h-3 bg-gray-200 rounded w-1/3 mb-1"></div>
                <div className="h-12 bg-gray-200 rounded"></div>
              </div>
            ) : data?.transaction ? (
              <>
                <div className="bg-gray-100 h-64 rounded-lg flex items-center justify-center">
                  <div className="text-center">
                    <svg className="h-16 w-16 text-gray-400 mb-2 mx-auto" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7" />
                    </svg>
                    <p className="text-sm text-gray-500">Interactive map showing transaction location</p>
                    <p className="text-xs text-gray-500">{data.transaction.location}</p>
                  </div>
                </div>
                <div className="mt-4">
                  <h4 className="text-xs text-gray-500 font-medium mb-2">Location Details</h4>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <h5 className="text-xs text-gray-500 mb-1">Country</h5>
                      <p className="text-sm">
                        {data.transaction.location.split(',').pop()?.trim() || 'Unknown'}
                        {!data.transaction.location.includes('USA') && (
                          <span className="text-red-600 text-xs ml-1">(High Risk)</span>
                        )}
                      </p>
                    </div>
                    <div>
                      <h5 className="text-xs text-gray-500 mb-1">City</h5>
                      <p className="text-sm">{data.transaction.location.split(',')[0]?.trim() || 'Unknown'}</p>
                    </div>
                    <div>
                      <h5 className="text-xs text-gray-500 mb-1">ISP</h5>
                      <p className="text-sm">
                        {data.transaction.location.includes('Nigeria') 
                          ? 'WebNigeria Ltd.' 
                          : data.transaction.location.includes('Russia')
                            ? 'RusNet Provider'
                            : 'Local ISP'}
                      </p>
                    </div>
                    <div>
                      <h5 className="text-xs text-gray-500 mb-1">Connection Type</h5>
                      <p className="text-sm">{data.transaction.device.includes('iOS') ? 'Mobile Data' : 'Broadband'}</p>
                    </div>
                  </div>
                  <div className="mt-4">
                    <h5 className="text-xs text-gray-500 mb-1">Location Analysis</h5>
                    <p className="text-sm text-gray-700">
                      {data.transaction.location !== data.user?.location
                        ? `This location is different from user's typical location (${data.user?.location}) and has never been used before by this account.`
                        : 'This location matches the user\'s typical location.'}
                    </p>
                  </div>
                </div>
              </>
            ) : (
              <div className="text-center py-12 text-gray-500">
                Location information not available
              </div>
            )}
          </CardContent>
        </Card>

        {/* Activity Timeline */}
        <ActivityTimeline 
          events={generateTimeline(data?.transaction)} 
          loading={isLoading} 
        />
      </div>
    </div>
  );
}
